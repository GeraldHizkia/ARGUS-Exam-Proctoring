"""
YOLOv8 Detection Server for Cheating Detection System
Enhanced with head pose detection and accurate gadget detection
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from ultralytics import YOLO
import base64
from io import BytesIO
from PIL import Image
from collections import defaultdict
import time
import mediapipe as mp
import os

app = Flask(__name__)
CORS(app)

mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(
    max_num_faces=1,
    refine_landmarks=True,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)
classroom_face_mesh = mp_face_mesh.FaceMesh(
    max_num_faces=20,
    refine_landmarks=True,
    min_detection_confidence=0.45,
    min_tracking_confidence=0.45
)

try:
    # Try to load the high-accuracy trained model first
    model_paths = [
        'runs/detect/gadget_detector_ultra_high_accuracy/weights/best.pt',
        'runs/detect/gadget_detector_high_accuracy/weights/best.pt',
        'models/best.pt',
        'yolov8x.pt'  # Fallback to largest pretrained model
    ]
    
    model = None
    for model_path in model_paths:
        try:
            if os.path.exists(model_path):
                model = YOLO(model_path)
                print(f"[v0] Loaded high-accuracy model: {model_path}")
                break
        except:
            continue
    
    if model is None:
        model = YOLO('yolov8x.pt')
        print("[v0] Using YOLOv8x pretrained model (train custom model for better accuracy)")
        
except Exception as e:
    print(f"[v0] Error loading model: {e}")
    model = None

TARGET_CLASSES = {
    # For custom trained model
    0: 'mobile_phone',
    1: 'smartwatch',
    2: 'earbuds',
    3: 'tablet',
    4: 'laptop',
    
    # For COCO pretrained fallback
    67: 'cell phone',
    63: 'laptop',
}

CHEATING_CLASSES = ['mobile_phone', 'cell phone', 'smartwatch', 'earbuds', 'tablet', 'laptop']

detection_history = defaultdict(list)
HISTORY_SIZE = 5  # Increased to 5 frames for better confirmation

def detect_head_pose(frame):
    """
    Detect head pose and determine if person is looking straight or turning head
    
    Returns:
        dict with head_pose status and angles
    """
    try:
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = face_mesh.process(rgb_frame)
        
        if not results.multi_face_landmarks:
            return {
                'status': 'no_face_detected',
                'pose': 'unknown',
                'yaw': 0,
                'pitch': 0
            }
        
        face_landmarks = results.multi_face_landmarks[0]
        
        # Get key landmarks for head pose estimation
        h, w, _ = frame.shape
        
        # Nose tip
        nose = face_landmarks.landmark[1]
        nose_2d = (int(nose.x * w), int(nose.y * h))
        
        # Left and right eye corners
        left_eye = face_landmarks.landmark[33]
        right_eye = face_landmarks.landmark[263]
        
        # Calculate head yaw (left-right rotation)
        left_x = left_eye.x * w
        right_x = right_eye.x * w
        eye_center_x = (left_x + right_x) / 2
        
        # Calculate deviation from center
        center_x = w / 2
        deviation = (eye_center_x - center_x) / (w / 2)  # Normalized -1 to 1
        
        # Calculate yaw angle (approximate)
        yaw_angle = deviation * 45  # Scale to degrees
        
        # Calculate pitch (up-down rotation)
        nose_y = nose.y * h
        eye_y = (left_eye.y + right_eye.y) / 2 * h
        pitch_deviation = (nose_y - eye_y) / (h / 2)
        pitch_angle = pitch_deviation * 30
        
        # Determine head pose status
        if abs(yaw_angle) < 15 and abs(pitch_angle) < 15:
            pose_status = 'normal'
        elif abs(yaw_angle) > 25:
            pose_status = 'turning_head'
        elif abs(pitch_angle) > 20:
            pose_status = 'looking_down' if pitch_angle > 0 else 'looking_up'
        else:
            pose_status = 'slight_turn'
        
        return {
            'status': 'detected',
            'pose': pose_status,
            'yaw': float(yaw_angle),
            'pitch': float(pitch_angle),
            'is_suspicious': pose_status in ['turning_head', 'looking_down']
        }
        
    except Exception as e:
        print(f"[v0] Error detecting head pose: {e}")
        return {
            'status': 'error',
            'pose': 'unknown',
            'yaw': 0,
            'pitch': 0
        }

def preprocess_frame(frame_data):
    """Preprocess the incoming frame"""
    try:
        if isinstance(frame_data, str):
            frame_bytes = base64.b64decode(frame_data)
        else:
            frame_bytes = frame_data
            
        image = Image.open(BytesIO(frame_bytes))
        frame = np.array(image)
        
        if len(frame.shape) == 3 and frame.shape[2] == 3:
            frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
            
        return frame
    except Exception as e:
        print(f"[v0] Error preprocessing frame: {e}")
        return None

def detect_gadgets(frame, confidence_threshold=0.70):
    """
    Detect electronic gadgets with high accuracy
    Uses custom trained model optimized for gadget detection
    """
    if model is None:
        return []
    
    try:
        results = model(frame, conf=confidence_threshold, imgsz=1280, verbose=False)
        
        detections = []
        
        for result in results:
            boxes = result.boxes
            
            for box in boxes:
                class_id = int(box.cls[0])
                
                # Handle both custom model and COCO model class IDs
                if class_id in TARGET_CLASSES:
                    class_name = TARGET_CLASSES[class_id]
                elif class_id < len(model.names):
                    class_name = model.names[class_id]
                else:
                    continue
                
                # Only process if it's a cheating-related class
                if class_name.lower() not in [c.lower() for c in CHEATING_CLASSES]:
                    continue
                    
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = float(box.conf[0])
                
                min_conf = 0.65 if 'phone' in class_name.lower() else 0.70
                
                if confidence >= min_conf:
                    detection = {
                        'class': class_name,
                        'confidence': confidence,
                        'bbox': [int(x1), int(y1), int(x2 - x1), int(y2 - y1)],
                        'is_cheating': True
                    }
                    
                    detections.append(detection)
        
        return detections
        
    except Exception as e:
        print(f"[v0] Error during gadget detection: {e}")
        return []

def temporal_filtering(detections, frame_id):
    """
    Apply temporal filtering - detection must persist across multiple frames
    """
    detection_history[frame_id] = detections
    
    if len(detection_history) > HISTORY_SIZE:
        oldest_key = min(detection_history.keys())
        del detection_history[oldest_key]
    
    if len(detection_history) < 4:
        return []  # Need at least 4 frames to confirm
    
    confirmed_detections = []
    
    for detection in detections:
        confirmation_count = 0
        bbox = detection['bbox']
        
        for hist_detections in detection_history.values():
            for hist_det in hist_detections:
                if detection['class'] == hist_det['class']:
                    iou = calculate_iou(bbox, hist_det['bbox'])
                    if iou > 0.4:  # Stricter IoU threshold
                        confirmation_count += 1
                        break
        
        if confirmation_count >= 4 or detection['confidence'] > 0.90:
            confirmed_detections.append(detection)
    
    return confirmed_detections

def calculate_iou(box1, box2):
    """Calculate Intersection over Union between two boxes"""
    x1, y1, w1, h1 = box1
    x2, y2, w2, h2 = box2
    
    xi1 = max(x1, x2)
    yi1 = max(y1, y2)
    xi2 = min(x1 + w1, x2 + w2)
    yi2 = min(y1 + h1, y2 + h2)
    
    intersection = max(0, xi2 - xi1) * max(0, yi2 - yi1)
    
    area1 = w1 * h1
    area2 = w2 * h2
    union = area1 + area2 - intersection
    
    return intersection / union if union > 0 else 0

@app.route('/detect', methods=['POST'])
def detect():
    """API endpoint for comprehensive cheating detection"""
    try:
        if 'frame' not in request.files:
            return jsonify({'error': 'No frame provided'}), 400
            
        frame_file = request.files['frame']
        frame_bytes = frame_file.read()
        
        frame_id = request.form.get('frame_id', str(int(time.time() * 1000)))
        mode = request.form.get('mode', 'single')
        
        frame = preprocess_frame(frame_bytes)
        
        if frame is None:
            return jsonify({'error': 'Invalid frame data'}), 400
        
        head_pose = detect_head_pose(frame)
        if mode == 'classroom':
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            multi_results = classroom_face_mesh.process(rgb_frame)
            face_count = len(multi_results.multi_face_landmarks) if multi_results.multi_face_landmarks else 0
            head_pose['faces_detected'] = face_count
            head_pose['mode'] = 'classroom'
        
        gadget_detections = detect_gadgets(frame, confidence_threshold=0.70)
        
        confirmed_detections = temporal_filtering(gadget_detections, frame_id)
        
        is_cheating = False
        cheating_reasons = []
        
        # Check for electronic gadgets - ONLY if confirmed
        for detection in confirmed_detections:
            if detection['is_cheating']:
                is_cheating = True
                cheating_reasons.append(f"{detection['class'].upper()} detected with {detection['confidence']*100:.1f}% confidence")
        
        # Head turning alone is not cheating
        if head_pose['pose'] == 'turning_head' and len(confirmed_detections) > 0:
            cheating_reasons.append("Suspicious head movement while using device")
        
        response = {
            'success': True,
            'detections': confirmed_detections,
            'head_pose': head_pose,
            'is_cheating': is_cheating,
            'cheating_reasons': cheating_reasons,
            'status': 'cheating' if is_cheating else 'normal',
            'count': len(confirmed_detections),
            'frame_id': frame_id,
            'timestamp': time.time()
        }
        
        return jsonify(response)
        
    except Exception as e:
        print(f"[v0] API error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'features': [
            'Head Pose Detection',
            'Gadget Detection (Cell Phone, Laptop)',
            'Temporal Filtering',
            'High Confidence Thresholds'
        ]
    })

if __name__ == '__main__':
    print("[v0] Starting Enhanced Cheating Detection Server...")
    print(f"[v0] Target Classes: {TARGET_CLASSES}")
    print("[v0] Features: Head Pose + Gadget Detection + Temporal Filtering")
    app.run(host='0.0.0.0', port=5000, debug=True)
