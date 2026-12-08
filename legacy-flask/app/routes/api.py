from flask import Blueprint, jsonify, request
from flask_login import login_required
from app import db, csrf
from app.models import Project, Category

api_bp = Blueprint("api", __name__)


@api_bp.route("/projects")
def api_projects():
    category = request.args.get("category")
    search = request.args.get("q")
    featured_only = request.args.get("featured") == "true"

    query = Project.query.filter_by(published=True)
    if category and category != "all":
        query = query.join(Category).filter(Category.slug == category)
    if search:
        like = f"%{search}%"
        query = query.filter(Project.name.ilike(like) | Project.short_description.ilike(like))
    if featured_only:
        query = query.filter_by(featured=True)

    projects = query.order_by(Project.display_order, Project.id).all()
    return jsonify([p.to_dict() for p in projects])


@api_bp.route("/projects/<slug>")
def api_project_detail(slug):
    project = Project.query.filter_by(slug=slug, published=True).first()
    if not project:
        return jsonify({"error": "Project not found"}), 404
    return jsonify(project.to_dict())
