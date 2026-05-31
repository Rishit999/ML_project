/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Car, History, BarChart3, ShieldAlert, User, Menu, X, 
  Sun, Moon, Users, Sliders, Database, LogOut, Warehouse
} from 'lucide-react';
import { UserProfile } from '../types';

interface DashboardShellProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  onSwitchUser: (uid: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  children: React.ReactNode;
}

export default function DashboardShell({
  activeTab,
  setActiveTab,
  currentUser,
  allUsers,
  onSwitchUser,
  darkMode,
  setDarkMode,
  children
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navigation = [
    { id: 'landing', label: 'Home View', icon: Car },
    { id: 'predict', label: 'New Pricing Estimate', icon: Sliders },
    { id: 'garage', label: 'Virtual Garage', icon: Warehouse },
    { id: 'history', label: 'Predictions Log', icon: History },
    { id: 'analytics', label: 'Analytics Board', icon: BarChart3 },
    { id: 'profile', label: 'My Profile', icon: User },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'System Admin', icon: ShieldAlert }] : []),
  ];

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Top Bar Navigation */}
      <header className="sticky top-0 z-40 w-full border-b backdrop-blur-md bg-slate-950/80 dark:bg-slate-950/80 border-slate-800 shrink-0">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 -ml-2 rounded-md hover:bg-slate-900 text-slate-400 sm:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                <Car className="h-5 w-5 text-white animate-pulse" />
              </div>
              <span className="text-xl font-bold font-display tracking-tight text-white">
                Car<span className="text-blue-500">PricerAI</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Quick Demo Role Switcher */}
            <div className="hidden md:flex items-center gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-800">
              <span className="text-xs text-slate-400 px-2 font-medium">Demo Impersonation:</span>
              {allUsers.filter(u => ['admin_uid', 'dealer_uid', 'user_uid'].includes(u.uid)).map(u => (
                <button
                  key={u.uid}
                  onClick={() => onSwitchUser(u.uid)}
                  className={`px-3 py-1 text-xs rounded-md transition-all font-display font-medium ${
                    currentUser?.uid === u.uid
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  {u.role.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Dark Mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800 bg-slate-950/50"
              title="Toggle theme mode"
            >
              {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Profile Avatar Widget */}
            {currentUser && (
              <button 
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-3 pl-2 border-l border-slate-800 hover:opacity-90 transition text-left cursor-pointer"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-medium text-white">{currentUser.displayName}</div>
                  <div className="text-xs text-slate-400 capitalize">{currentUser.role}</div>
                </div>
                <img
                  className="h-9 w-9 rounded-full object-cover border-2 border-blue-500/80 shadow-[0_0_8px_rgba(59,130,246,0.3)] bg-slate-900"
                  src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.displayName}`}
                  alt={currentUser.displayName}
                  referrerPolicy="no-referrer"
                />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Desktop Sidebar */}
        <aside className="hidden sm:flex flex-col w-64 border-r bg-slate-950 border-slate-800 shrink-0">
          <div className="flex-1 py-6 px-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                    activeTab === item.id
                      ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500 shadow-[inset_4px_0_12px_rgba(59,130,246,0.05)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </div>
          
          {currentUser && (
            <div className="p-4 border-t border-slate-800">
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-900">
                <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">My CarPricer ID</div>
                <div className="text-xs text-slate-400 font-mono overflow-hidden text-ellipsis whitespace-nowrap">
                  UID: {currentUser.uid}
                </div>
                {currentUser.companyName && (
                  <div className="text-xs text-slate-300 mt-1 font-medium italic">
                     {currentUser.companyName}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Mobile Sidebar overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex sm:hidden">
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            
            <div className="relative flex flex-col flex-1 w-full max-w-xs pt-5 pb-4 bg-slate-950 border-r border-slate-800">
              <div className="absolute top-0 right-0 pt-2 pr-2">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center h-10 w-10 rounded-full text-slate-400 hover:bg-slate-900"
                >
                  <X className="h-6 w-6 text-white" />
                </button>
              </div>

              <div className="flex-1 mt-8 px-4 space-y-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-base font-medium rounded-xl transition-all ${
                        activeTab === item.id
                          ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Demo switch panel on mobile */}
              <div className="p-4 border-t border-slate-800 space-y-2">
                <div className="text-xs text-slate-400">Demo Account Switcher:</div>
                <div className="grid grid-cols-3 gap-1">
                  {allUsers.map(u => (
                    <button
                      key={u.uid}
                      onClick={() => {
                        onSwitchUser(u.uid);
                        setMobileOpen(false);
                      }}
                      className={`py-2 px-1 text-center text-xs rounded font-medium ${
                        currentUser?.uid === u.uid ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {u.role.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-auto focus:outline-none relative">
          {children}
        </main>
      </div>
    </div>
  );
}
