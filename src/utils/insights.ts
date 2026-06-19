import { LogEntry, Recommendation } from '../types';

export interface PersonalizedAdvice {
  id: string;
  category: 'transport' | 'food' | 'energy' | 'waste' | 'water' | 'shopping' | 'general';
  level: 'info' | 'warning' | 'success';
  title: string;
  message: string;
  reasoning: string;
  savingAction?: string;
}

/**
 * Builds dynamic rule-based insights based on logs from the past 7 days.
 */
export function generatePersonalizedInsights(logs: LogEntry[]): PersonalizedAdvice[] {
  const advices: PersonalizedAdvice[] = [];
  
  // Empty state handling
  if (logs.length === 0) {
    advices.push({
      id: 'init_welcome',
      category: 'general',
      level: 'info',
      title: 'Welcome to your Carbon Compass!',
      message: 'Start logging your daily commutes, dining recipes, water usage, and electric loads to receive custom rules-based recommendations.',
      reasoning: 'The system has zero telemetry records for the past fortnight.'
    });
    return advices;
  }

  const now = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 7);

  // Filter logs for the last 7 days
  const recentLogs = logs.filter(entry => new Date(entry.timestamp) >= sevenDaysAgo);

  // Group emissions by category
  const emissionsByCategory: Record<string, number> = {
    transport: 0,
    food: 0,
    energy: 0,
    waste: 0,
    water: 0,
    shopping: 0,
  };

  recentLogs.forEach(entry => {
    if (emissionsByCategory[entry.category] !== undefined) {
      emissionsByCategory[entry.category] += entry.emission;
    }
  });

  const totalRecentEmissions = Object.values(emissionsByCategory).reduce((a, b) => a + b, 0);

  // --- Rule 1: High Transport Footprint ---
  if (emissionsByCategory.transport > 15) {
    // Find if petrol or diesel is primary vehicle Type
    let petrolCount = 0;
    let dieselCount = 0;
    let carKilometers = 0;

    recentLogs.forEach(entry => {
      if (entry.category === 'transport' && entry.details.transport) {
        const t = entry.details.transport;
        if (t.vehicleType === 'car_petrol') {
          petrolCount++;
          carKilometers += t.distance;
        } else if (t.vehicleType === 'car_diesel') {
          dieselCount++;
          carKilometers += t.distance;
        }
      }
    });

    if (petrolCount > 0 || dieselCount > 0) {
      advices.push({
        id: 'rule_high_car_emissions',
        category: 'transport',
        level: 'warning',
        title: 'High Tailpipe Car Emissions Detected',
        message: `Your car commutes accounted for ${emissionsByCategory.transport.toFixed(1)} kg CO2e over the past 7 days, covering approx ${carKilometers} km.`,
        reasoning: 'Gasoline and diesel fuels emit direct tailpipe greenhouse gases. Petrol yields approx 180g CO2e/km and diesel yields 192g CO2e/km.',
        savingAction: 'Try swapping 2 of those car commutes for electric trains or shared municipal bus transit (saving ~60-80% impact).'
      });
    } else {
      advices.push({
        id: 'rule_high_transport_flights',
        category: 'transport',
        level: 'warning',
        title: 'High Aviation Footprint',
        message: `Your flying and transit total reached ${emissionsByCategory.transport.toFixed(1)} kg CO2e recently.`,
        reasoning: 'Air travel burns high-altitude jet fuel, triggering radiative forcing cycles.',
        savingAction: 'Offset mandatory commercial flights or bundle meetings online when feasible.'
      });
    }
  } else if (emissionsByCategory.transport > 0 && emissionsByCategory.transport <= 5) {
    // Green transport feedback
    advices.push({
      id: 'rule_low_transport_emissions',
      category: 'transport',
      level: 'success',
      title: 'Active Green Commuting!',
      message: 'Excellent transport record. Your 7-day transport emission is very low.',
      reasoning: 'You rely on high-occupancy buses, trains, electric vehicles, or pedal power.',
      savingAction: 'Keep walking, cycling, or utilizing mass public transit systems.'
    });
  }

  // --- Rule 2: Food Diet Carbon Mix ---
  let beefMealCount = 0;
  let veganMealCount = 0;
  recentLogs.forEach(entry => {
    if (entry.category === 'food' && entry.details.food) {
      if (entry.details.food.dietType === 'beef_lamb') {
        beefMealCount += entry.details.food.mealsCount;
      } else if (entry.details.food.dietType === 'vegan') {
        veganMealCount += entry.details.food.mealsCount;
      }
    }
  });

  if (emissionsByCategory.food > 12 || beefMealCount >= 2) {
    advices.push({
      id: 'rule_high_beef_usage',
      category: 'food',
      level: 'warning',
      title: 'High Livestock Diet Footprint',
      message: `Your food emissions are high (${emissionsByCategory.food.toFixed(1)} kg CO2e), containing ${beefMealCount} red meat meal(s).`,
      reasoning: 'A single beef/lamb meal carries a massive 7.2kg CO2e factor due to ruminant enteric methane fermentation and intense grazing pasture resources.',
      savingAction: 'Try adopting a "Meatless Monday" habit, replacing beef/lamb dinners with vegetarian dishes or chicken/pork equivalents.'
    });
  } else if (veganMealCount >= 4 && emissionsByCategory.food < 6) {
    advices.push({
      id: 'rule_vegan_super_star',
      category: 'food',
      level: 'success',
      title: 'Plant-Based Eating Star',
      message: `Splendid! You have logged ${veganMealCount} fully vegan recipe meals this week.`,
      reasoning: 'Vegan meals carry a tiny 0.4kg CO2e factor. It avoids industrial cattle pipelines entirely.',
      savingAction: 'Excellent! Share your delicious bean starch and roasted vegetable recipes with family.'
    });
  }

  // --- Rule 3: High Energy Inefficiencies ---
  if (emissionsByCategory.energy > 15) {
    advices.push({
      id: 'rule_high_electricity_load',
      category: 'energy',
      level: 'warning',
      title: 'Heavy Home Energy Utility Load',
      message: `Electric/gas utilities contributed ${emissionsByCategory.energy.toFixed(1)} kg CO2e to your weekly ledger.`,
      reasoning: 'Local power grids are fueled by combustion, releasing carbon for every active home appliance.',
      savingAction: 'Unplug phantom power bricks and drop seasonal thermostats by 2°C.'
    });
  } else if (emissionsByCategory.energy > 0) {
    advices.push({
      id: 'rule_modest_energy',
      category: 'energy',
      level: 'success',
      title: 'Conscious Energy Conservation',
      message: `Your energy consumption is kept low (${emissionsByCategory.energy.toFixed(1)} kg CO2e).`,
      reasoning: 'Your home carbon footprint is lower than standard national averages due to efficient power use.',
      savingAction: 'Consider dry-hanging clothes instead of using tumble dryers.'
    });
  }

  // --- Rule 4: Landfill Trash Accumulation ---
  let unsortedBags = 0;
  let recycledBags = 0;
  recentLogs.forEach(entry => {
    if (entry.category === 'waste' && entry.details.waste) {
      if (entry.details.waste.wasteType === 'unsorted_landfill') {
        unsortedBags += entry.details.waste.bagsCount;
      } else if (entry.details.waste.wasteType === 'recycled') {
        recycledBags += entry.details.waste.bagsCount;
      }
    }
  });

  if (unsortedBags >= 2) {
    advices.push({
      id: 'rule_high_landfill',
      category: 'waste',
      level: 'warning',
      title: 'Heavy Landfill Garbage Output',
      message: `You registered ${unsortedBags} unsorted trash bag(s) in your history.`,
      reasoning: 'Unsorted landfill bags hold materials that decompose anaerobically, generating methane gas.',
      savingAction: 'Try splitting compostable organic waste and recyclables (saving ~88% of landfill volume carbon weights).'
    });
  }

  // --- Rule 5: Hot Water Heating Energy Overload ---
  let heatedLiterSum = 0;
  let totalLiterSum = 0;
  recentLogs.forEach(entry => {
    if (entry.category === 'water' && entry.details.water) {
      totalLiterSum += entry.details.water.liters;
      if (entry.details.water.isHeated) {
        heatedLiterSum += entry.details.water.liters;
      }
    }
  });

  if (heatedLiterSum > 150) {
    advices.push({
      id: 'rule_hot_water_shower',
      category: 'water',
      level: 'warning',
      title: 'High Hot Water Heating Usage',
      message: `Logged ${heatedLiterSum} Liters of heated shower/bath flows recently.`,
      reasoning: 'Heating running water is energy intensive, releasing up to 50x more CO2e than ambient cold water.',
      savingAction: 'Shorten showers under 5 minutes or drop the dial slightly to ambient warm.'
    });
  }

  // --- Rule 6: High Shopping Footprint ---
  if (emissionsByCategory.shopping > 40) {
    advices.push({
      id: 'rule_excessive_shopping',
      category: 'shopping',
      level: 'warning',
      title: 'High Consumption and Shopping Footprint',
      message: `Shopping purchases generated ${emissionsByCategory.shopping.toFixed(1)} kg CO2e of upstream footprint.`,
      reasoning: 'Consumer apparel and electronics manufacture releases intense industrial greenhouse gases during materials smelting.',
      savingAction: 'Consider thrifting secondhand garments or renting rare electronics, extending product lifecycles.'
    });
  }

  // General positive feedback if total is stellar
  if (totalRecentEmissions > 0 && totalRecentEmissions < 35) {
    advices.unshift({
      id: 'rule_weekly_champion',
      category: 'general',
      level: 'success',
      title: 'Eco-Champion Lifestyle!',
      message: `Stellar work! Your weekly total footprint is a tiny ${totalRecentEmissions.toFixed(1)} kg CO2e. This fits below the Paris Agreement climate target pathway.`,
      reasoning: 'Your individual habits are aligned with keeping global temperature rises below 1.5°C.',
      savingAction: 'Keep tracking your daily choices and inspire friends to join!'
    });
  }

  return advices;
}
