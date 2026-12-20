"""
Dataset Preparation Script for Electronic Gadgets Detection
This script helps prepare and augment your custom dataset
"""

import os
import shutil
from pathlib import Path
import cv2
import numpy as np
from sklearn.model_selection import train_test_split
import albumentations as A

class DatasetPreparator:
    """Prepare custom dataset for YOLOv8 training"""
    
    def __init__(self, source_dir, output_dir, train_split=0.8, val_split=0.1):
        self.source_dir = Path(source_dir)
        self.output_dir = Path(output_dir)
        self.train_split = train_split
        self.val_split = val_split
        self.test_split = 1 - train_split - val_split
        
    def create_directory_structure(self):
        """Create YOLOv8 dataset directory structure"""
        
        for split in ['train', 'val', 'test']:
            (self.output_dir / split / 'images').mkdir(parents=True, exist_ok=True)
            (self.output_dir / split / 'labels').mkdir(parents=True, exist_ok=True)
        
        print("[v0] Created directory structure")
    
    def augment_image(self, image_path, label_path, num_augmentations=3):
        """
        Apply data augmentation to increase dataset size
        
        Args:
            image_path: Path to image file
            label_path: Path to YOLO format label file
            num_augmentations: Number of augmented copies to create
        """
        
        # Define augmentation pipeline
        transform = A.Compose([
            A.HorizontalFlip(p=0.5),
            A.RandomBrightnessContrast(p=0.3),
            A.GaussNoise(p=0.2),
            A.Blur(blur_limit=3, p=0.2),
            A.RandomGamma(p=0.3),
            A.HueSaturationValue(p=0.3),
        ], bbox_params=A.BboxParams(format='yolo', label_fields=['class_labels']))
        
        # Read image
        image = cv2.imread(str(image_path))
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Read YOLO labels
        with open(label_path, 'r') as f:
            labels = f.readlines()
        
        bboxes = []
        class_labels = []
        
        for label in labels:
            parts = label.strip().split()
            class_id = int(parts[0])
            bbox = [float(x) for x in parts[1:]]
            class_labels.append(class_id)
            bboxes.append(bbox)
        
        augmented_images = []
        
        # Generate augmented copies
        for i in range(num_augmentations):
            try:
                augmented = transform(image=image, bboxes=bboxes, class_labels=class_labels)
                augmented_images.append({
                    'image': augmented['image'],
                    'bboxes': augmented['bboxes'],
                    'class_labels': augmented['class_labels']
                })
            except Exception as e:
                print(f"[v0] Augmentation error: {e}")
                continue
        
        return augmented_images
    
    def split_dataset(self):
        """Split dataset into train, validation, and test sets"""
        
        # Get all image files
        image_files = list(self.source_dir.glob('images/*.jpg')) + \
                     list(self.source_dir.glob('images/*.png'))
        
        # Split dataset
        train_files, temp_files = train_test_split(
            image_files, 
            train_size=self.train_split, 
            random_state=42
        )
        
        val_files, test_files = train_test_split(
            temp_files,
            train_size=self.val_split / (self.val_split + self.test_split),
            random_state=42
        )
        
        print(f"[v0] Dataset split:")
        print(f"  Train: {len(train_files)} images")
        print(f"  Val: {len(val_files)} images")
        print(f"  Test: {len(test_files)} images")
        
        return {
            'train': train_files,
            'val': val_files,
            'test': test_files
        }
    
    def copy_files(self, split_dict):
        """Copy files to appropriate directories"""
        
        for split, files in split_dict.items():
            for img_file in files:
                # Copy image
                dest_img = self.output_dir / split / 'images' / img_file.name
                shutil.copy2(img_file, dest_img)
                
                # Copy corresponding label
                label_file = self.source_dir / 'labels' / f"{img_file.stem}.txt"
                if label_file.exists():
                    dest_label = self.output_dir / split / 'labels' / f"{img_file.stem}.txt"
                    shutil.copy2(label_file, dest_label)
        
        print("[v0] Files copied successfully")
    
    def prepare(self):
        """Main preparation pipeline"""
        
        print("[v0] Starting dataset preparation...")
        
        # Create directory structure
        self.create_directory_structure()
        
        # Split dataset
        split_dict = self.split_dataset()
        
        # Copy files
        self.copy_files(split_dict)
        
        print("[v0] Dataset preparation completed!")

# Example usage
if __name__ == '__main__':
    # Configure paths
    SOURCE_DIR = './raw_dataset'  # Your raw dataset directory
    OUTPUT_DIR = './datasets/gadgets'  # Output directory for YOLOv8
    
    # Initialize preparator
    preparator = DatasetPreparator(
        source_dir=SOURCE_DIR,
        output_dir=OUTPUT_DIR,
        train_split=0.8,
        val_split=0.15
    )
    
    # Prepare dataset
    preparator.prepare()
    
    print("[v0] Dataset ready for training!")
