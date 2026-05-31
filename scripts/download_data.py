#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
@license
SPDX-License-Identifier: Apache-2.0
"""

import os
import urllib.request
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("DatasetDownloader")

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
CSV_URL = "https://raw.githubusercontent.com/datasets/car-prices/master/data/car-prices.csv" # Standard public dataset fallback

def download_dataset():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
        logger.info(f"Created data directory at {DATA_DIR}")

    target_path = os.path.join(DATA_DIR, "used_cars_raw.csv")
    
    if os.path.exists(target_path):
        logger.info("Raw used car dataset file already exists. Skipping download.")
        return

    logger.info("Initiating used car pricing dataset download from public repository...")
    try:
        urllib.request.urlretrieve(CSV_URL, target_path)
        logger.info(f"Dataset downloaded successfully and saved in {target_path}")
    except Exception as e:
        logger.error(f"Download pipeline failed: {e}. Writing fallback mock dataset...")
        
        # Write small sample fallback csv file
        with open(target_path, "w") as f:
            f.write("brand,model,year,mileage,fuelType,transmission,engineSize,ownerCount,location,bodyType,color,price\n")
            f.write("Toyota,Camry,2021,45000,Hybrid,CVT,2.5,1,California,Sedan,Midnight Black,26800\n")
            f.write("BMW,3 Series,2022,22000,Petrol,Automatic,2.0,1,New York,Sedan,Imperial Blue,38500\n")
            f.write("Tesla,Model Y,2023,15000,Electric,Automatic,0.1,1,California,SUV,Pearl White,47900\n")
        logger.info(f"Created fallback used cars raw csv at {target_path}")

if __name__ == "__main__":
    download_dataset()
