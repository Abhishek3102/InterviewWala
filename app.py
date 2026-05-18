import os
import random
import cv2
import pyttsx3
import speech_recognition as sr
from google import genai
from google.genai import types
from dotenv import load_dotenv
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from eye_movement import process_eye_movement
from head_pose import process_head_pose
from face_detection import detect_multiple_faces
from object_detection import detect_cheating_objects
import time
from collections import deque, Counter

class CheatingMonitor:
    def __init__(self):
        self.history = deque(maxlen=30)  # Store last ~1-2 seconds of data (assuming 15-30 FPS)
        self.frame_count = 0
        self.confirmed_alerts = []

    def update(self, gaze, head, faces, objects):
        self.frame_count += 1
        
        # Normalize "Looking Center" to "Looking at Screen" for consistency
        if gaze == "Looking Center":
            gaze = "Looking at Screen"
            
        self.history.append({
            "gaze": gaze,
            "head": head,
            "faces": faces,
            "objects": objects
        })

    def check_for_cheating(self):
        if len(self.history) < 10:
            return []

        alerts = []
        
        # Analyze Gaze
        gaze_counts = Counter(h["gaze"] for h in self.history)
        most_common_gaze, count = gaze_counts.most_common(1)[0]
        if most_common_gaze != "Looking at Screen" and count > len(self.history) * 0.6:
             alerts.append(f"Sustained Gaze Detected: {most_common_gaze}")

        # Analyze Head
        head_counts = Counter(h["head"] for h in self.history)
        most_common_head, count = head_counts.most_common(1)[0]
        if most_common_head != "Looking at Screen" and count > len(self.history) * 0.6:
             alerts.append(f"Sustained Head Movement: {most_common_head}")

        # Analyze Faces (Immediate alert if multiple faces persist)
        face_counts = [h["faces"] for h in self.history]
        if sum(1 for f in face_counts if f > 1) > len(self.history) * 0.5:
             alerts.append("Multiple Faces Detected persistently")

        # Analyze Objects (Immediate alert)
        all_objects = [obj for h in self.history for obj in h["objects"]]
        if all_objects:
            # Dedup objects
            unique_objects = list(set(all_objects))
            alerts.extend(unique_objects)

        return list(set(alerts))

monitor = CheatingMonitor()

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

cap = None
interview_started = False
warning_counter = 0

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
    "Explain your understanding of version control systems like Git.",
    "What are your preferred methods for collaborating with other developers?",
    "Describe a time you had to learn a new technology quickly.",
    "How do you stay up-to-date with advancements in software development?"
]

client = None
interview_response = ""


def generate_interview(initial_question=None):
    global interview_response
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None

    global client
    if not client:
        client = genai.Client(api_key=api_key)

    prompt_text = f"""
You are an AI Interview Assistant. Ask a question related to: {initial_question}

{interview_description}
"""

    contents = [types.Content(role="user", parts=[types.Part.from_text(text=prompt_text)])]
    response_stream = client.models.generate_content_stream(
        model=model, contents=contents, config=generate_content_config
    )
    response_text = "".join(chunk.text for chunk in response_stream if chunk.text)
    import re
    response_text = re.sub(r'[*#]', '', response_text)
    interview_response = response_text
    speak_text(interview_response)
    return response_text


@app.route("/start_interview", methods=["POST"])
def start_interview():
    global cap, interview_started, warning_counter
    if not interview_started:
        cap = cv2.VideoCapture(0)
        interview_started = True
        warning_counter = 0

    question = generate_interview(random.choice(interview_topics))
    return jsonify({"question": question})


@app.route("/submit_response", methods=["POST"])
def submit_response():
    global cap, warning_counter, interview_response

    if not interview_started:
        return jsonify({"error": "Interview has not started yet."})

    if 'audio_response' in request.files:
        audio_file = request.files['audio_response']
        # Save temp file
        temp_filename = "temp_audio"
        audio_file.save(temp_filename)
        
        # Convert to WAV using pydub
        try:
            from pydub import AudioSegment
            audio = AudioSegment.from_file(temp_filename)
            wav_filename = "temp_response.wav"
            audio.export(wav_filename, format="wav")
            user_response = get_audio_response(wav_filename)
            
            # Cleanup
            if os.path.exists(temp_filename):
                os.remove(temp_filename)
            if os.path.exists(wav_filename):
                os.remove(wav_filename)
                
        except Exception as e:
            print(f"Audio conversion error: {e}")
            return jsonify({"error": f"Audio processing failed: {str(e)}"}), 500

    elif 'text_response' in request.form:
        user_response = request.form['text_response']
    else:
        return jsonify({"error": "No response received."}), 400

    if not user_response:
        return jsonify({"error": "Empty response received."}), 400

    if user_response.lower() == "exit":
        if cap is not None:
            cap.release()
            cap = None
        return jsonify({"message": "Interview ended."})

    if cap is None:
        # Auto-restart camera if needed or return error
        # For robustness, let's try to restart it
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
             return jsonify({"error": "Camera is not initialized."}), 500

    ret, frame = cap.read()
    cheating_alerts = []

    if ret:
        # We rely on the continuous monitoring in generate_frames now.
        # But if the video feed isn't running (e.g. testing without UI), we might miss it.
        # For safety, we can trigger a quick check or just read the monitor.
        
        # Get alerts from the continuous monitor
        cheating_alerts = monitor.check_for_cheating()
        
        # If monitor is empty (video feed not running), fallback to single frame check (less robust but better than nothing)
        if not monitor.history:
             frame, gaze_direction = process_eye_movement(frame)
             frame, head_direction = process_head_pose(frame)
             frame, face_count = detect_multiple_faces(frame)
             frame, object_alerts = detect_cheating_objects(frame)
             
             if gaze_direction != "Looking at Screen" and gaze_direction != "Looking Center":
                 cheating_alerts.append(f"Gaze Detected: {gaze_direction}")
             if head_direction != "Looking at Screen":
                 cheating_alerts.append(f"Head Movement: {head_direction}")
             if face_count > 1:
                 cheating_alerts.append(f"Multiple Faces Detected: {face_count}")
             cheating_alerts.extend(object_alerts)

    if len(cheating_alerts) > 0:
        warning_counter += 1
        if warning_counter >= 3:
            return jsonify({"message": "Cheating detected too many times. Interview terminated."})

    follow_up_prompt = f"""
Previous Question: {interview_response}
Candidate's Response: {user_response}

{interview_description}

Generate a relevant follow-up interview question.
"""

    contents = [types.Content(role="user", parts=[types.Part.from_text(text=follow_up_prompt)])]
    response_stream = client.models.generate_content_stream(
        model=model, contents=contents, config=generate_content_config
    )
    follow_up_response_text = "".join(chunk.text for chunk in response_stream if chunk.text)

    if follow_up_response_text:
        import re
        interview_response = re.sub(r'[*#]', '', follow_up_response_text)
        speak_text(interview_response)
        return jsonify({"question": interview_response, "alerts": cheating_alerts, "user_text": user_response})
    else:
        return jsonify({"error": "Failed to generate follow-up question."}), 500
    
def generate_frames():
    while True:
        if cap is None or not cap.isOpened():
            time.sleep(0.1)
            continue

        try:
            success, frame = cap.read()
            if not success:
                time.sleep(0.1)
                continue
        except Exception as e:
            print(f"Camera read error: {e}")
            time.sleep(0.1)
            continue

        try:
            frame, gaze_direction = process_eye_movement(frame)
            frame, head_direction = process_head_pose(frame)
            
            # Run heavy detections less frequently (every 5 frames)
            face_count = 0
            object_alerts = []
            if monitor.frame_count % 5 == 0:
                 frame, face_count = detect_multiple_faces(frame)
                 frame, object_alerts = detect_cheating_objects(frame)
        except Exception as e:
            print(f"Detection error (continuing stream): {e}")
            gaze_direction = "Looking at Screen"
            head_direction = "Looking at Screen"
            face_count = 1
            object_alerts = []

        monitor.update(gaze_direction, head_direction, face_count, object_alerts)

        ret, buffer = cv2.imencode('.jpg', frame)
        frame = buffer.tobytes()

        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route("/video_feed")
def video_feed():
    if cap is None:
        return "Interview has not started yet."
    return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route("/audio")
def audio():
    audio_data = speak_text(interview_response)
    return audio_data, 200, {"Content-Type": "audio/mpeg"}


def speak_text(text):
    import pythoncom
    pythoncom.CoInitialize()
    engine = pyttsx3.init()
    engine.save_to_file(text, "output.mp3")
    engine.runAndWait()
    with open("output.mp3", "rb") as f:
        return f.read()


def get_audio_response(audio_file):
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_file) as source:
            audio = recognizer.record(source)
        return recognizer.recognize_google(audio)
    except sr.UnknownValueError:
        return "Could not understand audio."
    except sr.RequestError:
        return "Speech recognition service error."


if __name__ == "__main__":
    app.run(debug=True)
