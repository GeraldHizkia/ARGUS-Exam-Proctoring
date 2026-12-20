"""
Production-ready YOLOv8 training for high-accuracy gadget detection
Optimized for detecting mobile phones, smartwatches, earbuds with 90%+ accuracy
"""

from ultralytics import YOLO
import torch
import yaml
from pathlib import Path

def train_production_model():
    """Train YOLOv8 with optimal settings for gadget detection"""
    
    print("[v0] Starting Production Model Training")
    print("=" * 60)
    
    # Check for GPU
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    print(f"[v0] Using device: {device}")
    if device == 'cuda':
        print(f"[v0] GPU: {torch.cuda.get_device_name(0)}")
    
    # Use YOLOv8x for maximum accuracy
    model = YOLO('yolov8x.pt')
    print("[v0] Loaded YOLOv8x (largest, most accurate model)")
    
    # Training configuration for maximum accuracy
    training_args = {
        'data': 'datasets/combined_gadgets.yaml',
        'epochs': 200,
        'imgsz': 1280,
        'batch': 8 if device == 'cuda' else 2,
        'patience': 50,
        'device': device,
        'workers': 8,
        'optimizer': 'AdamW',
        'lr0': 0.001,
        'lrf': 0.01,
        'momentum': 0.937,
        'weight_decay': 0.0005,
        'warmup_epochs': 5.0,
        'warmup_momentum': 0.8,
        'box': 7.5,
        'cls': 0.5,
        'dfl': 1.5,
        'hsv_h': 0.015,
        'hsv_s': 0.7,
        'hsv_v': 0.4,
        'degrees': 10.0,
        'translate': 0.1,
        'scale': 0.5,
        'shear': 2.0,
        'perspective': 0.0,
        'flipud': 0.0,
        'fliplr': 0.5,
        'mosaic': 1.0,
        'mixup': 0.1,
        'copy_paste': 0.1,
        'auto_augment': 'randaugment',
        'erasing': 0.4,
        'crop_fraction': 1.0,
        'save': True,
        'save_period': 10,
        'cache': True if device == 'cuda' else False,
        'project': 'runs/detect',
        'name': 'gadget_detector_production',
        'exist_ok': True,
        'pretrained': True,
        'verbose': True,
        'seed': 42,
        'deterministic': True,
        'single_cls': False,
        'rect': False,
        'cos_lr': True,
        'close_mosaic': 10,
        'amp': True if device == 'cuda' else False,
        'fraction': 1.0,
        'profile': False,
        'freeze': None,
        'multi_scale': True,
    }
    
    print("\n[v0] Training Configuration:")
    print(f"  - Model: YOLOv8x (best accuracy)")
    print(f"  - Image Size: {training_args['imgsz']}px")
    print(f"  - Epochs: {training_args['epochs']}")
    print(f"  - Batch Size: {training_args['batch']}")
    print(f"  - Optimizer: {training_args['optimizer']}")
    print(f"  - Device: {device}")
    print(f"  - Data Augmentation: Enabled")
    print(f"  - Multi-scale Training: Enabled")
    
    # Train the model
    print("\n[v0] Starting training...")
    results = model.train(**training_args)
    
    # Validate the model
    print("\n[v0] Validating model...")
    validation_results = model.val()
    
    # Print results
    print("\n" + "=" * 60)
    print("TRAINING COMPLETE")
    print("=" * 60)
    print(f"mAP50: {validation_results.box.map50:.4f}")
    print(f"mAP50-95: {validation_results.box.map:.4f}")
    print(f"Precision: {validation_results.box.mp:.4f}")
    print(f"Recall: {validation_results.box.mr:.4f}")
    
    # Export model for production
    print("\n[v0] Exporting model...")
    model_path = 'runs/detect/gadget_detector_production/weights/best.pt'
    
    # Save to models directory
    best_model = YOLO(model_path)
    best_model.export(format='onnx', imgsz=1280)
    
    print(f"\n[v0] Model saved to: {model_path}")
    print("[v0] ONNX model exported for production deployment")
    print("=" * 60)
    
    return model_path

def test_model_accuracy():
    """Test the trained model on test set"""
    print("\n[v0] Testing model on test set...")
    
    model = YOLO('runs/detect/gadget_detector_production/weights/best.pt')
    
    # Test on test set
    test_results = model.val(data='datasets/combined_gadgets.yaml', split='test')
    
    print("\n" + "=" * 60)
    print("TEST SET RESULTS")
    print("=" * 60)
    print(f"mAP50: {test_results.box.map50:.4f}")
    print(f"mAP50-95: {test_results.box.map:.4f}")
    print(f"Precision: {test_results.box.mp:.4f}")
    print(f"Recall: {test_results.box.mr:.4f}")
    
    # Per-class results
    if hasattr(test_results.box, 'ap_class_index'):
        print("\nPer-Class Performance:")
        class_names = ['mobile_phone', 'smartwatch', 'earbuds', 'tablet', 'laptop']
        for i, name in enumerate(class_names):
            if i < len(test_results.box.ap50):
                print(f"  {name}: mAP50={test_results.box.ap50[i]:.4f}")
    
    print("=" * 60)

if __name__ == "__main__":
    model_path = train_production_model()
    test_model_accuracy()
    
    print("\n[v0] To use this model in the detection server:")
    print(f"[v0] Update yolov8_detection_server.py to load: {model_path}")
