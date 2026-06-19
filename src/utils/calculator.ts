/**
 * Carbon footprint calculator utility functions.
 * Emission factors are expressed in kg CO2e.
 */

export const EMISSION_FACTORS = {
  transport: {
    car_diesel: 0.192,   // kg CO2e per km
    car_petrol: 0.180,   // kg CO2e per km
    car_electric: 0.045, // kg CO2e per km (account for fuel cell grid)
    bus: 0.068,          // kg CO2e per passenger-km
    train: 0.035,        // kg CO2e per passenger-km
    flight: 0.230,       // kg CO2e per passenger-km
    bike_walk: 0.0,      // kg CO2e per km
  },
  energy: {
    electricity: 0.385,  // kg CO2e per kWh (US/Global grid average)
    natural_gas: 2.100,  // kg CO2e per m3
    heating_oil: 2.700,  // kg CO2e per liter
  },
  food: {
    beef_lamb: 7.200,    // kg CO2e per meal (high greenhouse food)
    poultry_pork: 1.800, // kg CO2e per meal (moderate meat footprint)
    vegetarian: 0.800,   // kg CO2e per meal (plant-focused dairy)
    vegan: 0.400,        // kg CO2e per meal (zero animal products)
  },
  waste: {
    unsorted_landfill: 2.500, // kg CO2e per standard bag (anaerobic emissions)
    recycled: 0.300,          // kg CO2e per recycled bag (waste sorting footprint)
    composted: 0.100,         // kg CO2e per composted bag (organic back-to-earth)
  },
  water: {
    cold: 0.0003, // kg CO2e per Liter of tap water (treatment/delivery)
    hot: 0.0150,  // kg CO2e per Liter of hot water (heavy thermal grid heat)
  },
  shopping: {
    clothing: 12.500,    // kg CO2e per item (spinning, synthetic weaving)
    electronics: 95.000, // kg CO2e per item (semiconductor rare earths)
    furniture: 45.000,   // kg CO2e per bulky furniture piece
    misc_goods: 4.000,   // kg CO2e per minor package/toy
  }
};

/**
 * Explanations of why elements have these carbon cost rates
 */
export const EMISSION_EXPLANATIONS: Record<string, string> = {
  car_diesel: "Diesel cars have higher emissions of nitrogen oxides and particulates, with a high per-km carbon weight.",
  car_petrol: "Standard gasoline/petrol combustion yields carbon dioxide directly through the tailpipe.",
  car_electric: "Electric vehicles have zero tailpipe emissions, but charging from grid power emits carbon relative to local fossil grid mix.",
  bus: "Public buses distribute carbon footprints across many passengers, drastically reducing individual impact per kilometer.",
  train: "Electric train travel is one of the most efficient mass transport modes, with minimal energy friction per traveler.",
  flight: "Aviation burns fuel directly in the high atmosphere, causing strong radiative forcing and immense instant emissions.",
  bike_walk: "Active transportation emits nothing and offers premium aerobic cardiovascular benefits.",
  electricity: "Plugging appliances in draws power from grids mostly fueled by coal, methane gas, and solar/wind offsets.",
  natural_gas: "Burning gas for space heating releases methane leakage and direct carbon dioxide.",
  heating_oil: "Fuel oil combustion is a very carbon-dense way to heat buildings, with high local pollution.",
  beef_lamb: "Ruminants emit biogenic methane through enteric fermentation. Beef production requires high grain farming and land use.",
  poultry_pork: "Chickens and pigs are monogastric animal herds, which bypass enteric fermentation and have a lower climate footprint than cattle.",
  vegetarian: "Switching to cheese/dairy adds some cattle-based impact, but completely removes direct slaughter and feed crop land-clearing.",
  vegan: "100% plant dining is the single most effective way to shrink food-related emissions and land usage.",
  unsorted_landfill: "Buried garbage decomposes under layers of dirt, generating potent greenhouse gases like biogenic methane.",
  recycled: "Sorting cardboard, metal, and glass allows remanufacturing without drilling or mining fresh resource stocks.",
  composted: "Aerobic composting prevents methane formation, allowing organic matter to decay cleanly into nourishing soil.",
  water_cold: "Moving and cleaning tap water requires massive water filtration and pump station grids.",
  water_hot: "Water heaters use extreme thermal currents via electric coils or natural gas boilers, heavily inflating raw water footprints.",
  clothing: "Textile creation is an intense pipeline of polymer synthesis, dyeing baths, and trans-oceanic shipping container transport.",
  electronics: "Manufacturing processors requires fine rare metals, heavy cleanroom sterilization, and substantial energy load.",
  furniture: "Assembling products with wood, plastics, foams, and logistics transfers leads to medium-term carbon storage but high initial production costs.",
  misc_goods: "Plastic packaging, shipping boxes, and generic mass-produced consumer convenience items contribute to gradual carbon footprints."
};

export function calculateTransport(vehicleType: keyof typeof EMISSION_FACTORS.transport, distance: number): number {
  if (distance < 0) return 0;
  const factor = EMISSION_FACTORS.transport[vehicleType] || 0;
  return Number((distance * factor).toFixed(3));
}

export function calculateEnergy(energyType: keyof typeof EMISSION_FACTORS.energy, amount: number): number {
  if (amount < 0) return 0;
  const factor = EMISSION_FACTORS.energy[energyType] || 0;
  return Number((amount * factor).toFixed(3));
}

export function calculateFood(dietType: keyof typeof EMISSION_FACTORS.food, mealsCount: number): number {
  if (mealsCount < 0) return 0;
  const factor = EMISSION_FACTORS.food[dietType] || 0;
  return Number((mealsCount * factor).toFixed(3));
}

export function calculateWaste(wasteType: keyof typeof EMISSION_FACTORS.waste, bagsCount: number): number {
  if (bagsCount < 0) return 0;
  const factor = EMISSION_FACTORS.waste[wasteType] || 0;
  return Number((bagsCount * factor).toFixed(3));
}

export function calculateWater(liters: number, isHeated: boolean): number {
  if (liters < 0) return 0;
  const factor = isHeated ? EMISSION_FACTORS.water.hot : EMISSION_FACTORS.water.cold;
  return Number((liters * factor).toFixed(3));
}

export function calculateShopping(itemType: keyof typeof EMISSION_FACTORS.shopping, quantity: number): number {
  if (quantity < 0) return 0;
  const factor = EMISSION_FACTORS.shopping[itemType] || 0;
  return Number((quantity * factor).toFixed(3));
}

/**
 * Calculates generic emission from Category and details.
 */
export function calculateFromDetails(
  category: string,
  details: {
    transport?: { vehicleType: string; distance: number };
    energy?: { energyType: string; amount: number };
    food?: { dietType: string; mealsCount: number };
    waste?: { wasteType: string; bagsCount: number };
    water?: { liters: number; isHeated: boolean };
    shopping?: { itemType: string; quantity: number };
  }
): number {
  switch (category) {
    case 'transport':
      if (details.transport) {
        return calculateTransport(
          details.transport.vehicleType as any,
          details.transport.distance
        );
      }
      break;
    case 'energy':
      if (details.energy) {
        return calculateEnergy(
          details.energy.energyType as any,
          details.energy.amount
        );
      }
      break;
    case 'food':
      if (details.food) {
        return calculateFood(
          details.food.dietType as any,
          details.food.mealsCount
        );
      }
      break;
    case 'waste':
      if (details.waste) {
        return calculateWaste(
          details.waste.wasteType as any,
          details.waste.bagsCount
        );
      }
      break;
    case 'water':
      if (details.water) {
        return calculateWater(
          details.water.liters,
          details.water.isHeated
        );
      }
      break;
    case 'shopping':
      if (details.shopping) {
        return calculateShopping(
          details.shopping.itemType as any,
          details.shopping.quantity
        );
      }
      break;
  }
  return 0;
}
