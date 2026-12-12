"""Create the read-only BriefReady demo account and its sample projects.

Run from the backend directory with:
    python -m scripts.seed_demo_data

The script uses backend/.env for the MongoDB connection and prompts for the
demo password if DEMO_ACCOUNT_PASSWORD is not set in the shell environment.
It is safe to run more than once: it does not duplicate accounts or projects.
"""

import os
from getpass import getpass
from datetime import datetime, timezone

from pymongo.errors import DuplicateKeyError

from app.database.connection import (
    mongo_client,
    users_collection,
    briefs_collection,
)
from app.database.user_crud import create_user, get_user_by_email
from app.models.user import User
from app.security.auth import hash_password, verify_password


DEMO_NAME = "BriefReady Demo"
DEMO_EMAIL = "demo@briefready.app"


SAMPLE_PROJECTS = [
    {
        "demo_key": "ecommerce-website",
        "project_title": "E-commerce Website",
        "client_name": "Olivia Sharma",
        "original_request": (
            "I need an e-commerce website for my boutique skincare brand. "
            "Customers should be able to browse products by category, view "
            "product details and reviews, add items to a cart, and pay online "
            "using UPI or credit cards. I also need an admin area to manage "
            "products and orders. The site should work well on mobile. "
            "Please recommend a delivery integration and suggest a launch timeline."
        ),
        "project_overview": (
            "A responsive e-commerce store for a boutique skincare brand, "
            "including product discovery, cart and checkout, payment processing, "
            "and an administration area for catalogue and order management."
        ),
        "confirmed": [
            {
                "requirement": "Customers can browse products by category.",
                "evidence": "browse products by category",
            },
            {
                "requirement": "The site needs a cart and online checkout.",
                "evidence": "add items to a cart, and pay online",
            },
            {
                "requirement": "UPI and credit-card payments are required.",
                "evidence": "using UPI or credit cards",
            },
            {
                "requirement": "An admin area must manage products and orders.",
                "evidence": "an admin area to manage products and orders",
            },
            {
                "requirement": "The site must be mobile-friendly.",
                "evidence": "work well on mobile",
            },
        ],
        "unclear": [
            {
                "requirement": "Product reviews",
                "evidence": "view product details and reviews",
                "why_unclear": "The request does not say whether reviews need moderation or verified-purchase rules.",
            },
            {
                "requirement": "Delivery integration",
                "evidence": "recommend a delivery integration",
                "why_unclear": "The preferred courier, service area, and shipping-rate rules are not specified.",
            },
        ],
        "missing": [
            {
                "item": "Product catalogue size and product variants",
                "why_needed": "Needed to plan catalogue structure and admin workflows.",
            },
            {
                "item": "Shipping regions, rates, and return policy",
                "why_needed": "Needed to define checkout totals and post-purchase expectations.",
            },
            {
                "item": "Brand assets and website copy",
                "why_needed": "Needed to produce a consistent storefront experience.",
            },
        ],
        "deliverables": [
            "Responsive storefront and product catalogue",
            "Product detail and review pages",
            "Shopping cart and checkout",
            "UPI and credit-card payment integration",
            "Admin product and order management",
            "Mobile and browser testing",
        ],
        "clarification_questions": [
            {
                "question": "Which courier or delivery providers do you currently use?",
                "priority": "High",
            },
            {
                "question": "How many products and product variants should be included at launch?",
                "priority": "High",
            },
            {
                "question": "Should customers be able to submit reviews, and should those reviews require approval?",
                "priority": "Medium",
            },
        ],
        "status": "pending_client_review",
    },
    {
        "demo_key": "portfolio-website",
        "project_title": "Portfolio Website",
        "client_name": "Arjun Mehta",
        "original_request": (
            "I want a personal portfolio website for my product design work. "
            "It should include an about page, selected case studies, a gallery, "
            "my resume, and a contact form. The visual style should be minimal "
            "and accessible, with responsive layouts and good loading speed. "
            "I have supplied the copy, project images, and final case-study text."
        ),
        "project_overview": (
            "A minimal, accessible, responsive portfolio presenting the client's "
            "product design work through case studies, a gallery, resume, and contact form."
        ),
        "confirmed": [
            {
                "requirement": "An about page is required.",
                "evidence": "an about page",
            },
            {
                "requirement": "Selected case studies and a gallery are required.",
                "evidence": "selected case studies, a gallery",
            },
            {
                "requirement": "The site must include a resume and contact form.",
                "evidence": "my resume, and a contact form",
            },
            {
                "requirement": "The design must be minimal, accessible, and responsive.",
                "evidence": "minimal and accessible, with responsive layouts",
            },
        ],
        "unclear": [
            {
                "requirement": "Contact form delivery",
                "evidence": "a contact form",
                "why_unclear": "The destination email address and spam-protection preference are not specified.",
            },
        ],
        "missing": [
            {
                "item": "Contact form recipient email",
                "why_needed": "Needed to configure and test form submissions.",
            },
        ],
        "deliverables": [
            "Responsive portfolio website",
            "About and case-study pages",
            "Project gallery",
            "Resume section or download",
            "Accessible contact form",
            "Performance and accessibility checks",
        ],
        "clarification_questions": [
            {
                "question": "Which email address should receive contact form messages?",
                "priority": "Medium",
            },
        ],
        "status": "completed",
    },
    {
        "demo_key": "mobile-app-design",
        "project_title": "Mobile App Design",
        "client_name": "Riya Kapoor",
        "original_request": (
            "I need UX and UI designs for a habit-tracking mobile app. Users "
            "should create habits, set daily reminders, mark habits complete, "
            "and see weekly progress. Please prepare onboarding, dashboard, "
            "habit detail, and progress screens for iOS and Android. I am still "
            "deciding whether the app needs social sharing or subscription plans."
        ),
        "project_overview": (
            "A cross-platform habit-tracking app design covering onboarding, "
            "habit creation and completion, reminders, and weekly progress views."
        ),
        "confirmed": [
            {
                "requirement": "Users can create and track habits.",
                "evidence": "create habits",
            },
            {
                "requirement": "Users can set reminders and mark habits complete.",
                "evidence": "set daily reminders, mark habits complete",
            },
            {
                "requirement": "Weekly progress should be displayed.",
                "evidence": "see weekly progress",
            },
            {
                "requirement": "Designs are required for iOS and Android.",
                "evidence": "for iOS and Android",
            },
        ],
        "unclear": [
            {
                "requirement": "Social sharing",
                "evidence": "whether the app needs social sharing",
                "why_unclear": "The client has not decided whether this feature belongs in the initial release.",
            },
            {
                "requirement": "Subscription plans",
                "evidence": "or subscription plans",
                "why_unclear": "The monetization model and any premium feature boundaries are undecided.",
            },
        ],
        "missing": [
            {
                "item": "Target audience and accessibility needs",
                "why_needed": "Needed to guide interaction patterns and visual design decisions.",
            },
            {
                "item": "Brand guidelines and preferred visual direction",
                "why_needed": "Needed to create a consistent visual system.",
            },
            {
                "item": "Reminder scheduling rules and notification preferences",
                "why_needed": "Needed to design notification settings and user flows.",
            },
        ],
        "deliverables": [
            "User flows and information architecture",
            "Onboarding and dashboard designs",
            "Habit creation and detail screens",
            "Reminder settings and progress screens",
            "Reusable UI components and design system",
            "iOS and Android interaction prototypes",
        ],
        "clarification_questions": [
            {
                "question": "Who is the primary audience for the habit-tracking app?",
                "priority": "High",
            },
            {
                "question": "Should social sharing and subscriptions be included in the first release?",
                "priority": "Medium",
            },
            {
                "question": "What brand assets or visual references should the design follow?",
                "priority": "Medium",
            },
        ],
        "status": "draft",
    },
]


def get_or_create_demo_user(password: str):
    existing = get_user_by_email(DEMO_EMAIL)

    if existing:
        if not existing.get("is_demo", False):
            raise RuntimeError(
                "The demo email already belongs to an account not marked "
                "as demo. No account was changed. Please inspect it manually."
            )
        if not verify_password(password, existing["password_hash"]):
            raise RuntimeError(
                "A demo account already exists, but the supplied password "
                "does not match it. No password was changed."
            )
        return existing

    user = User(
        name=DEMO_NAME,
        email=DEMO_EMAIL,
        password_hash=hash_password(password),
        is_demo=True,
    )

    try:
        create_user(user)
    except DuplicateKeyError:
        # Handles two seed processes racing to create the same email.
        existing = get_user_by_email(DEMO_EMAIL)
        if not existing or not existing.get("is_demo", False):
            raise RuntimeError(
                "A non-demo account already uses the demo email."
            )
        if not verify_password(password, existing["password_hash"]):
            raise RuntimeError(
                "The concurrently-created demo account has a different password."
            )
        return existing

    return user.to_dict()


def seed_projects(user_id):
    briefs_collection.create_index(
        [("developer_id", 1), ("demo_key", 1)],
        unique=True,
        partialFilterExpression={"demo_key": {"$exists": True}},
    )

    for sample in SAMPLE_PROJECTS:
        demo_key = sample["demo_key"]
        existing = briefs_collection.find_one({
            "developer_id": user_id,
            "demo_key": demo_key,
        })
        if existing:
            continue

        now = datetime.now(timezone.utc)
        document = {
            **sample,
            "developer_id": user_id,
            "created_at": now,
            "updated_at": now,
        }

        try:
            briefs_collection.insert_one(document)
        except DuplicateKeyError:
            # A concurrent run inserted the same stable sample project.
            continue


def main():
    if mongo_client is None or users_collection is None or briefs_collection is None:
        raise RuntimeError(
            "MongoDB is not configured. Check backend/.env before running this script."
        )

    mongo_client.admin.command("ping")

    password = os.getenv("DEMO_ACCOUNT_PASSWORD")
    if not password:
        password = getpass("Enter the requested demo account password: ")

    if len(password) < 8:
        raise ValueError("The demo password must be at least 8 characters.")

    demo_user = get_or_create_demo_user(password)
    seed_projects(demo_user["_id"])

    print("Demo account is ready.")
    print("Email:", DEMO_EMAIL)
    print("User ID:", str(demo_user["_id"]))
    print("Projects seeded: 3")
    print("Project status drives frontend progress; no progress field was stored.")
    print("Demo account is read-only for authenticated write endpoints.")


if __name__ == "__main__":
    main()
