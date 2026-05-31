/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import DashboardShell from './components/DashboardShell';
import LandingPage from './components/LandingPage';
import PredictionForm from './components/PredictionForm';
import PredictionDetails from './components/PredictionDetails';
import HistoryLogs from './components/HistoryLogs';
import AnalyticsCharts from './components/AnalyticsCharts';
import AdminConsole from './components/AdminConsole';
import AuthView from './components/AuthView';
import ProfileView from './components/ProfileView';
import VirtualGarage from './components/VirtualGarage';
import { storage } from './lib/firebase';
import { PredictionFeatures, PredictionResult, UserProfile } from './types';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<string>('landing');
  const [currentUser, setCurrentUser] = React.useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = React.useState<UserProfile[]>([]);
  const [predictions, setPredictions] = React.useState<PredictionResult[]>([]);
  const [activePrediction, setActivePrediction] = React.useState<PredictionResult | null>(null);
  const [darkMode, setDarkMode] = React.useState<boolean>(true);

  // Synchronize on mount
  React.useEffect(() => {
    setCurrentUser(storage.getCurrentUser());
    setAllUsers(storage.getUsers());
    setPredictions(storage.getPredictions());
  }, []);

  // Sync dark class on document html
  React.useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Demo switch profile impersonation
  const handleSwitchUser = (uid: string) => {
    const freshUser = storage.switchUser(uid);
    setCurrentUser(freshUser);
    setAllUsers(storage.getUsers());
    
    // Clear active prediction state
    setActivePrediction(null);
    
    // If we were on admin and switch to normal user, go to predict tab
    if (freshUser.role !== 'admin' && activeTab === 'admin') {
      setActiveTab('predict');
    }
  };

  // Perform price calculation via Backend REST api and log to storage histories
  const handleSubmitPrediction = async (features: PredictionFeatures): Promise<PredictionResult> => {
    const response = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        features,
        userId: currentUser?.uid || 'anonymous_user'
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to process inference pipeline.');
    }

    const result: PredictionResult = await response.json();
    
    // Log to local storage lists
    storage.addPrediction(result);
    setPredictions(storage.getPredictions());
    setActivePrediction(result);

    return result;
  };

  // Handle deletions
  const handleDeletePrediction = (predId: string) => {
    // Note: confirm() can be blocked/throw inside sandboxed cross-origin preview iframes.
    // We execute deletion immediately to maintain reliable sandbox compatibility.
    storage.deletePrediction(predId);
    setPredictions(storage.getPredictions());
    if (activePrediction?.id === predId) {
      setActivePrediction(null);
    }
  };

  // Admin user actions
  const handleDeactivateUser = (uid: string) => {
    storage.deactivateUser(uid);
    setAllUsers(storage.getUsers());
    if (currentUser?.uid === uid) {
      setCurrentUser(storage.getCurrentUser());
    }
  };

  const handleApproveDealer = (uid: string) => {
    storage.approveDealer(uid);
    setAllUsers(storage.getUsers());
    if (currentUser?.uid === uid) {
      setCurrentUser(storage.getCurrentUser());
    }
  };

  const handleLogout = () => {
    storage.logout();
    setCurrentUser(null);
    setActiveTab('landing');
  };

  // Enforce Sign Up Or Log In authentication first
  if (!currentUser) {
    return (
      <AuthView 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setAllUsers(storage.getUsers());
          setActiveTab('landing');
        }}
        onSignUpSuccess={(email, name, role, companyName) => {
          // Automatic login triggered in internal handler
        }}
      />
    );
  }

  // Render correct tab panels
  const renderTabContent = () => {
    switch (activeTab) {
      case 'landing':
        return (
          <LandingPage 
            onStart={() => setActiveTab('predict')} 
            setActiveTab={setActiveTab}
          />
        );
      
      case 'predict':
        return activePrediction ? (
          <PredictionDetails 
            prediction={activePrediction} 
            currentUser={currentUser}
            onReset={() => setActivePrediction(null)}
          />
        ) : (
          <PredictionForm 
            currentUser={currentUser}
            onSubmitPrediction={handleSubmitPrediction}
          />
        );
      
      case 'history':
        return (
          <HistoryLogs 
            predictions={predictions}
            onDelete={handleDeletePrediction}
            currentUser={currentUser}
          />
        );
      
      case 'garage':
        return (
          <VirtualGarage 
            currentUser={currentUser}
            predictions={predictions}
          />
        );
      
      case 'analytics':
        return (
          <AnalyticsCharts 
            predictions={predictions}
            currentUser={currentUser}
          />
        );
      
      case 'admin':
        if (currentUser?.role !== 'admin') {
          return (
            <div className="p-8 text-center">
              <h2 className="text-xl font-bold font-display text-white">Access Violation</h2>
              <p className="text-slate-400 mt-2 text-sm">You do not have administrative claims to access this panel.</p>
            </div>
          );
        }
        return (
          <AdminConsole 
            users={allUsers}
            onDeactivateUser={handleDeactivateUser}
            onApproveDealer={handleApproveDealer}
          />
        );

      case 'profile':
        return (
          <ProfileView 
            currentUser={currentUser}
            predictions={predictions}
            onLogout={handleLogout}
          />
        );

      default:
        return (
          <div className="p-12 text-center text-slate-500">
             Unknown tab selected in router layout.
          </div>
        );
    }
  };

  return (
    <DashboardShell
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      currentUser={currentUser}
      allUsers={allUsers}
      onSwitchUser={handleSwitchUser}
      darkMode={darkMode}
      setDarkMode={setDarkMode}
    >
      {renderTabContent()}
    </DashboardShell>
  );
}
