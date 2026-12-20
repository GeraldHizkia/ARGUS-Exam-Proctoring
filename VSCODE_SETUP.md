# VSCode Setup Guide for Cheating Detection System

## Prerequisites

1. **Install Required VSCode Extensions:**
   - Python (ms-python.python)
   - Pylance (ms-python.vscode-pylance)
   - Python Debugger (ms-python.debugpy)
   - ESLint (dbaeumer.vscode-eslint)
   - Prettier (esbenp.prettier-vscode)
   - Black Formatter (ms-python.black-formatter)

2. **Install System Requirements:**
   - Python 3.8 or higher
   - Node.js 18 or higher
   - Git

## Step-by-Step Setup

### 1. Open Project in VSCode

```bash
cd cheating-detection-system
code .
```

### 2. Setup Python Environment

#### Option A: Using VSCode Terminal

1. Open Terminal in VSCode (`Ctrl+`` or `Cmd+``)
2. Create virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate virtual environment:
   - **Windows:**
     ```bash
     .\venv\Scripts\activate
     ```
   - **Mac/Linux:**
     ```bash
     source venv/bin/activate
     ```

4. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

#### Option B: Using VSCode Task

1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "Tasks: Run Task"
3. Select "Install Python Dependencies"

### 3. Setup Node.js Environment

#### Option A: Using VSCode Terminal

```bash
npm install
```

#### Option B: Using VSCode Task

1. Press `Ctrl+Shift+P`
2. Type "Tasks: Run Task"
3. Select "Install Node Dependencies"

### 4. Set Environment Variables

1. Create a `.env.local` file in the project root (if using production Flask server):
   ```bash
   NEXT_PUBLIC_DETECTION_API_URL=http://localhost:5000
   ```

2. For v0 preview, this is already configured in your project

### 5. Running the Application

#### Method 1: Using VSCode Tasks (Recommended)

1. Press `Ctrl+Shift+P`
2. Type "Tasks: Run Build Task"
3. Select "Start Full Stack Application"

This will start both:
- Next.js development server on http://localhost:3000
- Flask detection server on http://localhost:5000

#### Method 2: Using Debug Configuration

1. Go to Run and Debug view (`Ctrl+Shift+D`)
2. Select "Full Stack: Next.js + Flask" from dropdown
3. Click "Start Debugging" (F5)

#### Method 3: Manual Start (Two Terminals)

**Terminal 1 - Flask Server:**
```bash
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
python scripts/yolov8_detection_server.py
```

**Terminal 2 - Next.js Server:**
```bash
npm run dev
```

### 6. Running Without Python Server (Mock Mode)

If you don't want to set up the Python environment yet:

1. Just run the Next.js server:
   ```bash
   npm run dev
   ```

2. The application will use mock data through `/api/detect` route

3. To connect real Python server later, update the fetch URL in `app/page.tsx`

## Troubleshooting

### Python Environment Issues

**Error: `python: command not found`**
- Install Python from python.org
- On Windows, ensure Python is added to PATH

**Error: `pip: command not found`**
```bash
python -m ensurepip --upgrade
```

**Error: `module not found`**
```bash
pip install -r requirements.txt --upgrade
```

### Node.js Issues

**Error: `npm: command not found`**
- Install Node.js from nodejs.org

**Error: Port 3000 already in use**
```bash
# Kill the process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### Camera Access Issues

**Error: `Permission denied` or camera not working**
- Check browser permissions (Chrome: chrome://settings/content/camera)
- Ensure no other application is using the camera
- Try different browser (Chrome recommended)

### Flask Server Issues

**Error: `Address already in use`**
```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

**Error: `Failed to load model`**
- The server will fall back to YOLOv8x pretrained model
- For custom model, train using: `python scripts/train_yolov8_high_accuracy.py`

## Running Tests

### Python Tests
```bash
pytest scripts/tests/ -v
```

### Next.js Tests
```bash
npm test
```

## Building for Production

### Build Next.js
```bash
npm run build
npm start
```

### Production Flask Server
```bash
gunicorn -w 4 -b 0.0.0.0:5000 scripts.yolov8_detection_server:app
```

## VSCode Shortcuts

- **Start Debugging:** `F5`
- **Run Task:** `Ctrl+Shift+P` → "Tasks: Run Task"
- **Open Terminal:** `Ctrl+`` (backtick)
- **Split Terminal:** `Ctrl+Shift+5`
- **Toggle Sidebar:** `Ctrl+B`

## Recommended VSCode Workspace Settings

The project includes:
- `.vscode/settings.json` - Editor and formatter settings
- `.vscode/launch.json` - Debug configurations
- `.vscode/tasks.json` - Build and run tasks

These are pre-configured for optimal development experience.

## Next Steps

1. ✅ Setup environment
2. ✅ Run development servers
3. 📝 Train custom YOLOv8 model for better accuracy
4. 🚀 Deploy to production

For training custom model: See `HIGH_ACCURACY_SETUP.md`
For deployment: See `DEPLOYMENT_GUIDE.md`
