import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "enterprise_knowledge")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is missing in .env file")

client = MongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=5000
)

database = client[DATABASE_NAME]

# Document collection
documents_collection = database["documents"]

# Chat history collection
chat_history_collection = database["chat_history"]


def test_connection():
    client.admin.command("ping")
    return True