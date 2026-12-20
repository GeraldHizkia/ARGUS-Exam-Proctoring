#!/usr/bin/env python3
"""
Quick start script for the Cheating Detection System
Starts the Flask backend server automatically
"""

import sys
import subprocess
import os

def check_dependencies():
    """Check if required Python packages are installed"""
    required_packages = [
        'flask',
        'flask_cors',
        'ultralytics',
        'cv2',
        'mediapipe',
        'numpy',
        'PIL'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'cv2':
                __import__('cv2')
            elif package == 'PIL':
                __import__('PIL')
            else:
                __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Missing packages: {', '.join(missing_packages)}")
        print("\n📦 Install missing packages with:")
        print("   pip install -r requirements.txt")
        return False
    
    print("✅ All Python dependencies installed")
    return True

def start_server():
    """Start the Flask detection server"""
    print("\n🚀 Starting Cheating Detection Server...")
    print("=" * 60)
    print("📹 Features:")
    print("   - Head Pose Detection (MediaPipe)")
    print("   - Gadget Detection (YOLOv8)")
    print("   - Temporal Filtering")
    print("   - High Accuracy Mode")
    print("=" * 60)
    print("\n🌐 Server will run on: http://localhost:5000")
    print("🎯 Start the frontend with: npm run dev")
    print("\n⚡ Press Ctrl+C to stop the server\n")
    
    try:
        subprocess.run([sys.executable, 'scripts/yolov8_detection_server.py'])
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped. Thank you for using Cheating Detection System!")

def main():
    print("=" * 60)
    print("🎓 AI-Powered Cheating Detection System")
    print("=" * 60)
    
    if not check_dependencies():
        sys.exit(1)
    
    start_server()

if __name__ == "__main__":
    main()
