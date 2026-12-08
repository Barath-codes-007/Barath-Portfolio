import os
from app import db
from app.models import AdminUser, Category, Technology, Project, Setting

DEFAULT_CATEGORIES = ["Python", "Web", "JavaScript", "Games", "Tools", "Other"]

DEFAULT_TECHS = [
    "Python", "JavaScript", "HTML", "CSS", "Flask", "SQLite", "SQL",
    "PostgreSQL", "Pandas", "Chart.js", "Three.js", "Git", "GitHub",
]

DEMO_PROJECTS = [
    dict(
        name="Expense Tracker", slug="expense-tracker", category="Python",
        short_description="A command-line and web tool for tracking personal expenses and spending trends.",
        full_description="Track income and expenses, categorize spending, and visualize trends over time. Built to explore data persistence and reporting in Python.",
        technologies=["Python", "SQLite", "Pandas"],
        github_url="", demo_url="", icon="wallet", featured=True,
    ),
    dict(
        name="Rubik's Cube Pro", slug="rubiks-cube-pro", category="Games",
        short_description="An interactive 3D Rubik's Cube simulator playable in the browser.",
        full_description="A fully interactive, animated 3D Rubik's Cube built for the web, exploring 3D transforms and interaction design.",
        technologies=["JavaScript", "Three.js", "HTML", "CSS"],
        github_url="", demo_url="", icon="box", featured=True,
    ),
    dict(
        name="Pi Generator", slug="pi-generator", category="Python",
        short_description="Generates digits of Pi to arbitrary precision using Python.",
        full_description="A Python tool that computes digits of Pi to a user-specified precision, exploring numerical algorithms and performance.",
        technologies=["Python"],
        github_url="", demo_url="", icon="infinity", featured=False,
    ),
    dict(
        name="Book Price Tracker", slug="book-price-tracker", category="Python",
        short_description="Tracks book prices across sources and alerts on price drops.",
        full_description="A web app that monitors book prices and notifies users of drops, exploring scraping, scheduling, and Flask web apps.",
        technologies=["Python", "Flask", "SQLite"],
        github_url="", demo_url="https://book-price-tracker-t8wx.onrender.com", icon="book", featured=True,
    ),
    dict(
        name="EchoLink Messenger", slug="echolink-messenger", category="Web",
        short_description="A real-time messaging web application.",
        full_description="A real-time chat application exploring websockets, live updates, and multi-user web architecture.",
        technologies=["Python", "Flask", "JavaScript"],
        github_url="", demo_url="https://echolink-messenger.onrender.com", icon="message-circle", featured=True,
    ),
    dict(
        name="Interactive Code Curtain", slug="interactive-code-curtain", category="JavaScript",
        short_description="A creative, animated code-themed visual experience in the browser.",
        full_description="A visual, interactive front-end experiment exploring animation and creative coding techniques in JavaScript.",
        technologies=["JavaScript", "HTML", "CSS"],
        github_url="https://barath-codes-007.github.io/Interactive-Code-Curtain/",
        demo_url="https://barath-codes-007.github.io/Interactive-Code-Curtain/", icon="terminal", featured=False,
    ),
    dict(
        name="Cosmic Strike", slug="cosmic-strike", category="Games",
        short_description="A browser-based arcade space shooter game.",
        full_description="An arcade-style space shooter built for the browser, exploring game loops, collision detection, and canvas rendering.",
        technologies=["JavaScript", "HTML", "CSS"],
        github_url="https://barath-codes-007.github.io/Cosmic-Strike/",
        demo_url="https://barath-codes-007.github.io/Cosmic-Strike/", icon="rocket", featured=True,
    ),
]

DEFAULT_SETTINGS = {
    "site_title": "Barath | Python Developer & Web Developer",
    "site_description": "I build practical software, interactive web experiences, and tools while continuously exploring new technologies.",
    "contact_email": "barathcode007@gmail.com",
    "github_url": "https://github.com/Barath-codes-007",
    "linkedin_url": "",
    "instagram_url": "",
    "youtube_url": "",
    "hero_text": "I build practical software, interactive web experiences, and tools while continuously exploring new technologies.",
    "footer_text": "Built with Python & Flask.",
}


def seed_if_empty():
    if Category.query.count() == 0:
        for name in DEFAULT_CATEGORIES:
            db.session.add(Category(name=name, slug=name.lower().replace(" ", "-")))
        db.session.commit()

    if Technology.query.count() == 0:
        for name in DEFAULT_TECHS:
            db.session.add(Technology(name=name))
        db.session.commit()

    if Project.query.count() == 0:
        cat_map = {c.name: c for c in Category.query.all()}
        tech_map = {t.name: t for t in Technology.query.all()}
        for i, p in enumerate(DEMO_PROJECTS):
            proj = Project(
                name=p["name"], slug=p["slug"],
                short_description=p["short_description"],
                full_description=p["full_description"],
                category=cat_map.get(p["category"]),
                github_url=p["github_url"], demo_url=p["demo_url"],
                icon=p["icon"], featured=p["featured"], published=True,
                display_order=i,
            )
            proj.technologies = [tech_map[t] for t in p["technologies"] if t in tech_map]
            db.session.add(proj)
        db.session.commit()

    for key, value in DEFAULT_SETTINGS.items():
        if Setting.query.get(key) is None:
            db.session.add(Setting(key=key, value=value))
    db.session.commit()

    if AdminUser.query.count() == 0:
        password = os.environ.get("ADMIN_PASSWORD")
        if password:
            admin = AdminUser(username="admin")
            admin.set_password(password)
            db.session.add(admin)
            db.session.commit()
        # If ADMIN_PASSWORD isn't set, no admin user is created.
        # The app remains fully usable as a public site; /admin/login
        # will explain that ADMIN_PASSWORD must be set to enable the CMS.
