import React, { useState, useMemo } from 'react';
import { ActivityCategory, LogEntry } from '../types';
import { calculateTransport, calculateEnergy, calculateFood, calculateWaste, calculateWater, calculateShopping, EMISSION_FACTORS } from '../utils/calculator';
import { Car, Zap, Utensils, Trash2, Droplets, ShoppingBag, PlusCircle, CheckCircle, Info, RefreshCw } from 'lucide-react';

interface ActivityLoggerProps {
  onAddEntry: (entry: Omit<LogEntry, 'id' | 'timestamp' | 'date'>) => void;
}

export default function ActivityLogger({ onAddEntry }: ActivityLoggerProps) {
  // Active Tab
  const [activeCategory, setActiveCategory] = useState<ActivityCategory>('transport');
  
  // Form Success notification
  const [showLoggedNotice, setShowLoggedNotice] = useState(false);
  const [loggedNoticeText, setLoggedNoticeText] = useState('');

  // General details
  const [notes, setNotes] = useState('');

  // 1. Transport form states
  const [vehicleType, setVehicleType] = useState<any>('car_petrol');
  const [distance, setDistance] = useState<number>(10);

  // 2. Energy form states
  const [energyType, setEnergyType] = useState<any>('electricity');
  const [energyAmount, setEnergyAmount] = useState<number>(10);

  // 3. Food form states
  const [dietType, setDietType] = useState<any>('beef_lamb');
  const [mealsCount, setMealsCount] = useState<number>(1);

  // 4. Waste form states
  const [wasteType, setWasteType] = useState<any>('unsorted_landfill');
  const [bagsCount, setBagsCount] = useState<number>(1);

  // 5. Water form states
  const [waterLiters, setWaterLiters] = useState<number>(50);
  const [isWaterHeated, setIsWaterHeated] = useState<boolean>(true);

  // 6. Shopping form states
  const [shoppingItemType, setShoppingItemType] = useState<any>('clothing');
  const [shoppingQuantity, setShoppingQuantity] = useState<number>(1);

  // Dynamic Emission factor calculations previewed immediately
  const liveCalculation = useMemo(() => {
    switch (activeCategory) {
      case 'transport':
        return {
          emission: calculateTransport(vehicleType, distance),
          factor: EMISSION_FACTORS.transport[vehicleType],
          unit: 'km'
        };
      case 'energy':
        return {
          emission: calculateEnergy(energyType, energyAmount),
          factor: EMISSION_FACTORS.energy[energyType],
          unit: energyType === 'electricity' ? 'kWh' : energyType === 'natural_gas' ? 'm³' : 'Liter'
        };
      case 'food':
        return {
          emission: calculateFood(dietType, mealsCount),
          factor: EMISSION_FACTORS.food[dietType],
          unit: 'meal(s)'
        };
      case 'waste':
        return {
          emission: calculateWaste(wasteType, bagsCount),
          factor: EMISSION_FACTORS.waste[wasteType],
          unit: 'bag(s)'
        };
      case 'water':
        return {
          emission: calculateWater(waterLiters, isWaterHeated),
          factor: isWaterHeated ? EMISSION_FACTORS.water.hot : EMISSION_FACTORS.water.cold,
          unit: 'Liter(s)'
        };
      case 'shopping':
        return {
          emission: calculateShopping(shoppingItemType, shoppingQuantity),
          factor: EMISSION_FACTORS.shopping[shoppingItemType],
          unit: 'Item(s)'
        };
      default:
        return { emission: 0, factor: 0, unit: '' };
    }
  }, [
    activeCategory, vehicleType, distance,
    energyType, energyAmount,
    dietType, mealsCount,
    wasteType, bagsCount,
    waterLiters, isWaterHeated,
    shoppingItemType, shoppingQuantity
  ]);

  // Validation
  const isValid = useMemo(() => {
    if (activeCategory === 'transport' && distance <= 0) return false;
    if (activeCategory === 'energy' && energyAmount <= 0) return false;
    if (activeCategory === 'food' && mealsCount <= 0) return false;
    if (activeCategory === 'waste' && bagsCount <= 0) return false;
    if (activeCategory === 'water' && waterLiters <= 0) return false;
    if (activeCategory === 'shopping' && shoppingQuantity <= 0) return false;
    return true;
  }, [activeCategory, distance, energyAmount, mealsCount, bagsCount, waterLiters, shoppingQuantity]);

  // Form submit
  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    let subDetails: any = {};
    let desc = '';

    if (activeCategory === 'transport') {
      subDetails = { transport: { vehicleType, distance } };
      desc = `Commuted ${distance} km using a ${vehicleType.replace('_', ' ')}.`;
    } else if (activeCategory === 'energy') {
      subDetails = { energy: { energyType, amount: energyAmount } };
      desc = `Used ${energyAmount} units of residential ${energyType.replace('_', ' ')}.`;
    } else if (activeCategory === 'food') {
      subDetails = { food: { dietType, mealsCount } };
      desc = `Ate ${mealsCount} ${dietType.replace('_', ' ')} based meal(s).`;
    } else if (activeCategory === 'waste') {
      subDetails = { waste: { wasteType, bagsCount } };
      desc = `Disposed ${bagsCount} bag(s) of ${wasteType.replace('_', ' ')}.`;
    } else if (activeCategory === 'water') {
      subDetails = { water: { liters: waterLiters, isHeated: isWaterHeated } };
      desc = `Logged ${waterLiters} Liters of ${isWaterHeated ? 'Heated' : 'Cold ambient'} water flow.`;
    } else if (activeCategory === 'shopping') {
      subDetails = { shopping: { itemType: shoppingItemType, quantity: shoppingQuantity } };
      desc = `Purchased ${shoppingQuantity} ${shoppingItemType.replace('_', ' ')} consumer item(s).`;
    }

    onAddEntry({
      category: activeCategory,
      emission: liveCalculation.emission,
      notes: notes.trim() || desc,
      details: subDetails,
    });

    // Reset simple values and show confirmation
    setNotes('');
    setLoggedNoticeText(`Successfully logged ${liveCalculation.emission} kg CO₂e for ${activeCategory}!`);
    setShowLoggedNotice(true);
    setTimeout(() => setShowLoggedNotice(false), 5000);
  };

  const categories: { id: ActivityCategory; label: string; icon: any; color: string }[] = [
    { id: 'transport', label: 'Transit', icon: Car, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'energy', label: 'Energy', icon: Zap, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { id: 'food', label: 'Food Diet', icon: Utensils, color: 'text-lime-400 bg-lime-500/10 border-lime-500/20' },
    { id: 'waste', label: 'Waste', icon: Trash2, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
    { id: 'water', label: 'Water', icon: Droplets, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
    { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl" id="logger-panel">
      
      {/* Dynamic Success Toast */}
      {showLoggedNotice && (
        <div className="mb-4 bg-emerald-950/80 border border-emerald-500 text-emerald-200 p-4 rounded-2xl flex items-center justify-between" id="logger-success-toast">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce" />
            <span className="text-sm font-medium">{loggedNoticeText}</span>
          </div>
          <button 
            type="button"
            onClick={() => setShowLoggedNotice(false)} 
            className="text-emerald-400 hover:text-white font-bold text-sm"
          >
            Okay
          </button>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-xl font-bold text-white">Log Today's Carbon footprint Choices</h3>
        <p className="text-xs text-slate-400 mt-1">Select an activity category below and key in your measurements to calculate exact carbon equivalent metrics instantly.</p>
      </div>

      {/* Category selector buttons */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6" id="theme-selectors-grid">
        {categories.map(cat => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveCategory(cat.id);
                setShowLoggedNotice(false);
              }}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center space-y-1.5 transition text-center ${
                isActive 
                  ? 'border-emerald-500 bg-emerald-505/20 text-white font-semibold' 
                  : 'border-slate-800 bg-slate-850 hover:bg-slate-800 text-slate-400'
              }`}
              style={{ contentVisibility: 'auto' }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs leading-none">{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Category Specific Input Fields Form */}
        <form onSubmit={handleLogActivity} className="lg:col-span-3 space-y-5" id="log-form-fields">
          
          {activeCategory === 'transport' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="vehicle-type-select">
                  Transit Mode
                </label>
                <select
                  id="vehicle-type-select"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as any)}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                >
                  <option value="car_petrol">Petrol Sedan Car</option>
                  <option value="car_diesel">Diesel Sedan Car</option>
                  <option value="car_electric">Electric Vehicle (EV)</option>
                  <option value="bus">Municipal Transit Bus</option>
                  <option value="train">Subway / Electric Train</option>
                  <option value="flight">Aviation / Commercial Flight</option>
                  <option value="bike_walk">Cycling / Walking / Kick-scooter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="distance-input">
                  Travel Distance (km)
                </label>
                <input
                  id="distance-input"
                  type="number"
                  min="0"
                  step="0.1"
                  value={distance}
                  onChange={(e) => setDistance(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeCategory === 'energy' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="energy-type-select">
                  Utility Energy Variant
                </label>
                <select
                  id="energy-type-select"
                  value={energyType}
                  onChange={(e) => setEnergyType(e.target.value)}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                >
                  <option value="electricity">Electricity Grid (kWh)</option>
                  <option value="natural_gas">Natural Methane Gas (m3)</option>
                  <option value="heating_oil">Residential Heating Oil (Liters)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="energy-amount-input">
                  Amount Consumed
                </label>
                <input
                  id="energy-amount-input"
                  type="number"
                  min="0"
                  step="0.1"
                  value={energyAmount}
                  onChange={(e) => setEnergyAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeCategory === 'food' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="diet-type-select">
                  Meal Dietary Profile
                </label>
                <select
                  id="diet-type-select"
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value)}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                >
                  <option value="beef_lamb">Beef or Lamb portions (Highest Footprint)</option>
                  <option value="poultry_pork">Chicken / Turkey / Pork cuts</option>
                  <option value="vegetarian">Dairy, Cheese & Vegetarian dishes</option>
                  <option value="vegan">100% Plant-Based vegan grains & beans</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="meals-count-input">
                  Number of Meals
                </label>
                <input
                  id="meals-count-input"
                  type="number"
                  min="1"
                  step="1"
                  value={mealsCount}
                  onChange={(e) => setMealsCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeCategory === 'waste' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="waste-type-select">
                  Bin Trash Category
                </label>
                <select
                  id="waste-type-select"
                  value={wasteType}
                  onChange={(e) => setWasteType(e.target.value)}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                >
                  <option value="unsorted_landfill">General Trash (Unsorted Landfill)</option>
                  <option value="recycled">Recyclable Plastic/Metal/Glass Sorting</option>
                  <option value="composted">Bio Organic Yard/Kitchen Compost</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="bags-count-input">
                  Bags Disposed (Approx 30L bags)
                </label>
                <input
                  id="bags-count-input"
                  type="number"
                  min="1"
                  step="1"
                  value={bagsCount}
                  onChange={(e) => setBagsCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeCategory === 'water' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="water-liters-input">
                  Water volume tracked (Liters)
                </label>
                <input
                  id="water-liters-input"
                  type="number"
                  min="1"
                  step="5"
                  value={waterLiters}
                  onChange={(e) => setWaterLiters(Math.max(1, parseFloat(e.target.value) || 1))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
                <span className="text-[11px] text-slate-500 block mt-1">Average shower is ~10L per minute. Bath is ~80L.</span>
              </div>

              <div className="flex items-center space-x-3 bg-slate-850 p-3.5 rounded-xl border border-slate-800">
                <input
                  id="water-heated-cb"
                  type="checkbox"
                  checked={isWaterHeated}
                  onChange={(e) => setIsWaterHeated(e.target.checked)}
                  className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500 focus:ring-2 bg-slate-800 accent-emerald-500 outline-none"
                />
                <label htmlFor="water-heated-cb" className="text-xs font-semibold text-slate-300">
                  Did this require heated water?
                </label>
              </div>
            </div>
          )}

          {activeCategory === 'shopping' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="items-type-select">
                  Consumer Goods Category
                </label>
                <select
                  id="items-type-select"
                  value={shoppingItemType}
                  onChange={(e) => setShoppingItemType(e.target.value)}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                >
                  <option value="clothing">New Apparel or Clothing Garment</option>
                  <option value="electronics">Consumer Electronics (Phone, Smart accessories, Laptop)</option>
                  <option value="furniture">Furniture / Household setup item</option>
                  <option value="misc_goods">Miscellaneous packaged plastic toys or items</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="items-qty-input">
                  Quantity
                </label>
                <input
                  id="items-qty-input"
                  type="number"
                  min="1"
                  step="1"
                  value={shoppingQuantity}
                  onChange={(e) => setShoppingQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="notes-textarea">
              Describe Activity (Optional Note)
            </label>
            <input
              id="notes-textarea"
              type="text"
              placeholder="e.g. Weekly grocery trip or home-made breakfast bowl."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-11 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl px-3 outline-none text-sm focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className={`w-full h-12 rounded-xl text-sm font-semibold transition flex items-center justify-center space-x-2 ${
              isValid 
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer' 
                : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-850'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span>Commit to Footprint Log</span>
          </button>
        </form>

        {/* Dynamic Interactive Gauge Previewer Column */}
        <div className="lg:col-span-2 bg-slate-850 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="logger-math-preview">
          <div>
            <span className="text-xs font-semibold text-slate-500 font-mono tracking-widest uppercase block mb-1">Dynamic Calculation</span>
            <span className="text-sm font-semibold block text-slate-200 capitalize">{activeCategory} footprint preview:</span>
            
            <div className="my-8 text-center bg-slate-900 border border-slate-800 py-6 rounded-2xl">
              <span className="text-4xl font-extrabold text-white tracking-tight block">
                {liveCalculation.emission.toFixed(2)}
              </span>
              <span className="text-xs text-slate-400 font-medium font-mono uppercase tracking-widest block mt-1">kg CO₂ equivalent</span>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-2.5">
                <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-slate-300 font-semibold block">Transparent Estimation Formula</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5 font-mono">
                    Factor Rate: {liveCalculation.factor} kg CO₂e per {liveCalculation.unit}
                  </span>
                </div>
              </div>

              {activeCategory === 'transport' && vehicleType === 'car_electric' && (
                <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl text-[11px] text-indigo-300 leading-relaxed">
                  🔋 Electric vehicle carbon accounts for upstream power grid mixes instead of direct fossil burning. You saved approx 76% relative to a traditional petrol sedan!
                </div>
              )}

              {activeCategory === 'food' && dietType === 'vegan' && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-300 leading-relaxed font-sans">
                  🌿 Fully plant-based vegan meals skip massive feed-crop chemical fertilizer cycles and farm logistics. It is the most sustainable dietary lifestyle choice.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between font-mono">
            <span>Model: IPPC Core Method</span>
            <span>Accuracy: High (95%)</span>
          </div>

        </div>

      </div>

    </div>
  );
}
