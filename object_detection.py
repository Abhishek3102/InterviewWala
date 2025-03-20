from ultralytics import YOLO
import cv2

# Load YOLO model
model = YOLO("yolov8n.pt")  # Load pre-trained YOLOv8 nano model

# Define restricted objects
RESTRICTED_OBJECTS = {"cell phone", "book", "smartwatch", "tablet"}

def detect_cheating_objects(frame):
    results = model.predict(source=frame, save=False, show=False)
    
    cheating_alerts = []
    for result in results:
        for box in result.boxes:
            label = result.names[int(box.cls[0])]
            if label in RESTRICTED_OBJECTS:
                cheating_alerts.append(f"Cheating Object Detected: {label}")

    return frame, cheating_alerts
