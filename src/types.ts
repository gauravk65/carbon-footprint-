/**
 * Types and interfaces for the Carbon Footprint Tracker
 */

export type ActivityCategory = 'transport' | 'energy' | 'food' | 'waste' | 'water' | 'shopping';

export interface TransportDetails {
  vehicleType: 'car_diesel' | 'car_petrol' | 'car_electric' | 'bus' | 'train' | 'flight' | 'bike_walk';
  distance: number; // in km
}

export interface EnergyDetails {
  energyType: 'electricity' | 'natural_gas' | 'heating_oil';
  amount: number; // kWh or therms
}

export interface FoodDetails {
  dietType: 'beef_lamb' | 'poultry_pork' | 'vegetarian' | 'vegan';
  mealsCount: number;
}

export interface WasteDetails {
  wasteType: 'unsorted_landfill' | 'recycled' | 'composted';
  bagsCount: number; // standard bags (approx 30L/13gal)
}

export interface WaterDetails {
  liters: number;
  isHeated: boolean;
}

export interface ShoppingDetails {
  itemType: 'clothing' | 'electronics' | 'furniture' | 'misc_goods';
  quantity: number;
}

export interface LogEntry {
  id: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD for grouping
  category: ActivityCategory;
  emission: number; // in kg CO2e
  notes?: string;
  details: {
    transport?: TransportDetails;
    energy?: EnergyDetails;
    food?: FoodDetails;
    waste?: WasteDetails;
    water?: WaterDetails;
    shopping?: ShoppingDetails;
  };
}

export interface ReductionGoal {
  id: string;
  category: 'total' | ActivityCategory;
  targetValue: number; // target emissions in kg CO2e for the period
  period: 'weekly' | 'monthly';
  startDate: string; // YYYY-MM-DD
  isActive: boolean;
}

export interface HabitStreak {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null; // YYYY-MM-DD
  totalDaysLogged: number;
}

export interface Recommendation {
  id: string;
  category: ActivityCategory;
  title: string;
  description: string;
  potentialReduction: number; // theoretical kg CO2e saved per week/action
  difficulty: 'easy' | 'medium' | 'hard';
  impact: 'low' | 'medium' | 'high';
  actionTaken: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
