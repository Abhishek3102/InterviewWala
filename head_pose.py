import cv2
import dlib
import numpy as np

# Load face detector & landmarks predictor
detector = dlib.get_frontal_face_detector()
predictor = dlib.shape_predictor("model/shape_predictor_68_face_landmarks.dat")

def process_head_pose(frame):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = detector(gray)
    head_direction = "Face Not Detected" if len(faces) == 0 else "Looking at Screen"

    for face in faces:
        landmarks = predictor(gray, face)
        
        # Extract key points
        nose_x = landmarks.part(30).x
        left_eye_x = landmarks.part(36).x
        right_eye_x = landmarks.part(45).x
        
        nose_y = landmarks.part(30).y
        chin_y = landmarks.part(8).y
        eye_y = (landmarks.part(36).y + landmarks.part(45).y) / 2
        
        # Calculate bounding box dimensions
        face_width = right_eye_x - left_eye_x
        face_height = chin_y - eye_y
        
        if face_width == 0 or face_height == 0:
            continue
            
        # Left/Right detection based on nose position relative to eyes
        left_dist = nose_x - left_eye_x
        right_dist = right_eye_x - nose_x
        
        # Up/Down detection based on nose position relative to eyes and chin
        nose_dist_y = nose_y - eye_y
        
        if left_dist < face_width * 0.35:
            head_direction = "Looking Right"  # Mirrored
        elif right_dist < face_width * 0.35:
            head_direction = "Looking Left"   # Mirrored
        elif nose_dist_y < face_height * 0.35:
            head_direction = "Looking Up"
        elif nose_dist_y > face_height * 0.65:
            head_direction = "Looking Down"
        else:
            head_direction = "Looking at Screen"

    return frame, head_direction
