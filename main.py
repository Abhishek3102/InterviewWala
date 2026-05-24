import os
import random
import cv2
import pyttsx3
import speech_recognition as sr
import pythoncom
from google import genai
from google.genai import types
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, Form, File, Depends, HTTPException, status, Header, BackgroundTasks
from fastapi.responses import StreamingResponse, JSONResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
import uuid
from collections import deque, Counter
import re
from typing import Optional
from datetime import datetime, timedelta

import jwt
from passlib.context import CryptContext

from pymongo import MongoClient
import cloudinary
import cloudinary.uploader
import cloudinary.api

from eye_movement import process_eye_movement
from head_pose import process_head_pose
from face_detection import detect_multiple_faces
from object_detection import detect_cheating_objects

load_dotenv()

# DB & Cloudinary
MONGO_URI = os.getenv("MONGODB_URI")
mongo_client = MongoClient(MONGO_URI)
db = mongo_client["ciphereye"]
users_collection = db["users"]
history_collection = db["interview_history"]

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

# Auth Configuration
SECRET_KEY = "ciphereye_super_secret"
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = users_collection.find_one({"email": email})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.post("/auth/register")
async def register(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    profile_image: Optional[UploadFile] = File(None)
):
    if users_collection.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    profile_image_url = ""
    if profile_image:
        temp_filename = f"temp_profile_{int(time.time())}.jpg"
        with open(temp_filename, "wb") as buffer:
            buffer.write(await profile_image.read())
        try:
            upload_result = cloudinary.uploader.upload(temp_filename, resource_type="image")
            profile_image_url = upload_result.get("secure_url")
            os.remove(temp_filename)
        except Exception as e:
            print(f"Cloudinary upload failed: {e}")
            if os.path.exists(temp_filename):
                os.remove(temp_filename)
    
    hashed_password = get_password_hash(password)
    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "profile_image_url": profile_image_url,
        "created_at": datetime.utcnow()
    })
    return {"message": "User created successfully"}

@app.post("/auth/login")
def login(user: UserLogin):
    db_user = users_collection.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token_expires = timedelta(minutes=1440)
    expire = datetime.utcnow() + access_token_expires
    to_encode = {"sub": user.email, "exp": expire}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return {
        "access_token": encoded_jwt, 
        "token_type": "bearer", 
        "name": db_user["name"],
        "profile_image_url": db_user.get("profile_image_url", "")
    }


# Interview Globals
class CheatingMonitor:
    def __init__(self):
        # 3 FPS * 6 seconds = 18 frames. We use 20 to be safe.
        self.history = deque(maxlen=20)
        self.frame_count = 0
        
        self.current_alerts = []
        
        # Persist object and face alerts across the % 5 skipped frames
        self.last_faces = 1
        self.last_objects = []

    def update(self, gaze, head, faces, objects):
        self.frame_count += 1
        
        if self.frame_count % 5 == 0:
            self.last_faces = faces
            self.last_objects = objects
        else:
            faces = self.last_faces
            objects = self.last_objects

        if gaze == "Looking Center":
            gaze = "Looking at Screen"
            
        self.history.append({
            "gaze": gaze,
            "head": head,
            "faces": faces,
            "objects": objects
        })
        
        self.current_alerts = []
        
        # Need at least 10 frames to start judging
        if len(self.history) < 10:
            return

        # 1. Head Pose 6-second rule (tolerates jitter)
        head_counts = Counter(h["head"] for h in self.history)
        most_common_head, h_count = head_counts.most_common(1)[0]
        if most_common_head not in ["Looking at Screen", "Face Not Detected"] and h_count >= len(self.history) * 0.7:
            self.current_alerts.append(f"Sustained Head Movement ({most_common_head})")
            
        # 2. Gaze 6-second rule (tolerates jitter)
        gaze_counts = Counter(h["gaze"] for h in self.history)
        most_common_gaze, g_count = gaze_counts.most_common(1)[0]
        if most_common_gaze not in ["Looking at Screen", "Face Not Detected"] and g_count >= len(self.history) * 0.7:
            self.current_alerts.append(f"Sustained Gaze ({most_common_gaze})")
            
        # 3. Missing Face Rule
        missing_face_count = sum(1 for h in self.history if h["head"] == "Face Not Detected")
        if missing_face_count >= len(self.history) * 0.7:
            self.current_alerts.append("Face Not Detected for >6s")
            
        # 4. Multiple Faces
        face_counts = [h["faces"] for h in self.history]
        if sum(1 for f in face_counts if f > 1) > len(self.history) * 0.5:
            self.current_alerts.append("Multiple Faces Detected")
            
        # 5. Cheating Objects (Persist instantly if seen recently)
        all_objects = [obj for h in list(self.history)[-5:] for obj in h["objects"]]
        if all_objects:
            self.current_alerts.extend(list(set(all_objects)))

    def get_alerts(self):
        alerts = list(set(self.current_alerts))
        print(f"DEBUG: frame_count={self.frame_count}, history_len={len(self.history)}, alerts={alerts}")
        return alerts

    def check_for_cheating(self):
        return list(set(self.current_alerts))

monitor = CheatingMonitor()
cap = None
interview_started = False
warning_counter = 0
interview_response = ""
client = None

interview_description = """
You are an AI Interview Assistant designed to conduct technical interviews for software engineering roles. You should ask clear, concise, and relevant questions, adapting dynamically to the candidate's responses. You assess the candidate's technical skills, problem-solving abilities, and communication skills. You provide insightful feedback and evaluate their overall performance.

CRITICAL INSTRUCTION: You MUST format all your responses as raw, plain text only. Do NOT use any Markdown formatting, bolding, italics, asterisks (*), hashtags (#), or lists. Use simple line breaks for spacing.
"""
model = "gemini-flash-lite-latest"
generate_content_config = types.GenerateContentConfig(
    temperature=0.7, top_p=0.95, top_k=64, max_output_tokens=1024, response_mime_type="text/plain"
)
interview_topics = [
    "Tell me about a time you faced a challenging technical problem at work.",
    "Describe your experience with software design patterns.",
    "How do you approach testing and debugging your code?",
    "Explain your understanding of version control systems like Git."
]

def speak_text(text):
    pythoncom.CoInitialize()
    engine = pyttsx3.init()
    filename = f"output_{uuid.uuid4().hex}.mp3"
    engine.save_to_file(text, filename)
    engine.runAndWait()
    with open(filename, "rb") as f:
        audio_data = f.read()
    return audio_data, filename

def upload_ai_audio_background(filename: str, document_id):
    try:
        upload_result = cloudinary.uploader.upload(filename, resource_type="video")
        ai_audio_url = upload_result.get("secure_url")
        history_collection.update_one({"_id": document_id}, {"$set": {"ai_audio_url": ai_audio_url}})
    except Exception as e:
        print(f"Failed to upload AI audio: {e}")
    finally:
        if os.path.exists(filename):
            os.remove(filename)

def generate_interview(initial_question=None):
    global interview_response, client
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key: return None, None
    if not client: client = genai.Client(api_key=api_key)

    prompt_text = f"You are an AI Interview Assistant. Ask a question related to: {initial_question}\n\n{interview_description}"
    contents = [types.Content(role="user", parts=[types.Part.from_text(text=prompt_text)])]
    response_stream = client.models.generate_content_stream(model=model, contents=contents, config=generate_content_config)
    response_text = "".join(chunk.text for chunk in response_stream if chunk.text)
    response_text = re.sub(r'[*#]', '', response_text)
    interview_response = response_text
    _, filename = speak_text(interview_response)
    return response_text, filename

@app.post("/start_interview")
def start_interview(background_tasks: BackgroundTasks, authorization: str = Header(None)):
    user = get_current_user(authorization) # Ensure auth
    global interview_started, warning_counter
        
    interview_started = True
    warning_counter = 0

    question, audio_filename = generate_interview(random.choice(interview_topics))
    session_id = str(uuid.uuid4())
    
    # Save initial question to history
    result = history_collection.insert_one({
        "session_id": session_id,
        "user_email": user["email"],
        "question": question,
        "user_text": "",
        "user_audio_url": "",
        "ai_audio_url": "",
        "timestamp": datetime.utcnow()
    })

    if audio_filename:
        background_tasks.add_task(upload_ai_audio_background, audio_filename, result.inserted_id)
    
    return {"question": question, "session_id": session_id}

def get_audio_response(audio_file):
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_file) as source:
            audio = recognizer.record(source)
        return recognizer.recognize_google(audio)
    except:
        return "Could not understand audio."

def upload_user_audio_background(temp_filename: str, session_id: str, document_id):
    try:
        upload_result = cloudinary.uploader.upload(temp_filename, resource_type="video")
        user_audio_url = upload_result.get("secure_url")
        history_collection.update_one({"_id": document_id}, {"$set": {"user_audio_url": user_audio_url}})
    except Exception as e:
        print(f"Failed to upload User audio: {e}")
    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

@app.post("/submit_response")
async def submit_response(
    background_tasks: BackgroundTasks,
    session_id: str = Form(...),
    text_response: Optional[str] = Form(None),
    audio_response: Optional[UploadFile] = File(None),
    authorization: str = Header(None)
):
    user = get_current_user(authorization)
    global cap, warning_counter, interview_response, client

    if not interview_started:
        raise HTTPException(status_code=400, detail="Interview not started")

    user_text = text_response if text_response else ""

    if user_text.lower() == "exit":
        if cap is not None:
            cap.release()
            cap = None
        return {"message": "Interview ended"}

    # Find the latest document for this session to update the user's answer
    latest_doc = history_collection.find_one({"session_id": session_id, "user_email": user["email"]}, sort=[("timestamp", -1)])
    if latest_doc:
        history_collection.update_one({"_id": latest_doc["_id"]}, {"$set": {"user_text": user_text}})
        if audio_response:
            temp_filename = f"temp_user_{uuid.uuid4().hex}.webm"
            with open(temp_filename, "wb") as buffer:
                buffer.write(await audio_response.read())
            background_tasks.add_task(upload_user_audio_background, temp_filename, session_id, latest_doc["_id"])

    # Check Cheating
    cheating_alerts = monitor.check_for_cheating()
    if len(cheating_alerts) > 0:
        warning_counter += 1
        if warning_counter >= 3:
            return {"message": "Cheating detected too many times. Interview terminated."}

    follow_up_prompt = f"Previous Question: {interview_response}\nCandidate's Response: {user_text}\n\n{interview_description}\nGenerate a relevant follow-up interview question."
    contents = [types.Content(role="user", parts=[types.Part.from_text(text=follow_up_prompt)])]
    response_stream = client.models.generate_content_stream(model=model, contents=contents, config=generate_content_config)
    follow_up_response_text = "".join(chunk.text for chunk in response_stream if chunk.text)

    if follow_up_response_text:
        interview_response = re.sub(r'[*#]', '', follow_up_response_text)
        _, audio_filename = speak_text(interview_response)
        
        # Save new question to history
        result = history_collection.insert_one({
            "session_id": session_id,
            "user_email": user["email"],
            "question": interview_response,
            "user_text": "",
            "user_audio_url": "",
            "ai_audio_url": "",
            "timestamp": datetime.utcnow()
        })
        
        if audio_filename:
            background_tasks.add_task(upload_ai_audio_background, audio_filename, result.inserted_id)

        return {"question": interview_response, "alerts": cheating_alerts, "user_text": user_text}
    else:
        raise HTTPException(status_code=500, detail="Failed to generate follow-up question")

from fastapi import WebSocket, WebSocketDisconnect
import base64
import numpy as np

@app.websocket("/ws/video")
async def websocket_video(websocket: WebSocket):
    await websocket.accept()
    global monitor
    try:
        while True:
            data = await websocket.receive_text()
            if not data:
                continue
                
            # Decode base64 to image
            encoded_data = data.split(',')[1] if ',' in data else data
            nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if frame is None:
                continue

            try:
                frame, gaze_direction = process_eye_movement(frame)
                frame, head_direction = process_head_pose(frame)
                
                face_count = 0
                object_alerts = []
                if monitor.frame_count % 5 == 0:
                     frame, face_count = detect_multiple_faces(frame)
                     frame, object_alerts = detect_cheating_objects(frame)
            except Exception as e:
                print(f"Frame processing error: {e}")
                gaze_direction = "Looking at Screen"
                head_direction = "Looking at Screen"
                face_count = 1
                object_alerts = []

            monitor.update(gaze_direction, head_direction, face_count, object_alerts)
            
            # Encode frame back to base64 for frontend display
            ret, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 70])
            out_base64 = base64.b64encode(buffer).decode('utf-8')
            
            alerts = monitor.get_alerts()
            
            await websocket.send_json({
                "image": "data:image/jpeg;base64," + out_base64,
                "alerts": alerts
            })
    except WebSocketDisconnect:
        print("Video WebSocket disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")

@app.get("/audio")
def get_audio():
    audio_data, filename = speak_text(interview_response)
    if os.path.exists(filename):
        os.remove(filename)
    return Response(content=audio_data, media_type="audio/mpeg")

@app.get("/history")
def get_history(authorization: str = Header(None)):
    user = get_current_user(authorization)
    
    # Find all interactions for this user
    cursor = history_collection.find({"user_email": user["email"]}).sort("timestamp", -1)
    
    # Group by session_id
    sessions = {}
    for doc in cursor:
        sess_id = doc.get("session_id", "legacy")
        if sess_id not in sessions:
            sessions[sess_id] = {
                "session_id": sess_id,
                "timestamp": doc["timestamp"].isoformat(),
                "date": doc["timestamp"].strftime("%Y-%m-%d"),
                "interactions": []
            }
        
        sessions[sess_id]["interactions"].append({
            "question": doc.get("question", ""),
            "user_text": doc.get("user_text", ""),
            "ai_audio_url": doc.get("ai_audio_url", ""),
            "user_audio_url": doc.get("user_audio_url", doc.get("audio_url", "")), # Fallback for old schema
            "timestamp": doc["timestamp"].isoformat()
        })
    
    # Sort interactions chronologically within each session
    for sess_id in sessions:
        sessions[sess_id]["interactions"].reverse()
        
    return list(sessions.values())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5000)
