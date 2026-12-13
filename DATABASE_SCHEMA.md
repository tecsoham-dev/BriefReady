# BriefReady Database Schema

## Database Name
briefready

## Collections

### 1. users

Stores developer accounts.

#### Fields
- _id (ObjectId)
- name (String)
- email (String, unique)
- password_hash (String)
- is_demo (Boolean)
- created_at (Date)
- updated_at (Date)

---

### 2. briefs

Stores AI-generated project analyses.

#### Fields
- _id (ObjectId)
- developer_id (ObjectId)
- project_title (String)
- client_name (String)
- original_request (String)
- project_overview (String)
- confirmed (Array)
- unclear (Array)
- missing (Array)
- deliverables (Array)
- clarification_questions (Array)
- status (String)
- demo_key (String)
- created_at (Date)
- updated_at (Date)

---

### 3. client_reviews

Stores client feedback on generated briefs.

#### Fields
- _id (ObjectId)
- project_id (ObjectId)
- developer_id (ObjectId)
- client_name (String)
- token_hash (String)
- answers (Array<Object>)
- corrections (Array<Object>)
- comments (String)
- status (String: pending | submitted | expired)
- created_at (Date)
- expires_at (Date)
- submitted_at (Date)

---

## Database Driver

PyMongo

## Backend Framework

FastAPI

## Data Validation

Pydantic

## Relationships

## Relationships

- One developer can have multiple projects (`users` → `briefs`).
- Each project belongs to one developer.
- One project can have multiple client reviews (`briefs` → `client_reviews`).
- Demo projects use the existing `developer_id` relationship to associate them with the demo user.

---

## Notes

- Use the existing **briefs** collection.
- Do not store plain-text passwords.
- Store `developer_id` as a MongoDB `ObjectId`.
- Use timezone-aware timestamps (`datetime.now(timezone.utc)`).
- Use the `MONGODB_URI` environment variable for the database connection.
- `is_demo` identifies the built-in demo account.
- `demo_key` uniquely identifies seeded demo projects and prevents duplicate demo data.
- Demo data is created by the backend seeding script; do not manually create duplicate demo users or projects.