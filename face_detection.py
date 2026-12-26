import threading

import cv2
import mediapipe.python.solutions.face_detection as mp_face_detection

# model_selection=1 detects faces at a wider range (another person sitting further away)
_face_detection = mp_face_detection.FaceDetection(
    model_selection=1,
    min_detection_confidence=0.6,
)
_lock = threading.Lock()

# Ignore tiny/false detections (posters, photos, noise)
MIN_SCORE = 0.6
MIN_REL_WIDTH = 0.06
MIN_REL_HEIGHT = 0.08


def detect_multiple_faces(frame):
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    with _lock:
        results = _face_detection.process(rgb_frame)

    face_count = 0
    if results.detections:
        for detection in results.detections:
            score = detection.score[0] if detection.score else 0.0
            if score < MIN_SCORE:
                continue
            bbox = detection.location_data.relative_bounding_box
            if bbox.width < MIN_REL_WIDTH or bbox.height < MIN_REL_HEIGHT:
                continue
            face_count += 1

    return frame, face_count
