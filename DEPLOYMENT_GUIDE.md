# Deployment Guide for Production

## Current Implementation

The system currently uses a **mock detection API** that runs in Next.js for demonstration in v0. For production deployment with actual YOLOv8 detection, follow these steps:

## Production Setup

### 1. Start Python Detection Server

The Python Flask server with YOLOv8 is located in `scripts/yolov8_detection_server.py`.

```bash
# Install dependencies
pip install -r requirements.txt

# Start the detection server
python scripts/yolov8_detection_server.py
```

This will start the server on `http://localhost:5000`

### 2. Update Frontend to Use Python Backend

In `app/page.tsx`, change the fetch URL from:
```typescript
const response = await fetch("/api/detect", {
```

To:
```typescript
const response = await fetch("http://localhost:5000/detect", {
```

Or use an environment variable:
```typescript
const DETECTION_API_URL = process.env.NEXT_PUBLIC_DETECTION_API_URL || "/api/detect"
const response = await fetch(DETECTION_API_URL, {
```

### 3. Train Your Custom Model

Before running the detection server, train your model with your custom dataset:

```bash
# Prepare your dataset
python scripts/prepare_custom_dataset.py

# Train the model
python scripts/train_yolov8_custom_dataset.py
```

### 4. Environment Variables

Add to your `.env.local` file:

```
NEXT_PUBLIC_DETECTION_API_URL=http://localhost:5000/detect
```

For production deployment on Vercel:
```
NEXT_PUBLIC_DETECTION_API_URL=https://your-detection-api.com/detect
```

## Architecture

- **v0 Preview**: Uses Next.js API route with mock detections
- **Local Development**: Uses Python Flask server with actual YOLOv8
- **Production**: Deploy Flask server separately (Railway, Render, AWS) and connect via environment variable

## Testing

1. Test mock API (current): Already working in v0
2. Test with Python backend: Follow steps above
3. Verify head pose detection is working
4. Confirm alert sounds play on cheating detection
5. Test "Clear Records" button functionality

## Notes

- The Python server includes head pose detection using MediaPipe
- Temporal filtering (5-frame history) reduces false positives
- Confidence threshold is set to 0.5 (adjustable in code)
- Alert sound plays only when cheating is first detected
