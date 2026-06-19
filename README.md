# Carbon Compass - Carbon Footprint Tracker & Aware Platform

Carbon Compass is a premium, fully responsive, client-side web application designed to help individuals calculate, audit, and systematically reduce their daily carbon footprint. 

With interactive calculators, dynamic rules-based diagnostic reports, gamified weekly habits checklists, and an explainable AI-style chat advisor, Carbon Compass translates abstract metric tonnes of CO₂ equivalent into concrete, human-scale choices.

---

## 🌎 Chosen Vertical & Persona

* **Focus Vertical**: Urban commuter & everyday home consumer.
* **Core Persona**: *The Conscious Pragmatist* – An individual who wants to lower their climate trace but is overwhelmed by typical scientific jargon and abstract numbers. They need practical, transparent formulas that explain **why** certain choices cost more, and actionable habits that reward small changes with measurable progress metrics.

---

## 🛠️ Main Feature Overview

1. **Dashboard KPI Overview**:
   * **Weekly Carbon Score**: Real-time sum of the past 7 days of choices (e.g. transport, food, utilities, recycling) translated into visual vehicle-equivalent kilometers.
   * **Daily Journal Streak**: Tracks daily engagement to encourage consecutive tracking habits.
   * **Interactive SVG Trend Chart**: A lightweight, highly performant daily bar chart. Click columns to isolate exact footprint contributions on a specific calendar day!
   * **Sector Bento Grid**: Responsive sector cards grouping transport, food, utilities, water, discard waste, and consumer shopping elements with proportional percentage distributions.

2. **Core Activity Tracker**:
   * **Transit Tab**: Commutes with customized mode multipliers (petrol car, diesel car, municipal bus, trains, aviation, or pedal power).
   * **Energy Utilities Tab**: Home power meter readings (electricity grids, natural methane gas, heating boilers).
   * **Food Diet Tab**: Specific meal options (ruminant beef/lamb, moderate chicken, dairy vegetarian, or 100% organic plant-based vegan).
   * **Waste Management Tab**: Discards categorizations (landfill, recycler, and compost bins).
   * **Water Consumption Tab**: Liters used with electric heating thermal grid compensation multipliers.
   * **Upstream Shopping Tab**: Consumer merchandise manufacturing categories (clothing, smartphones/laptops, bulky furniture).
   * **Dynamic Calculator Engine**: Instant calculations preview as the user configures factors, explaining exact formulas before logs are committed!

3. **Reduction Goal Tracker**:
   * Establish **category-specific** or **overall weekly emission target caps** (e.g. weekly limit of 45 kg).
   * Displays warning indicators if current entries accumulate past thresholds, with encouragement status panels showing exact CO₂ allowances remaining.

4. **Interactive Action Workbook**:
   * **Rules-Based Diagnostic Panel**: Generates actionable, live-analyzed warnings (such as flagged livestock diets or tailpipe commuting) and success badges based on the user's logged habits.
   * **Sustainable Habit Checklists**: Gamified choices (composting, short warm showers, remote work) that sum together a compound "Estimated Weekly Carbon Savings Offset" in real-time.

5. **Historical Ledger Ledger**:
   * Audit complete logs chronologically. Sort by date, filter by category tabs, search note terms, page through rows, or rollback accidental logs.

6. **Explainable AI Chat Advisor**:
   * An interactive chat assistant to ask questions like *"Is beef really that bad?"* or *"Explain composting emissions"* with instant, rules-based responses.

---

## 🧪 Footprint Estimation Model & Coefficients

Emissions are estimated using coefficients (measured in **kg CO₂e** per unit), reflecting global standard averages (such as Greenhouse Gas Protocol tables and EPA frameworks):

| Sector | Option Category | Carbon Factor | Measure Unit | Core Scientific Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Transport** | Petrol Car | `0.180` | kg CO₂e / km | Tailpipe fossil engine combustion |
| | Diesel Car | `0.192` | kg CO₂e / km | Dense paraffinic carbon chains |
| | Electric Vehicle | `0.045` | kg CO₂e / km | Regional battery grid mix average |
| | Municipal Bus | `0.068` | kg CO₂e / passenger-km | Mass distribution across occupants |
| | Train / Subway | `0.035` | kg CO₂e / passenger-km | Efficient continuous steel rail grids |
| | Flight | `0.230` | kg CO₂e / passenger-km | Jet fuel burned at altitude |
| | Bike & Walk | `0.000` | kg CO₂e / km | Zero-fossil aerobic commute |
| **Grid Utilities**| Electricity | `0.385` | kg CO₂e / kWh | Mix of local fossil & renewable grid |
| | Natural Gas | `2.100` | kg CO₂e / m³ | DIRECT combustion of gaseous methane |
| | Heating Oil | `2.700` | kg CO₂e / Liter | Highly dense petroleum derivatives |
| **Diet & Food** | Beef & Lamb | `7.200` | kg CO₂e / meal portion | enteric methane from livestock farming |
| | Poultry & Pork | `1.800` | kg CO₂e / meal portion | Non-ruminant animals footprint |
| | Vegetarian | `0.800` | kg CO₂e / meal portion | Eliminates feeds, allows dairy dairy |
| | Vegan | `0.400` | kg CO₂e / meal portion | Lowest trace plant agriculture |
| **Waste** | Landfill | `2.500` | kg CO₂e / standard bag | Anaerobic decomposition releasing methane |
| | Recycled | `0.300` | kg CO₂e / standard bag | Material sorting & logistics transfer |
| | Composted | `0.100` | kg CO₂e / standard bag | Aerobic conversion saving methane |
| **Water** | Cold Water | `0.0003`| kg CO₂e / Liter | Municipal filtration & pumping grid |
| | Heated Water | `0.0150`| kg CO₂e / Liter | Intense thermal home boiler loads |
| **Shopping** | Clothing | `12.500`| kg CO₂e / apparel item | Synthetic weaving & logistics |
| | Electronics | `95.000`| kg CO₂e / device unit | semiconductor manufacturing smelting |
| | Furniture | `45.000`| kg CO₂e / bulk item | Furniture shipping logistics |
| | Misc Goods | `4.000` | kg CO₂e / minor item | General plastic manufacturing |

---

## 🧠 Personalized Insights Rules Logic

Diagnostics are generated **deterministically** based on the last 7 days of entries:
1. **Rule 1 (Transit commute)**: If transport emissions exceed `15kg CO₂e` and petrol/diesel represents the majority, flag a high tailpipe warning and propose mass train boarding.
2. **Rule 2 (Diet footprint)**: If diet emissions exceed `12kg CO₂e` or `beef_lamb` meal count > 2, warn about methane fermentation weights and detail livestock environmental trade-offs.
3. **Rule 3 (Electrical grids)**: If household energy load > `15kg CO₂e`, trigger thermal thermostats adjustment guidelines.
4. **Rule 4 (Landfill volumes)**: If unsorted waste bags > 2, highlight anaerobic garbage flaring and explain compost benefits.
5. **Rule 5 (Heated water)**: If warm/hot water logged is > 150 liters, flag high heating power spikes.
6. **Rule 6 (Optimal Pathway)**: If total 7-day footprint rests above 0 but falls below `35kg CO₂e`, present a celebratory **Eco-Champion Lifestyle** success badge signifying alignment with the Paris Agreement targets!

---

## 💡 Assumptions Made

* **Standard Default Baseline**: 2 weeks of historical logs are seeded on first load so that developers can test, analyze, and review charts, goals, achievements, and advisor diagnoses immediately instead of staring at blank data.
* **Time Scale**: Trends and gauges are calculated over a sliding scale of 7 days back from the current date.
* **Volume equivalence**: Standard household trash bags are assumed to be approximately 30L/13gal. Average shower flow is 10 Liters per minute.

---

## 🏃 Setup & Run Instructions

To boot up Carbon Compass on your local machine:

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Boot dev server**:
   ```bash
   npm run dev
   ```
   *The server runs locally at: `http://localhost:3000`.*

3. **Build compile output**:
   ```bash
   npm run build
   ```

---

## 🧪 Testing Instructions

Detailed automated test suites verify calculation coefficients, edge boundaries, negative bounds, and rules matching diagnostics.

To run tests:
```bash
npm run test
```

Tests verify:
* Positive and zero carbon outcomes for transport, food recipes, and thermal water.
* Negatives bounds safely outputting zeroes.
* Diagnostics producing perfect system welcome codes on blank DBs.
* Carbon warnings triggering correctly for heavy beef dining or gasoline commuters.
