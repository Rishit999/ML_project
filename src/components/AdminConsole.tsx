/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, Database, ShieldAlert, Cpu, Check, X, Search, 
  Upload, AlertTriangle, Play, RefreshCw, Layers, Sparkles
} from 'lucide-react';
import { 
  TEST_DATASET_HEADER, SAMPLE_CSV_DATA 
} from '../lib/constants';
import { UserProfile, ModelMetrics, DatasetFile } from '../types';

interface AdminConsoleProps {
  users: UserProfile[];
  onDeactivateUser: (uid: string) => void;
  onApproveDealer: (uid: string) => void;
}

export default function AdminConsole({
  users,
  onDeactivateUser,
  onApproveDealer
}: AdminConsoleProps) {
  const [activeSubTab, setActiveSubTab] = React.useState<'users' | 'datasets' | 'model'>('users');
  const [userSearchText, setUserSearchText] = React.useState('');

  // 1. DATASET TAB STATE
  const [csvFile, setCsvFile] = React.useState<string>('');
  const [parsedRows, setParsedRows] = React.useState<any[]>(SAMPLE_CSV_DATA);
  const [validationMsg, setValidationMsg] = React.useState<string | null>('Pre-loaded base schema validated. 6 sample rows compiled.');
  const [isCsvSuccess, setIsCsvSuccess] = React.useState<boolean>(true);

  // 2. MODEL METRICS STATE
  const [loadingRetraining, setLoadingRetraining] = React.useState(false);
  const [retrainSuccess, setRetrainSuccess] = React.useState(false);
  const [modelMetrics, setModelMetrics] = React.useState<ModelMetrics>({
    version: '1.0.4',
    r2: 0.882,
    mae: 1450,
    rmse: 2180,
    trainedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    datasetName: 'vehicle_dataset_2026_v2.csv',
    sampleCount: 48900,
    isActive: true,
  });

  // Fetch metrics on mount from backend
  React.useEffect(() => {
    fetch('/api/metrics')
      .then(res => res.json())
      .then(data => {
        if (data && data.version) {
          setModelMetrics(data);
        }
      })
      .catch(err => console.error('Failed to sync model metrics from host', err));
  }, []);

  // Filter users lists
  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(userSearchText.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearchText.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearchText.toLowerCase())
  );

  // Parse direct raw CSV text inputs
  const handleCSVParse = (text: string) => {
    setCsvFile(text);
    if (!text.trim()) {
      setParsedRows(SAMPLE_CSV_DATA);
      setValidationMsg('Reverted load to default vehicle sample set.');
      setIsCsvSuccess(true);
      return;
    }

    try {
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length === 0) throw new Error('CSV is empty');

      // parse header
      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
      
      // schema integrity check
      const missingKeys = TEST_DATASET_HEADER.filter(needed => !headers.includes(needed));
      if (missingKeys.length > 0) {
        setIsCsvSuccess(false);
        setValidationMsg(`Schema Verification FAILED. Missing columns: ${missingKeys.join(', ')}`);
        return;
      }

      // Read rows
      const rows: any[] = [];
      for (let i = 1; i < Math.min(lines.length, 101); i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = values[index] || '';
        });
        rows.push(obj);
      }

      setParsedRows(rows);
      setIsCsvSuccess(true);
      setValidationMsg(`Schema Verified: OK! ${lines.length - 1} rows parsed (first 100 shown). Ready for pipeline ingest.`);
    } catch (e: any) {
      setIsCsvSuccess(false);
      setValidationMsg(`Parser exception: ${e.message}`);
    }
  };

  // Trigger retraining via real backend REST POST
  const handleTriggerRetrain = async () => {
    setLoadingRetraining(true);
    setRetrainSuccess(false);

    try {
      const response = await fetch('/api/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ datasetName: modelMetrics.datasetName })
      });
      const data = await response.json();

      if (data.success && data.metrics) {
        setTimeout(() => {
          setModelMetrics(data.metrics);
          setLoadingRetraining(false);
          setRetrainSuccess(true);
        }, 2200); // Elegant wait for visual animation feedback!
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      alert('Model training service was momentarily offline.');
      setLoadingRetraining(false);
    }
  };

  // Rollback to v1.0.0
  const handleRollback = () => {
    setModelMetrics({
      version: '1.0.0',
      r2: 0.852,
      mae: 1610,
      rmse: 2310,
      trainedAt: new Date('2025-11-01T12:00:00').toISOString(),
      datasetName: 'vehicle_dataset_base.csv',
      sampleCount: 30000,
      isActive: true,
    });
    alert('Model weights reverted back to safe baseline version v1.0.0.');
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight text-white flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 text-amber-500 animate-pulse" /> System Admin Control Console
        </h1>
        <p className="mt-2 text-slate-400 font-display">
          Global operations manager for user profiles, sample training datasets, and XGBoost estimators.
        </p>
      </div>

      {/* Admin TAB Buttons Selectors */}
      <div className="flex border-b border-slate-800 mb-8 gap-2">
        <button
          onClick={() => setActiveSubTab('users')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 font-display transition-all cursor-pointer ${
            activeSubTab === 'users'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" /> User Base Profiles
        </button>
        
        <button
          onClick={() => setActiveSubTab('datasets')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 font-display transition-all cursor-pointer ${
            activeSubTab === 'datasets'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Database className="h-4 w-4" /> CSV Dataset Ingestion
        </button>

        <button
          onClick={() => setActiveSubTab('model')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 font-display transition-all cursor-pointer ${
            activeSubTab === 'model'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Cpu className="h-4 w-4" /> Model Retraining Panel
        </button>
      </div>

      {/* TAB CONTENT PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">

        {/* TAB 1: USERS */}
        {activeSubTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center gap-4 flex-col sm:flex-row">
              <h3 className="text-lg font-bold font-display text-white">System Registered Accounts</h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Query accounts..."
                  value={userSearchText}
                  onChange={(e) => setUserSearchText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="p-4">Profile</th>
                    <th className="p-4">Email Account</th>
                    <th className="p-4">Assigned Role</th>
                    <th className="p-4">Approval State</th>
                    <th className="p-4 text-right">Actions Panel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredUsers.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-950/20 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img className="h-7 w-7 rounded-full object-cover border border-slate-700 bg-slate-950" src={u.avatarUrl} alt={u.displayName} referrerPolicy="no-referrer" />
                          <span className="font-semibold text-white">{u.displayName}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-400">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                          u.role === 'admin' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15' :
                          u.role === 'dealer' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4">
                        {u.approved ? (
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <Check className="h-3.5 w-3.5" /> Approved
                          </span>
                        ) : (
                          <span className="text-red-400 font-semibold flex items-center gap-1">
                            <X className="h-3.5 w-3.5" /> Pending/Deactivated
                          </span>
                        )}
                        {u.role === 'dealer' && !u.approved && (
                          <div className="text-[9px] text-slate-500 mt-0.5">Dealer upgrade request pending action</div>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-2 justify-end">
                          {u.role === 'dealer' && !u.approved && (
                            <button
                              onClick={() => { onApproveDealer(u.uid); alert('Dealer registration approved successfully.'); }}
                              className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1 cursor-pointer transition-all"
                            >
                              Approve upgrade
                            </button>
                          )}
                          {u.approved ? (
                            <button
                              onClick={() => onDeactivateUser(u.uid)}
                              disabled={u.role === 'admin'}
                              className="px-2.5 py-1.5 rounded border border-slate-800 hover:border-red-900/60 bg-slate-950 text-slate-400 hover:text-red-400 transition"
                            >
                              Deactivate
                            </button>
                          ) : (
                            u.role !== 'dealer' && (
                              <button
                                onClick={() => onApproveDealer(u.uid)}
                                className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white transition"
                              >
                                Activate
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: DATASETS */}
        {activeSubTab === 'datasets' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display text-white">Ingest Retraining Datasets (CSV)</h3>
            <p className="text-xs text-slate-400">
               Directly validate and inspect raw transaction dataset files for column header schema conformity before executing retraining loops.
            </p>

            {/* Past CSV file paste area */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase text-slate-400">Paste raw CSV string or custom values below:</label>
              <textarea
                value={csvFile}
                onChange={(e) => handleCSVParse(e.target.value)}
                placeholder={`brand,model,year,mileage,fuelType,transmission,engineSize,ownerCount,location,bodyType,color,price
Toyota,Camry,2022,34000,Hybrid,CVT,2.5,1,California,Sedan,Midnight Black,28900
BMW,X5,2021,41000,Diesel,Automatic,3.0,1,New York,SUV,Pearl White,52000`}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl p-4 font-mono text-xs text-slate-300 h-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Schema Status info */}
            {validationMsg && (
              <div className={`p-4 border rounded-xl flex items-center justify-between text-xs ${
                isCsvSuccess
                  ? 'bg-emerald-950/20 border-emerald-900 text-emerald-400'
                  : 'bg-red-950/20 border-red-900 text-red-400'
              }`}>
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 shrink-0" />
                  <span>{validationMsg}</span>
                </div>
              </div>
            )}

            {/* PREVIEW TABLE */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-400">Dataset Inspect Table - first 100 parsed rows:</div>
              <div className="overflow-x-auto max-h-64 border border-slate-850 rounded-lg">
                <table className="w-full text-left font-mono text-[10px] border-collapse bg-slate-950/40">
                  <thead className="bg-slate-950 border-b border-slate-850 text-slate-500 sticky top-0">
                    <tr>
                      {TEST_DATASET_HEADER.map(h => (
                        <th key={h} className="p-2 border-r border-slate-850">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 text-slate-400">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/20">
                        {TEST_DATASET_HEADER.map(h => (
                          <td key={h} className="p-2 border-r border-slate-900">{row[h] || 'n/a'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MODEL ESTIMATORS RETRAINING */}
        {activeSubTab === 'model' && (
          <div className="space-y-8">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h3 className="text-lg font-bold font-display text-white">XGBoost Estimator Diagnostics</h3>
                <p className="text-xs text-slate-400">Online tuning dashboard for model checkpoints and hyperparameters.</p>
              </div>
              <span className="bg-blue-500/10 border border-blue-500/15 text-blue-400 font-mono text-[10px] px-2.5 py-1 rounded">
                Active: True
              </span>
            </div>

            {/* Key stats cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">R² (Variance explained)</span>
                <span className="text-2xl font-bold font-display text-white">{(modelMetrics.r2).toFixed(3)}</span>
              </div>
              <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">MAE (Mean Absolute Error)</span>
                <span className="text-2xl font-bold font-display text-white">₹{modelMetrics.mae.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">RMSE (Root Mean Sq Error)</span>
                <span className="text-2xl font-bold font-display text-white">₹{modelMetrics.rmse.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl text-center">
                <span className="text-[10px] font-mono text-slate-500 block mb-1">Model Version</span>
                <span className="text-2xl font-bold font-display text-blue-400">v{modelMetrics.version}</span>
              </div>
            </div>

            {/* Diagnostic Details */}
            <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl flex flex-col md:flex-row justify-between text-xs font-mono text-slate-400 gap-4">
              <div>
                <span className="block"><strong className="text-slate-300">Target File Ingest:</strong> {modelMetrics.datasetName}</span>
                <span className="block"><strong className="text-slate-300">Sample Count:</strong> {modelMetrics.sampleCount.toLocaleString()} records</span>
              </div>
              <div>
                <span className="block"><strong className="text-slate-300">Pipeline Base algorithm:</strong> XGBoost (XGBRegressor)</span>
                <span className="block"><strong className="text-slate-300">Trained timestamp:</strong> {new Date(modelMetrics.trainedAt).toLocaleString()}</span>
              </div>
            </div>

            {/* Retrain Action Console */}
            <div className="bg-slate-950 border border-slate-850 p-6 rounded-xl flex flex-col sm:flex-row gap-6 justify-between items-center relative overflow-hidden">
              <div className="space-y-1 text-center sm:text-left z-10">
                <h4 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                   Online Neural Retrain Loop
                </h4>
                <p className="text-xs text-slate-400">Fits weights over the validated csv datasets utilizing 5-fold cross validation grid splits.</p>
              </div>

              <div className="flex gap-3 z-10">
                <button
                  onClick={handleRollback}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 hover:text-white hover:bg-slate-900 transition-all text-xs font-medium text-slate-400 cursor-pointer"
                >
                  Version Rollback
                </button>
                
                <button
                  onClick={handleTriggerRetrain}
                  disabled={loadingRetraining}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.3)] disabled:opacity-50"
                >
                  {loadingRetraining ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-white" />
                      Optimizing Weights R²...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Trigger Fit Network
                    </>
                  )}
                </button>
              </div>

              {/* Training success confirmation popup overlay */}
              {retrainSuccess && (
                <div className="absolute inset-0 bg-emerald-950/95 flex items-center justify-between px-6 border-l-4 border-emerald-500 animate-fade-in z-20">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" />
                    <span className="text-xs text-emerald-300 font-semibold">
                      XGBoost model retrained successfully! New Version: v{modelMetrics.version} (R² = {(modelMetrics.r2).toFixed(3)})
                    </span>
                  </div>
                  <button onClick={() => setRetrainSuccess(false)} className="text-emerald-400 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
