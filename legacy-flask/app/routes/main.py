from datetime import datetime
from flask import Blueprint, render_template, request, jsonify, url_for, Response
from app import db, limiter
from app.models import Project, Category, Technology, Message, Setting

main_bp = Blueprint("main", __name__)


def get_stats():
    total = Project.query.filter_by(published=True).count()
    featured = Project.query.filter_by(published=True, featured=True).count()
    with_demo = Project.query.filter(Project.published == True, Project.demo_url != "").count()
    with_github = Project.query.filter(Project.published == True, Project.github_url != "").count()
    tech_count = Technology.query.count()
    return {
        "total": total,
        "featured": featured,
        "with_demo": with_demo,
        "with_github": with_github,
        "technologies": tech_count,
    }


@main_bp.route("/")
def index():
    projects = Project.query.filter_by(published=True).order_by(Project.display_order, Project.id).all()
    categories = Category.query.all()
    stats = get_stats()
    settings = {s.key: s.value for s in Setting.query.all()}
    return render_template("index.html", projects=projects, categories=categories, stats=stats, settings=settings)


@main_bp.route("/project/<slug>")
def project_detail(slug):
    project = Project.query.filter_by(slug=slug, published=True).first_or_404()
    related = (
        Project.query.filter(Project.category_id == project.category_id, Project.id != project.id, Project.published == True)
        .limit(3).all()
    )
    settings = {s.key: s.value for s in Setting.query.all()}
    return render_template("project_detail.html", project=project, related=related, settings=settings)


@main_bp.route("/contact", methods=["POST"])
@limiter.limit("5 per minute")
def contact_submit():
    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip()
    subject = request.form.get("subject", "").strip()
    body = request.form.get("message", "").strip()
    # honeypot spam field
    honeypot = request.form.get("website", "")

    errors = []
    if honeypot:
        return jsonify({"success": True})  # silently drop bot submissions
    if not name or len(name) > 120:
        errors.append("Please provide a valid name.")
    if not email or "@" not in email or len(email) > 200:
        errors.append("Please provide a valid email.")
    if not body or len(body) > 5000:
        errors.append("Please provide a message (max 5000 characters).")

    if errors:
        return jsonify({"success": False, "errors": errors}), 400

    msg = Message(name=name, email=email, subject=subject[:200], body=body)
    db.session.add(msg)
    db.session.commit()
    return jsonify({"success": True, "message": "Thanks — your message has been sent."})


@main_bp.route("/robots.txt")
def robots_txt():
    lines = ["User-agent: *", "Allow: /", f"Sitemap: {url_for('main.sitemap_xml', _external=True)}"]
    return Response("\n".join(lines), mimetype="text/plain")


@main_bp.route("/sitemap.xml")
def sitemap_xml():
    urls = [url_for("main.index", _external=True)]
    for p in Project.query.filter_by(published=True).all():
        urls.append(url_for("main.project_detail", slug=p.slug, _external=True))
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        xml.append(f"<url><loc>{u}</loc></url>")
    xml.append("</urlset>")
    return Response("\n".join(xml), mimetype="application/xml")
