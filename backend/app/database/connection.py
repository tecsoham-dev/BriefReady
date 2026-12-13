import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"
load_dotenv(ENV_FILE)

MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_URI = MONGODB_URI.strip() if MONGODB_URI else None

MONGODB_DATABASE = os.getenv(
    "MONGODB_DATABASE", "briefready"
).strip()

mongo_client = None
db = None

briefs_collection = None
users_collection = None
client_reviews_collection = None

if MONGODB_URI:
    try:
        mongo_client = MongoClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=5000,
            tz_aware=True
        )

        db = mongo_client[MONGODB_DATABASE]

        briefs_collection = db["briefs"]
        users_collection = db["users"]
        client_reviews_collection = db["client_reviews"]

        print("Shared MongoDB client configured successfully.")

    except Exception as error:
        print("MongoDB configuration error:", type(error).__name__)import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")

client = MongoClient(MONGODB_URI)

db = client["briefready"]

# Existing collection
briefs_collection = db["briefs"]

# Other collections
users_collection = db["users"]
client_reviews_collection = db["client_reviews"]