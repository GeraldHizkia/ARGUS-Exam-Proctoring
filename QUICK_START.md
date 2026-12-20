# Quick Start Guide - Run Without Errors

## Fastest Way to Run (Mock Mode - No Python Setup Required)

This runs the application with simulated detections, perfect for testing the UI:

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open browser:**
   - Go to http://localhost:3000
   - Click "Start Monitoring"
   - Grant camera permissions

That's it! The application runs with mock detections.

---

## Full Setup (With Real YOLOv8 Detection)

### Step 1: Install Python Dependencies

```bash
# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

### Step 2: Install Node.js Dependencies

```bash
npm install
```

### Step 3: Run Both Servers

**Terminal 1 - Python Flask Server:**
```bash
# Make sure venv is activated
python scripts/yolov8_detection_server.py
```

Wait until you see: `[v0] Starting Enhanced Cheating Detection Server...`

**Terminal 2 - Next.js Server:**
```bash
npm run dev
```

Wait until you see: `Local: http://localhost:3000`

### Step 4: Open Application

1. Go to http://localhost:3000
2. Click "Start Monitoring"
3. Grant camera permissions
4. System is now detecting with YOLOv8!

---

## Common Errors & Fixes

### ❌ "Failed to fetch" error

**Cause:** Flask server not running or wrong URL

**Fix:**
```bash
# Check if Flask server is running on http://localhost:5000
# If not, start it:
python scripts/yolov8_detection_server.py
```

### ❌ "python: command not found"

**Fix:** Install Python from https://python.org

### ❌ "npm: command not found"

**Fix:** Install Node.js from https://nodejs.org

### ❌ "Port 3000 already in use"

**Fix:**
```bash
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### ❌ "Port 5000 already in use"

**Fix:**
```bash
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### ❌ Camera not working

**Fix:**
1. Check browser permissions (allow camera access)
2. Close other apps using camera (Zoom, Teams, etc.)
3. Try different browser (Chrome recommended)

### ❌ "Module not found" in Python

**Fix:**
```bash
# Reinstall dependencies
pip install -r requirements.txt --upgrade
```

---

## Verify Installation

### Check Python Setup
```bash
python --version  # Should show 3.8+
pip --version     # Should show pip version
```

### Check Node Setup
```bash
node --version    # Should show 18+
npm --version     # Should show 9+
```

### Test Flask Server
```bash
# Start server
python scripts/yolov8_detection_server.py

# In another terminal, test health endpoint:
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "features": ["Head Pose Detection", "Gadget Detection", ...]
}
```

---

## Running in VSCode

1. Open project folder in VSCode
2. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
3. Type: "Tasks: Run Build Task"
4. Select: "Start Full Stack Application"

Both servers will start automatically!

---

## Need Help?

- Full VSCode setup: See `VSCODE_SETUP.md`
- Training custom model: See `HIGH_ACCURACY_SETUP.md`
- Production deployment: See `DEPLOYMENT_GUIDE.md`
