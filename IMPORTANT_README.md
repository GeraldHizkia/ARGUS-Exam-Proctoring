# IMPORTANT: Mock Detection vs Real Detection

## Current Status: DEMO MODE (Mock Detection)

The v0 preview environment is running with **MOCK DETECTION** for demonstration purposes only. This means:

- Detection is simulated with ~40% probability
- Objects are randomly generated (mobile phone, tablet, earbuds, smartwatch)
- No actual computer vision/AI model is running
- Cannot detect real objects in the camera feed

## Why Mobile Phones Are Not Being Detected

In the screenshots you showed, a person is holding a mobile phone clearly visible to the camera, but the system shows "NORMAL" and "No alerts". This is because:

1. **The Python Flask server with YOLOv8 is NOT running** - The actual object detection model needs to run separately
2. **No trained model is loaded** - YOLOv8 needs to be trained on a proper dataset first
3. **v0 preview cannot run Python** - The backend detection server must run on your local machine

## How to Get REAL Object Detection Working

### Step 1: Download and Install the Project

```bash
# Download the ZIP from v0 or clone from GitHub
# Navigate to the project directory
cd cheating-detection-system

# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies  
npm install
```

### Step 2: Download or Train YOLOv8 Model

**Option A: Use Pre-trained Model (Quick Start)**

```python
# Download COCO pre-trained model (includes mobile phone class)
from ultralytics import YOLO

model = YOLO('yolov8x.pt')  # Download pre-trained model
model.save('models/yolov8x.pt')
```

**Option B: Train Custom Model (Best Accuracy)**

```bash
# Download high-quality dataset from Roboflow
python scripts/download_and_setup_datasets.py

# Train YOLOv8 on custom dataset
python scripts/train_yolov8_production.py
```

### Step 3: Start the Python Detection Server

```bash
# Start Flask server with YOLOv8
python scripts/yolov8_detection_server.py
```

This will start the server on `http://localhost:5000`

### Step 4: Update Next.js to Use Real Detection

Edit `app/page.tsx` and change the API endpoint:

```typescript
// Change from mock API
const response = await fetch("/api/detect", {
  method: "POST",
  body: formData,
})

// To real Python server
const response = await fetch("http://localhost:5000/detect", {
  method: "POST",
  body: formData,
})
```

### Step 5: Start Next.js Application

```bash
npm run dev
```

Now visit `http://localhost:3000` and the system will use REAL YOLOv8 detection!

## Expected Accuracy with Proper Setup

With a properly trained model and good dataset:

- **COCO pre-trained model**: 70-80% accuracy for mobile phones
- **Custom trained model (Roboflow dataset)**: 90-95% accuracy
- **Fine-tuned model with your own data**: 95-98% accuracy

## Recommended Datasets

1. **Roboflow Electronic Devices Dataset** (92.5% mAP)
   - Includes: mobile phones, tablets, smartwatches, earbuds
   - Pre-labeled and ready to use
   - Download from: https://universe.roboflow.com/

2. **COCO Dataset** (Built-in support)
   - Includes "cell phone" class
   - Large-scale, well-tested
   - Already in YOLOv8 pre-trained models

3. **Open Images Dataset**
   - Comprehensive device coverage
   - Millions of labeled images
   - Good for transfer learning

## Troubleshooting

### "Failed to fetch" Error

- Ensure Python Flask server is running on port 5000
- Check that the API endpoint URL is correct
- Verify firewall is not blocking localhost connections

### Low Detection Accuracy

- Use YOLOv8x (largest model) instead of YOLOv8n
- Increase confidence threshold to reduce false positives
- Train for at least 100 epochs
- Use image resolution of 1280x1280 or higher

### False Positives

- Implement temporal filtering (require detection across 3-5 consecutive frames)
- Increase confidence threshold to 0.75 or higher
- Use Non-Maximum Suppression (NMS) with IoU threshold 0.45

## Production Deployment

For production use:

1. Deploy Python Flask server to cloud (AWS, Azure, Google Cloud)
2. Use GPU instances for faster inference
3. Set up proper CORS and authentication
4. Implement rate limiting and request queuing
5. Monitor model performance and retrain periodically

## Contact & Support

If you need help setting up real detection:
1. Read the VSCODE_SETUP.md guide
2. Follow the PRODUCTION_SETUP.md instructions
3. Check the troubleshooting section above
4. Open a support ticket at vercel.com/help

**Remember**: The v0 preview is for demonstration only. Real object detection requires running the full system locally or in production!
