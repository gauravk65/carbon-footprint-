import React, { useState, useEffect, useMemo } from 'react';
import { LogEntry, ReductionGoal, HabitStreak, Recommendation } from './types';
import { storageService, getFormattedDateString } from './utils/storage';
import DashboardOverview from './components/DashboardOverview';
import ActivityLogger from './components/ActivityLogger';
import InsightsEngine from './components/InsightsEngine';
import GoalSetter from './components/GoalSetter';
import HistoryLog from './components/HistoryLog';
import SmartAdvisor from './components/SmartAdvisor';
import { Leaf, PlusCircle, Sparkles, Goal, Calendar, Bot, HelpCircle, Star, Compass } from 'lucide-react';

type TabId = 'dashboard' | 'log' | 'insights' | 'goals' | 'history' | 'advisor';

export default function App() {
  // Navigation active tab switching state
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  // Load persistent models from localStorage / seed defaults on initialization
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [goals, setGoals] = useState<ReductionGoal[]>([]);
  const [streak, setStreak] = useState<HabitStreak>({
    currentStreak: 0,
    longestStreak: 0,
    lastLoggedDate: null,
    totalDaysLogged: 0,
  });
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  // Binds local state variables with local storage reads
  useEffect(() => {
    const loadedLogs = storageService.getLogs();
    const loadedGoals = storageService.getGoals();
    const loadedRecommendations = storageService.getRecommendations();
    
    setLogs(loadedLogs);
    setGoals(loadedGoals);
    setRecommendations(loadedRecommendations);
    
    // Streak calculations bind directly on current logs array loaded
    const computedStreak = storageService.getStreak(loadedLogs);
    setStreak(computedStreak);
  }, []);

  // --- Handlers for Activity Logs ---
  const handleAddLogEntry = (newEntryDetails: Omit<LogEntry, 'id' | 'timestamp' | 'date'>) => {
    const today = new Date();
    const dateStr = getFormattedDateString(today);
    
    const entry: LogEntry = {
      ...newEntryDetails,
      id: `log_${Date.now()}`,
      timestamp: today.toISOString(),
      date: dateStr,
    };

    const updatedLogs = [entry, ...logs];
    setLogs(updatedLogs);
    storageService.saveLogs(updatedLogs);

    // Recompute streak automatically
    const updatedStreak = storageService.getStreak(updatedLogs);
    setStreak(updatedStreak);
    
    // Automatically route to Overview Dashboard after logging so they immediately see carbon numbers change!
    setActiveTab('dashboard');
  };

  const handleDeleteLogEntry = (id: string) => {
    const updatedLogs = logs.filter(l => l.id !== id);
    setLogs(updatedLogs);
    storageService.saveLogs(updatedLogs);

    const updatedStreak = storageService.getStreak(updatedLogs);
    setStreak(updatedStreak);
  };

  const handleClearHistory = () => {
    setLogs([]);
    storageService.saveLogs([]);
    
    const clearedStreak = {
      currentStreak: 0,
      longestStreak: 0,
      lastLoggedDate: null,
      totalDaysLogged: 0,
    };
    setStreak(clearedStreak);
    storageService.saveStreak(clearedStreak);
  };

  // --- Handlers for Goals ---
  const handleAddGoal = (newGoalRaw: Omit<ReductionGoal, 'id' | 'startDate'>) => {
    const goal: ReductionGoal = {
      ...newGoalRaw,
      id: `goal_${Date.now()}`,
      startDate: getFormattedDateString(new Date()),
    };

    const updatedGoals = [...goals, goal];
    setGoals(updatedGoals);
    storageService.saveGoals(updatedGoals);
  };

  const handleToggleGoal = (id: string, isActive: boolean) => {
    const updatedGoals = goals.map(g => g.id === id ? { ...g, isActive } : g);
    setGoals(updatedGoals);
    storageService.saveGoals(updatedGoals);
  };

  const handleDeleteGoal = (id: string) => {
    const updatedGoals = goals.filter(g => g.id !== id);
    setGoals(updatedGoals);
    storageService.saveGoals(updatedGoals);
  };

  // --- Handlers for Interactive Habits ---
  const handleToggleRecommendation = (id: string) => {
    const updatedRecs = recommendations.map(r => 
      r.id === id ? { ...r, actionTaken: !r.actionTaken } : r
    );
    setRecommendations(updatedRecs);
    storageService.saveRecommendations(updatedRecs);
  };

  const handleResetRecommendations = () => {
    const resetRecs = recommendations.map(r => ({ ...r, actionTaken: false }));
    setRecommendations(resetRecs);
    storageService.saveRecommendations(resetRecs);
  };

  // Side Navigation Menu Tabs Definitions
  const navigationItems: { id: TabId; label: string; icon: any; desc: string }[] = [
    { id: 'dashboard', label: 'Overview', icon: Leaf, desc: 'Carbon score, trend charts, achievements' },
    { id: 'log', label: 'Log Activity', icon: PlusCircle, desc: 'Record transit, utilities, meal choices' },
    { id: 'insights', label: 'Insights & Tips', icon: Sparkles, desc: 'Dynamic diagnostics & habits planner' },
    { id: 'goals', label: 'Reduction Goals', icon: Goal, desc: 'Weekly/monthly allowance target caps' },
    { id: 'history', label: 'Historical Ledger', icon: Calendar, desc: 'Filter, review, and rollback logs' },
    { id: 'advisor', label: 'Smart Advisor', icon: Bot, desc: 'Explainable rule-matching climate chatbot' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F2] text-[#34495E] flex flex-col font-sans" id="app-root-shell">
      
      {/* Dynamic Header */}
      <header className="bg-white border-b border-[#E0E8DC] h-16 shrink-0 flex items-center px-6 justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="bg-[#5B8266] p-2 rounded-xl text-white flex items-center justify-center shadow-lg shadow-[#5B8266]/20">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight text-[#2C3E50] flex items-center">
              Carbon Compass <span className="text-[10px] bg-[#EEF5EB] text-[#4A6741] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ml-3 border border-[#D0E2C8]">v1.2.0</span>
            </h1>
            <span className="text-[10px] text-[#7F8C8D] block -mt-0.5">Awareness & Reduction Planner</span>
          </div>
        </div>

        {/* Global Streak indicator header right */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2 bg-[#F1F3EF] border border-[#E0E8DC] py-1.5 px-3 rounded-full text-xs font-mono text-[#4A6741]">
            <Star className="w-3.5 h-3.5 text-[#5B8266] fill-[#5B8266] animate-pulse" />
            <span className="text-[#7F8C8D] font-medium">Daily Streak:</span>
            <span className="text-[#2C3E50] font-bold">{streak.currentStreak} days</span>
          </div>
        </div>
      </header>

      {/* Main Responsive Grid Layout */}
      <div className="flex-1 flex flex-col lg:flex-row h-full">
        
        {/* Responsive Mobile Tab strip / Desktop Left Sidebar Navigation */}
        <nav className="w-full lg:w-72 bg-white border-r border-[#E0E8DC] p-4 shrink-0 overflow-y-auto" id="main-navigation-sidebar">
          
          {/* Desktop Description */}
          <div className="hidden lg:block mb-6 px-1">
            <span className="text-xs font-semibold text-[#7F8C8D] uppercase tracking-widest block font-mono">Navigation Hub</span>
            <p className="text-xs text-[#95A5A6] mt-1">Navigate to manage journal entries, track allowances, and explore diagnostics.</p>
          </div>

          <div className="flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-2 lg:pb-0 scrollbar-none">
            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center lg:space-x-3.5 px-4 h-12 rounded-2xl border text-xs font-semibold shrink-0 transition text-left cursor-pointer ${
                    isActive 
                      ? 'bg-[#EEF5EB] border-[#D0E2C8] text-[#4A6741] font-semibold shadow-sm' 
                      : 'bg-white lg:bg-transparent hover:bg-[#F9FAF8] border-[#E0E8DC] lg:border-transparent text-[#7F8C8D] hover:text-[#4A6741]'
                  }`}
                  aria-label={item.label}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#4A6741]' : 'text-[#7F8C8D]'}`} />
                  
                  <div className="hidden lg:block text-left leading-none">
                    <span className="block text-xs font-bold leading-tight text-[#2C3E50]">{item.label}</span>
                    <span className={`text-[10px] font-normal tracking-tight block ${isActive ? 'text-[#5B8266]' : 'text-[#95A5A6]'}`}>
                      {item.desc}
                    </span>
                  </div>

                  <span className="lg:hidden pl-2">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Core Screen Swapper Section Scrollable Container */}
        <main className="flex-1 overflow-y-auto p-6" id="core-view-container">
          
          {activeTab === 'dashboard' && (
            <DashboardOverview 
              logs={logs}
              goals={goals}
              streak={streak}
              onNavigateToLog={() => setActiveTab('log')}
              onNavigateToGoals={() => setActiveTab('goals')}
            />
          )}

          {activeTab === 'log' && (
            <ActivityLogger onAddEntry={handleAddLogEntry} />
          )}

          {activeTab === 'insights' && (
            <InsightsEngine 
              logs={logs}
              recommendations={recommendations}
              onToggleRecommendation={handleToggleRecommendation}
              onResetRecommendations={handleResetRecommendations}
            />
          )}

          {activeTab === 'goals' && (
            <GoalSetter 
              goals={goals}
              onAddGoal={handleAddGoal}
              onToggleGoal={handleToggleGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          )}

          {activeTab === 'history' && (
            <HistoryLog 
              logs={logs}
              onDeleteLog={handleDeleteLogEntry}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeTab === 'advisor' && (
            <SmartAdvisor logs={logs} />
          )}

        </main>

      </div>

    </div>
  );
}
