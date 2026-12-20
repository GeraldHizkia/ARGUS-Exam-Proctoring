# How to Run Exam Proctoring System in VSCode

## Quick Start (3 Steps)

### Step 1: Install Python Dependencies

Open a terminal in VSCode (Ctrl + `) and run:

```bash
pip install ultralytics opencv-python mediapipe numpy
```

If pip doesn't work, try:

```bash
pip3 install ultralytics opencv-python mediapipe numpy
```

### Step 2: Run the Proctoring System

```bash
python scripts/exam_proctor.py
```

If python doesn't work, try:

```bash
python3 scripts/exam_proctor.py
```

### Step 3: Use the System

A camera window will open. The system will:

- Detect cell phones, laptops, books, and other prohibited items
- Track head movements (normal, turning left/right, looking up/down)
- Sound a buzzer when cheating is detected
- Sound a buzzer when head is turned for 30+ seconds
- Count the number of people in frame

**Keyboard Controls:**
| Key | Action |
|-----|--------|
| `q` | Quit the system |
| `c` | Capture evidence photo (saved to /captures folder) |
| `r` | Reset all alerts and statistics |
| `s` | Toggle buzzer sound on/off |

---

## What the System Detects

| Object | Detection Model | Confidence Threshold |
|--------|----------------|---------------------|
| Cell Phone | YOLOv8 (COCO class 67) | 40% |
| Laptop | YOLOv8 (COCO class 63) | 50% |
| Remote (often phones) | YOLOv8 (COCO class 65) | 40% |
| Keyboard | YOLOv8 (COCO class 66) | 50% |
| Book | YOLOv8 (COCO class 73) | 50% |
| Head Turning | MediaPipe Face Mesh | 20 degrees |
| Multiple People | MediaPipe Face Detection | Auto |

---

## Troubleshooting

### "Cannot open camera"
- Change `CAMERA_INDEX = 0` at the top of `scripts/exam_proctor.py` to `1` or `2`
- Make sure no other app is using the camera

### "No module named ultralytics"
- Run: `pip install ultralytics`
- Make sure you are using the correct Python version

### "No module named mediapipe"
- Run: `pip install mediapipe`

### "No module named cv2"
- Run: `pip install opencv-python`

### Camera is very slow
- Lower the resolution by changing these lines at the top of the script:
```python
CAMERA_WIDTH = 640
CAMERA_HEIGHT = 480
```

### Phone not being detected
- Make sure the phone is clearly visible in the camera frame
- The phone needs to be detected in 3 consecutive frames (temporal filtering)
- Try holding the phone still for 2-3 seconds
- If still not detected, lower `PHONE_CONFIDENCE` to `0.30`

### False detections
- Increase `GADGET_CONFIDENCE` to `0.60`
- Increase `TEMPORAL_FRAMES_REQUIRED` to `5`

---

## For Higher Accuracy (Optional)

### Train a Custom Model with Roboflow Dataset

1. Go to https://universe.roboflow.com and search for "cell phone detection" or "electronic gadgets"
2. Download the dataset in YOLOv8 format
3. Run training:

```bash
python scripts/train_yolov8_production.py
```

4. The trained model will be saved to `runs/detect/gadget_detector/weights/best.pt`
5. The exam_proctor.py script will automatically use the custom model if found

---

## Running the Web Dashboard (Optional)

If you also want the web dashboard alongside the Python detection:

### Terminal 1 - Run the Python detection server:
```bash
python scripts/yolov8_detection_server.py
```

### Terminal 2 - Run the Next.js web app:
```bash
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

---

## System Requirements

- Python 3.8 or higher
- Webcam/camera
- At least 4GB RAM (8GB recommended)
- The first run will download the YOLOv8 model (~6MB for yolov8s)
