# Cheating Detection System - Setup Guide

## System Requirements

- Python 3.8 or higher
- Node.js 18 or higher
- Webcam/Camera access
- 4GB RAM minimum (8GB recommended)

## Quick Start

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 2. Start the Detection Server

```bash
python scripts/yolov8_detection_server.py
```

The Flask server will start on `http://localhost:5000`

### 3. Start the Next.js Frontend

```bash
npm install
npm run dev
```

The web interface will be available at `http://localhost:3000`

## Features Implemented

### ✅ Head Pose Detection
- **Normal Position**: Face looking straight at camera
- **Turning Head**: Face rotated left/right (>25 degrees)
- **Looking Down/Up**: Face tilted up/down (>20 degrees)
- Uses MediaPipe Face Mesh for accurate landmark detection

### ✅ Gadget Detection
- **Cell Phone Detection**: COCO class 67 (cell phone)
- **Laptop Detection**: COCO class 63 (laptop)
- High confidence threshold (0.65) to reduce false positives
- Temporal filtering across 3 frames to confirm detections

### ✅ Alert System
- **Audio Alerts**: Plays sound when cheating is detected
- **Visual Alerts**: Red badges and warnings in UI
- **Status Dashboard**: Shows real-time status (Normal/Turning Head/Cheating)

### ✅ Clear Records
- Button to clear all detection history and alerts
- Resets system to clean state while monitoring continues

## How It Works

### Detection Pipeline

1. **Frame Capture**: Video frames captured every 500ms
2. **Head Pose Analysis**: MediaPipe detects face landmarks and calculates head rotation angles
3. **Gadget Detection**: YOLOv8 scans for electronic devices (phones, laptops)
4. **Temporal Filtering**: Detections must persist across 2-3 frames to be confirmed
5. **Cheating Logic**: System triggers alert if:
   - Cell phone or laptop detected with confidence > 65%
   - Detection confirmed across multiple frames
   - Optional: Suspicious head movements

### Accuracy Improvements

- **Confidence Threshold**: 0.65 (65%) minimum confidence
- **Temporal Filtering**: 3-frame history with IoU matching
- **Class Filtering**: Only detects specific cheating-related objects
- **False Positive Reduction**: Multi-frame confirmation required

## Status Display

The system shows different statuses:

| Status | Meaning | Display |
|--------|---------|---------|
| **NORMAL** | No suspicious activity | Gray badge |
| **SUSPICIOUS MOVEMENT** | Head turning detected | Yellow badge |
| **CHEATING DETECTED** | Electronic gadget found | Red badge + Audio alert |

## Head Pose States

- **Normal Position**: Face centered, looking at camera
- **Turning Head**: Face rotated significantly (suspicious)
- **Looking Down**: Face tilted down (reading from phone)
- **Looking Up**: Face tilted up
- **Slight Turn**: Minor head movement (not flagged)

## Troubleshooting

### Camera Not Working
- Check browser permissions for camera access
- Try refreshing the page
- Ensure no other application is using the camera

### Detection Server Not Running
```bash
# Check if port 5000 is in use
lsof -i :5000

# Start the server manually
python scripts/yolov8_detection_server.py
```

### No Detections Appearing
- Ensure good lighting conditions
- Check Flask server console for errors
- Verify YOLOv8 model loaded successfully
- Try holding a phone directly in front of camera

### False Positives
- Increase confidence threshold in `yolov8_detection_server.py`
- Adjust `HISTORY_SIZE` for more frame filtering
- Ensure proper lighting (avoid reflections)

## API Endpoints

### POST /detect
Analyzes a video frame for cheating detection

**Request:**
- `frame`: Image file (JPEG/PNG)
- `frame_id`: Frame identifier (string)

**Response:**
```json
{
  "success": true,
  "detections": [
    {
      "class": "cell phone",
      "confidence": 0.87,
      "bbox": [100, 150, 200, 300],
      "is_cheating": true
    }
  ],
  "head_pose": {
    "status": "detected",
    "pose": "turning_head",
    "yaw": -28.5,
    "pitch": 5.2,
    "is_suspicious": true
  },
  "is_cheating": true,
  "cheating_reasons": ["cell phone detected", "Turning head detected"],
  "status": "cheating"
}
```

### GET /health
Health check endpoint

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "features": [
    "Head Pose Detection",
    "Gadget Detection",
    "Temporal Filtering"
  ]
}
```

## Customization

### Adjust Detection Sensitivity

In `scripts/yolov8_detection_server.py`:

```python
# Line 124: Change confidence threshold
gadget_detections = detect_gadgets(frame, confidence_threshold=0.65)

# Line 11: Adjust temporal filtering frames
HISTORY_SIZE = 3  # Increase for fewer false positives
```

### Add More Gadget Classes

```python
TARGET_CLASSES = {
    67: 'cell phone',
    63: 'laptop',
    # Add more COCO classes here
}
```

### Modify Head Pose Thresholds

```python
# Line 68: Adjust yaw/pitch thresholds
if abs(yaw_angle) < 15 and abs(pitch_angle) < 15:
    pose_status = 'normal'
elif abs(yaw_angle) > 25:  # Change this value
    pose_status = 'turning_head'
```

## Performance Optimization

- **Frame Rate**: Currently 500ms (2 FPS). Adjust in `app/page.tsx` line 193
- **Resolution**: 1280x720. Change in `app/page.tsx` line 54
- **Model Size**: Using YOLOv8n (nano) for speed. Can upgrade to yolov8s/m/l for accuracy

## Security Notes

- System runs locally, no data sent to external servers
- Camera feed stays in browser, only processed frames sent to backend
- All processing happens on your machine

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review console logs in browser (F12)
3. Check Flask server terminal output
4. Verify all dependencies are installed correctly
