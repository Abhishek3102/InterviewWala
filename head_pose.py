import threading

import cv2
import numpy as np

import mediapipe.python.solutions.face_mesh as mp_face_mesh

# Single shared FaceMesh instance (refine_landmarks gives iris landmarks 468-477)
_face_mesh = mp_face_mesh.FaceMesh(
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6,
    static_image_mode=False,
    max_num_faces=1,
    refine_landmarks=True,
)
_lock = threading.Lock()

# 3D face model points (same geometry used by the reference dlib solution)
MODEL_POINTS = np.array([
    (0.0, 0.0, 0.0),          # Nose tip
    (0.0, -330.0, -65.0),     # Chin
    (-225.0, 170.0, -135.0),  # Left eye outer corner
    (225.0, 170.0, -135.0),   # Right eye outer corner
    (-150.0, -150.0, -125.0), # Left mouth corner
    (150.0, -150.0, -125.0),  # Right mouth corner
], dtype=np.float64)

# MediaPipe FaceMesh landmark indices
NOSE_TIP = 1
CHIN = 152
LEFT_EYE_OUTER = 33
RIGHT_EYE_OUTER = 263
MOUTH_LEFT = 61
MOUTH_RIGHT = 291

# Left eye (image left) landmarks
L_EYE_OUTER = 33
L_EYE_INNER = 133
L_EYE_TOP = 159
L_EYE_BOTTOM = 145
L_IRIS = 468

# Right eye (image right) landmarks
R_EYE_INNER = 362
R_EYE_OUTER = 263
R_EYE_TOP = 386
R_EYE_BOTTOM = 374
R_IRIS = 473

# Calibration: first frames are treated as neutral "looking at screen"
CALIBRATION_SAMPLES = 8

# Head pose thresholds in degrees (enter / exit for hysteresis)
YAW_ENTER, YAW_EXIT = 20.0, 13.0
PITCH_ENTER, PITCH_EXIT = 16.0, 11.0

# Eye gaze thresholds (deviation from calibrated neutral, fraction of eye size)
GAZE_H_ENTER, GAZE_H_EXIT = 0.15, 0.10
GAZE_V_ENTER, GAZE_V_EXIT = 0.18, 0.12

SMOOTHING_ALPHA = 0.5


class _FaceState:
    def __init__(self):
        self.reset()

    def reset(self):
        self.calibrating = True
        self.calib_angles = []
        self.calib_gaze = []
        self.baseline_angles = None
        self.baseline_gaze = None
        self.smooth_angles = None
        self.smooth_gaze = None
        self.prev_head = "Looking at Screen"
        self.prev_gaze = "Looking at Screen"


_state = _FaceState()
_state_lock = threading.Lock()


def reset_head_pose():
    """Start a new calibration (call when a new interview/stream begins)."""
    with _state_lock:
        _state.reset()


def _rotation_to_euler(rotation_vector):
    rotation_matrix, _ = cv2.Rodrigues(rotation_vector)
    sy = float(np.sqrt(rotation_matrix[0, 0] ** 2 + rotation_matrix[1, 0] ** 2))
    singular = sy < 1e-6
    if not singular:
        pitch = np.arctan2(rotation_matrix[2, 1], rotation_matrix[2, 2])
        yaw = np.arctan2(-rotation_matrix[2, 0], sy)
        roll = np.arctan2(rotation_matrix[1, 0], rotation_matrix[0, 0])
    else:
        pitch = np.arctan2(-rotation_matrix[1, 2], rotation_matrix[1, 1])
        yaw = np.arctan2(-rotation_matrix[2, 0], sy)
        roll = 0.0
    return float(np.degrees(pitch)), float(np.degrees(yaw)), float(np.degrees(roll))


def _head_angles(landmarks, w, h):
    image_points = np.array([
        (landmarks[NOSE_TIP].x * w, landmarks[NOSE_TIP].y * h),
        (landmarks[CHIN].x * w, landmarks[CHIN].y * h),
        (landmarks[LEFT_EYE_OUTER].x * w, landmarks[LEFT_EYE_OUTER].y * h),
        (landmarks[RIGHT_EYE_OUTER].x * w, landmarks[RIGHT_EYE_OUTER].y * h),
        (landmarks[MOUTH_LEFT].x * w, landmarks[MOUTH_LEFT].y * h),
        (landmarks[MOUTH_RIGHT].x * w, landmarks[MOUTH_RIGHT].y * h),
    ], dtype=np.float64)

    focal_length = float(w)
    camera_matrix = np.array([
        [focal_length, 0, w / 2.0],
        [0, focal_length, h / 2.0],
        [0, 0, 1],
    ], dtype=np.float64)
    dist_coeffs = np.zeros((4, 1), dtype=np.float64)

    success, rotation_vector, _ = cv2.solvePnP(
        MODEL_POINTS, image_points, camera_matrix, dist_coeffs,
        flags=cv2.SOLVEPNP_ITERATIVE,
    )
    if not success:
        return None
    return _rotation_to_euler(rotation_vector)


def _eye_ratio(landmarks, iris_idx, left_idx, right_idx, top_idx, bottom_idx, w, h):
    iris = landmarks[iris_idx]
    a = landmarks[left_idx]
    b = landmarks[right_idx]
    top = landmarks[top_idx]
    bottom = landmarks[bottom_idx]

    # Both eyes are treated in image coordinates (x increases to the right)
    x_left, x_right = sorted((a.x * w, b.x * w))
    if x_right - x_left < 4.0:
        return None
    top_y = min(top.y * h, bottom.y * h)
    bottom_y = max(top.y * h, bottom.y * h)
    if bottom_y - top_y < 3.0:
        return None  # Eye mostly closed / blink

    h_ratio = (iris.x * w - x_left) / (x_right - x_left)
    v_ratio = (iris.y * h - top_y) / (bottom_y - top_y)
    return float(h_ratio), float(v_ratio)


def _gaze_ratios(landmarks, w, h):
    left = _eye_ratio(landmarks, L_IRIS, L_EYE_OUTER, L_EYE_INNER, L_EYE_TOP, L_EYE_BOTTOM, w, h)
    right = _eye_ratio(landmarks, R_IRIS, R_EYE_OUTER, R_EYE_INNER, R_EYE_TOP, R_EYE_BOTTOM, w, h)
    if left is None or right is None:
        return None
    return ((left[0] + right[0]) / 2.0, (left[1] + right[1]) / 2.0)


def _smooth(previous, current):
    if previous is None:
        return current
    return tuple(
        SMOOTHING_ALPHA * c + (1.0 - SMOOTHING_ALPHA) * p
        for p, c in zip(previous, current)
    )


def _classify_axis(delta, enter, exit_thr, positive_label, negative_label, previous):
    if previous == positive_label and delta > exit_thr:
        return positive_label
    if previous == negative_label and delta < -exit_thr:
        return negative_label
    if delta > enter:
        return positive_label
    if delta < -enter:
        return negative_label
    return "Looking at Screen"


def analyze_face(frame):
    """Return (frame, head_direction, gaze_direction).

    Directions: "Looking at Screen", "Looking Left/Right/Up/Down",
    "Face Not Detected", or "Calibrating" during the first neutral frames.
    """
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    with _lock:
        results = _face_mesh.process(rgb)

    if not results.multi_face_landmarks:
        with _state_lock:
            _state.prev_head = "Looking at Screen"
            _state.prev_gaze = "Looking at Screen"
        return frame, "Face Not Detected", "Face Not Detected"

    h, w = frame.shape[:2]
    landmarks = results.multi_face_landmarks[0].landmark

    angles = _head_angles(landmarks, w, h)
    gaze = _gaze_ratios(landmarks, w, h)

    with _state_lock:
        # --- Calibration ---
        if _state.calibrating:
            if angles is not None:
                _state.calib_angles.append(angles)
            if gaze is not None:
                _state.calib_gaze.append(gaze)
            if (len(_state.calib_angles) >= CALIBRATION_SAMPLES
                    and len(_state.calib_gaze) >= CALIBRATION_SAMPLES):
                _state.baseline_angles = tuple(
                    float(v) for v in np.median(np.array(_state.calib_angles), axis=0)
                )
                _state.baseline_gaze = tuple(
                    float(v) for v in np.median(np.array(_state.calib_gaze), axis=0)
                )
                _state.smooth_angles = _state.baseline_angles
                _state.smooth_gaze = _state.baseline_gaze
                _state.calibrating = False
                _state.calib_angles = []
                _state.calib_gaze = []
                return frame, "Looking at Screen", "Looking at Screen"
            return frame, "Calibrating", "Calibrating"

        # --- Head pose (relative to calibrated neutral) ---
        if angles is not None:
            _state.smooth_angles = _smooth(_state.smooth_angles, angles)
            base_pitch, base_yaw, _ = _state.baseline_angles
            pitch, yaw, _ = _state.smooth_angles
            dyaw = yaw - base_yaw
            dpitch = pitch - base_pitch

            head = _classify_axis(dyaw, YAW_ENTER, YAW_EXIT, "Looking Right", "Looking Left", _state.prev_head)
            if head == "Looking at Screen":
                head = _classify_axis(dpitch, PITCH_ENTER, PITCH_EXIT, "Looking Up", "Looking Down", _state.prev_head)
            _state.prev_head = head
        else:
            head = "Looking at Screen"

        # --- Eye gaze (relative to calibrated neutral) ---
        if gaze is not None:
            _state.smooth_gaze = _smooth(_state.smooth_gaze, gaze)
            base_h, base_v = _state.baseline_gaze
            gh, gv = _state.smooth_gaze
            dh = gh - base_h
            dv = gv - base_v

            eye_gaze = _classify_axis(dh, GAZE_H_ENTER, GAZE_H_EXIT, "Looking Right", "Looking Left", _state.prev_gaze)
            if eye_gaze == "Looking at Screen":
                eye_gaze = _classify_axis(dv, GAZE_V_ENTER, GAZE_V_EXIT, "Looking Down", "Looking Up", _state.prev_gaze)
            _state.prev_gaze = eye_gaze
        else:
            eye_gaze = "Looking at Screen"

    return frame, head, eye_gaze


def process_head_pose(frame):
    """Backward-compatible wrapper: returns (frame, head_direction)."""
    frame, head_direction, _ = analyze_face(frame)
    return frame, head_direction


def process_eye_movement(frame):
    """Backward-compatible wrapper: returns (frame, gaze_direction)."""
    frame, _, gaze_direction = analyze_face(frame)
    return frame, gaze_direction
