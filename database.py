import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGODB_URI")

if not MONGO_URI:
    print("WARNING: MONGODB_URI not found in environment variables.")

client = None
db = None

try:
    if MONGO_URI:
        client = MongoClient(MONGO_URI)
        db = client.get_database("ciphereye")
        
        # Collections
        users_collection = db.get_collection("users")
        interviews_collection = db.get_collection("interviews")
        questions_collection = db.get_collection("questions")
        responses_collection = db.get_collection("responses")
        reports_collection = db.get_collection("reports")
        
        print("Successfully connected to MongoDB.")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
