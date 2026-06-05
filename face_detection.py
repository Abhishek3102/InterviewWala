import cv2
import mediapipe as mp

import threading

import mediapipe.python.solutions.face_detection as mp_face_detection
face_detection = mp_face_detection.FaceDetection(min_detection_confidence=0.5)
lock = threading.Lock()

def detect_multiple_faces(frame):
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    with lock:
        results = face_detection.process(rgb_frame)
    
    face_count = 0
    if results.detections:
        face_count = len(results.detections)
    
    return frame, face_count
