import cv2
import numpy as np
import mediapipe as mp

# Direct imports for Linux robust compatibility
import mediapipe.python.solutions.face_mesh as mp_face_mesh
face_mesh = mp_face_mesh.FaceMesh(min_detection_confidence=0.5, min_tracking_confidence=0.5, static_image_mode=False, max_num_faces=1)

def process_head_pose(frame):
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = face_mesh.process(rgb_frame)
    head_direction = "Face Not Detected"
    
    if results.multi_face_landmarks:
        head_direction = "Looking at Screen"
        for face_landmarks in results.multi_face_landmarks:
            h, w, _ = frame.shape
            
            # Extract key points
            nose_x = face_landmarks.landmark[1].x * w
            nose_y = face_landmarks.landmark[1].y * h
            left_eye_x = face_landmarks.landmark[33].x * w
            right_eye_x = face_landmarks.landmark[263].x * w
            chin_y = face_landmarks.landmark[152].y * h
            eye_y = (face_landmarks.landmark[33].y * h + face_landmarks.landmark[263].y * h) / 2
            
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
