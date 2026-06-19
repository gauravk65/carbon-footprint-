import React, { useMemo } from 'react';
import { LogEntry, Recommendation } from '../types';
import { generatePersonalizedInsights, PersonalizedAdvice } from '../utils/insights';
import { AlertTriangle, CheckCircle, Info, Sparkles, CheckSquare, Square, Flame, Trash } from 'lucide-react';

interface InsightsEngineProps {
  logs: LogEntry[];
  recommendations: Recommendation[];
  onToggleRecommendation: (id: string) => void;
  onResetRecommendations: () => void;
}

export default function InsightsEngine({
  logs,
  recommendations,
  onToggleRecommendation,
  onResetRecommendations
}: InsightsEngineProps) {
  
  // 1. Calculate dynamic advice cards from historical records
  const personalizedAdviceList = useMemo(() => {
    return generatePersonalizedInsights(logs);
  }, [logs]);

  // 2. Count taking actions and compute current compound offsets
  const activeOffsets = useMemo(() => {
    return recommendations
      .filter(r => r.actionTaken)
      .reduce((sum, r) => sum + r.potentialReduction, 0);
  }, [recommendations]);

  // CATEGORY-specific styles
  const CATEGORY_COLORS: Record<string, { bg: string; text: string; bdr: string }> = {
    transport: { bg: 'bg-emerald-950/20', text: 'text-emerald-400', bdr: 'border-emerald-500/20' },
    energy: { bg: 'bg-amber-950/20', text: 'text-amber-400', bdr: 'border-amber-500/20' },
    food: { bg: 'bg-lime-950/20', text: 'text-lime-400', bdr: 'border-lime-500/20' },
    waste: { bg: 'bg-rose-950/20', text: 'text-rose-400', bdr: 'border-rose-500/20' },
    water: { bg: 'bg-sky-950/20', text: 'text-sky-400', bdr: 'border-sky-500/20' },
    shopping: { bg: 'bg-indigo-950/20', text: 'text-indigo-400', bdr: 'border-indigo-500/20' },
    general: { bg: 'bg-slate-800/40', text: 'text-slate-300', bdr: 'border-slate-700/60' }
  };

  const DIFFICULTY_BADGES = {
    easy: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20',
    medium: 'text-amber-400 bg-amber-950/40 border-amber-500/20',
    hard: 'text-rose-400 bg-rose-950/40 border-rose-500/20'
  };

  return (
    <div className="space-y-8" id="insights-workbook">
      
      {/* Top Compounds Savings ScoreCard */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6" id="compound-savings">
        
        {/* Sparkle background element */}
        <div className="absolute -left-12 -bottom-12 w-44 h-44 bg-lime-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="space-y-1.5 max-w-xl">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-lime-400 flex items-center">
            <Sparkles className="w-3.5 h-3.5 mr-1 animate-pulse" /> Active Action Ledger
          </span>
          <h3 className="text-xl font-bold text-white">Gamified habit adjustments</h3>
          <p className="text-xs text-slate-400">Mark off sustainable habits in the planning list below. Each active selection simulates weekly CO₂ reductions off your average baseline!</p>
        </div>

        <div className="bg-slate-850 border border-slate-800 px-6 py-4 rounded-2xl text-center shrink-0 min-w-[200px]" id="saving-indicator-score">
          <span className="text-xs font-mono text-slate-400 block mb-1">Weekly reduction offset</span>
          <span className="text-3xl font-extrabold text-lime-400 tracking-tight">
            -{activeOffsets.toFixed(1)} <span className="text-sm font-medium text-slate-400">kg CO₂e</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Dynamic Rules-based Diagnostic Alerts Column */}
        <div className="lg:col-span-2 space-y-5" id="dynamic-diagnostics">
          <div className="flex justify-between items-center">
            <h4 className="text-md font-bold text-slate-200">Rules Diagnostics</h4>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Evaluated 7-Days History</span>
          </div>

          <div className="space-y-4">
            {personalizedAdviceList.map(advice => {
              const styles = CATEGORY_COLORS[advice.category] || CATEGORY_COLORS.general;
              const isWarning = advice.level === 'warning';
              const isSuccess = advice.level === 'success';

              return (
                <div 
                  key={advice.id}
                  className={`p-4 rounded-2xl border flex flex-col space-y-3 transition ${styles.bg} ${styles.bdr}`}
                >
                  <div className="flex items-start space-x-3">
                    {isWarning ? (
                      <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    ) : isSuccess ? (
                      <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    )}
                    
                    <div>
                      <h5 className="text-sm font-semibold text-slate-100">{advice.title}</h5>
                      <p className="text-xs text-slate-300 mt-1leading-relaxed font-sans">{advice.message}</p>
                    </div>
                  </div>

                  {/* Explainable Diagnostic Rationale Box */}
                  <div className="p-2.5 bg-slate-900/60 rounded-xl text-[11px] text-slate-400 border border-slate-800/80 leading-relaxed font-mono">
                    <span className="text-slate-500 font-bold uppercase tracking-wider block mb-1">Explainable Formula Rules:</span>
                    {advice.reasoning}
                  </div>

                  {advice.savingAction && (
                    <div className="text-[11px] font-semibold text-lime-400 flex items-center pt-1">
                      💡 Prescription: {advice.savingAction}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Suggested Habits checkboxes interactive list */}
        <div className="lg:col-span-3 space-y-5" id="interactive-habits-led">
          <div className="flex justify-between items-center">
            <h4 className="text-md font-bold text-slate-200">Recommended Sustainable Adjustments</h4>
            <button 
              onClick={onResetRecommendations}
              className="text-[11px] text-rose-400 hover:text-rose-300 font-mono flex items-center space-x-1"
            >
              Reset habits
            </button>
          </div>

          <div className="space-y-3" id="habits-checkbox-list">
            {recommendations.map(r => {
              const styles = CATEGORY_COLORS[r.category] || CATEGORY_COLORS.general;
              
              return (
                <div 
                  key={r.id}
                  onClick={() => onToggleRecommendation(r.id)}
                  className={`p-4 rounded-2xl border transition duration-150 cursor-pointer flex justify-between items-start gap-4 ${
                    r.actionTaken 
                      ? 'bg-slate-850 border-lime-500/40' 
                      : 'bg-slate-850/60 border-slate-800 hover:border-slate-755'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    {/* Render active vs inactive checkbox */}
                    <button
                      type="button"
                      className="shrink-0 mt-0.5"
                      aria-label={r.actionTaken ? `Mark ${r.title} incomplete` : `Mark ${r.title} completed`}
                    >
                      {r.actionTaken ? (
                        <CheckSquare className="w-5 h-5 text-lime-400" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-600" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-100">{r.title}</span>
                        <span className={`text-[9px] font-bold uppercase border px-1.5 py-0.2 rounded font-mono ${DIFFICULTY_BADGES[r.difficulty]}`}>
                          {r.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal">{r.description}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-lime-400 block">-{r.potentialReduction} kg</span>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono block">Weekly offset</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
