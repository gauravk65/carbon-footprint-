import { LogEntry, ReductionGoal, HabitStreak, Recommendation } from '../types';
import { calculateFromDetails } from './calculator';

// Local storage keys
const STORAGE_KEYS = {
  LOGS: 'carbon_tracker_logs_v1',
  GOALS: 'carbon_tracker_goals_v1',
  STREAK: 'carbon_tracker_streak_v1',
  INSIGHTS: 'carbon_tracker_insights_v1',
};

// Default recommendations that can be marked as taken or not
export const DEFAULT_REC_TIPS: Omit<Recommendation, 'actionTaken'>[] = [
  {
    id: 'tip_1',
    category: 'transport',
    title: 'Swap 3 Car Trips for Public Transit',
    description: 'Use the bus or train for short-haul travel. Reduces individual commuting footprints by over 60% per kilometer.',
    potentialReduction: 12.5,
    difficulty: 'easy',
    impact: 'high',
  },
  {
    id: 'tip_2',
    category: 'transport',
    title: 'Work From Home or Carpool',
    description: 'Coordinate with colleagues or work remotely once a week to cut transport emissions down immediately.',
    potentialReduction: 18.0,
    difficulty: 'easy',
    impact: 'high',
  },
  {
    id: 'tip_3',
    category: 'food',
    title: 'Adopt a Meatless Monday habit',
    description: 'Slowing down cattle consumption lowers biogenic methane release. Try organic lentils, tofu, and rich grain bowls.',
    potentialReduction: 9.8,
    difficulty: 'easy',
    impact: 'high',
  },
  {
    id: 'tip_4',
    category: 'food',
    title: 'Switch beef portions to poultry or pig products',
    description: 'Cattle methane enteric fermentation is 4x as carbon intensive as chicken or pork farms.',
    potentialReduction: 5.4,
    difficulty: 'medium',
    impact: 'medium',
  },
  {
    id: 'tip_5',
    category: 'energy',
    title: 'Set thermostat 2°C down in winter, up in summer',
    description: 'Space heating and cooling constitute more than 50% of home utility emission drains.',
    potentialReduction: 15.0,
    difficulty: 'medium',
    impact: 'high',
  },
  {
    id: 'tip_6',
    category: 'energy',
    title: 'Unplug idle electronics & standby bricks',
    description: 'Standby vampires draw steady continuous current. Use smart power strips to fully disable idle power drain.',
    potentialReduction: 3.2,
    difficulty: 'easy',
    impact: 'low',
  },
  {
    id: 'tip_7',
    category: 'waste',
    title: 'Compost kitchen peels and fruit scrap piles',
    description: 'Preventing organic waste from rotting in anaerobic soils under landfills halts direct methane flares.',
    potentialReduction: 4.8,
    difficulty: 'medium',
    impact: 'medium',
  },
  {
    id: 'tip_8',
    category: 'waste',
    title: 'Switch to reusable water bottles & non-plastic grocery bags',
    description: 'Reduce manufactured cardboard/plastic packaging footprints. Saves carbon from massive petroleum refineries.',
    potentialReduction: 2.2,
    difficulty: 'easy',
    impact: 'low',
  },
  {
    id: 'tip_9',
    category: 'water',
    title: 'Keep shower times under 5 minutes',
    description: 'Pumping thermal grids to heat large quantities of water has massive carbon impacts. Try cold showers!',
    potentialReduction: 6.5,
    difficulty: 'medium',
    impact: 'medium',
  },
  {
    id: 'tip_10',
    category: 'shopping',
    title: 'Thrift or buy secondhand garments',
    description: 'Repurposing vintage products avoids industrial weaving, polymer synthesis and ocean freight logistics entirely.',
    potentialReduction: 12.0,
    difficulty: 'easy',
    impact: 'high',
  },
];

// Helper to construct a formatted date string (YYYY-MM-DD)
export function getFormattedDateString(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Generate beautiful mock history spanning the last 14 days
function generateSeedLogs(): LogEntry[] {
  const logs: LogEntry[] = [];
  const currentDate = new Date('2026-06-19T11:00:00'); // Consistent reference point from system clock
  
  // Create 15 entries over the past 14 days
  for (let i = 14; i >= 1; i--) {
    const historicalDate = new Date(currentDate);
    historicalDate.setDate(currentDate.getDate() - i);
    const dateStr = getFormattedDateString(historicalDate);
    
    // Add transport log
    if (i % 2 === 0) {
      logs.push({
        id: `seed_trans_${i}`,
        timestamp: new Date(historicalDate.setHours(8, 30, 0)).toISOString(),
        date: dateStr,
        category: 'transport',
        emission: calculateFromDetails('transport', {
          transport: { vehicleType: 'car_petrol', distance: 25 }
        }),
        notes: 'Commute to work / daily commute',
        details: {
          transport: { vehicleType: 'car_petrol', distance: 25 }
        }
      });
    } else {
      logs.push({
        id: `seed_trans_${i}`,
        timestamp: new Date(historicalDate.setHours(9, 0, 0)).toISOString(),
        date: dateStr,
        category: 'transport',
        emission: calculateFromDetails('transport', {
          transport: { vehicleType: 'bus', distance: 15 }
        }),
        notes: 'Took a hybrid city bus ride',
        details: {
          transport: { vehicleType: 'bus', distance: 15 }
        }
      });
    }

    // Add food logs
    logs.push({
      id: `seed_food_lunch_${i}`,
      timestamp: new Date(historicalDate.setHours(12, 15, 0)).toISOString(),
      date: dateStr,
      category: 'food',
      emission: calculateFromDetails('food', {
        food: { dietType: i % 3 === 0 ? 'beef_lamb' : i % 3 === 1 ? 'poultry_pork' : 'vegan', mealsCount: 1 }
      }),
      notes: i % 3 === 0 ? 'Had a small hamburger lunch' : i % 3 === 1 ? 'Grilled chicken salad' : 'Vegan tofu stir-fry',
      details: {
        food: { dietType: i % 3 === 0 ? 'beef_lamb' : i % 3 === 1 ? 'poultry_pork' : 'vegan', mealsCount: 1 }
      }
    });

    logs.push({
      id: `seed_food_dinner_${i}`,
      timestamp: new Date(historicalDate.setHours(19, 45, 0)).toISOString(),
      date: dateStr,
      category: 'food',
      emission: calculateFromDetails('food', {
        food: { dietType: i % 2 === 0 ? 'vegetarian' : 'vegan', mealsCount: 1 }
      }),
      notes: i % 2 === 0 ? 'Pasta with home marinara and cheese' : 'Whole grain brown rice with garlic broccoli',
      details: {
        food: { dietType: i % 2 === 0 ? 'vegetarian' : 'vegan', mealsCount: 1 }
      }
    });

    // Add occasional energy log (every 3 days)
    if (i % 3 === 0) {
      logs.push({
        id: `seed_energy_${i}`,
        timestamp: new Date(historicalDate.setHours(21, 0, 0)).toISOString(),
        date: dateStr,
        category: 'energy',
        emission: calculateFromDetails('energy', {
          energy: { energyType: 'electricity', amount: 12 }
        }),
        notes: 'Daily home electric meter reading',
        details: {
          energy: { energyType: 'electricity', amount: 12 }
        }
      });
    }

    // Add waste (weekly recycle and bin dump)
    if (i % 7 === 1) {
      logs.push({
        id: `seed_waste_${i}`,
        timestamp: new Date(historicalDate.setHours(18, 0, 0)).toISOString(),
        date: dateStr,
        category: 'waste',
        emission: calculateFromDetails('waste', {
          waste: { wasteType: 'unsorted_landfill', bagsCount: 1 }
        }),
        notes: 'Weekly standard household garbage bag',
        details: {
          waste: { wasteType: 'unsorted_landfill', bagsCount: 1 }
        }
      });
      logs.push({
        id: `seed_waste_rec_${i}`,
        timestamp: new Date(historicalDate.setHours(18, 10, 0)).toISOString(),
        date: dateStr,
        category: 'waste',
        emission: calculateFromDetails('waste', {
          waste: { wasteType: 'recycled', bagsCount: 2 }
        }),
        notes: 'Sorted plastic bottles and cardboard packaging',
        details: {
          waste: { wasteType: 'recycled', bagsCount: 2 }
        }
      });
    }

    // Add frequent water usage
    logs.push({
      id: `seed_water_${i}`,
      timestamp: new Date(historicalDate.setHours(7, 15, 0)).toISOString(),
      date: dateStr,
      category: 'water',
      emission: calculateFromDetails('water', {
        water: { liters: 65, isHeated: i % 2 === 0 }
      }),
      notes: i % 2 === 0 ? 'Warm high-pressure shower run' : 'Brief refreshing cold shower',
      details: {
        water: { liters: 65, isHeated: i % 2 === 0 }
      }
    });
  }

  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// Generate default baseline goals
function generateDefaultGoals(): ReductionGoal[] {
  return [
    {
      id: 'g_weekly_total',
      category: 'total',
      targetValue: 45.0, // target 45 kg per week (realistic individual default targeting)
      period: 'weekly',
      startDate: '2026-06-15',
      isActive: true,
    },
    {
      id: 'g_weekly_food',
      category: 'food',
      targetValue: 12.0, // food limit
      period: 'weekly',
      startDate: '2026-06-15',
      isActive: true,
    },
    {
      id: 'g_weekly_transport',
      category: 'transport',
      targetValue: 15.0, // transport limit
      period: 'weekly',
      startDate: '2026-06-15',
      isActive: true,
    }
  ];
}

// Store helpers
export const storageService = {
  getLogs(): LogEntry[] {
    const logsData = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!logsData) {
      const seedLogs = generateSeedLogs();
      this.saveLogs(seedLogs);
      return seedLogs;
    }
    try {
      return JSON.parse(logsData);
    } catch {
      return [];
    }
  },

  saveLogs(logs: LogEntry[]): void {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  },

  getGoals(): ReductionGoal[] {
    const goalsData = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (!goalsData) {
      const defaultGoals = generateDefaultGoals();
      this.saveGoals(defaultGoals);
      return defaultGoals;
    }
    try {
      return JSON.parse(goalsData);
    } catch {
      return [];
    }
  },

  saveGoals(goals: ReductionGoal[]): void {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  },

  getStreak(logs?: LogEntry[]): HabitStreak {
    // Recalculates streak based on logs chronologically as well
    const streakData = localStorage.getItem(STORAGE_KEYS.STREAK);
    const activeLogs = logs || this.getLogs();
    
    // Simple but secure streak engine
    const uniqueDates: string[] = Array.from(new Set<string>(activeLogs.map(l => l.date))).sort();
    
    // Find current daily streaks
    let currentStreak = 0;
    let longestStreak = 0;
    
    if (uniqueDates.length > 0) {
      const todayStr = getFormattedDateString(new Date());
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = getFormattedDateString(yesterday);
      
      let tempStreak = 1;
      longestStreak = 1;
      
      for (let i = 1; i < uniqueDates.length; i++) {
        const d1 = new Date(uniqueDates[i - 1]);
        const d2 = new Date(uniqueDates[i]);
        const diffTime = Math.abs(d2.getTime() - d1.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
          }
        } else if (diffDays > 1) {
          tempStreak = 1;
        }
      }
      
      // Check if streak is still active today or yesterday
      const lastLoggedDate = uniqueDates[uniqueDates.length - 1];
      if (lastLoggedDate === todayStr || lastLoggedDate === yesterdayStr) {
        // Calculate backwards from last date
        let tempCurrent = 1;
        let lastDateVal = new Date(lastLoggedDate);
        
        for (let i = uniqueDates.length - 2; i >= 0; i--) {
          const checkDate = new Date(uniqueDates[i]);
          const diffTime = Math.abs(lastDateVal.getTime() - checkDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            tempCurrent++;
            lastDateVal = checkDate;
          } else {
            break;
          }
        }
        currentStreak = tempCurrent;
      } else {
        currentStreak = 0;
      }
    }
    
    const calculatedStreak: HabitStreak = {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      lastLoggedDate: uniqueDates.length > 0 ? uniqueDates[uniqueDates.length - 1] : null,
      totalDaysLogged: uniqueDates.length,
    };
    
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(calculatedStreak));
    return calculatedStreak;
  },

  saveStreak(streak: HabitStreak): void {
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(streak));
  },

  getRecommendations(): Recommendation[] {
    const recsData = localStorage.getItem(STORAGE_KEYS.INSIGHTS);
    if (!recsData) {
      const initialRecs = DEFAULT_REC_TIPS.map(tip => ({ ...tip, actionTaken: false }));
      this.saveRecommendations(initialRecs);
      return initialRecs;
    }
    try {
      return JSON.parse(recsData);
    } catch {
      return [];
    }
  },

  saveRecommendations(recs: Recommendation[]): void {
    localStorage.setItem(STORAGE_KEYS.INSIGHTS, JSON.stringify(recs));
  }
};
