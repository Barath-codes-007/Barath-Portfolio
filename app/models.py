from datetime import datetime
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

project_technologies = db.Table(
    "project_technologies",
    db.Column("project_id", db.Integer, db.ForeignKey("projects.id"), primary_key=True),
    db.Column("technology_id", db.Integer, db.ForeignKey("technologies.id"), primary_key=True),
)


class AdminUser(UserMixin, db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Category(db.Model):
    __tablename__ = "categories"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    projects = db.relationship("Project", backref="category", lazy=True)


class Technology(db.Model):
    __tablename__ = "technologies"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)


class Project(db.Model):
    __tablename__ = "projects"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    slug = db.Column(db.String(140), unique=True, nullable=False)
    short_description = db.Column(db.String(300), nullable=False)
    full_description = db.Column(db.Text, default="")
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=True)
    image_url = db.Column(db.String(500), default="")
    icon = db.Column(db.String(50), default="code")
    github_url = db.Column(db.String(500), default="")
    demo_url = db.Column(db.String(500), default="")
    docs_url = db.Column(db.String(500), default="")
    year = db.Column(db.Integer, default=lambda: datetime.utcnow().year)
    featured = db.Column(db.Boolean, default=False)
    published = db.Column(db.Boolean, default=True)
    display_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    technologies = db.relationship(
        "Technology", secondary=project_technologies, backref="projects", lazy="subquery"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "short_description": self.short_description,
            "full_description": self.full_description,
            "category": self.category.name if self.category else None,
            "technologies": [t.name for t in self.technologies],
            "image_url": self.image_url,
            "icon": self.icon,
            "github_url": self.github_url,
            "demo_url": self.demo_url,
            "docs_url": self.docs_url,
            "year": self.year,
            "featured": self.featured,
            "published": self.published,
            "display_order": self.display_order,
        }


class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(200), nullable=False)
    subject = db.Column(db.String(200), default="")
    body = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default="unread")  # unread, read, archived
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Setting(db.Model):
    __tablename__ = "settings"
    key = db.Column(db.String(100), primary_key=True)
    value = db.Column(db.Text, default="")

    @staticmethod
    def get(key, default=""):
        row = Setting.query.get(key)
        return row.value if row else default

    @staticmethod
    def set(key, value):
        row = Setting.query.get(key)
        if row:
            row.value = value
        else:
            db.session.add(Setting(key=key, value=value))
