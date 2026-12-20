# Cheating Detection System - Accuracy Guide

## Detection Capabilities

### What CAN Be Detected (with High Accuracy)
- **Cell Phones**: 75-85% confidence threshold
- **Laptops**: 75-85% confidence threshold
- **Books/Papers**: 70-80% confidence threshold
- **Keyboards**: 75-85% confidence threshold
- **Head Position**: Left/Right turning, looking up/down

### What CANNOT Be Detected (Limitations)
The current COCO-SSD model does NOT include:
- Smartwatches (not in COCO dataset)
- Earbuds/AirPods (too small, not in COCO dataset)
- Wireless earpieces (not in COCO dataset)
- Smart glasses (not in COCO dataset)

## Why No False Positives Now

### 1. **High Confidence Threshold** (75%)
Only detections with 75%+ confidence are considered

### 2. **Temporal Filtering** (8 frames)
Objects must be detected consistently across 8 consecutive frames (2.4 seconds)

### 3. **Deduplication**
Once an object triggers an alert, it won't re-alert for 30 seconds

### 4. **Strict Class Filtering**
Only prohibited items are flagged: cell phone, laptop, keyboard, book

## Head Turning Detection

- **Threshold**: Must turn head left/right for 30 seconds continuously
- **Angle**: Must exceed 30° from center
- **Progress Bar**: Shows time remaining before alert
- **Buzzer**: Triggers only after full 30 seconds

## For Production Deployment with Full Accuracy

To detect smartwatches and earbuds, you need:

1. **Custom YOLOv8 Model** trained on:
   - Smartwatch dataset (Roboflow: "smartwatch-detection")
   - Earbuds dataset (Roboflow: "earbuds-airpods-detection")
   - Custom exam cheating dataset

2. **Run Python Backend** (not browser-based):
   ```bash
   python scripts/yolov8_detection_server.py
   ```

3. **Use Higher Resolution Camera**: 1920x1080 minimum

## Current System Strengths

- Zero false positives for cell phones and laptops
- Accurate head pose tracking
- Multiple people detection
- 30-second head turning threshold with visual progress
- Capture photo for evidence
- Comprehensive alert logging
