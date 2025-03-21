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

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

cap = None
interview_started = False
warning_counter = 0

interview_description = """
You are an AI Interview Assistant designed to conduct technical interviews for software engineering roles. You should ask clear, concise, and relevant questions, adapting dynamically to the candidate's responses. You assess the candidate's technical skills, problem-solving abilities, and communication skills. You provide insightful feedback and evaluate their overall performance.
"""

model = "gemini-1.5-pro"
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
        user_response = get_audio_response(audio_file)
    elif 'text_response' in request.form:
        user_response = request.form['text_response']
    else:
        return jsonify({"error": "No response received."}), 400

    if not user_response:
        return jsonify({"error": "Empty response received."}), 400

    if user_response.lower() == "exit":
        return jsonify({"message": "Interview ended."})

    if cap is None:
        return jsonify({"error": "Camera is not initialized."}), 500

    ret, frame = cap.read()
    cheating_alerts = []

    if ret:
        frame, gaze_direction = process_eye_movement(frame)
        frame, head_direction = process_head_pose(frame)
        frame, face_count = detect_multiple_faces(frame)
        frame, object_alerts = detect_cheating_objects(frame)

        if gaze_direction != "Looking at Screen":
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
        interview_response = follow_up_response_text
        speak_text(interview_response)
        return jsonify({"question": interview_response, "alerts": cheating_alerts, "user_text": user_response})
    else:
        return jsonify({"error": "Failed to generate follow-up question."}), 500
    
def generate_frames():
    while True:
        success, frame = cap.read()
        if not success:
            break

        frame, gaze_direction = process_eye_movement(frame)
        frame, head_direction = process_head_pose(frame)
        # multiple_faces = detect_multiple_faces(frame)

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
