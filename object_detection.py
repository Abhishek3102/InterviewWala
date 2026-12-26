import os
import threading

from ultralytics import YOLO

_lock = threading.Lock()


def _load_model():
    # yolov8s gives better accuracy than yolov8n for phones / remotes / screens
    for path in ("model/yolov8s.pt", "yolov8s.pt", "yolov8n.pt", "model/yolov8n.pt"):
        if os.path.exists(path):
            try:
                return YOLO(path)
            except Exception:
                continue
    return YOLO("yolov8n.pt")


model = _load_model()

# COCO label -> (minimum confidence, alert message)
# Note: COCO has no "tablet" or "smartwatch" classes; tablets are usually
# detected as "cell phone" or "remote", and monitors/TVs as "tv".
RESTRICTED_OBJECTS = {
    "cell phone": (0.35, "Cell phone detected"),
    "remote": (0.40, "Remote control detected"),
    "laptop": (0.50, "Another screen (laptop) detected"),
    "tv": (0.50, "Another screen (monitor/TV) detected"),
    "book": (0.65, "Book detected"),
}


def detect_cheating_objects(frame):
    with _lock:
        results = model.predict(
            source=frame,
            conf=0.25,
            iou=0.55,
            imgsz=640,
            save=False,
            show=False,
            verbose=False,
        )

    alerts = []
    for result in results:
        for box in result.boxes:
            label = result.names[int(box.cls[0])]
            confidence = float(box.conf[0])
            rule = RESTRICTED_OBJECTS.get(label)
            if rule and confidence >= rule[0]:
                alerts.append(rule[1])

    return frame, sorted(set(alerts))
