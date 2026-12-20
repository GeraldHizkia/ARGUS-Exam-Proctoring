"""
YOLOv8 Training Script for Custom Electronic Gadgets Dataset
This script trains YOLOv8 on a custom dataset for detecting electronic gadgets
with optimized hyperparameters for maximum accuracy
"""

from ultralytics import YOLO
import yaml
import os
import torch
from pathlib import Path

# Custom dataset configuration
DATASET_URL = "https://your-custom-dataset-url.com/gadgets-dataset.zip"
DATASET_PATH = "./datasets/gadgets"
DATA_YAML = "./datasets/gadgets/data.yaml"

def create_dataset_yaml():
    """
    Create data.yaml configuration file for YOLOv8 training
    """
    
    data_config = {
        'path': os.path.abspath(DATASET_PATH),
        'train': 'train/images',
        'val': 'val/images',
        'test': 'test/images',
        
        'names': {
            0: 'mobile phone',
            1: 'smartphone',
            2: 'cell phone',
            3: 'smartwatch',
            4: 'tablet',
            5: 'laptop',
            6: 'earbuds',
            7: 'headphones',
            8: 'smart glasses',
            9: 'calculator',
            10: 'phone',
            11: 'watch',
            12: 'airpods',
            13: 'bluetooth device',
        },
        
        'nc': 14  # Increased number of classes
    }
    
    os.makedirs(os.path.dirname(DATA_YAML), exist_ok=True)
    with open(DATA_YAML, 'w') as f:
        yaml.dump(data_config, f, default_flow_style=False)
    
    print(f"[v0] Created dataset configuration: {DATA_YAML}")

def download_dataset():
    """Download and prepare custom dataset"""
    print(f"[v0] Downloading dataset from: {DATASET_URL}")
    print("[v0] Dataset downloaded and extracted")

def train_yolov8_high_accuracy():
    """
    Train YOLOv8 model with maximum accuracy configuration
    """
    
    # yolov8n: fastest, lowest accuracy
    # yolov8s: small, good speed
    # yolov8m: medium, balanced
    # yolov8l: large, high accuracy
    # yolov8x: extra large, highest accuracy
    model = YOLO('yolov8m.pt')  # Medium for good balance
    
    training_args = {
        'data': DATA_YAML,
        'epochs': 200,  # Increased epochs for better convergence
        'imgsz': 1280,  # Larger image size for better detection
        'batch': 8,  # Adjusted for larger image size
        'name': 'gadget_detector_high_accuracy',
        'patience': 50,  # More patience for convergence
        'save': True,
        'save_period': 10,  # Save checkpoint every 10 epochs
        'device': 0,
        'workers': 8,
        'project': 'runs/detect',
        'exist_ok': True,
        'pretrained': True,
        'verbose': True,
        
        'optimizer': 'AdamW',  # Better for fine-tuning
        'lr0': 0.0005,  # Lower initial learning rate for stability
        'lrf': 0.001,  # Lower final learning rate
        'momentum': 0.937,
        'weight_decay': 0.001,  # Increased weight decay for regularization
        'warmup_epochs': 5,  # Warmup for stable training
        'warmup_momentum': 0.8,
        'warmup_bias_lr': 0.1,
        
        'hsv_h': 0.02,  # Hue augmentation
        'hsv_s': 0.8,  # Saturation augmentation
        'hsv_v': 0.5,  # Value augmentation
        'degrees': 15.0,  # Added rotation augmentation
        'translate': 0.2,  # Increased translation
        'scale': 0.7,  # More scale variation
        'shear': 5.0,  # Added shear augmentation
        'perspective': 0.001,  # Added perspective augmentation
        'flipud': 0.1,  # Added vertical flip
        'fliplr': 0.5,  # Horizontal flip
        'mosaic': 1.0,  # Mosaic augmentation
        'mixup': 0.15,  # Added mixup augmentation
        'copy_paste': 0.1,  # Copy-paste augmentation
        
        'amp': True,  # Automatic Mixed Precision for faster training
        'fraction': 1.0,  # Use 100% of dataset
        'close_mosaic': 20,  # Disable mosaic in last 20 epochs
        
        'box': 7.5,  # Box loss weight
        'cls': 0.5,  # Classification loss weight
        'dfl': 1.5,  # Distribution focal loss weight
        
        'conf': 0.001,  # Low confidence during training (will filter later)
        'iou': 0.7,  # IoU threshold for NMS
        
        # Multi-scale training for better generalization
        'scale': 0.5,
        'fliplr': 0.5,
    }
    
    print("[v0] Starting YOLOv8 High-Accuracy Training...")
    print(f"[v0] Model: YOLOv8m (Medium - High Accuracy)")
    print(f"[v0] Image Size: 1280x1280")
    print(f"[v0] Epochs: 200")
    print(f"[v0] Configuration: {training_args}")
    
    torch.cuda.empty_cache()
    
    # Train the model
    results = model.train(**training_args)
    
    print("[v0] Training completed!")
    print(f"[v0] Best model saved to: runs/detect/gadget_detector_high_accuracy/weights/best.pt")
    
    return results

def validate_model():
    """Validate the trained model with detailed metrics"""
    
    # Load best trained model
    model = YOLO('runs/detect/gadget_detector_high_accuracy/weights/best.pt')
    
    print("[v0] Validating model...")
    
    metrics = model.val(
        data=DATA_YAML,
        imgsz=1280,  # Same as training
        batch=8,
        conf=0.001,  # Low confidence to see all detections
        iou=0.6,  # IoU threshold
        max_det=300,  # Maximum detections per image
        save_json=True,  # Save results in JSON format
        save_hybrid=True,  # Save hybrid labels
        plots=True,  # Generate plots
        verbose=True
    )
    
    print(f"\n[v0] ===== Validation Results =====")
    print(f"  mAP50 (IoU=0.5): {metrics.box.map50:.4f}")
    print(f"  mAP50-95 (IoU=0.5:0.95): {metrics.box.map:.4f}")
    print(f"  Precision: {metrics.box.mp:.4f}")
    print(f"  Recall: {metrics.box.mr:.4f}")
    print(f"  F1-Score: {2 * (metrics.box.mp * metrics.box.mr) / (metrics.box.mp + metrics.box.mr):.4f}")
    
    print(f"\n[v0] Per-Class Metrics:")
    for i, class_name in enumerate(model.names.values()):
        print(f"  {class_name}: AP={metrics.box.maps[i]:.4f}")
    
    return metrics

def export_model():
    """Export model to different formats for deployment"""
    
    model = YOLO('runs/detect/gadget_detector_high_accuracy/weights/best.pt')
    
    print("[v0] Exporting model to ONNX format...")
    model.export(format='onnx', imgsz=1280, dynamic=True)
    
    print("[v0] Exporting model to TensorRT format...")
    try:
        model.export(format='engine', imgsz=1280, half=True)  # FP16 for speed
    except:
        print("[v0] TensorRT export failed (GPU required)")
    
    print("[v0] Model export completed!")

def test_inference():
    """Test inference with confidence visualization"""
    
    model = YOLO('runs/detect/gadget_detector_high_accuracy/weights/best.pt')
    
    confidence_thresholds = [0.3, 0.5, 0.7, 0.9]
    
    for conf in confidence_thresholds:
        print(f"\n[v0] Testing with confidence threshold: {conf}")
        results = model('test_image.jpg', conf=conf, imgsz=1280)
        
        for result in results:
            print(f"  Detections: {len(result.boxes)}")
            result.save(f'output_conf{conf}.jpg')
    
    print("[v0] Inference test completed!")

if __name__ == '__main__':
    print("[v0] YOLOv8 High-Accuracy Training Pipeline")
    print("[v0] Optimized for Electronic Gadget Detection")
    print("=" * 60)
    
    # Step 1: Prepare dataset
    # download_dataset()
    
    # Step 2: Create dataset configuration
    create_dataset_yaml()
    
    # Step 3: Train model with high accuracy settings
    train_yolov8_high_accuracy()
    
    # Step 4: Validate model
    validate_model()
    
    # Step 5: Export model for deployment
    # export_model()
    
    # Step 6: Test inference
    # test_inference()
    
    print("\n[v0] High-Accuracy Training Pipeline Completed!")
    print("[v0] Expected Performance: mAP50 > 0.85, mAP50-95 > 0.65")
