import React, { useState } from 'react';
import { ReductionGoal, ActivityCategory } from '../types';
import { Goal, Plus, Check, ToggleLeft, ToggleRight, Trash2, ShieldAlert } from 'lucide-react';

interface GoalSetterProps {
  goals: ReductionGoal[];
  onAddGoal: (goal: Omit<ReductionGoal, 'id' | 'startDate'>) => void;
  onToggleGoal: (id: string, isActive: boolean) => void;
  onDeleteGoal: (id: string) => void;
}

export default function GoalSetter({
  goals,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal
}: GoalSetterProps) {
  const [category, setCategory] = useState<'total' | ActivityCategory>('total');
  const [targetValue, setTargetValue] = useState<number>(50);
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [errorText, setErrorText] = useState('');

  const categoryChoices: { id: 'total' | ActivityCategory; label: string }[] = [
    { id: 'total', label: 'Overall Total footprint' },
    { id: 'transport', label: 'Transit Transport' },
    { id: 'energy', label: 'Electricity / Utilities' },
    { id: 'food', label: 'Dietary / Food' },
    { id: 'waste', label: 'Trash Disposal' },
    { id: 'water', label: 'Water volume' },
    { id: 'shopping', label: 'Goods Shopping' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetValue <= 0) {
      setErrorText('Target limit must be a positive number of kg.');
      return;
    }

    // Guard duplicate goals for category + period combination
    const exists = goals.some(g => g.category === category && g.period === period);
    if (exists) {
      setErrorText(`An active goal budget for ${category} (${period}) already exists. Toggle or remove it below first!`);
      return;
    }

    onAddGoal({
      category,
      targetValue,
      period,
      isActive: true,
    });

    setErrorText('');
    setTargetValue(50); // reset value
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="goals-management-view">
      
      {/* Create New Target Form Column */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 h-fit" id="goal-creator-card">
        <h3 className="text-xl font-bold text-white mb-1 flex items-center">
          <Goal className="w-5 h-5 mr-1.5 text-amber-500" /> Establish Goal Budget
        </h3>
        <p className="text-xs text-slate-400 mb-6">Create realistic per-week carbon allowances to reduce environmental impact systematically.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {errorText && (
            <div className="p-3 bg-rose-950/20 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-start">
              <ShieldAlert className="w-4 h-4 mr-2 shrink-0 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="goal-category-select">
              Select Sector Focus
            </label>
            <select
              id="goal-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-amber-500"
            >
              {categoryChoices.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="goal-period-select">
              Reset Interval
            </label>
            <select
              id="goal-period-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value as any)}
              className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-amber-500"
            >
              <option value="weekly">Weekly Budget Tracking</option>
              <option value="monthly">Monthly Budget Tracking</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="goal-target-input">
              Max emissions allowance (kg CO₂e)
            </label>
            <input
              id="goal-target-input"
              type="number"
              min="1"
              value={targetValue}
              onChange={(e) => setTargetValue(Math.max(1, parseInt(e.target.value, 10) || 0))}
              className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-amber-500"
            />
            <span className="text-[11px] text-slate-500 block mt-1.5 font-mono">
              Suggested safe Weekly Total base: <strong>45 kg</strong>
            </span>
          </div>

          <button
            type="submit"
            className="w-full h-11 bg-gradient-to-r from-amber-600 to-orange-500 text-white rounded-xl text-xs font-bold font-mono tracking-wider uppercase transition shadow-lg shrink-0 mt-2 hover:opacity-90"
          >
            Add New Allowance
          </button>
        </form>
      </div>

      {/* Active Carbon Budgets View list Column */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6" id="goals-list-card">
        <h3 className="text-xl font-bold text-white mb-2">My Configured Carbon Limits</h3>
        <p className="text-xs text-slate-400 mb-6 font-sans">Active limits will highlight alert warnings on the home dashboard overview when entries accumulate past thresholds.</p>

        {goals.length === 0 ? (
          <div className="text-center py-16 bg-slate-850/40 rounded-2xl border border-dashed border-slate-705">
            <Goal className="w-12 h-12 text-slate-700 mx-auto mb-2" />
            <p className="text-sm text-slate-300 font-medium">No custom budgets configured</p>
            <p className="text-xs text-slate-500">Add an allowance using the form on the left to activate goal-tracking indicators.</p>
          </div>
        ) : (
          <div className="space-y-4" id="goals-entries-list">
            {goals.map(g => (
              <div 
                key={g.id}
                className={`p-4 rounded-2xl border transition duration-150 flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${
                  g.isActive 
                    ? 'bg-slate-850 border-slate-800' 
                    : 'bg-slate-850/40 border-slate-800/60 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="capitalize text-sm font-bold text-white">
                      {g.category === 'total' ? 'Overall Total Footprint Limit' : `${g.category} budget`}
                    </span>
                    <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full capitalize ${
                      g.period === 'weekly' ? 'bg-amber-950 text-amber-400' : 'bg-indigo-950 text-indigo-400'
                    }`}>
                      {g.period}
                    </span>
                  </div>
                  <p className="text-emerald-400 text-sm font-mono font-bold mt-1.5">
                    {g.targetValue} <span className="text-xs text-slate-400 font-normal">kg CO₂e/period limit</span>
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">Established: {g.startDate}</p>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-center">
                  
                  {/* Toggle Active status */}
                  <button
                    onClick={() => onToggleGoal(g.id, !g.isActive)}
                    className="p-1.5 rounded-xl hover:bg-slate-800 transition text-slate-300 flex items-center space-x-1 text-xs"
                    id={`toggle-goal-${g.id}`}
                    title={g.isActive ? "Deactivate target" : "Activate target"}
                  >
                    {g.isActive ? (
                      <>
                        <ToggleRight className="w-6 h-6 text-emerald-400 shrink-0" />
                        <span className="sr-only">Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-6 h-6 text-slate-600 shrink-0" />
                        <span className="sr-only">Disabled</span>
                      </>
                    )}
                  </button>

                  {/* Delete goal budget */}
                  <button
                    onClick={() => onDeleteGoal(g.id)}
                    className="p-2 rounded-xl text-rose-400 hover:bg-rose-950/40 border border-transparent hover:border-rose-500/20 transition shrink-0"
                    id={`delete-goal-${g.id}`}
                    title="Remove goal budget"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}

        {/* Environmental target guide note */}
        <div className="mt-8 bg-slate-850 p-4 rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-200">How to choose limits?</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>The average US citizen footprint is ~300kg CO₂e per week.</li>
            <li>The average EU citizen footprint is ~140kg CO₂e per week.</li>
            <li>A sustainable 1.5°C Paris Accord target mandates reducing this below <strong>45 kg CO₂e per week</strong> per global citizen.</li>
          </ul>
        </div>

      </div>

    </div>
  );
}
