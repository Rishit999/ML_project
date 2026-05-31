/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'user' | 'dealer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  approved: boolean; // dealers need admin approval
  createdAt: string;
  avatarUrl?: string;
  companyName?: string; // for dealers
  isDeactivated?: boolean; // admin block status
}

export interface PredictionFeatures {
  brand: string;
  model: string;
  year: number;
  mileage: number; // km
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  transmission: 'Manual' | 'Automatic' | 'Dual-Clutch' | 'CVT';
  engineSize: number; // L
  ownerCount: number;
  location: string;
  bodyType: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Wagon';
  color: string;
}

export interface ShapValue {
  feature: string;
  value: number;
  effect: 'positive' | 'negative';
}

export interface PredictionResult {
  id: string;
  userId: string;
  timestamp: string;
  features: PredictionFeatures;
  predictedPrice: number;
  confidenceLower: number;
  confidenceUpper: number;
  marketBand: 'Below market' | 'Fair' | 'Above market';
  shapValues: ShapValue[];
  notes?: string;
}

export interface ModelMetrics {
  version: string;
  r2: number;
  mae: number;
  rmse: number;
  trainedAt: string;
  datasetName: string;
  sampleCount: number;
  isActive: boolean;
}

export interface DatasetFile {
  id: string;
  name: string;
  size: string;
  rows: number;
  uploadedAt: string;
  status: 'validated' | 'invalid' | 'processing';
  uploadedBy: string;
}

export interface GlobalFeatureImportance {
  feature: string;
  importance: number;
}
