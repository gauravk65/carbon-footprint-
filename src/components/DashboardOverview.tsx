import React, { useState, useMemo } from 'react';
import { LogEntry, ActivityCategory, ReductionGoal, HabitStreak } from '../types';
import { Leaf, Flame, TrendingDown, Zap, Trophy, Goal, Award, Plus, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';
import { EMISSION_EXPLANATIONS } from '../utils/calculator';

interface DashboardOverviewProps {
  logs: LogEntry[];
  goals: ReductionGoal[];
  streak: HabitStreak;
  onNavigateToLog: () => void;
  onNavigateToGoals: () => void;
}

export default function DashboardOverview({
  logs,
  goals,
  streak,
  onNavigateToLog,
  onNavigateToGoals
}: DashboardOverviewProps) {
  const [selectedBar, setSelectedBar] = useState<{ date: string; value: number } | null>(null);

  // Stats computed over the last 7 days
  const stats = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);

    // Filters
    const recentLogs = logs.filter(l => new Date(l.timestamp) >= sevenDaysAgo);
    const prevPeriodLogs = logs.filter(l => {
      const d = new Date(l.timestamp);
      return d >= thirtyDaysAgo && d < sevenDaysAgo;
    });

    const categorySums: Record<ActivityCategory, number> = {
      transport: 0,
      food: 0,
      energy: 0,
      waste: 0,
      water: 0,
      shopping: 0
    };

    let totalRecent = 0;
    recentLogs.forEach(l => {
      if (categorySums[l.category] !== undefined) {
        categorySums[l.category] += l.emission;
      }
      totalRecent += l.emission;
    });

    let totalPrev = 0;
    prevPeriodLogs.forEach(l => {
      totalPrev += l.emission;
    });

    // Trend percentage
    let trendPercent = 0;
    let trendDirection: 'up' | 'down' | 'stable' = 'stable';
    
    // Normalize prev period as 7-day average if it spans more days
    const normalizedPrev = totalPrev / 3.2; // approx scaling 30-day to 7-day or previous 7-days

    if (normalizedPrev > 0) {
      trendPercent = Math.round(((totalRecent - normalizedPrev) / normalizedPrev) * 100);
      if (trendPercent > 5) trendDirection = 'up';
      else if (trendPercent < -5) trendDirection = 'down';
    } else if (totalRecent > 0) {
      trendDirection = 'up';
      trendPercent = 100;
    }

    return {
      totalRecent,
      categorySums,
      trendPercent,
      trendDirection,
      averageDaily: totalRecent / 7,
    };
  }, [logs]);

  // Group latest 7 days chronologically for the SVG bar chart
  const last7DaysChartData = useMemo(() => {
    const chartMap = new Map<string, number>();
    
    // Prep list of last 7 calendar dates
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      chartMap.set(dateStr, 0);
    }

    // Populate actuals
    logs.forEach(l => {
      if (chartMap.has(l.date)) {
        chartMap.set(l.date, (chartMap.get(l.date) || 0) + l.emission);
      }
    });

    return Array.from(chartMap.entries()).map(([date, val]) => {
      // Find day labels like 'Mon', 'Tue'
      const parsedDate = new Date(date + 'T00:00:00');
      const label = parsedDate.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        date,
        dayLabel: label,
        fullName: parsedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Number(val.toFixed(1)),
      };
    });
  }, [logs]);

  // Find max value for scaling SVG chart bars
  const maxChartValue = useMemo(() => {
    const vals = last7DaysChartData.map(d => d.value);
    const maxVal = Math.max(...vals);
    return maxVal > 0 ? maxVal * 1.15 : 20; // fallback scale
  }, [last7DaysChartData]);

  // Active weekly goals evaluation
  const activeWeeklyGoal = goals.find(g => g.isActive && g.period === 'weekly' && g.category === 'total');
  const goalProgress = useMemo(() => {
    if (!activeWeeklyGoal) return null;
    const current = stats.totalRecent;
    const target = activeWeeklyGoal.targetValue;
    const pct = Math.min(Math.round((current / target) * 100), 100);
    const isExceeded = current > target;
    return {
      current: Number(current.toFixed(1)),
      target,
      pct,
      isExceeded,
      savingLeft: Math.max(0, Number((target - current).toFixed(1)))
    };
  }, [goals, stats, activeWeeklyGoal]);

  // Core Category Presentation styling definitions with custom organic colors
  const CATEGORY_UI = {
    transport: { label: 'Transport', color: 'bg-[#5B8266]', text: 'text-[#4A6741]', border: 'border-[#5B8266]/20' },
    energy: { label: 'Energy', color: 'bg-[#D4A373]', text: 'text-[#C59262]', border: 'border-[#D4A373]/20' },
    food: { label: 'Diet & Food', color: 'bg-[#A3B18A]', text: 'text-[#8C9B73]', border: 'border-[#A3B18A]/20' },
    waste: { label: 'Waste Management', color: 'bg-[#E07A5F]', text: 'text-[#C7644A]', border: 'border-[#E07A5F]/20' },
    water: { label: 'Water Usage', color: 'bg-[#81B29A]', text: 'text-[#6AA18B]', border: 'border-[#81B29A]/20' },
    shopping: { label: 'Shopping & Electronics', color: 'bg-[#3D5A80]', text: 'text-[#2D4566]', border: 'border-[#3D5A80]/20' }
  };

  return (
    <div className="space-y-6 font-sans" id="overview-panel">
      {/* Welcome Hero Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main KPI: Co2 Carbon ScoreCard */}
        <div className="md:col-span-2 bg-white border border-[#E0E8DC] rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-sm" id="kpi-carbon-score">
          
          {/* Subtle Ambient Background Ring */}
          <div className="absolute -right-16 -top-16 w-56 h-56 bg-[#5B8266]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#7F8C8D] block mb-1 font-semibold">Weekly Footprint Score</span>
              <h2 className="text-4xl font-extrabold text-[#2C3E50] tracking-tight font-display">
                {stats.totalRecent.toFixed(1)} <span className="text-lg font-medium text-[#7F8C8D]">kg CO₂e</span>
              </h2>
              <p className="text-sm text-[#34495E] mt-2 leading-relaxed">
                Equivalent to driving a petrol sedan approx {Math.round(stats.totalRecent / 0.18)} km.
              </p>
            </div>
            
            {/* Trend Badge */}
            {stats.totalRecent > 0 && (
              <div className={`px-3 py-1.5 rounded-full flex items-center space-x-1.5 border text-xs font-medium font-mono ${
                stats.trendDirection === 'down' 
                  ? 'bg-[#EEF5EB] text-[#4A6741] border-[#D0E2C8]' 
                  : stats.trendDirection === 'up'
                    ? 'bg-[#FDF3F2] text-[#C0392B] border-[#FADBD8]'
                    : 'bg-[#F1F3EF] text-[#7F8C8D] border-[#E0E8DC]'
              }`}>
                <TrendingDown className={`w-3.5 h-3.5 ${stats.trendDirection === 'up' ? 'rotate-180 text-[#C0392B]' : 'text-[#4A6741]'}`} />
                <span>
                  {stats.trendDirection === 'stable' ? 'Stable' : `${Math.abs(stats.trendPercent)}% ${stats.trendDirection}`}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-[#E0E8DC] grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <span className="text-xs text-[#95A5A6] block font-semibold uppercase tracking-wider">Daily Average</span>
              <span className="text-lg font-bold text-[#2C3E50] font-display">{stats.averageDaily.toFixed(1)} kg</span>
            </div>
            <div>
              <span className="text-xs text-[#95A5A6] block font-semibold uppercase tracking-wider">Paris Pathway Aligned</span>
              <span className="text-sm font-bold flex items-center mt-1 text-[#4A6741]">
                <CheckCircle className="w-4.5 h-4.5 mr-1" /> Yes
              </span>
            </div>
            <div className="col-span-2 md:col-span-1">
              <button 
                onClick={onNavigateToLog}
                className="w-full h-9 bg-[#5B8266] hover:bg-[#4A6741] text-white rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1.5 shadow-sm font-display cursor-pointer"
                id="btn-quick-log"
              >
                <Plus className="w-4 h-4" />
                <span>Log New Choice</span>
              </button>
            </div>
          </div>
        </div>

        {/* Streak & Achievements Card */}
        <div className="bg-white border border-[#E0E8DC] rounded-3xl p-6 flex flex-col justify-between shadow-sm" id="kpi-streak-board">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#7F8C8D] block mb-1 font-semibold">Journal Habit Streak</span>
              <h3 className="text-2xl font-bold text-[#2C3E50] flex items-center font-display">
                {streak.currentStreak} Days <Flame className="w-5 h-5 ml-1.5 text-orange-500 fill-orange-500 animate-pulse" />
              </h3>
            </div>
            <span className="text-xs text-[#4A6741] font-mono bg-[#EEF5EB] border border-[#D0E2C8] px-2 py-1 rounded-lg">Record: {streak.longestStreak}d</span>
          </div>

          {/* Motivational Status Progress bar */}
          <div className="my-4">
            <div className="flex justify-between items-center text-xs text-[#7F8C8D] mb-1.5">
              <span>Next Reward Milestone</span>
              <span className="font-mono font-semibold">{streak.totalDaysLogged} / {Math.max(streak.totalDaysLogged + 2, 7)} Total Logs</span>
            </div>
            <div className="w-full bg-[#F1F3EF] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#8EA893] to-[#5B8266] h-2 rounded-full transition-all duration-300" 
                style={{ width: `${Math.min(100, (streak.totalDaysLogged / Math.max(streak.totalDaysLogged + 2, 7)) * 100)}%` }} 
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-[#F9FAF8] p-3 rounded-2xl border border-[#E0E8DC]">
            <Trophy className="w-8 h-8 text-[#A3B18A] shrink-0" />
            <div>
              <span className="text-xs text-[#2C3E50] block font-bold font-display">
                {streak.currentStreak >= 4 ? 'Carbon Fighter Gold' : 'Conscious Tracker'}
              </span>
              <span className="text-[11px] text-[#7F8C8D] leading-tight block mt-0.5">
                You logged habits continuously. Keep it up!
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Core Section: Interactive pure-SVG daily emissions trend & Target Goals tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Daily Footprint Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-[#E0E8DC] rounded-3xl p-6 flex flex-col justify-between shadow-sm" id="emissions-trend">
          <div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-bold text-[#2C3E50] flex items-center font-display">
                  <Calendar className="w-5 h-5 mr-1.5 text-[#5B8266]" /> Daily Emissions Trend
                </h3>
                <span className="text-xs text-[#7F8C8D]">Footprint logs recorded over the past week (kg CO₂e)</span>
              </div>
              
              {/* Highlight Legend */}
              <div className="flex items-center space-x-4 text-xs font-mono">
                <span className="flex items-center text-[#7F8C8D]">
                  <span className="w-2.5 h-2.5 bg-[#5B8266] rounded-full mr-1.5" /> Logged Day
                </span>
              </div>
            </div>

            {/* SVG Visual Bar Canvas */}
            <div className="relative h-48 w-full mt-4 flex items-end">
              <svg 
                className="w-full h-full" 
                viewBox="0 0 540 180" 
                preserveAspectRatio="none"
              >
                {/* Horizontal reference lines */}
                {[0.25, 0.5, 0.75, 1].map((ratio, index) => {
                  const y = 180 - ratio * 140;
                  const labelVal = Math.round(maxChartValue * ratio);
                  return (
                    <g key={index} className="opacity-60">
                      <line 
                        x1="45" 
                        y1={y} 
                        x2="540" 
                        y2={y} 
                        stroke="#E0E8DC" 
                        strokeWidth="1" 
                        strokeDasharray="4 4" 
                      />
                      <text 
                        x="10" 
                        y={y + 4} 
                        fill="#95A5A6" 
                        className="text-[10px] font-mono select-none font-semibold"
                      >
                        {labelVal}kg
                      </text>
                    </g>
                  );
                })}

                {/* Draw daily bars */}
                {last7DaysChartData.map((d, index) => {
                  const columnWidth = 60;
                  const gap = 14;
                  const x = 50 + index * (columnWidth + gap);
                  const barHeight = maxChartValue > 0 ? (d.value / maxChartValue) * 130 : 0;
                  const y = 180 - barHeight - 20;

                  const isHovered = selectedBar?.date === d.date;

                  return (
                    <g 
                      key={index}
                      className="cursor-pointer group"
                      onClick={() => setSelectedBar(isHovered ? null : { date: d.date, value: d.value })}
                    >
                      {/* Bar representation */}
                      <rect
                        x={x}
                        y={y}
                        width={columnWidth}
                        height={Math.max(barHeight, 4)} // minimum height visibility
                        rx="8"
                        className={`transition-all duration-200 ${
                          isHovered 
                            ? 'fill-[#4A6741] filter drop-shadow-[0_0_8px_rgba(91,130,102,0.3)]' 
                            : 'fill-[#5B8266] hover:fill-[#4A6741]'
                        }`}
                      />
                      
                      {/* Invisible wider selection panel for easy mouse targets */}
                      <rect
                        x={x - 2}
                        y="10"
                        width={columnWidth + 4}
                        height="150"
                        fill="transparent"
                      />

                      {/* Day Label Text below the chart */}
                      <text
                        x={x + columnWidth / 2}
                        y="175"
                        textAnchor="middle"
                        fill={isHovered ? '#4A6741' : '#7F8C8D'}
                        className="text-[11px] font-semibold transition-colors"
                      >
                        {d.dayLabel}
                      </text>

                      {/* Carbon footprint number above bar */}
                      {d.value > 0 && (
                        <text
                          x={x + columnWidth / 2}
                          y={y - 8}
                          textAnchor="middle"
                          fill={isHovered ? '#2C3E50' : '#34495E'}
                          className={`text-[10px] font-mono transition-opacity font-bold ${
                            isHovered ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {d.value} kg
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Dynamic Overlay Box when Bar clicked */}
              {selectedBar && (
                <div className="absolute top-0 right-0 max-w-xs bg-white border border-[#E0E8DC] px-3.5 py-2.5 rounded-2xl text-xs text-[#34495E] shadow-xl animate-fade-in flex flex-col space-y-1 z-10">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#2C3E50]">
                      {last7DaysChartData.find(v => v.date === selectedBar.date)?.fullName}
                    </span>
                    <button 
                      onClick={() => setSelectedBar(null)} 
                      className="text-[#95A5A6] hover:text-[#2C3E50] ml-2 text-sm font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-[#4A6741] font-mono font-bold">Total emissions: {selectedBar.value} kg CO₂e</p>
                  <p className="text-[11px] text-[#7F8C8D] leading-tight font-medium">
                    {selectedBar.value === 0 
                      ? 'No habits logged for this calendar date.' 
                      : 'Emissions constructed from your activity timeline logs.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#EEF5EB] border border-[#D0E2C8] px-4 py-3 rounded-2xl flex items-center justify-between text-xs text-[#4A6741] font-medium">
            <span>💡 Click columns to isolate carbon data for specific calendar dates.</span>
            <span className="text-[#34495E] font-bold font-mono">Goal: Keep daily &lt; 7.5 kg</span>
          </div>
        </div>

        {/* Goal Setters & Current Weekly Targets Gauge */}
        <div className="bg-white border border-[#E0E8DC] rounded-3xl p-6 flex flex-col justify-between shadow-sm" id="goals-progress-gauge">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#2C3E50] flex items-center font-display">
                <Goal className="w-5 h-5 mr-1.5 text-[#D4A373]" /> Weekly Target Goal
              </h3>
              <button 
                onClick={onNavigateToGoals}
                className="text-[#5B8266] hover:text-[#4A6741] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Configure
              </button>
            </div>

            {goalProgress ? (
              <div className="space-y-5">
                <div className="relative pt-2">
                  <div className="flex mb-2 items-center justify-between text-xs">
                    <div>
                      <span className="text-[#7F8C8D] font-semibold">Weekly Total: </span>
                      <span className="text-[#2C3E50] font-bold">{goalProgress.current} kg</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#7F8C8D] font-semibold">Limit: </span>
                      <span className="text-[#2C3E50] font-bold">{goalProgress.target} kg</span>
                    </div>
                  </div>

                  {/* Visual Slider Bar Gauge */}
                  <div className="overflow-hidden h-3 text-xs flex rounded-full bg-[#F1F3EF]">
                    <div
                      style={{ width: `${goalProgress.pct}%` }}
                      className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-300 ${
                        goalProgress.isExceeded ? 'bg-[#E74C3C]' : 'bg-gradient-to-r from-[#A3B18A] to-[#5B8266]'
                      }`}
                    />
                  </div>

                  {/* Goal Warnings */}
                  <div className="mt-4 text-xs leading-relaxed">
                    {goalProgress.isExceeded ? (
                      <div className="flex items-start text-[#C0392B] bg-[#FDF3F2] border border-[#FADBD8] p-3 rounded-2xl">
                        <AlertTriangle className="w-4 h-4 mr-2 shrink-0 mt-0.5 text-[#C0392B]" />
                        <div>
                          <strong>Goal Limit Exceeded!</strong> You are {Number((goalProgress.current - goalProgress.target).toFixed(1))} kg over target limit. Switch transportation modes or eat organic vegan meals to compensate.
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start text-[#4A6741] bg-[#EEF5EB] border border-[#D0E2C8] p-3 rounded-2xl">
                        <CheckCircle className="w-4 h-4 mr-2 shrink-0 mt-0.5 text-[#4A6741]" />
                        <div>
                          <strong>Looking great!</strong> You can still support up to <strong>{goalProgress.savingLeft} kg</strong> of emissions before hitting your weekly budget ceiling!
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Subcategory mini progress cards */}
                <div className="space-y-2">
                  <span className="text-xs text-[#95A5A6] font-mono uppercase tracking-wider block font-bold">Category Allotments</span>
                  {goals
                    .filter(g => g.isActive && g.category !== 'total')
                    .map(subGoal => {
                      const value = stats.categorySums[subGoal.category as ActivityCategory] || 0;
                      return (
                        <div key={subGoal.id} className="bg-[#F9FAF8] p-2.5 rounded-xl border border-[#E0E8DC] text-xs flex justify-between items-center transition hover:bg-[#EEF5EB]">
                          <div className="flex items-center space-x-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_UI[subGoal.category as ActivityCategory]?.color || 'bg-[#7F8C8D]'}`} />
                            <span className="font-bold text-[#34495E] capitalize">{subGoal.category}</span>
                          </div>
                          <span className="text-[#2C3E50] font-mono font-bold">
                            {value.toFixed(1)} / {subGoal.targetValue} kg
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 bg-[#F9FAF8] rounded-2xl border border-dashed border-[#A3B18A]">
                <Goal className="w-10 h-10 text-[#A3B18A] mx-auto mb-2 opacity-60" />
                <p className="text-sm text-[#2C3E50] font-bold font-display">No Goals Configured</p>
                <p className="text-xs text-[#7F8C8D] mt-1 mb-3">Establish target budgets to maximize carbon reductions.</p>
                <button 
                  onClick={onNavigateToGoals}
                  className="bg-[#5B8266] hover:bg-[#4A6741] text-white font-semibold text-xs py-1.5 px-3 rounded-lg transition shadow-sm cursor-pointer"
                >
                  Create Setup
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Breakdown by Category Section (Bento Grid) */}
      <div className="bg-white border border-[#E0E8DC] rounded-3xl p-6 shadow-sm" id="category-breakdown-panel">
        <h3 className="text-lg font-bold text-[#2C3E50] mb-6 flex items-center font-display">
          <Award className="w-5 h-5 mr-1.5 text-[#5B8266]" /> Sector Footprint Breakdown (Past 7 Days)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.keys(CATEGORY_UI) as ActivityCategory[]).map(catKey => {
            const sum = stats.categorySums[catKey] || 0;
            const pct = stats.totalRecent > 0 ? Math.round((sum / stats.totalRecent) * 100) : 0;
            const ui = CATEGORY_UI[catKey];

            return (
              <div 
                key={catKey}
                className="bg-[#F9FAF8] p-4 rounded-2xl border border-[#E0E8DC] hover:border-[#D0E2C8] transition duration-150 flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <span className={`w-3 h-3 rounded-full ${ui.color}`} />
                    <h4 className="text-sm font-bold text-[#2C3E50] capitalize font-display">{ui.label}</h4>
                  </div>
                  <span className="text-xs font-mono text-[#4A6741] font-bold">{pct}%</span>
                </div>

                <div className="my-2">
                  <span className="text-2xl font-extrabold text-[#2C3E50] tracking-tight font-display">{sum.toFixed(1)}</span>
                  <span className="text-xs text-[#7F8C8D] ml-1 font-semibold">kg CO₂e</span>
                </div>

                <div className="w-full bg-[#E0E8DC] h-1.5 rounded-full overflow-hidden mb-3">
                  <div className={`h-1.5 rounded-full ${ui.color}`} style={{ width: `${pct}%` }} />
                </div>

                {/* Footprint context info line */}
                <p className="text-[11px] text-[#7F8C8D] italic line-clamp-2">
                  {EMISSION_EXPLANATIONS[catKey] || 'Carbon calculations based on official greenhouse emission tables.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
