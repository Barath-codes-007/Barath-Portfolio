import os
import re
import json
from datetime import datetime
from flask import (
    Blueprint, render_template, request, redirect, url_for, flash, jsonify, current_app, Response
)
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.utils import secure_filename
from app import db, limiter
from app.models import AdminUser, Project, Category, Technology, Message, Setting

admin_bp = Blueprint("admin", __name__)

ALLOWED_IMAGE_EXT = {"png", "jpg", "jpeg", "webp", "gif"}


def slugify(text):
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def allowed_image(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_IMAGE_EXT


@admin_bp.route("/login", methods=["GET", "POST"])
@limiter.limit("10 per minute")
def login():
    if current_user.is_authenticated:
        return redirect(url_for("admin.dashboard"))

    admin_configured = AdminUser.query.count() > 0

    if request.method == "POST":
        if not admin_configured:
            flash("Admin account not configured. Set ADMIN_PASSWORD and restart the app.", "error")
            return render_template("admin/login.html", admin_configured=admin_configured)

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        user = AdminUser.query.filter_by(username=username).first()
        if user and user.check_password(password):
            login_user(user)
            return redirect(url_for("admin.dashboard"))
        flash("Invalid username or password.", "error")

    return render_template("admin/login.html", admin_configured=admin_configured)


@admin_bp.route("/logout")
@login_required
def logout():
    logout_user()
    return redirect(url_for("main.index"))


@admin_bp.route("/dashboard")
@login_required
def dashboard():
    total = Project.query.count()
    featured = Project.query.filter_by(featured=True).count()
    published = Project.query.filter_by(published=True).count()
    drafts = Project.query.filter_by(published=False).count()
    with_github = Project.query.filter(Project.github_url != "").count()
    with_demo = Project.query.filter(Project.demo_url != "").count()
    messages_count = Message.query.filter_by(status="unread").count()
    tech_count = Technology.query.count()

    by_category = (
        db.session.query(Category.name, db.func.count(Project.id))
        .outerjoin(Project, Project.category_id == Category.id)
        .group_by(Category.name).all()
    )

    return render_template(
        "admin/dashboard.html",
        stats=dict(
            total=total, featured=featured, published=published, drafts=drafts,
            with_github=with_github, with_demo=with_demo, messages=messages_count,
            technologies=tech_count,
        ),
        by_category=by_category,
    )


@admin_bp.route("/projects")
@login_required
def projects_list():
    q = request.args.get("q", "").strip()
    query = Project.query
    if q:
        like = f"%{q}%"
        query = query.filter(Project.name.ilike(like) | Project.short_description.ilike(like))
    projects = query.order_by(Project.display_order, Project.id).all()
    return render_template("admin/projects.html", projects=projects, q=q)


@admin_bp.route("/projects/new", methods=["GET", "POST"])
@login_required
def project_new():
    categories = Category.query.all()
    technologies = Technology.query.all()
    if request.method == "POST":
        errors = validate_project_form(request.form, is_new=True)
        if errors:
            for e in errors:
                flash(e, "error")
            return render_template("admin/project_form.html", project=None, categories=categories,
                                    technologies=technologies, form=request.form)
        project = Project()
        apply_project_form(project, request.form)
        handle_image_upload(project, request.files.get("image_file"))
        db.session.add(project)
        db.session.commit()
        flash("Project added successfully.", "success")
        return redirect(url_for("admin.projects_list"))
    return render_template("admin/project_form.html", project=None, categories=categories,
                            technologies=technologies, form=None)


@admin_bp.route("/projects/<int:project_id>/edit", methods=["GET", "POST"])
@login_required
def project_edit(project_id):
    project = Project.query.get_or_404(project_id)
    categories = Category.query.all()
    technologies = Technology.query.all()
    if request.method == "POST":
        errors = validate_project_form(request.form, is_new=False, current_id=project.id)
        if errors:
            for e in errors:
                flash(e, "error")
            return render_template("admin/project_form.html", project=project, categories=categories,
                                    technologies=technologies, form=request.form)
        apply_project_form(project, request.form)
        handle_image_upload(project, request.files.get("image_file"))
        db.session.commit()
        flash("Project updated successfully.", "success")
        return redirect(url_for("admin.projects_list"))
    return render_template("admin/project_form.html", project=project, categories=categories,
                            technologies=technologies, form=None)


@admin_bp.route("/projects/<int:project_id>/delete", methods=["POST"])
@login_required
def project_delete(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    flash("Project deleted successfully.", "success")
    return redirect(url_for("admin.projects_list"))


@admin_bp.route("/projects/<int:project_id>/duplicate", methods=["POST"])
@login_required
def project_duplicate(project_id):
    original = Project.query.get_or_404(project_id)
    copy = Project(
        name=f"{original.name} (Copy)",
        slug=unique_slug(slugify(f"{original.name}-copy")),
        short_description=original.short_description,
        full_description=original.full_description,
        category_id=original.category_id,
        image_url=original.image_url,
        icon=original.icon,
        github_url=original.github_url,
        demo_url=original.demo_url,
        docs_url=original.docs_url,
        year=original.year,
        featured=False,
        published=False,
        display_order=original.display_order,
    )
    copy.technologies = list(original.technologies)
    db.session.add(copy)
    db.session.commit()
    flash("Project duplicated as a draft.", "success")
    return redirect(url_for("admin.projects_list"))


@admin_bp.route("/projects/<int:project_id>/toggle/<field>", methods=["POST"])
@login_required
def project_toggle(project_id, field):
    if field not in ("published", "featured"):
        return redirect(url_for("admin.projects_list"))
    project = Project.query.get_or_404(project_id)
    setattr(project, field, not getattr(project, field))
    db.session.commit()
    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        return jsonify({"success": True, "value": getattr(project, field)})
    return redirect(url_for("admin.projects_list"))


@admin_bp.route("/messages")
@login_required
def messages_list():
    status = request.args.get("status", "all")
    query = Message.query
    if status in ("unread", "read", "archived"):
        query = query.filter_by(status=status)
    messages = query.order_by(Message.created_at.desc()).all()
    return render_template("admin/messages.html", messages=messages, status=status)


@admin_bp.route("/messages/<int:message_id>/status", methods=["POST"])
@login_required
def message_status(message_id):
    message = Message.query.get_or_404(message_id)
    new_status = request.form.get("status")
    if new_status in ("unread", "read", "archived"):
        message.status = new_status
        db.session.commit()
    return redirect(url_for("admin.messages_list"))


@admin_bp.route("/messages/<int:message_id>/delete", methods=["POST"])
@login_required
def message_delete(message_id):
    message = Message.query.get_or_404(message_id)
    db.session.delete(message)
    db.session.commit()
    flash("Message deleted.", "success")
    return redirect(url_for("admin.messages_list"))


@admin_bp.route("/settings", methods=["GET", "POST"])
@login_required
def settings_page():
    keys = ["site_title", "site_description", "contact_email", "github_url",
            "linkedin_url", "instagram_url", "youtube_url", "hero_text", "footer_text"]
    if request.method == "POST":
        for key in keys:
            Setting.set(key, request.form.get(key, "").strip()[:1000])
        db.session.commit()
        flash("Settings updated.", "success")
        return redirect(url_for("admin.settings_page"))
    settings = {k: Setting.get(k) for k in keys}
    return render_template("admin/settings.html", settings=settings)


@admin_bp.route("/export")
@login_required
def export_projects():
    projects = Project.query.all()
    data = [p.to_dict() for p in projects]
    return Response(
        json.dumps(data, indent=2),
        mimetype="application/json",
        headers={"Content-Disposition": "attachment; filename=projects_export.json"},
    )


@admin_bp.route("/import", methods=["POST"])
@login_required
def import_projects():
    file = request.files.get("import_file")
    if not file:
        flash("No file provided.", "error")
        return redirect(url_for("admin.projects_list"))
    try:
        data = json.load(file.stream)
    except Exception:
        flash("Invalid JSON file.", "error")
        return redirect(url_for("admin.projects_list"))

    imported = 0
    for item in data if isinstance(data, list) else []:
        name = str(item.get("name", "")).strip()[:120]
        if not name:
            continue
        slug = unique_slug(slugify(item.get("slug") or name))
        project = Project(
            name=name,
            slug=slug,
            short_description=str(item.get("short_description", ""))[:300],
            full_description=str(item.get("full_description", "")),
            github_url=str(item.get("github_url", ""))[:500],
            demo_url=str(item.get("demo_url", ""))[:500],
            docs_url=str(item.get("docs_url", ""))[:500],
            featured=bool(item.get("featured", False)),
            published=bool(item.get("published", False)),
        )
        db.session.add(project)
        imported += 1
    db.session.commit()
    flash(f"Imported {imported} project(s).", "success")
    return redirect(url_for("admin.projects_list"))


# ---------- helpers ----------

def unique_slug(base_slug, exclude_id=None):
    slug = base_slug or "project"
    counter = 1
    while True:
        query = Project.query.filter_by(slug=slug)
        if exclude_id:
            query = query.filter(Project.id != exclude_id)
        if not query.first():
            return slug
        counter += 1
        slug = f"{base_slug}-{counter}"


def validate_project_form(form, is_new, current_id=None):
    errors = []
    name = form.get("name", "").strip()
    short_description = form.get("short_description", "").strip()
    slug_input = form.get("slug", "").strip()

    if not name or len(name) > 120:
        errors.append("Project name is required (max 120 characters).")
    if not short_description or len(short_description) > 300:
        errors.append("Short description is required (max 300 characters).")

    for field in ("github_url", "demo_url", "docs_url"):
        val = form.get(field, "").strip()
        if val and not re.match(r"^https?://", val):
            errors.append(f"{field.replace('_', ' ').title()} must be a valid URL starting with http:// or https://.")

    if slug_input:
        candidate = slugify(slug_input)
        query = Project.query.filter_by(slug=candidate)
        if current_id:
            query = query.filter(Project.id != current_id)
        if query.first():
            errors.append("That slug is already in use — choose a different one.")

    return errors


def apply_project_form(project, form):
    project.name = form.get("name", "").strip()[:120]
    slug_input = form.get("slug", "").strip()
    base_slug = slugify(slug_input) if slug_input else slugify(project.name)
    project.slug = unique_slug(base_slug, exclude_id=project.id)
    project.short_description = form.get("short_description", "").strip()[:300]
    project.full_description = form.get("full_description", "").strip()
    category_id = form.get("category_id")
    project.category_id = int(category_id) if category_id else None
    project.github_url = form.get("github_url", "").strip()[:500]
    project.demo_url = form.get("demo_url", "").strip()[:500]
    project.docs_url = form.get("docs_url", "").strip()[:500]
    project.icon = form.get("icon", "code").strip()[:50] or "code"
    try:
        project.year = int(form.get("year") or datetime.utcnow().year)
    except ValueError:
        project.year = datetime.utcnow().year
    try:
        project.display_order = int(form.get("display_order") or 0)
    except ValueError:
        project.display_order = 0
    project.featured = form.get("featured") == "on"
    project.published = form.get("published") == "on"

    tech_ids = form.getlist("technologies")
    project.technologies = Technology.query.filter(Technology.id.in_(tech_ids)).all() if tech_ids else []


def handle_image_upload(project, file):
    if not file or not file.filename:
        return
    if not allowed_image(file.filename):
        flash("Image was not saved: unsupported file type.", "error")
        return
    filename = secure_filename(f"{project.slug}_{int(datetime.utcnow().timestamp())}_{file.filename}")
    path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    file.save(path)
    project.image_url = url_for("static", filename=f"uploads/{filename}")
