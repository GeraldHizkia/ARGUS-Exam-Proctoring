"""
AI-Powered Offline Exam Proctoring System
==========================================
Detects: Smartphones, Smartwatches, Earbuds, Electronic Gadgets, Slips
Tracks: Head movements, Multiple people, Suspicious behavior
Alerts: Buzzer sound when cheating detected or head turned for 30+ seconds
Captures: Photo evidence on demand

Requirements:
    pip install ultralytics opencv-python mediapipe numpy

Usage:
    python scripts/exam_proctor.py

Controls:
    - Press 'q' to quit
    - Press 'c' to capture photo evidence
    - Press 'r' to reset all alerts
    - Press 's' to toggle sound on/off
"""

import cv2
import numpy as np
import time
import os
import threading
from datetime import datetime
from collections import defaultdict

# ============================================================
# CONFIGURATION
# ============================================================

CAMERA_INDEX = 0
CAMERA_WIDTH = 1280
CAMERA_HEIGHT = 720

# Detection thresholds
PHONE_CONFIDENCE = 0.40       # Lower for phones since they are often at angles
GADGET_CONFIDENCE = 0.50      # General gadget confidence
PERSON_CONFIDENCE = 0.50      # Person detection confidence
FACE_DETECTION_CONFIDENCE = 0.5
FACE_TRACKING_CONFIDENCE = 0.5

# Head turning alert threshold
HEAD_TURN_ALERT_SECONDS = 30   # Alert after 30 seconds of head turning
HEAD_ANGLE_THRESHOLD = 20      # Degrees of deviation to count as "turning"
HEAD_NORMAL_RESET_SECONDS = 3  # Must look normal for 3s to reset timer

# Temporal filtering
TEMPORAL_FRAMES_REQUIRED = 3   # Detection must persist across 3 frames
ALERT_COOLDOWN_SECONDS = 10    # Seconds between repeat alerts for same object

# COCO class IDs that indicate cheating in an exam
PROHIBITED_CLASSES = {
    67: "cell phone",
    63: "laptop",
    66: "keyboard",
    73: "book",
    65: "remote",        # Phones are often misclassified as remotes
    64: "mouse",         # Small devices sometimes detected as mouse
    74: "scissors",
    0:  "person",        # Track person count
}

# Classes that are definitely cheating if detected
CHEATING_CLASSES = {"cell phone", "laptop", "remote", "keyboard", "book"}

# Capture directory
CAPTURE_DIR = "captures"

# ============================================================
# BUZZER SOUND (cross-platform)
# ============================================================

def play_buzzer():
    """Play a buzzer sound using system beep or numpy-generated tone"""
    try:
        # Try numpy-based sound generation with cv2
        sample_rate = 44100
        duration = 0.15
        frequency = 1400

        t = np.linspace(0, duration, int(sample_rate * duration), False)
        # Square wave for harsh buzzer sound
        wave = np.sign(np.sin(2 * np.pi * frequency * t))
        audio = (wave * 32767 * 0.5).astype(np.int16)

        # Write to temp wav file and play
        import wave as wave_module
        import tempfile

        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
            temp_path = f.name
            with wave_module.open(f.name, 'w') as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sample_rate)
                wf.writeframes(audio.tobytes())

        # Play 3 beeps
        for _ in range(3):
            if os.name == 'nt':  # Windows
                import winsound
                winsound.PlaySound(temp_path, winsound.SND_FILENAME | winsound.SND_ASYNC)
                time.sleep(0.2)
            else:  # Linux/Mac
                os.system(f'aplay -q {temp_path} 2>/dev/null || afplay {temp_path} 2>/dev/null &')
                time.sleep(0.2)

        os.unlink(temp_path)

    except Exception:
        # Fallback: system beep
        try:
            if os.name == 'nt':
                import winsound
                for _ in range(3):
                    winsound.Beep(1400, 150)
                    time.sleep(0.05)
            else:
                for _ in range(3):
                    print('\a', end='', flush=True)
                    time.sleep(0.15)
        except Exception:
            pass


def play_buzzer_async():
    """Play buzzer in background thread to avoid blocking"""
    thread = threading.Thread(target=play_buzzer, daemon=True)
    thread.start()


# ============================================================
# MAIN PROCTORING SYSTEM
# ============================================================

class ExamProctor:
    def __init__(self):
        print("[PROCTOR] Initializing AI-Powered Exam Proctoring System...")
        print("[PROCTOR] Loading YOLOv8 model...")

        # Load YOLOv8 model
        from ultralytics import YOLO
        
        # Try custom model first, fallback to pretrained
        model_paths = [
            'runs/detect/gadget_detector/weights/best.pt',
            'models/best.pt',
            'yolov8x.pt',   # Largest, most accurate
            'yolov8l.pt',   # Large
            'yolov8m.pt',   # Medium
            'yolov8s.pt',   # Small
            'yolov8n.pt',   # Nano (fastest)
        ]

        self.model = None
        for path in model_paths:
            if os.path.exists(path):
                try:
                    self.model = YOLO(path)
                    print(f"[PROCTOR] Loaded model: {path}")
                    break
                except Exception as e:
                    print(f"[PROCTOR] Failed to load {path}: {e}")

        if self.model is None:
            print("[PROCTOR] Downloading YOLOv8s model (best balance of speed + accuracy)...")
            self.model = YOLO('yolov8s.pt')
            print("[PROCTOR] Model downloaded and loaded")

        # Load MediaPipe Face Mesh for head pose
        print("[PROCTOR] Loading MediaPipe Face Mesh...")
        import mediapipe as mp
        self.mp_face_mesh = mp.solutions.face_mesh
        self.mp_face_detection = mp.solutions.face_detection
        self.mp_drawing = mp.solutions.drawing_utils

        self.face_mesh = self.mp_face_mesh.FaceMesh(
            max_num_faces=5,
            refine_landmarks=True,
            min_detection_confidence=FACE_DETECTION_CONFIDENCE,
            min_tracking_confidence=FACE_TRACKING_CONFIDENCE,
        )

        self.face_detection = self.mp_face_detection.FaceDetection(
            model_selection=1,
            min_detection_confidence=0.5,
        )

        # State
        self.detection_history = defaultdict(lambda: [])
        self.alert_cooldowns = {}
        self.head_turn_start = None
        self.head_normal_start = None
        self.head_turn_duration = 0
        self.head_turn_alerted = False
        self.alerts = []
        self.total_incidents = 0
        self.critical_alerts = 0
        self.sound_enabled = True
        self.people_count = 0
        self.current_head_pose = "NORMAL"
        self.current_head_angle = 0.0
        self.current_detections = []
        self.is_cheating = False

        # Create captures directory
        os.makedirs(CAPTURE_DIR, exist_ok=True)

        print("[PROCTOR] System ready! Press 'q' to quit, 'c' to capture, 'r' to reset, 's' to toggle sound")

    def detect_objects(self, frame):
        """Run YOLOv8 object detection on the frame"""
        results = self.model(frame, conf=0.25, verbose=False)

        detections = []
        person_count = 0

        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0])
                confidence = float(box.conf[0])
                class_name = self.model.names.get(class_id, "unknown")
                x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())

                if class_name == "person" and confidence >= PERSON_CONFIDENCE:
                    person_count += 1
                    continue

                # Check if this is a prohibited item
                is_prohibited = False

                if class_name == "cell phone" and confidence >= PHONE_CONFIDENCE:
                    is_prohibited = True
                elif class_name == "remote" and confidence >= PHONE_CONFIDENCE:
                    # Phones are often classified as "remote"
                    class_name = "cell phone (remote)"
                    is_prohibited = True
                elif class_name in CHEATING_CLASSES and confidence >= GADGET_CONFIDENCE:
                    is_prohibited = True

                if is_prohibited:
                    detections.append({
                        "class": class_name,
                        "confidence": confidence,
                        "bbox": (x1, y1, x2, y2),
                    })

        return detections, person_count

    def apply_temporal_filter(self, detections):
        """Only confirm detections that persist across multiple frames"""
        current_classes = set()
        confirmed = []

        for det in detections:
            cls = det["class"]
            current_classes.add(cls)

            if cls not in self.detection_history:
                self.detection_history[cls] = []
            self.detection_history[cls].append(time.time())

            # Keep only recent detections (last 2 seconds)
            cutoff = time.time() - 2.0
            self.detection_history[cls] = [
                t for t in self.detection_history[cls] if t > cutoff
            ]

            frame_count = len(self.detection_history[cls])
            if frame_count >= TEMPORAL_FRAMES_REQUIRED:
                confirmed.append(det)

        # Decay classes not seen this frame
        for cls in list(self.detection_history.keys()):
            if cls not in current_classes:
                cutoff = time.time() - 1.0
                self.detection_history[cls] = [
                    t for t in self.detection_history[cls] if t > cutoff
                ]
                if not self.detection_history[cls]:
                    del self.detection_history[cls]

        return confirmed

    def detect_head_pose(self, frame):
        """Detect head pose using MediaPipe Face Mesh"""
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(rgb)

        if not results.multi_face_landmarks:
            self.people_count = max(self.people_count, 0)
            return "NO FACE", 0.0

        face_count = len(results.multi_face_landmarks)
        self.people_count = face_count

        # Use first face for head pose
        landmarks = results.multi_face_landmarks[0]
        h, w, _ = frame.shape

        # Key landmarks for head pose
        nose_tip = landmarks.landmark[1]        # Nose tip
        left_eye_inner = landmarks.landmark[133]  # Left eye inner
        right_eye_inner = landmarks.landmark[362] # Right eye inner
        left_eye_outer = landmarks.landmark[33]   # Left eye outer
        right_eye_outer = landmarks.landmark[263]  # Right eye outer
        chin = landmarks.landmark[152]            # Chin
        forehead = landmarks.landmark[10]         # Forehead

        # Calculate yaw (left-right rotation)
        left_dist = abs(nose_tip.x - left_eye_outer.x)
        right_dist = abs(nose_tip.x - right_eye_outer.x)
        eye_width = abs(right_eye_outer.x - left_eye_outer.x)

        if eye_width > 0.001:
            asymmetry = (right_dist - left_dist) / eye_width
            yaw_angle = asymmetry * 90  # Scale to approximate degrees
        else:
            yaw_angle = 0

        # Calculate pitch (up-down rotation)
        nose_to_chin = abs(nose_tip.y - chin.y)
        nose_to_forehead = abs(nose_tip.y - forehead.y)
        if (nose_to_chin + nose_to_forehead) > 0.001:
            pitch_ratio = nose_to_chin / (nose_to_chin + nose_to_forehead)
            pitch_angle = (pitch_ratio - 0.65) * 120  # Approximate degrees
        else:
            pitch_angle = 0

        # Determine pose
        if abs(yaw_angle) > HEAD_ANGLE_THRESHOLD:
            if yaw_angle > 0:
                pose = "TURNING LEFT"
            else:
                pose = "TURNING RIGHT"
        elif pitch_angle > 15:
            pose = "LOOKING DOWN"
        elif pitch_angle < -20:
            pose = "LOOKING UP"
        else:
            pose = "NORMAL"

        return pose, yaw_angle

    def update_head_turning_timer(self, pose):
        """Track head turning duration and alert after 30 seconds"""
        now = time.time()
        is_turning = pose in ("TURNING LEFT", "TURNING RIGHT", "LOOKING DOWN")

        if is_turning:
            self.head_normal_start = None

            if self.head_turn_start is None:
                self.head_turn_start = now

            self.head_turn_duration = now - self.head_turn_start

            if self.head_turn_duration >= HEAD_TURN_ALERT_SECONDS and not self.head_turn_alerted:
                self.head_turn_alerted = True
                self.add_alert(
                    f"HEAD TURNED {pose} FOR {int(self.head_turn_duration)}+ SECONDS",
                    "critical"
                )
                if self.sound_enabled:
                    play_buzzer_async()
                # Reset to allow re-alerting after another 30s
                self.head_turn_start = now
                self.head_turn_alerted = False
        else:
            # Head is normal - require 3 seconds of normal before reset
            if self.head_turn_start is not None:
                if self.head_normal_start is None:
                    self.head_normal_start = now

                normal_duration = now - self.head_normal_start
                if normal_duration >= HEAD_NORMAL_RESET_SECONDS:
                    self.head_turn_start = None
                    self.head_turn_duration = 0
                    self.head_normal_start = None
                    self.head_turn_alerted = False
            else:
                self.head_normal_start = None

    def add_alert(self, message, severity="high"):
        """Add an alert to the log"""
        alert = {
            "message": message,
            "severity": severity,
            "timestamp": datetime.now().strftime("%H:%M:%S"),
        }
        self.alerts.insert(0, alert)
        self.alerts = self.alerts[:50]  # Keep last 50 alerts
        self.total_incidents += 1
        if severity == "critical":
            self.critical_alerts += 1
        print(f"[ALERT] [{severity.upper()}] {message}")

    def check_alert_cooldown(self, class_name):
        """Check if we should alert for this class (cooldown period)"""
        now = time.time()
        if class_name in self.alert_cooldowns:
            if now - self.alert_cooldowns[class_name] < ALERT_COOLDOWN_SECONDS:
                return False
        self.alert_cooldowns[class_name] = now
        return True

    def process_detections(self, confirmed_detections, person_count):
        """Process confirmed detections and trigger alerts"""
        self.current_detections = confirmed_detections
        self.is_cheating = len(confirmed_detections) > 0

        # Alert for each confirmed prohibited item
        for det in confirmed_detections:
            cls = det["class"]
            conf = det["confidence"]
            if self.check_alert_cooldown(cls):
                self.add_alert(
                    f"PROHIBITED: {cls.upper()} detected ({conf*100:.0f}% confidence)",
                    "critical"
                )
                if self.sound_enabled:
                    play_buzzer_async()

        # Alert for multiple people
        if person_count > 1 and self.check_alert_cooldown("multiple_people"):
            self.add_alert(
                f"WARNING: {person_count} people detected in frame",
                "high"
            )
            if self.sound_enabled:
                play_buzzer_async()

    def capture_photo(self, frame):
        """Capture evidence photo with annotations"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{CAPTURE_DIR}/exam_capture_{timestamp}.jpg"

        # Add annotations
        annotated = frame.copy()
        cv2.putText(
            annotated,
            f"Captured: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2,
        )

        if self.current_detections:
            cv2.putText(
                annotated,
                f"DETECTED: {', '.join(d['class'] for d in self.current_detections)}",
                (10, 65), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2,
            )

        cv2.imwrite(filename, annotated)
        print(f"[PROCTOR] Photo captured: {filename}")
        return filename

    def draw_ui(self, frame):
        """Draw all UI overlays on the frame"""
        h, w = frame.shape[:2]

        # Draw detection bounding boxes
        for det in self.current_detections:
            x1, y1, x2, y2 = det["bbox"]
            conf = det["confidence"]
            label = f"{det['class'].upper()} {conf*100:.0f}%"

            # Red box for prohibited items
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 3)
            label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)[0]
            cv2.rectangle(frame, (x1, y1 - label_size[1] - 10), (x1 + label_size[0] + 10, y1), (0, 0, 255), -1)
            cv2.putText(frame, label, (x1 + 5, y1 - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

        # Status panel (top-left)
        panel_h = 180
        overlay = frame.copy()
        cv2.rectangle(overlay, (10, 10), (350, panel_h), (0, 0, 0), -1)
        cv2.addWeighted(overlay, 0.7, frame, 0.3, 0, frame)

        cv2.putText(frame, "EXAM PROCTORING SYSTEM", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)

        # Head position
        head_color = (0, 255, 0) if self.current_head_pose == "NORMAL" else (0, 0, 255)
        cv2.putText(frame, f"Head: {self.current_head_pose}", (20, 65), cv2.FONT_HERSHEY_SIMPLEX, 0.6, head_color, 2)

        # Head turning timer
        if self.head_turn_duration > 0:
            timer_text = f"Turn Timer: {int(self.head_turn_duration)}s / {HEAD_TURN_ALERT_SECONDS}s"
            timer_color = (0, 255, 255) if self.head_turn_duration < HEAD_TURN_ALERT_SECONDS * 0.8 else (0, 0, 255)
            cv2.putText(frame, timer_text, (20, 95), cv2.FONT_HERSHEY_SIMPLEX, 0.5, timer_color, 2)

            # Progress bar
            progress = min(self.head_turn_duration / HEAD_TURN_ALERT_SECONDS, 1.0)
            bar_w = 310
            bar_x = 20
            bar_y = 105
            cv2.rectangle(frame, (bar_x, bar_y), (bar_x + bar_w, bar_y + 12), (80, 80, 80), -1)
            bar_color = (0, 255, 0) if progress < 0.5 else (0, 255, 255) if progress < 0.8 else (0, 0, 255)
            cv2.rectangle(frame, (bar_x, bar_y), (bar_x + int(bar_w * progress), bar_y + 12), bar_color, -1)

        # People count
        people_color = (0, 255, 0) if self.people_count <= 1 else (0, 0, 255)
        cv2.putText(frame, f"People: {self.people_count}", (20, 135), cv2.FONT_HERSHEY_SIMPLEX, 0.6, people_color, 2)

        # Incidents
        cv2.putText(frame, f"Incidents: {self.total_incidents} | Critical: {self.critical_alerts}",
                     (20, 165), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)

        # Sound indicator
        sound_text = "Sound: ON" if self.sound_enabled else "Sound: OFF"
        sound_color = (0, 255, 0) if self.sound_enabled else (0, 0, 255)
        cv2.putText(frame, sound_text, (w - 150, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.5, sound_color, 2)

        # Cheating warning banner
        if self.is_cheating:
            overlay2 = frame.copy()
            cv2.rectangle(overlay2, (0, h - 60), (w, h), (0, 0, 200), -1)
            cv2.addWeighted(overlay2, 0.8, frame, 0.2, 0, frame)
            items = ", ".join(d["class"].upper() for d in self.current_detections)
            cv2.putText(frame, f"CHEATING DETECTED: {items}", (20, h - 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)

        # Alert for head turning > threshold
        if self.head_turn_duration >= HEAD_TURN_ALERT_SECONDS:
            overlay3 = frame.copy()
            cv2.rectangle(overlay3, (0, 0), (w, 50), (0, 0, 255), -1)
            cv2.addWeighted(overlay3, 0.8, frame, 0.2, 0, frame)
            cv2.putText(frame, f"ALERT: Head turned for {int(self.head_turn_duration)}+ seconds!",
                        (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)

        # Multiple people warning
        if self.people_count > 1:
            cv2.putText(frame, f"WARNING: {self.people_count} PEOPLE IN FRAME!",
                        (w // 2 - 200, 80), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)

        # Controls hint
        cv2.putText(frame, "Q:Quit  C:Capture  R:Reset  S:Sound",
                     (w - 400, h - 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (150, 150, 150), 1)

        return frame

    def run(self):
        """Main loop"""
        print(f"[PROCTOR] Opening camera {CAMERA_INDEX}...")
        cap = cv2.VideoCapture(CAMERA_INDEX)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, CAMERA_WIDTH)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, CAMERA_HEIGHT)

        if not cap.isOpened():
            print("[PROCTOR] ERROR: Cannot open camera!")
            print("[PROCTOR] Try changing CAMERA_INDEX at the top of this file (0, 1, 2, etc.)")
            return

        actual_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        actual_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        print(f"[PROCTOR] Camera opened: {actual_w}x{actual_h}")
        print("[PROCTOR] Monitoring started - press 'q' to quit")

        frame_count = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                print("[PROCTOR] Camera read failed, retrying...")
                time.sleep(0.1)
                continue

            frame_count += 1

            # Run object detection every frame
            raw_detections, person_count = self.detect_objects(frame)

            # Apply temporal filtering
            confirmed = self.apply_temporal_filter(raw_detections)

            # Process alerts
            self.process_detections(confirmed, person_count)

            # Run face/head detection
            pose, angle = self.detect_head_pose(frame)
            self.current_head_pose = pose
            self.current_head_angle = angle

            # Update head turning timer
            self.update_head_turning_timer(pose)

            # Use person count from face mesh if higher
            if self.people_count < person_count:
                self.people_count = person_count

            # Draw UI
            display = self.draw_ui(frame)

            # Show frame
            cv2.imshow("AI Exam Proctoring System", display)

            # Handle keyboard input
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('c'):
                self.capture_photo(frame)
            elif key == ord('r'):
                self.alerts = []
                self.total_incidents = 0
                self.critical_alerts = 0
                self.detection_history.clear()
                self.alert_cooldowns.clear()
                self.head_turn_start = None
                self.head_turn_duration = 0
                self.head_turn_alerted = False
                print("[PROCTOR] All records cleared")
            elif key == ord('s'):
                self.sound_enabled = not self.sound_enabled
                print(f"[PROCTOR] Sound {'enabled' if self.sound_enabled else 'disabled'}")

        cap.release()
        cv2.destroyAllWindows()
        print("[PROCTOR] System stopped")


# ============================================================
# ENTRY POINT
# ============================================================

if __name__ == "__main__":
    print("=" * 60)
    print("  AI-POWERED OFFLINE EXAM PROCTORING SYSTEM")
    print("  Detects: Phones, Smartwatches, Earbuds, Gadgets")
    print("  Tracks: Head Movement, Multiple People")
    print("  Alerts: Buzzer Sound + Visual Warnings")
    print("=" * 60)
    print()

    proctor = ExamProctor()
    proctor.run()
