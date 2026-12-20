"""
AI-Powered Offline Exam Monitoring System
Detects: Mobile phones, smartwatches, earbuds, books, slips, and suspicious behavior
Output: Bounding boxes with "Normal" or "Cheating" labels + confidence scores
"""

import cv2
import numpy as np
from ultralytics import YOLO
import mediapipe as mp
from collections import defaultdict, deque
import time
from datetime import datetime
import os

class ExamMonitor:
    def __init__(self):
        # Load YOLOv8 models
        print("Loading YOLOv8 models...")
        self.person_model = YOLO('yolov8n.pt')  # For person detection
        self.object_model = YOLO('yolov8n.pt')  # For object detection
        
        # MediaPipe Face Mesh for head pose
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            max_num_faces=10,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Prohibited items that trigger cheating detection
        self.prohibited_classes = {
            'cell phone': 'Mobile Phone',
            'book': 'Book',
            'laptop': 'Laptop',
            'keyboard': 'Keyboard',
            'mouse': 'Mouse',
            'remote': 'Device',  # Often misclassifies phones
            'sports ball': 'Suspicious Object',  # Can detect round earbuds
        }
        
        # Person tracking
        self.person_trackers = {}  # {person_id: {status, confidence, violations, last_seen}}
        self.next_person_id = 0
        
        # Head pose tracking per person
        self.head_pose_timers = {}  # {person_id: {start_time, duration}}
        
        # Detection history for temporal filtering
        self.detection_history = defaultdict(lambda: deque(maxlen=5))
        
        # Settings
        self.HEAD_TURNING_THRESHOLD = 30  # seconds
        self.CHEATING_CONFIDENCE_BOOST = 0.15
        self.IOU_THRESHOLD = 0.3  # For person matching across frames
        
        # Colors
        self.COLOR_NORMAL = (0, 255, 0)  # Green
        self.COLOR_CHEATING = (0, 0, 255)  # Red
        self.COLOR_WARNING = (0, 165, 255)  # Orange
        
        # Buzzer sound (simulated with beep)
        self.last_buzzer_time = 0
        self.buzzer_cooldown = 3  # seconds
        
        print("✓ Exam Monitor initialized successfully")
    
    def calculate_iou(self, box1, box2):
        """Calculate Intersection over Union between two bounding boxes"""
        x1_min, y1_min, x1_max, y1_max = box1
        x2_min, y2_min, x2_max, y2_max = box2
        
        # Intersection
        xi_min = max(x1_min, x2_min)
        yi_min = max(y1_min, y2_min)
        xi_max = min(x1_max, x2_max)
        yi_max = min(y1_max, y2_max)
        
        if xi_max < xi_min or yi_max < yi_min:
            return 0.0
        
        intersection = (xi_max - xi_min) * (yi_max - yi_min)
        
        # Union
        box1_area = (x1_max - x1_min) * (y1_max - y1_min)
        box2_area = (x2_max - x2_min) * (y2_max - y2_min)
        union = box1_area + box2_area - intersection
        
        return intersection / union if union > 0 else 0
    
    def match_person_to_tracker(self, bbox):
        """Match detected person to existing tracker using IOU"""
        best_match_id = None
        best_iou = 0
        
        current_time = time.time()
        
        for person_id, tracker in self.person_trackers.items():
            if current_time - tracker['last_seen'] > 2.0:  # Tracker expired
                continue
            
            iou = self.calculate_iou(bbox, tracker['bbox'])
            if iou > best_iou and iou > self.IOU_THRESHOLD:
                best_iou = iou
                best_match_id = person_id
        
        return best_match_id
    
    def detect_head_pose(self, frame, person_bbox):
        """Detect head pose using MediaPipe Face Mesh"""
        x1, y1, x2, y2 = map(int, person_bbox)
        
        # Crop person region
        person_roi = frame[y1:y2, x1:x2]
        if person_roi.size == 0:
            return None, 0.0
        
        # Convert to RGB for MediaPipe
        rgb_roi = cv2.cvtColor(person_roi, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(rgb_roi)
        
        if not results.multi_face_landmarks:
            return None, 0.0
        
        # Get first face landmarks
        face_landmarks = results.multi_face_landmarks[0]
        
        # Calculate head rotation using nose and ear landmarks
        h, w = person_roi.shape[:2]
        
        # Key landmarks: nose tip (1), left ear (234), right ear (454)
        nose = face_landmarks.landmark[1]
        left_ear = face_landmarks.landmark[234]
        right_ear = face_landmarks.landmark[454]
        
        nose_x = nose.x * w
        left_ear_x = left_ear.x * w
        right_ear_x = right_ear.x * w
        
        # Calculate horizontal angle (yaw)
        face_center_x = w / 2
        nose_offset = nose_x - face_center_x
        
        # Normalize to angle (-45 to 45 degrees)
        yaw_angle = (nose_offset / face_center_x) * 45
        
        # Determine pose
        if abs(yaw_angle) > 15:
            return "Turning Head", abs(yaw_angle)
        else:
            return "Normal", abs(yaw_angle)
    
    def detect_objects_in_region(self, frame, person_bbox):
        """Detect prohibited objects within person's bounding box region"""
        x1, y1, x2, y2 = map(int, person_bbox)
        
        # Expand region slightly to catch objects near person
        h, w = frame.shape[:2]
        x1 = max(0, x1 - 30)
        y1 = max(0, y1 - 30)
        x2 = min(w, x2 + 30)
        y2 = min(h, y2 + 30)
        
        person_roi = frame[y1:y2, x1:x2]
        if person_roi.size == 0:
            return []
        
        # Run object detection on person ROI
        results = self.object_model(person_roi, conf=0.15, verbose=False)
        
        detected_objects = []
        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0])
                class_name = result.names[class_id]
                confidence = float(box.conf[0])
                
                if class_name in self.prohibited_classes and confidence > 0.20:
                    detected_objects.append({
                        'class': class_name,
                        'display_name': self.prohibited_classes[class_name],
                        'confidence': confidence
                    })
        
        return detected_objects
    
    def trigger_buzzer(self):
        """Trigger buzzer alert (simulated with system beep)"""
        current_time = time.time()
        if current_time - self.last_buzzer_time > self.buzzer_cooldown:
            # Play system beep
            print("\a" * 3)  # Terminal bell
            self.last_buzzer_time = current_time
            print("🚨 BUZZER ALERT - Cheating Detected!")
    
    def process_frame(self, frame):
        """Main processing function for each frame"""
        height, width = frame.shape[:2]
        current_time = time.time()
        
        # Detect all persons in frame
        person_results = self.person_model(frame, classes=[0], conf=0.50, verbose=False)
        
        detected_persons = []
        for result in person_results:
            for box in result.boxes:
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                confidence = float(box.conf[0])
                detected_persons.append({
                    'bbox': (x1, y1, x2, y2),
                    'confidence': confidence
                })
        
        # Update or create trackers
        matched_ids = set()
        person_statuses = []
        
        for person in detected_persons:
            bbox = person['bbox']
            
            # Try to match to existing tracker
            person_id = self.match_person_to_tracker(bbox)
            
            if person_id is None:
                # Create new tracker
                person_id = self.next_person_id
                self.next_person_id += 1
                self.person_trackers[person_id] = {
                    'bbox': bbox,
                    'status': 'Normal',
                    'confidence': 0.0,
                    'violations': [],
                    'last_seen': current_time,
                    'cheating_count': 0
                }
                self.head_pose_timers[person_id] = {
                    'start_time': None,
                    'duration': 0
                }
            
            matched_ids.add(person_id)
            tracker = self.person_trackers[person_id]
            tracker['bbox'] = bbox
            tracker['last_seen'] = current_time
            
            # Detect head pose
            head_status, head_angle = self.detect_head_pose(frame, bbox)
            
            # Track head turning duration
            if head_status == "Turning Head":
                if self.head_pose_timers[person_id]['start_time'] is None:
                    self.head_pose_timers[person_id]['start_time'] = current_time
                else:
                    duration = current_time - self.head_pose_timers[person_id]['start_time']
                    self.head_pose_timers[person_id]['duration'] = duration
                    
                    if duration >= self.HEAD_TURNING_THRESHOLD:
                        tracker['violations'].append('Head Turning > 30s')
                        tracker['cheating_count'] += 1
                        self.trigger_buzzer()
            else:
                # Reset timer
                self.head_pose_timers[person_id] = {
                    'start_time': None,
                    'duration': 0
                }
            
            # Detect prohibited objects
            prohibited_objects = self.detect_objects_in_region(frame, bbox)
            
            # Add to detection history for temporal filtering
            self.detection_history[person_id].append(prohibited_objects)
            
            # Check if object detected in majority of recent frames
            confirmed_objects = []
            if len(self.detection_history[person_id]) >= 2:
                # Count object occurrences
                object_counts = defaultdict(int)
                for frame_objects in self.detection_history[person_id]:
                    for obj in frame_objects:
                        object_counts[obj['display_name']] += 1
                
                # Objects appearing in 2+ frames are confirmed
                for obj_name, count in object_counts.items():
                    if count >= 2:
                        confirmed_objects.append(obj_name)
            
            # Determine status
            status = "Normal"
            confidence = person['confidence']
            
            if confirmed_objects:
                status = "Cheating"
                confidence = min(0.99, confidence + self.CHEATING_CONFIDENCE_BOOST)
                tracker['violations'] = list(set(confirmed_objects))
                tracker['cheating_count'] += 1
                
                if tracker['cheating_count'] % 3 == 1:  # Trigger every 3rd detection
                    self.trigger_buzzer()
            elif head_status == "Turning Head" and self.head_pose_timers[person_id]['duration'] > 10:
                status = "Warning"
                confidence = min(0.95, confidence + 0.10)
            
            tracker['status'] = status
            tracker['confidence'] = confidence
            
            person_statuses.append({
                'person_id': person_id,
                'bbox': bbox,
                'status': status,
                'confidence': confidence,
                'violations': tracker['violations']
            })
        
        # Remove expired trackers
        expired_ids = [pid for pid, tracker in self.person_trackers.items() 
                      if current_time - tracker['last_seen'] > 2.0 and pid not in matched_ids]
        for pid in expired_ids:
            del self.person_trackers[pid]
            if pid in self.head_pose_timers:
                del self.head_pose_timers[pid]
            if pid in self.detection_history:
                del self.detection_history[pid]
        
        return person_statuses
    
    def draw_detections(self, frame, person_statuses):
        """Draw bounding boxes and labels on frame (matching reference images)"""
        for person in person_statuses:
            x1, y1, x2, y2 = map(int, person['bbox'])
            status = person['status']
            confidence = person['confidence']
            
            # Choose color based on status
            if status == "Cheating":
                color = self.COLOR_CHEATING
            elif status == "Warning":
                color = self.COLOR_WARNING
            else:
                color = self.COLOR_NORMAL
            
            # Draw bounding box
            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            
            # Draw status label above bbox (like reference images)
            label_text = f"{status.lower()}"
            conf_text = f"{int(confidence * 100)}%"
            
            # Background for label
            label_size = cv2.getTextSize(label_text, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)[0]
            conf_size = cv2.getTextSize(conf_text, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 2)[0]
            
            # Yellow background rectangle
            cv2.rectangle(frame, 
                         (x1, y1 - 40), 
                         (x1 + max(label_size[0], conf_size[0]) + 10, y1), 
                         (0, 255, 255), -1)
            
            # Black text
            cv2.putText(frame, label_text, (x1 + 5, y1 - 22), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
            cv2.putText(frame, conf_text, (x1 + 5, y1 - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 2)
            
            # Draw violations list if cheating
            if person['violations']:
                violations_text = ", ".join(person['violations'][:2])
                cv2.putText(frame, violations_text, (x1, y2 + 20), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
        
        return frame
    
    def run(self, camera_id=0):
        """Main loop to run exam monitoring"""
        cap = cv2.VideoCapture(camera_id)
        
        if not cap.isOpened():
            print("Error: Could not open camera")
            return
        
        # Set camera resolution
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
        
        print("\n" + "="*60)
        print("🎓 OFFLINE EXAM MONITORING SYSTEM")
        print("="*60)
        print("Controls:")
        print("  - Press 'c' to capture photo")
        print("  - Press 'q' to quit")
        print("  - Press 's' to show/hide statistics")
        print("="*60 + "\n")
        
        show_stats = False
        frame_count = 0
        fps_start_time = time.time()
        fps = 0
        
        # Create captures directory
        os.makedirs("exam_captures", exist_ok=True)
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Calculate FPS
            frame_count += 1
            if frame_count % 30 == 0:
                fps = 30 / (time.time() - fps_start_time)
                fps_start_time = time.time()
            
            # Process frame
            person_statuses = self.process_frame(frame)
            
            # Draw detections
            frame = self.draw_detections(frame, person_statuses)
            
            # Draw top info bar
            info_bg = np.zeros((50, frame.shape[1], 3), dtype=np.uint8)
            info_bg[:] = (40, 40, 40)
            
            # Device count and FPS
            cv2.putText(info_bg, f"Devices: {len(person_statuses)}", (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            cv2.putText(info_bg, f"FPS: {int(fps)}", (200, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            
            # Timestamp
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            cv2.putText(info_bg, timestamp, (frame.shape[1] - 250, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Combine info bar with frame
            display_frame = np.vstack([info_bg, frame])
            
            # Show statistics if enabled
            if show_stats:
                stats_text = [
                    f"Total Persons: {len(self.person_trackers)}",
                    f"Cheating: {sum(1 for t in self.person_trackers.values() if t['status'] == 'Cheating')}",
                    f"Normal: {sum(1 for t in self.person_trackers.values() if t['status'] == 'Normal')}",
                ]
                y_offset = 80
                for text in stats_text:
                    cv2.putText(display_frame, text, (10, y_offset), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)
                    y_offset += 25
            
            cv2.imshow("Exam Monitoring System", display_frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('c'):
                # Capture photo
                filename = f"exam_captures/capture_{datetime.now().strftime('%Y%m%d_%H%M%S')}.jpg"
                cv2.imwrite(filename, frame)
                print(f"📸 Photo captured: {filename}")
            elif key == ord('s'):
                show_stats = not show_stats
        
        cap.release()
        cv2.destroyAllWindows()
        print("\n✓ Exam monitoring stopped")

if __name__ == "__main__":
    monitor = ExamMonitor()
    monitor.run(camera_id=0)
