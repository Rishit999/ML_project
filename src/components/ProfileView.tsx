/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { User, Mail, Calendar, ShieldCheck, Building, Key, MapPin, Award, LogOut } from 'lucide-react';
import { UserProfile, PredictionResult } from '../types';

interface ProfileViewProps {
  currentUser: UserProfile;
  predictions: PredictionResult[];
  onLogout: () => void;
}

export default function ProfileView({ currentUser, predictions, onLogout }: ProfileViewProps) {
  // Filter predictions specifically compiled by this matched user
  const userPreds = predictions.filter(p => p.userId === currentUser.uid);
  const totalValuations = userPreds.length;
  
  // Calculate average car price calculated by this user
  const averageValue = totalValuations > 0 
    ? Math.round(userPreds.reduce((sum, p) => sum + p.predictedPrice, 0) / totalValuations)
    : 0;

  // Format date of registration
  const joinDate = currentUser.createdAt 
    ? new Date(currentUser.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown Date';

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-bold font-display text-white tracking-tight flex items-center gap-2">
          <User className="text-blue-500 h-8 w-8" /> My Workspace Profile
        </h1>
        <p className="mt-2 text-slate-400 font-display">
          Review your registered credential details, pricing activity, and role-based clearance metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* PROFILE CRUNCH BASE CARD */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-blue-500/5 blur-2xl rounded-full pointer-events-none" />
          
          <div className="relative inline-block">
            <img 
              className="h-24 w-24 rounded-full object-cover mx-auto border-4 border-blue-500/80 shadow-[0_0_15px_rgba(59,130,246,0.25)] bg-slate-950"
              src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.displayName}`}
              alt={currentUser.displayName}
              referrerPolicy="no-referrer"
            />
            <span className={`absolute bottom-0 right-1 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider font-mono border ${
              currentUser.role === 'admin' 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                : currentUser.role === 'dealer'
                ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {currentUser.role}
            </span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white font-display">{currentUser.displayName}</h2>
            <p className="text-xs text-slate-400 font-mono mt-1">{currentUser.email}</p>
          </div>

          <div className="pt-4 border-t border-slate-850 text-left space-y-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
              <Mail className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="text-slate-300 overflow-hidden text-ellipsis whitespace-nowrap">{currentUser.email}</span>
            </div>
            
            <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
              <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
              <span>Joined: <strong className="text-slate-300">{joinDate}</strong></span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
              <ShieldCheck className="h-4 w-4 text-slate-500 shrink-0" />
              <span>Status: <strong className={currentUser.approved ? "text-emerald-400" : "text-amber-400"}>
                {currentUser.approved ? "Fully Approved" : "Pending Verification"}
              </strong></span>
            </div>

            {currentUser.companyName && (
              <div className="flex items-start gap-2.5 text-xs text-slate-400 font-mono pt-1">
                <Building className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-slate-500">Corporate Affiliation:</span>
                  <span className="text-blue-400 font-semibold">{currentUser.companyName}</span>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
              <Key className="h-4 w-4 text-slate-500 shrink-0" />
              <span className="text-[10px] text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap">UID Reference: {currentUser.uid}</span>
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="w-full py-2.5 px-4 bg-slate-950 border border-slate-800 hover:border-red-900/40 text-slate-400 hover:text-red-400 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-red-950/10 cursor-pointer transition font-display"
          >
            <LogOut className="h-4 w-4" /> Sign Out Session
          </button>
        </div>

        {/* PROFILE STATS / INFORMATION CARDS */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <span className="text-xs text-slate-400 font-mono block mb-1">Price Valuations Run</span>
              <span className="text-3xl font-bold font-display text-white">{totalValuations}</span>
              <p className="text-[10px] text-slate-500 mt-2 font-mono leading-tight">Total cars predicted on Indian weights.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
              <span className="text-xs text-slate-400 font-mono block mb-1">Average Generated Value</span>
              <span className="text-2xl font-bold font-display text-emerald-400">
                {averageValue > 0 ? `₹${averageValue.toLocaleString('en-IN')}` : '₹0'}
              </span>
              <p className="text-[10px] text-slate-500 mt-2 font-mono leading-tight">Average calculated valuation on Indian market rates.</p>
            </div>
          </div>

          {/* PREDICTION LOG OVERVIEW PANEL */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-500" /> Recent Valuations Log
            </h3>
            
            {userPreds.length === 0 ? (
              <div className="text-center py-8 bg-slate-950/40 rounded-xl border border-slate-850 mb-3">
                <p className="text-sm text-slate-400 font-display">No pricing checks recorded yet.</p>
                <p className="text-xs text-slate-500 mt-1">Estimations you perform in the pricing applet will record here.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {userPreds.slice(0, 5).map(p => (
                  <div key={p.id} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex items-center justify-between hover:border-slate-800 transition">
                    <div>
                      <span className="font-semibold text-xs text-white block">
                        {p.features.year} {p.features.brand} {p.features.model}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {p.features.location} • {p.features.mileage.toLocaleString()} km
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-400 block">
                        ₹{p.predictedPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">
                        {new Date(p.timestamp).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* COMPLIANCE GUIDANCE DISCLAIMER */}
          <div className="bg-gradient-to-br from-blue-950/15 to-slate-900/40 border border-blue-900/20 rounded-2xl p-5 relative overflow-hidden">
            <h4 className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider mb-2">
               Indian Valuation Guidelines (1980-2027)
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-display">
               Every valuation record computed matches realistic market dynamics derived recursively from our machine-learning regressors. As an approved system stakeholder, your computations directly factor into global metrics. Please adhere to corporate standards when downloading certificates under Apex Indian rules.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
