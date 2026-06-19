import { describe, it, expect } from 'vitest';
import { calculateTransport, calculateEnergy, calculateFood, calculateWaste, calculateWater, calculateShopping } from '../utils/calculator';
import { generatePersonalizedInsights } from '../utils/insights';
import { LogEntry } from '../types';

describe('Carbon Footprint Calculator Metrics Suite', () => {
  
  it('should accurately compute car transport footprints', () => {
    // 50 km in a petrol sedan (0.180 factor) -> 9 kg CO2e
    expect(calculateTransport('car_petrol', 50)).toBe(9);
    
    // 100 km on a bike (0.0 factor) -> 0 kg CO2e
    expect(calculateTransport('bike_walk', 100)).toBe(0);

    // Negative distances should safely yield 0
    expect(calculateTransport('car_petrol', -100)).toBe(0);
  });

  it('should accurately compute residential energy grids footprint', () => {
    // 100 kWh of electric grid (0.385 factor) -> 38.5 kg CO2e
    expect(calculateEnergy('electricity', 100)).toBe(38.5);

    // Negative counts safely yield 0
    expect(calculateEnergy('electricity', -50)).toBe(0);
  });

  it('should compute beef and plant meals with appropriate factors', () => {
    // 2 beef portions -> 14.4 kg CO2e
    expect(calculateFood('beef_lamb', 2)).toBe(14.4);

    // 5 plant focused vegan meals -> 2 kg CO2e
    expect(calculateFood('vegan', 5)).toBe(2);

    expect(calculateFood('vegan', -10)).toBe(0);
  });

  it('should accurately compute landfill trash bag counts', () => {
    // 3 standard bags -> 7.5 kg CO2e
    expect(calculateWaste('unsorted_landfill', 3)).toBe(7.5);

    // 4 sorted recycle bags -> 1.2 kg CO2e
    expect(calculateWaste('recycled', 4)).toBe(1.2);
  });

  it('should isolate heated thermal water usage correctly', () => {
    // 100 Liters of hot water heating -> 1.5 kg CO2e
    expect(calculateWater(100, true)).toBe(1.5);

    // 100 Liters of cold delivery tap water -> 0.03 kg CO2e
    expect(calculateWater(100, false)).toBe(0.03);
  });

  it('should accurately compute consumer shopping items weight', () => {
    // 2 apparel shirts -> 25 kg CO2e
    expect(calculateShopping('clothing', 2)).toBe(25);

    // 1 phone/computer -> 95 kg CO2e
    expect(calculateShopping('electronics', 1)).toBe(95);
  });

});

describe('Rules Recommendation Engine Diagnostics Suite', () => {

  it('should suggest diagnostics for fresh welcome states when history is empty', () => {
    const emptyLogs: LogEntry[] = [];
    const report = generatePersonalizedInsights(emptyLogs);
    
    expect(report.length).toBe(1);
    expect(report[0].id).toBe('init_welcome');
    expect(report[0].level).toBe('info');
  });

  it('should detect high carbon gasoline commuters and prescribe bus travel', () => {
    const highCommutingLogs: LogEntry[] = [
      {
        id: 'test_log_1',
        timestamp: new Date().toISOString(),
        date: '2026-06-19',
        category: 'transport',
        emission: 27.0, // 150 km driving petrol
        notes: 'Commute to remote work site',
        details: {
          transport: { vehicleType: 'car_petrol', distance: 150 }
        }
      }
    ];

    const report = generatePersonalizedInsights(highCommutingLogs);
    
    // Should warn about car commuting
    const warningReport = report.find(r => r.category === 'transport');
    expect(warningReport).toBeDefined();
    expect(warningReport?.level).toBe('warning');
    expect(warningReport?.title).toContain('High Tailpipe Car Emissions');
  });

  it('should warn users who consume ruminant beef recipes', () => {
    const highBeefLogs: LogEntry[] = [
      {
        id: 'test_log_food',
        timestamp: new Date().toISOString(),
        date: '2026-06-19',
        category: 'food',
        emission: 14.4,
        notes: 'Dinner steak BBQ',
        details: {
          food: { dietType: 'beef_lamb', mealsCount: 2 }
        }
      }
    ];

    const report = generatePersonalizedInsights(highBeefLogs);
    const dietWarning = report.find(r => r.id === 'rule_high_beef_usage');
    
    expect(dietWarning).toBeDefined();
    expect(dietWarning?.category).toBe('food');
    expect(dietWarning?.level).toBe('warning');
  });

});
