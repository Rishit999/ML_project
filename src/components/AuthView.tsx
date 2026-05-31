/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Car, Key, Mail, User, ShieldAlert, CheckCircle, ArrowRight, Building } from 'lucide-react';
import { UserProfile } from '../types';
import { storage } from '../lib/firebase';

interface AuthViewProps {
  onLoginSuccess: (user: UserProfile) => void;
  onSignUpSuccess: (email: string, name: string, role: 'user' | 'dealer', companyName?: string) => void;
}

export default function AuthView({ onLoginSuccess, onSignUpSuccess }: AuthViewProps) {
  const [activeMode, setActiveMode] = React.useState<'login' | 'signup'>('login');
  
  // Login fields
  const [loginEmail, setLoginEmail] = React.useState('');
  
  // Register fields
  const [registerEmail, setRegisterEmail] = React.useState('');
  const [registerName, setRegisterName] = React.useState('');
  const [registerRole, setRegisterRole] = React.useState<'user' | 'dealer'>('user');
  const [registerCompany, setRegisterCompany] = React.useState('');

  const [stateError, setStateError] = React.useState<string | null>(null);
  const [stateSuccess, setStateSuccess] = React.useState<string | null>(null);

  // Storage local load helper to handle login checks
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStateError(null);
    setStateSuccess(null);

    if (!loginEmail.trim()) {
      setStateError('Please enter a valid email address.');
      return;
    }

    try {
      const user = storage.login(loginEmail.trim());
      setStateSuccess(`Welcome back, ${user.displayName}! Access granted.`);
      setTimeout(() => {
        onLoginSuccess(user);
      }, 800);
    } catch (err: any) {
      setStateError(err.message || 'Authentication failed.');
    }
  };

  // Create a new account
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStateError(null);
    setStateSuccess(null);

    if (!registerEmail.trim() || !registerName.trim()) {
      setStateError('Email and Name fields are required.');
      return;
    }

    if (registerRole === 'dealer' && !registerCompany.trim()) {
      setStateError('Please provide your Dealership Company Name.');
      return;
    }

    try {
      // Check if email already exists
      const existingUser = storage.getUsers().find((u: any) => u.email.toLowerCase() === registerEmail.trim().toLowerCase());
      if (existingUser) {
        setStateError('An account with this email already exists. Please choose Log In instead.');
        return;
      }

      const newUser = storage.register(
        registerEmail.trim(), 
        registerName.trim(), 
        registerRole, 
        registerRole === 'dealer' ? registerCompany.trim() : undefined
      );

      setStateSuccess(`Congratulations, registration complete! Logging in as ${newUser.displayName}.`);
      setTimeout(() => {
        onLoginSuccess(newUser);
      }, 1000);
    } catch (err: any) {
      setStateError(err.message || 'Signature of key profile failed.');
    }
  };

  // Instant login for demo convenience as requested by the framework spec
  const handleQuickLogin = (email: string) => {
    setStateError(null);
    setStateSuccess(null);
    try {
      const user = storage.login(email);
      setStateSuccess(`Signing in as ${user.displayName}...`);
      setTimeout(() => {
        onLoginSuccess(user);
      }, 800);
    } catch (err: any) {
      setStateError(err.message);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        
        {/* LOGO */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-[0_0_20px_rgba(59,130,246,0.4)]">
            <Car className="h-7 w-7 text-white animate-pulse" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold font-display tracking-tight text-white">
            Car<span className="text-blue-500">PricerAI</span>
          </h2>
          <p className="mt-2 text-xs text-slate-400 font-mono tracking-wider uppercase">
             Indian Automotive XGBoost Valuation Engine
          </p>
        </div>

        {/* AUTH CARD */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-32 w-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none" />
          
          {/* TABS Selector */}
          <div className="flex border-b border-slate-800 mb-6">
            <button
              onClick={() => { setActiveMode('login'); setStateError(null); }}
              className={`flex-1 pb-3 text-sm font-medium font-display transition-all cursor-pointer ${
                activeMode === 'login'
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In Log
            </button>
            <button
              onClick={() => { setActiveMode('signup'); setStateError(null); }}
              className={`flex-1 pb-3 text-sm font-medium font-display transition-all cursor-pointer ${
                activeMode === 'signup'
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              First Time Sign Up
            </button>
          </div>

          {/* ALERTS BANNERS */}
          {stateError && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="mb-4 p-3.5 border border-red-900 bg-red-950/40 rounded-xl flex items-start gap-2.5 text-xs text-red-400"
            >
              <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-500 mt-0.5" />
              <div>
                <span className="font-semibold block">Inference Blocked:</span>
                <span>{stateError}</span>
              </div>
            </motion.div>
          )}

          {stateSuccess && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="mb-4 p-3.5 border border-emerald-905 bg-emerald-950/30 rounded-xl flex items-start gap-2.5 text-xs text-emerald-400"
            >
              <CheckCircle className="h-4.5 w-4.5 shrink-0 text-emerald-500 mt-0.5" />
              <div>
                <span className="font-semibold block">Perfect Auth Sync:</span>
                <span>{stateSuccess}</span>
              </div>
            </motion.div>
          )}

          {/* SIGN IN VIEW FORM */}
          {activeMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-2 font-mono">Registered Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs transition font-mono"
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-slate-500 leading-relaxed">
                   Security check: Entering a registered email logs into that context. Password step is bypassed for sandbox convenience.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 mt-6 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition cursor-pointer font-display"
              >
                 Authorize Session Key <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            /* SIGN UP VIEW FORM */
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1 font-mono">Your Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder="Aditya Sharma"
                    className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1 font-mono">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    placeholder="aditya.sharma@gmail.com"
                    className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs transition font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-2 font-mono">Target Platform Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRegisterRole('user')}
                    className={`py-2.5 rounded-xl border font-display font-medium text-xs transition cursor-pointer ${
                      registerRole === 'user'
                        ? 'bg-blue-600/10 text-blue-400 border-blue-500/50'
                        : 'border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                     Individual Buyer/Seller
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterRole('dealer')}
                    className={`py-2.5 rounded-xl border font-display font-medium text-xs transition cursor-pointer ${
                      registerRole === 'dealer'
                        ? 'bg-blue-600/10 text-blue-400 border-blue-500/50'
                        : 'border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                     Dealership Account
                  </button>
                </div>
              </div>

              {registerRole === 'dealer' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  className="pt-2"
                >
                  <label className="block text-xs font-semibold uppercase text-slate-400 mb-1 font-mono">Dealership Corporate Name</label>
                  <div className="relative">
                    <Building className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="text"
                      required={registerRole === 'dealer'}
                      value={registerCompany}
                      onChange={(e) => setRegisterCompany(e.target.value)}
                      placeholder="e.g. Apex Motors Bangalore"
                      className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-600 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs transition"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-amber-500/80">
                     Note: Dealers require administrator review approval before predicting list properties.
                  </p>
                </motion.div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 mt-6 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition cursor-pointer font-display"
              >
                 Create New Profile <CheckCircle className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

        {/* DEMO ACCOUNTS HELPER */}
        <div className="bg-slate-900/40 hover:bg-slate-900/60 transition duration-300 border border-slate-850 rounded-xl p-5 text-xs text-slate-400 space-y-3">
          <p className="font-semibold text-slate-300 leading-tight font-mono tracking-wider text-[10px] uppercase">
             💡 Quick Demo Auth Impersonations:
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => handleQuickLogin('buyer@gmail.com')}
              className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 text-left text-slate-300 transition cursor-pointer group"
            >
              <div>
                <span className="font-semibold text-white block">Individual Buyer (Lucas Miller)</span>
                <span className="text-[10px] text-slate-500 font-mono">buyer@gmail.com</span>
              </div>
              <span className="text-[10px] text-blue-400 group-hover:translate-x-1 transition duration-300">Click to enter →</span>
            </button>

            <button
              onClick={() => handleQuickLogin('dealer@classicmotors.com')}
              className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 text-left text-slate-300 transition cursor-pointer group"
            >
              <div>
                <span className="font-semibold text-white block">Cert Dealer (Marcus Vance)</span>
                <span className="text-[10px] text-slate-500 font-mono">dealer@classicmotors.com</span>
              </div>
              <span className="text-[10px] text-blue-400 group-hover:translate-x-1 transition duration-300">Click to enter →</span>
            </button>

            <button
              onClick={() => handleQuickLogin('admin@carpricer.ai')}
              className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 text-left text-slate-300 transition cursor-pointer group"
            >
              <div>
                <span className="font-semibold text-white block">Administrator (Aria Sterling)</span>
                <span className="text-[10px] text-slate-500 font-mono">admin@carpricer.ai</span>
              </div>
              <span className="text-[10px] text-blue-400 group-hover:translate-x-1 transition duration-300">Click to enter →</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
