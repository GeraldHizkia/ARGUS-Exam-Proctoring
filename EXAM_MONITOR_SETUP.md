# Offline Exam Monitoring System - Setup Guide

This system provides AI-powered exam proctoring that matches your reference images with multi-person detection, individual status labels, and confidence scores.

## Features ✨

- **Multi-Person Detection**: Monitors multiple students simultaneously with individual bounding boxes
- **Status Labels**: Shows "Normal", "Cheating", or "Warning" above each student with confidence %
- **Prohibited Item Detection**: Detects mobile phones, smartwatches, earbuds, books, slips, laptops
- **Head Pose Tracking**: 30-second timer for suspicious head movements
- **Audio Alerts**: Buzzer sound when cheating is detected
- **Photo Capture**: Press 'c' to save evidence photos
- **Real-time Statistics**: FPS, device count, timestamp display

## Installation 🚀

### Step 1: Install Python Requirements

```bash
pip install ultralytics opencv-python mediapipe numpy
```

### Step 2: Run the System

```bash
cd scripts
python exam_monitor_production.py
```

## How to Run in VSCode 💻

### Method 1: Integrated Terminal

1. Open VSCode and load your project folder
2. Open integrated terminal (`Ctrl+` ` or View > Terminal)
3. Navigate to scripts folder:
   ```bash
   cd scripts
   ```
4. Run the monitor:
   ```bash
   python exam_monitor_production.py
   ```

### Method 2: Debug Configuration

1. Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Exam Monitor",
      "type": "python",
      "request": "launch",
      "program": "${workspaceFolder}/scripts/exam_monitor_production.py",
      "console": "integratedTerminal",
      "justMyCode": false
    }
  ]
}
```

2. Press `F5` or click "Run and Debug" > "Exam Monitor"

### Method 3: Run Button

1. Open `scripts/exam_monitor_production.py`
2. Click the "Run Python File" button (▶️) in top right corner

## Controls ⌨️

| Key | Action |
|-----|--------|
| `c` | Capture photo (saves to `exam_captures/` folder) |
| `s` | Show/hide statistics overlay |
| `q` | Quit monitoring |

## Output Format 📊

The system displays exactly like your reference images:

```
┌─────────────────────────────────┐
│ Devices: 2    FPS: 30    Time   │
├─────────────────────────────────┤
│                                  │
│  ┌───────────┐                  │
│  │ normal    │                  │
│  │ 76%       │                  │
│  └───────────┘                  │
│  [Green Box around Student 1]   │
│                                  │
│         ┌──────────┐            │
│         │ cheating │            │
│         │ 85%      │            │
│         └──────────┘            │
│         [Red Box around Student 2]│
│         Mobile Phone detected    │
└─────────────────────────────────┘
```

## Detection Accuracy 🎯

The system uses:
- **YOLOv8n** for fast, accurate person and object detection
- **MediaPipe Face Mesh** for precise head pose estimation
- **Temporal Filtering** (5-frame history) to eliminate false positives
- **IOU Tracking** to maintain consistent person IDs across frames

### Confidence Thresholds

- Persons: 50% confidence minimum
- Prohibited objects: 20% confidence (low threshold for small items)
- Face detection: 50% confidence
- Temporal requirement: Object must appear in 2+ consecutive frames

## Troubleshooting 🔧

### Camera not found
```bash
# Try different camera IDs
python exam_monitor_production.py --camera 1
# Or modify the code: monitor.run(camera_id=1)
```

### Low FPS / Lag
- Use YOLOv8n (nano) model - already configured
- Reduce camera resolution in code:
  ```python
  cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
  cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
  ```

### Objects not detected
1. Ensure good lighting in exam hall
2. Camera should have clear view of students
3. Lower confidence threshold in code:
   ```python
   results = self.object_model(person_roi, conf=0.10)  # Lower from 0.15
   ```

### False Positives
1. Increase temporal filtering:
   ```python
   self.detection_history = defaultdict(lambda: deque(maxlen=7))  # Increase from 5
   confirmed_objects = []
   if len(self.detection_history[person_id]) >= 4:  # Require 4 frames instead of 2
   ```

## Customization ⚙️

### Add More Prohibited Items

Edit the `prohibited_classes` dictionary:
```python
self.prohibited_classes = {
    'cell phone': 'Mobile Phone',
    'book': 'Book',
    'laptop': 'Laptop',
    'bottle': 'Water Bottle',  # ADD THIS
    'backpack': 'Bag',  # ADD THIS
}
```

### Adjust Head Turning Threshold

```python
self.HEAD_TURNING_THRESHOLD = 30  # Change to 20 or 40 seconds
```

### Change Alert Behavior

```python
# Trigger buzzer more frequently
if tracker['cheating_count'] % 1 == 0:  # Every detection instead of every 3rd
    self.trigger_buzzer()
```

## System Requirements 💻

- **Python**: 3.8 or higher
- **RAM**: 4GB minimum, 8GB recommended
- **CPU**: Modern multi-core processor
- **GPU**: Optional (CUDA-enabled GPU will improve FPS significantly)
- **Camera**: 720p or higher resolution
- **OS**: Windows, macOS, or Linux

## Production Deployment 🏢

### For Multiple Exam Halls

Create a config file for each camera:
```python
# hall1.py
monitor = ExamMonitor()
monitor.run(camera_id=0)

# hall2.py
monitor = ExamMonitor()
monitor.run(camera_id=1)
```

Run in separate terminals or use `screen`/`tmux`:
```bash
screen -S hall1 python hall1.py
screen -S hall2 python hall2.py
```

### Network Camera Support

Modify camera initialization:
```python
# RTSP stream
cap = cv2.VideoCapture("rtsp://username:password@192.168.1.100:554/stream")

# HTTP stream
cap = cv2.VideoCapture("http://192.168.1.100:8080/video")
```

### Save All Detections

Add logging to capture every violation:
```python
if status == "Cheating":
    log_entry = {
        'timestamp': datetime.now().isoformat(),
        'person_id': person_id,
        'violations': tracker['violations'],
        'confidence': confidence
    }
    # Save to database or JSON file
    with open('violations.jsonl', 'a') as f:
        f.write(json.dumps(log_entry) + '\n')
```

## Performance Optimization 🚀

### Enable GPU Acceleration

```bash
# Install CUDA-enabled PyTorch
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

The system will automatically use GPU if available.

### Multi-Camera Processing

Use threading for multiple cameras:
```python
import threading

def monitor_camera(camera_id):
    monitor = ExamMonitor()
    monitor.run(camera_id=camera_id)

threads = []
for cam_id in [0, 1, 2]:  # 3 cameras
    t = threading.Thread(target=monitor_camera, args=(cam_id,))
    t.start()
    threads.append(t)

for t in threads:
    t.join()
```

## Accuracy Improvements 📈

To achieve **90-95% detection accuracy** like commercial systems:

1. **Train Custom YOLOv8 Model**
   - Collect 1000+ images of students with phones, earbuds, smartwatches
   - Label using Roboflow or LabelImg
   - Fine-tune YOLOv8: `yolo train data=exam_items.yaml model=yolov8n.pt epochs=100`

2. **Use YOLOv8x (Larger Model)**
   ```python
   self.object_model = YOLO('yolov8x.pt')  # More accurate but slower
   ```

3. **Increase Image Resolution**
   ```python
   results = self.object_model(person_roi, imgsz=1280)  # Default is 640
   ```

4. **Ensemble Multiple Models**
   - Run both YOLOv8 and custom-trained model
   - Combine detections for higher confidence

## Support 🆘

Common issues and solutions:

**Q: "No module named 'ultralytics'"**
```bash
pip install ultralytics
```

**Q: Buzzer not working**
- The system uses `print("\a")` for terminal bell
- For external buzzer, integrate with GPIO or USB sound device

**Q: Want to change colors**
```python
self.COLOR_NORMAL = (0, 255, 0)  # Green (BGR format)
self.COLOR_CHEATING = (0, 0, 255)  # Red
self.COLOR_WARNING = (0, 165, 255)  # Orange
```

---

**For production deployment with custom models and higher accuracy, refer to the dataset training guides in `DATASET_RECOMMENDATIONS.md` and `HIGH_ACCURACY_SETUP.md`.**
