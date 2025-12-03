from collections import deque, Counter
import time

# Mock CheatingMonitor class (copy-pasted logic for testing)
class CheatingMonitor:
    def __init__(self):
        self.history = deque(maxlen=30)
        self.frame_count = 0

    def update(self, gaze, head, faces, objects):
        self.frame_count += 1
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

        # Analyze Faces
        face_counts = [h["faces"] for h in self.history]
        if sum(1 for f in face_counts if f > 1) > len(self.history) * 0.5:
             alerts.append("Multiple Faces Detected persistently")

        # Analyze Objects
        all_objects = [obj for h in self.history for obj in h["objects"]]
        if all_objects:
            unique_objects = list(set(all_objects))
            alerts.extend(unique_objects)

        return list(set(alerts))

def test_monitor():
    monitor = CheatingMonitor()
    
    print("Test 1: Normal Behavior")
    for _ in range(30):
        monitor.update("Looking at Screen", "Looking at Screen", 1, [])
    alerts = monitor.check_for_cheating()
    assert len(alerts) == 0, f"Expected no alerts, got {alerts}"
    print("PASS")

    print("Test 2: Brief Glance Away (5 frames)")
    for _ in range(5):
        monitor.update("Looking Left", "Looking Left", 1, [])
    for _ in range(25):
        monitor.update("Looking at Screen", "Looking at Screen", 1, [])
    alerts = monitor.check_for_cheating()
    assert len(alerts) == 0, f"Expected no alerts (brief glance), got {alerts}"
    print("PASS")

    print("Test 3: Sustained Glance Away (25 frames)")
    monitor = CheatingMonitor() # Reset
    for _ in range(25):
        monitor.update("Looking Left", "Looking Left", 1, [])
    for _ in range(5):
        monitor.update("Looking at Screen", "Looking at Screen", 1, [])
    alerts = monitor.check_for_cheating()
    assert "Sustained Gaze Detected: Looking Left" in alerts, f"Expected Gaze Alert, got {alerts}"
    assert "Sustained Head Movement: Looking Left" in alerts, f"Expected Head Alert, got {alerts}"
    print("PASS")

    print("Test 4: Multiple Faces (Persistent)")
    monitor = CheatingMonitor()
    for _ in range(20):
        monitor.update("Looking at Screen", "Looking at Screen", 2, [])
    alerts = monitor.check_for_cheating()
    assert "Multiple Faces Detected persistently" in alerts, f"Expected Multiple Faces Alert, got {alerts}"
    print("PASS")

    print("Test 5: Cheating Object")
    monitor = CheatingMonitor()
    for _ in range(10):
        monitor.update("Looking at Screen", "Looking at Screen", 1, ["cell phone"])
    alerts = monitor.check_for_cheating()
    assert "cell phone" in alerts, f"Expected Object Alert, got {alerts}"
    print("PASS")

if __name__ == "__main__":
    test_monitor()
