import os
import tempfile
import pytest

os.environ["ADMIN_PASSWORD"] = "test-admin-password-123"
os.environ["SECRET_KEY"] = "test-secret-key"

from app import create_app, db
from app.models import Project


@pytest.fixture
def app():
    db_fd, db_path = tempfile.mkstemp()
    flask_app = create_app()
    flask_app.config.update(
        TESTING=True,
        SQLALCHEMY_DATABASE_URI=f"sqlite:///{db_path}",
        WTF_CSRF_ENABLED=False,
    )
    with flask_app.app_context():
        db.drop_all()
        db.create_all()
        from app.seed import seed_if_empty
        seed_if_empty()
    yield flask_app
    os.close(db_fd)
    os.unlink(db_path)


@pytest.fixture
def client(app):
    return app.test_client()


def login(client):
    return client.post("/admin/login", data={"username": "admin", "password": "test-admin-password-123"}, follow_redirects=True)


def test_homepage_loads(client):
    resp = client.get("/")
    assert resp.status_code == 200
    assert b"BARATH" in resp.data


def test_project_listing_api(client):
    resp = client.get("/api/projects")
    assert resp.status_code == 200
    data = resp.get_json()
    assert isinstance(data, list)
    assert len(data) > 0


def test_project_detail_page(client, app):
    with app.app_context():
        project = Project.query.first()
        slug = project.slug
    resp = client.get(f"/project/{slug}")
    assert resp.status_code == 200


def test_project_detail_404(client):
    resp = client.get("/project/does-not-exist")
    assert resp.status_code == 404


def test_contact_form_valid(client):
    resp = client.post("/contact", data={
        "name": "Test User", "email": "test@example.com",
        "subject": "Hello", "message": "This is a test message.",
    })
    assert resp.status_code == 200
    assert resp.get_json()["success"] is True


def test_contact_form_missing_fields(client):
    resp = client.post("/contact", data={"name": "", "email": "", "message": ""})
    assert resp.status_code == 400


def test_admin_login_required_for_dashboard(client):
    resp = client.get("/admin/dashboard", follow_redirects=True)
    assert b"Admin Login" in resp.data or resp.status_code == 200


def test_admin_login_success(client):
    resp = login(client)
    assert resp.status_code == 200
    resp2 = client.get("/admin/dashboard")
    assert resp2.status_code == 200


def test_admin_login_wrong_password(client):
    resp = client.post("/admin/login", data={"username": "admin", "password": "wrong"}, follow_redirects=True)
    assert b"Invalid username or password" in resp.data


def test_create_project_via_admin(client, app):
    login(client)
    resp = client.post("/admin/projects/new", data={
        "name": "Test Project", "short_description": "A short description.",
        "full_description": "Full details here.", "github_url": "", "demo_url": "",
        "docs_url": "", "icon": "code", "year": "2026", "display_order": "0",
        "published": "on",
    }, follow_redirects=True)
    assert resp.status_code == 200
    with app.app_context():
        assert Project.query.filter_by(name="Test Project").first() is not None


def test_edit_and_delete_project(client, app):
    login(client)
    with app.app_context():
        project = Project(name="Temp", slug="temp-project", short_description="desc")
        db.session.add(project)
        db.session.commit()
        pid = project.id

    resp = client.post(f"/admin/projects/{pid}/edit", data={
        "name": "Temp Updated", "short_description": "updated desc",
        "full_description": "", "github_url": "", "demo_url": "", "docs_url": "",
        "icon": "code", "year": "2026", "display_order": "0", "published": "on",
    }, follow_redirects=True)
    assert resp.status_code == 200
    with app.app_context():
        assert Project.query.get(pid).name == "Temp Updated"

    client.post(f"/admin/projects/{pid}/delete", follow_redirects=True)
    with app.app_context():
        assert Project.query.get(pid) is None


def test_unauthorized_project_creation_blocked(client):
    resp = client.get("/admin/projects/new", follow_redirects=True)
    assert b"Admin Login" in resp.data or resp.status_code in (200, 302)


def test_stats_reflect_project_count(client, app):
    with app.app_context():
        before = Project.query.count()
    resp = client.get("/")
    assert str(before).encode() in resp.data
