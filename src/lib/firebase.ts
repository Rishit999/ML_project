/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, deleteDoc, getDocFromServer, 
  Timestamp 
} from 'firebase/firestore';
import { UserProfile, PredictionResult } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize live Firebase SDK using generated app config
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();

// Establish auth state for rules alignment
signInAnonymously(auth).then(() => {
  console.log('Firebase anonymous storage credentials established.');
}).catch((err) => {
  console.warn('Firebase login bypassed (running in local default context):', err);
});

// Verify connection on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase connection established successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    } else {
      console.log("Firestore ping run complete.");
    }
  }
}
testConnection();

// Define skill-mandated Firestore error interfaces
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Seed User Accounts
export const SEED_USERS: Record<string, UserProfile> = {
  'admin_uid': {
    uid: 'admin_uid',
    email: 'admin@carpricer.ai',
    displayName: 'Aria Sterling (Admin)',
    role: 'admin',
    approved: true,
    createdAt: new Date('2025-01-15T09:00:00Z').toISOString(),
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
  },
  'dealer_uid': {
    uid: 'dealer_uid',
    email: 'dealer@classicmotors.com',
    displayName: 'Marcus Vance (Apex Motors)',
    role: 'dealer',
    approved: true,
    createdAt: new Date('2025-02-10T11:30:00Z').toISOString(),
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
    companyName: 'Classic Motors & Co',
  },
  'user_uid': {
    uid: 'user_uid',
    email: 'buyer@gmail.com',
    displayName: 'Lucas Miller',
    role: 'user',
    approved: true,
    createdAt: new Date('2025-03-01T14:20:00Z').toISOString(),
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  }
};

// Seed 20 historical Car Price Predictions
export const SEED_PREDICTIONS: PredictionResult[] = [
  {
    id: 'pred_001',
    userId: 'user_uid',
    timestamp: new Date('2026-05-28T14:32:00Z').toISOString(),
    features: {
      brand: 'Maruti Suzuki', model: 'Swift', year: 2021, mileage: 45000,
      fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.2,
      ownerCount: 1, location: 'Delhi NCR', bodyType: 'Hatchback', color: 'Silky Silver'
    },
    predictedPrice: 580000,
    confidenceLower: 536000,
    confidenceUpper: 624000,
    marketBand: 'Fair',
    shapValues: [
      { feature: 'Brand', value: -120000, effect: 'negative' },
      { feature: 'Year', value: -65000, effect: 'negative' },
      { feature: 'Mileage', value: -42000, effect: 'negative' },
      { feature: 'Fuel Type', value: 0, effect: 'positive' }
    ]
  },
  {
    id: 'pred_002',
    userId: 'user_uid',
    timestamp: new Date('2026-05-27T09:15:00Z').toISOString(),
    features: {
      brand: 'Mahindra', model: 'Thar', year: 2022, mileage: 22000,
      fuelType: 'Diesel', transmission: 'Manual', engineSize: 2.2,
      ownerCount: 1, location: 'Mumbai', bodyType: 'SUV', color: 'Napoli Black'
    },
    predictedPrice: 1355000,
    confidenceLower: 1253000,
    confidenceUpper: 1457000,
    marketBand: 'Above market',
    shapValues: [
      { feature: 'Brand', value: 180000, effect: 'positive' },
      { feature: 'Body Type', value: 210000, effect: 'positive' },
      { feature: 'Fuel Type', value: 95000, effect: 'positive' }
    ]
  },
  {
    id: 'pred_003',
    userId: 'dealer_uid',
    timestamp: new Date('2026-05-26T16:45:00Z').toISOString(),
    features: {
      brand: 'Tata', model: 'Nexon', year: 2023, mileage: 15000,
      fuelType: 'Electric', transmission: 'Automatic', engineSize: 0.1,
      ownerCount: 1, location: 'Bangalore', bodyType: 'SUV', color: 'Daytona Grey'
    },
    predictedPrice: 1540000,
    confidenceLower: 1424000,
    confidenceUpper: 1656000,
    marketBand: 'Above market',
    shapValues: [
      { feature: 'Brand', value: 20000, effect: 'positive' },
      { feature: 'Fuel Type', value: 280000, effect: 'positive' },
      { feature: 'Body Type', value: 210000, effect: 'positive' }
    ]
  },
  {
    id: 'pred_004',
    userId: 'dealer_uid',
    timestamp: new Date('2026-05-25T11:20:00Z').toISOString(),
    features: {
      brand: 'Hyundai', model: 'i20', year: 2019, mileage: 58000,
      fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.2,
      ownerCount: 2, location: 'Pune', bodyType: 'Hatchback', color: 'Blazing Red'
    },
    predictedPrice: 495000,
    confidenceLower: 457000,
    confidenceUpper: 533000,
    marketBand: 'Below market',
    shapValues: [
      { feature: 'Year', value: -145000, effect: 'negative' },
      { feature: 'Mileage', value: -85000, effect: 'negative' },
      { feature: 'Brand', value: -30000, effect: 'negative' }
    ]
  },
  {
    id: 'pred_005',
    userId: 'admin_uid',
    timestamp: new Date('2026-05-24T13:10:00Z').toISOString(),
    features: {
      brand: 'Honda', model: 'City', year: 2020, mileage: 42000,
      fuelType: 'Petrol', transmission: 'CVT', engineSize: 1.5,
      ownerCount: 1, location: 'Delhi NCR', bodyType: 'Sedan', color: 'Nexa Blue'
    },
    predictedPrice: 985000,
    confidenceLower: 911000,
    confidenceUpper: 1059000,
    marketBand: 'Fair',
    shapValues: [
      { feature: 'Brand', value: 60000, effect: 'positive' },
      { feature: 'Transmission', value: 60000, effect: 'positive' },
      { feature: 'Year', value: -110000, effect: 'negative' }
    ]
  },
  {
    id: 'pred_006', userId: 'dealer_uid', timestamp: new Date('2026-05-18T10:00:00Z').toISOString(),
    features: { brand: 'Maruti Suzuki', model: 'Alto', year: 2019, mileage: 85000, fuelType: 'Petrol', transmission: 'Manual', engineSize: 0.8, ownerCount: 2, location: 'Kolkata', bodyType: 'Hatchback', color: 'Silky Silver' },
    predictedPrice: 280000, confidenceLower: 259000, confidenceUpper: 301000, marketBand: 'Below market', shapValues: []
  },
  {
    id: 'pred_007', userId: 'user_uid', timestamp: new Date('2026-05-15T15:22:00Z').toISOString(),
    features: { brand: 'Hyundai', model: 'i10', year: 2022, mileage: 28000, fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.1, ownerCount: 1, location: 'Hyderabad', bodyType: 'Hatchback', color: 'Pearl Arctic White' },
    predictedPrice: 512000, confidenceLower: 473000, confidenceUpper: 551000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_008', userId: 'dealer_uid', timestamp: new Date('2026-05-10T12:05:00Z').toISOString(),
    features: { brand: 'Mahindra', model: 'Scorpio', year: 2021, mileage: 50000, fuelType: 'Diesel', transmission: 'Manual', engineSize: 2.2, ownerCount: 1, location: 'Ahmedabad', bodyType: 'SUV', color: 'Napoli Black' },
    predictedPrice: 1240000, confidenceLower: 1147000, confidenceUpper: 1333000, marketBand: 'Above market', shapValues: []
  },
  {
    id: 'pred_009', userId: 'dealer_uid', timestamp: new Date('2026-05-05T14:40:00Z').toISOString(),
    features: { brand: 'Toyota', model: 'Fortuner', year: 2020, mileage: 48000, fuelType: 'Diesel', transmission: 'Automatic', engineSize: 2.8, ownerCount: 1, location: 'Bangalore', bodyType: 'SUV', color: 'Pearl Arctic White' },
    predictedPrice: 3250000, confidenceLower: 3006000, confidenceUpper: 3494000, marketBand: 'Above market', shapValues: []
  },
  {
    id: 'pred_010', userId: 'user_uid', timestamp: new Date('2026-04-28T09:30:00Z').toISOString(),
    features: { brand: 'Honda', model: 'Amaze', year: 2021, mileage: 38000, fuelType: 'Petrol', transmission: 'CVT', engineSize: 1.2, ownerCount: 1, location: 'Chennai', bodyType: 'Sedan', color: 'Nexa Blue' },
    predictedPrice: 720000, confidenceLower: 666000, confidenceUpper: 774000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_011', userId: 'dealer_uid', timestamp: new Date('2026-04-22T16:15:00Z').toISOString(),
    features: { brand: 'Kia', model: 'Seltos', year: 2022, mileage: 30000, fuelType: 'Petrol', transmission: 'Automatic', engineSize: 1.5, ownerCount: 2, location: 'Delhi NCR', bodyType: 'SUV', color: 'Daytona Grey' },
    predictedPrice: 1410000, confidenceLower: 1304000, confidenceUpper: 1516000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_012', userId: 'admin_uid', timestamp: new Date('2026-04-15T11:00:00Z').toISOString(),
    features: { brand: 'Skoda', model: 'Octavia', year: 2018, mileage: 65000, fuelType: 'Petrol', transmission: 'Dual-Clutch', engineSize: 1.8, ownerCount: 3, location: 'Mumbai', bodyType: 'Sedan', color: 'Midnight Black' },
    predictedPrice: 1150000, confidenceLower: 1063000, confidenceUpper: 1237000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_013', userId: 'user_uid', timestamp: new Date('2026-04-10T10:30:00Z').toISOString(),
    features: { brand: 'Maruti Suzuki', model: 'Baleno', year: 2020, mileage: 52000, fuelType: 'Petrol', transmission: 'CVT', engineSize: 1.2, ownerCount: 1, location: 'Pune', bodyType: 'Hatchback', color: 'Nexa Blue' },
    predictedPrice: 665000, confidenceLower: 615000, confidenceUpper: 715000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_014', userId: 'dealer_uid', timestamp: new Date('2026-04-01T13:45:00Z').toISOString(),
    features: { brand: 'Toyota', model: 'Innova Crysta', year: 2021, mileage: 42000, fuelType: 'Diesel', transmission: 'Automatic', engineSize: 2.4, ownerCount: 1, location: 'Mumbai', bodyType: 'SUV', color: 'Silky Silver' },
    predictedPrice: 2150000, confidenceLower: 1988000, confidenceUpper: 2312000, marketBand: 'Above market', shapValues: []
  },
  {
    id: 'pred_015', userId: 'user_uid', timestamp: new Date('2026-03-24T15:00:00Z').toISOString(),
    features: { brand: 'Hyundai', model: 'Santro', year: 2018, mileage: 90000, fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.0, ownerCount: 2, location: 'Kolkata', bodyType: 'Hatchback', color: 'Blazing Red' },
    predictedPrice: 310000, confidenceLower: 286000, confidenceUpper: 334000, marketBand: 'Below market', shapValues: []
  },
  {
    id: 'pred_016', userId: 'dealer_uid', timestamp: new Date('2026-02-18T14:32:00Z').toISOString(),
    features: { brand: 'Kia', model: 'Sonet', year: 2022, mileage: 25000, fuelType: 'Diesel', transmission: 'Automatic', engineSize: 1.5, ownerCount: 1, location: 'Delhi NCR', bodyType: 'SUV', color: 'Midnight Black' },
    predictedPrice: 1160000, confidenceLower: 1073000, confidenceUpper: 1247000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_017', userId: 'dealer_uid', timestamp: new Date('2026-02-10T11:00:00Z').toISOString(),
    features: { brand: 'Skoda', model: 'Rapid', year: 2020, mileage: 58000, fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.0, ownerCount: 1, location: 'Bangalore', bodyType: 'Sedan', color: 'Daytona Grey' },
    predictedPrice: 790000, confidenceLower: 730000, confidenceUpper: 850000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_018', userId: 'user_uid', timestamp: new Date('2026-01-20T10:15:00Z').toISOString(),
    features: { brand: 'Tata', model: 'Safari', year: 2020, mileage: 75000, fuelType: 'Diesel', transmission: 'Automatic', engineSize: 2.0, ownerCount: 2, location: 'Mumbai', bodyType: 'SUV', color: 'Napoli Black' },
    predictedPrice: 1680000, confidenceLower: 1554000, confidenceUpper: 1806000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_019', userId: 'dealer_uid', timestamp: new Date('2025-12-15T15:45:00Z').toISOString(),
    features: { brand: 'Maruti Suzuki', model: 'WagonR', year: 2021, mileage: 41000, fuelType: 'Petrol', transmission: 'Manual', engineSize: 1.2, ownerCount: 1, location: 'Delhi NCR', bodyType: 'Hatchback', color: 'Silky Silver' },
    predictedPrice: 510000, confidenceLower: 471000, confidenceUpper: 549000, marketBand: 'Fair', shapValues: []
  },
  {
    id: 'pred_020', userId: 'admin_uid', timestamp: new Date('2025-11-20T12:00:00Z').toISOString(),
    features: { brand: 'Toyota', model: 'Camry Hybrid', year: 2023, mileage: 8000, fuelType: 'Hybrid', transmission: 'CVT', engineSize: 2.5, ownerCount: 1, location: 'Bangalore', bodyType: 'Sedan', color: 'Pearl Arctic White' },
    predictedPrice: 3850000, confidenceLower: 3561000, confidenceUpper: 4139000, marketBand: 'Above market', shapValues: []
  }
];

export class StorageEngine {
  private users: Record<string, UserProfile>;
  private predictions: PredictionResult[];
  private currentUser: UserProfile | null = null;

  constructor() {
    const cachedUsers = localStorage.getItem('carpricer_users');
    const cachedPreds = localStorage.getItem('carpricer_predictions');
    const cachedCurrent = localStorage.getItem('carpricer_curr_user');

    this.users = cachedUsers ? JSON.parse(cachedUsers) : { ...SEED_USERS };
    this.predictions = cachedPreds ? JSON.parse(cachedPreds) : [ ...SEED_PREDICTIONS ];
    this.currentUser = cachedCurrent ? JSON.parse(cachedCurrent) : null;
  }

  private persist() {
    localStorage.setItem('carpricer_users', JSON.stringify(this.users));
    localStorage.setItem('carpricer_predictions', JSON.stringify(this.predictions));
    localStorage.setItem('carpricer_curr_user', JSON.stringify(this.currentUser));
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public getUsers(): UserProfile[] {
    return Object.values(this.users);
  }

  public getPredictions(): PredictionResult[] {
    return this.predictions;
  }

  public switchUser(uid: string): UserProfile {
    if (this.users[uid]) {
      this.currentUser = this.users[uid];
      this.persist();
      return this.currentUser;
    }
    throw new Error('User not found');
  }

  public register(email: string, name: string, role: 'user' | 'dealer', companyName?: string): UserProfile {
    const isDealer = role === 'dealer';
    const uid = `user_${Math.random().toString(36).substring(2, 11)}`;
    const randomAvatar = `https://images.unsplash.com/photo-${['1534528741775-53994a69daeb', '1539571696357-5a69c17a67c6', '1506794778202-cad84cf45f1d'][Math.floor(Math.random() * 3)]}?auto=format&fit=crop&w=150&q=80`;

    const newUser: UserProfile = {
      uid,
      email,
      displayName: name,
      role,
      approved: !isDealer, 
      createdAt: new Date().toISOString(),
      avatarUrl: randomAvatar,
      companyName: isDealer ? companyName || 'Delta Dealership' : undefined
    };

    this.users[uid] = newUser;
    this.currentUser = newUser;
    this.persist();

    // Live Sync to cloud Firestore
    const userRef = doc(db, 'users', uid);
    setDoc(userRef, {
      uid,
      email,
      displayName: name,
      role,
      approved: !isDealer,
      createdAt: Timestamp.fromDate(new Date(newUser.createdAt)),
      avatarUrl: randomAvatar,
      companyName: isDealer ? companyName || 'Delta Dealership' : null
    }).then(() => {
      console.log(`Successfully persisted ${newUser.displayName} to cloud Firestore.`);
    }).catch((err) => {
      try {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
      } catch (loggedErr) {
        console.warn("Firestore user sync warning captured:", loggedErr);
      }
    });

    return newUser;
  }

  public addPrediction(pred: PredictionResult) {
    this.predictions.unshift(pred);
    this.persist();

    // Live Sync to cloud Firestore
    const predRef = doc(db, 'predictions', pred.userId, 'items', pred.id);
    setDoc(predRef, {
      id: pred.id,
      userId: pred.userId,
      timestamp: Timestamp.fromDate(new Date(pred.timestamp)),
      features: pred.features,
      predictedPrice: pred.predictedPrice,
      confidenceLower: pred.confidenceLower,
      confidenceUpper: pred.confidenceUpper,
      marketBand: pred.marketBand,
      shapValues: pred.shapValues,
      notes: pred.notes || ''
    }).then(() => {
      console.log(`Successfully logged transaction prediction ${pred.id} directly to cloud Firestore.`);
    }).catch((err) => {
      try {
        handleFirestoreError(err, OperationType.CREATE, `predictions/${pred.userId}/items/${pred.id}`);
      } catch (loggedErr) {
        console.warn("Firestore prediction logging sync warning captured:", loggedErr);
      }
    });
  }

  public deletePrediction(predId: string) {
    const pred = this.predictions.find(p => p.id === predId);
    this.predictions = this.predictions.filter(p => p.id !== predId);
    this.persist();

    if (pred) {
      // Direct Firestore deletion
      const predRef = doc(db, 'predictions', pred.userId, 'items', pred.id);
      deleteDoc(predRef).then(() => {
        console.log(`Successfully deleted prediction trace ${predId} from cloud Firestore.`);
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.DELETE, `predictions/${pred.userId}/items/${pred.id}`);
        } catch (loggedErr) {
          console.warn("Firestore trace deletion warning captured:", loggedErr);
        }
      });
    }
  }

  public updateProfile(uid: string, fields: Partial<UserProfile>) {
    if (this.users[uid]) {
      this.users[uid] = { ...this.users[uid], ...fields as any };
      if (this.currentUser?.uid === uid) {
        this.currentUser = this.users[uid];
      }
      this.persist();

      // Firestore change sync
      const updated = this.users[uid];
      const userRef = doc(db, 'users', uid);
      setDoc(userRef, {
        uid: updated.uid,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        approved: updated.approved,
        createdAt: Timestamp.fromDate(new Date(updated.createdAt)),
        avatarUrl: updated.avatarUrl || '',
        companyName: updated.companyName || null,
        isDeactivated: updated.isDeactivated || false
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
        } catch (loggedErr) {
          console.warn("Firestore profile update trace sync failed:", loggedErr);
        }
      });
    }
  }

  public deactivateUser(uid: string) {
    if (this.users[uid]) {
      this.users[uid].approved = false;
      this.users[uid].isDeactivated = true;
      if (this.currentUser?.uid === uid) {
        this.currentUser.approved = false;
        this.currentUser.isDeactivated = true;
      }
      this.persist();
      this.updateProfile(uid, { approved: false, isDeactivated: true });
    }
  }

  public approveDealer(uid: string) {
    if (this.users[uid]) {
      this.users[uid].approved = true;
      this.users[uid].isDeactivated = false;
      if (this.currentUser?.uid === uid) {
        this.currentUser.approved = true;
        this.currentUser.isDeactivated = false;
      }
      this.persist();
      this.updateProfile(uid, { approved: true, isDeactivated: false });
    }
  }

  public login(email: string): UserProfile {
    const matchedUser = Object.values(this.users).find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!matchedUser) {
      throw new Error(`Profile with email ${email} does not exist. Please Sign Up first.`);
    }

    if (matchedUser.isDeactivated) {
      throw new Error("This account has been blocked by the admin. Access denied.");
    }

    this.currentUser = matchedUser;
    this.persist();
    return matchedUser;
  }

  public logout() {
    this.currentUser = null;
    this.persist();
  }
}

export const storage = new StorageEngine();
export default storage;
