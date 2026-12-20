# High-Accuracy Detection Guide

## Overview
This AI-Powered Cheating Detection System implements multiple techniques to achieve maximum accuracy in detecting electronic gadgets during examinations.

## Accuracy Features

### 1. Ensemble Predictions
- Uses multiple YOLOv8 models simultaneously
- Combines predictions from different model sizes
- Reduces false negatives through model diversity

### 2. Multi-Scale Detection
- Processes images at multiple resolutions (640, 800, 1024)
- Captures objects at different scales
- Improves detection of small objects (earbuds, smartwatches)

### 3. Non-Maximum Suppression (NMS)
- Removes duplicate and overlapping detections
- Configurable IoU threshold (default: 0.4)
- Ensures only best predictions are kept

### 4. Temporal Filtering
- Tracks detections across multiple frames
- Requires consistency over time
- Dramatically reduces false positives
- Maintains detection history (5 frames)

### 5. Enhanced Image Preprocessing
- CLAHE (Contrast Limited Adaptive Histogram Equalization)
- Denoising for clearer images
- Better handles varying lighting conditions

### 6. Confidence Boosting
- Center-weighted detection (objects near center get higher confidence)
- Adaptive thresholds based on object position
- Prioritizes focal areas of examination rooms

### 7. Advanced Training Configuration
- 200 epochs with early stopping
- Large image size (1280x1280)
- Extensive data augmentation
- Optimized loss function weights

## Expected Performance

### Accuracy Metrics
- **mAP50**: > 85% (Mean Average Precision at IoU=0.5)
- **mAP50-95**: > 65% (Mean Average Precision at IoU=0.5:0.95)
- **Precision**: > 80% (Low false positive rate)
- **Recall**: > 75% (Low false negative rate)
- **F1-Score**: > 77% (Balanced performance)

### Detection Classes
- Mobile Phone / Smartphone
- Smartwatch / Smart Bands
- Tablets
- Laptops
- Earbuds / AirPods
- Headphones
- Smart Glasses
- Bluetooth Devices
- Calculators (if prohibited)

## Configuration Options

### Confidence Thresholds
- **Training**: 0.001 (low for learning)
- **Inference**: 0.35 (base threshold before NMS)
- **Display**: 0.5+ (after filtering)
- **Alerts**: 0.6+ (for notifications)

### IoU Thresholds
- **NMS**: 0.4 (removes close duplicates)
- **Temporal Tracking**: 0.5 (matches across frames)
- **Training**: 0.7 (strict matching)

### Frame Processing
- **Rate**: 2 frames per second (optimal for temporal tracking)
- **Quality**: 95% JPEG (high quality for detection)
- **History**: 5 frames (temporal consistency)

## Usage Tips

### For Best Results
1. Ensure good lighting in examination room
2. Position camera to cover target area clearly
3. Maintain stable camera position
4. Use high-resolution camera (1080p or higher)
5. Let system run for 2-3 frames before trusting detections

### Adjusting Accuracy
- **Higher Precision** (fewer false positives):
  - Increase confidence threshold to 0.6-0.7
  - Increase temporal consistency requirement (3+ frames)
  - Reduce NMS IoU threshold to 0.3

- **Higher Recall** (catch more objects):
  - Decrease confidence threshold to 0.3
  - Add more models to ensemble
  - Increase multi-scale detection range

### Training Your Own Model
1. Collect 1000+ labeled images of electronic gadgets
2. Split: 70% train, 20% validation, 10% test
3. Use YOLOv8m or YOLOv8l for best accuracy
4. Train for 200+ epochs
5. Validate on diverse lighting conditions

## Technical Stack
- **Model**: YOLOv8 (Medium/Large)
- **Framework**: Ultralytics
- **Backend**: Flask + OpenCV
- **Frontend**: Next.js + React
- **Processing**: NumPy + PIL

## Performance Optimization
- Uses ensemble prediction (slight speed trade-off)
- Multi-scale detection (3x processing per frame)
- Temporal filtering (requires frame history)
- Expected: 2-5 FPS on GPU, 0.5-1 FPS on CPU

## Troubleshooting

### Low Accuracy Issues
1. Check model is properly trained
2. Verify lighting conditions
3. Ensure camera resolution is adequate
4. Review confidence thresholds
5. Check temporal filtering settings

### False Positives
- Increase confidence threshold
- Increase temporal consistency requirement
- Reduce NMS IoU threshold

### False Negatives
- Decrease confidence threshold
- Add more training data for missed classes
- Use larger model (yolov8l or yolov8x)
- Increase multi-scale detection resolutions

## Support
For issues or questions, refer to:
- YOLOv8 Documentation: https://docs.ultralytics.com
- Project README.md
- Training logs in runs/detect/
