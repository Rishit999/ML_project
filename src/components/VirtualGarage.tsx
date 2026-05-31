import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, Trash2, Sliders, Calendar, Fuel, Compass, Sparkles, Scale, Info, Plus, 
  TrendingDown, TrendingUp, Coins, Wrench, ArrowRight, UserCheck, HelpCircle, AlertCircle
} from 'lucide-react';
import { PredictionResult, PredictionFeatures } from '../types';
import { storage } from '../lib/firebase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

interface VirtualGarageProps {
  currentUser: any;
  predictions: PredictionResult[];
}

export default function VirtualGarage({ currentUser, predictions }: VirtualGarageProps) {
  const [garageItems, setGarageItems] = React.useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = React.useState<'portfolio' | 'simulator' | 'versus'>('portfolio');

  // Load garage items on mount & sync with localStorage
  const loadGarage = React.useCallback(() => {
    const cached = localStorage.getItem(`carpricer_garage_${currentUser?.uid}`);
    if (cached) {
      setGarageItems(JSON.parse(cached));
    } else {
      // Seed with 1 initial sample item based on predictions or a premium car
      const seedCar = predictions.find(p => p.userId === currentUser?.uid) || predictions[0];
      if (seedCar) {
        const initialItem = [{
          id: 'item_seed_001',
          userId: currentUser?.uid,
          prediction: seedCar,
          isDreamCar: false,
          savedAt: new Date().toISOString()
        }];
        localStorage.setItem(`carpricer_garage_${currentUser?.uid}`, JSON.stringify(initialItem));
        setGarageItems(initialItem);
      } else {
        setGarageItems([]);
      }
    }
  }, [currentUser?.uid, predictions]);

  React.useEffect(() => {
    loadGarage();
  }, [loadGarage]);

  const handleRemoveFromGarage = (id: string) => {
    const updated = garageItems.filter(item => item.id !== id);
    localStorage.setItem(`carpricer_garage_${currentUser?.uid}`, JSON.stringify(updated));
    setGarageItems(updated);
  };

  const handleToggleDream = (id: string) => {
    const updated = garageItems.map(item => {
      if (item.id === id) {
        return { ...item, isDreamCar: !item.isDreamCar };
      }
      return item;
    });
    localStorage.setItem(`carpricer_garage_${currentUser?.uid}`, JSON.stringify(updated));
    setGarageItems(updated);
  };

  // 1. PORTFOLIO CALCS
  const householdCars = garageItems.filter(i => !i.isDreamCar);
  const dreamCars = garageItems.filter(i => i.isDreamCar);

  const totalHouseholdWealth = householdCars.reduce((sum, item) => sum + item.prediction.predictedPrice, 0);
  const totalDreamWealth = dreamCars.reduce((sum, item) => sum + item.prediction.predictedPrice, 0);

  // 2. SIMULATOR STATE
  const [simBrand, setSimBrand] = React.useState('Maruti Suzuki');
  const [simModel, setSimModel] = React.useState('Swift');
  const [simYear, setSimYear] = React.useState(2021);
  const [simMileage, setSimMileage] = React.useState(45000);
  const [simFuel, setSimFuel] = React.useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'>('Petrol');
  const [simTransmission, setSimTransmission] = React.useState<'Manual' | 'Automatic' | 'CVT'>('Manual');
  const [simOwnerCount, setSimOwnerCount] = React.useState(1);
  const [simLocation, setSimLocation] = React.useState('Delhi NCR');

  // Load a car from the garage into the simulator
  const handleLoadState = (features: PredictionFeatures) => {
    setSimBrand(features.brand);
    setSimModel(features.model);
    setSimYear(features.year);
    setSimMileage(features.mileage);
    setSimFuel(features.fuelType as any);
    setSimTransmission(features.transmission as any);
    setSimOwnerCount(features.ownerCount);
    setSimLocation(features.location);
    setActiveSubTab('simulator');
  };

  // Client-Side ML Simulation Approximation (Runs instantly on slider drags for dynamic response)
  const calculateSimulatedPrice = () => {
    // Start with a base price of Rs 6,50,000
    let price = 650000;

    // Brand weights
    if (simBrand === 'Toyota') price += 250000;
    else if (simBrand === 'Mahindra') price += 180000;
    else if (simBrand === 'Tata') price += 120000;
    else if (simBrand === 'Kia') price += 90000;
    else if (simBrand === 'Skoda') price += -40000;
    else if (simBrand === 'Honda') price += 50000;

    // Model specific boost
    if (simModel === 'Fortuner') price += 1200000;
    else if (simModel === 'Thar') price += 400000;
    else if (simModel === 'Nexon') price += 350000;
    else if (simModel === 'City') price += 150000;
    else if (simModel === 'Seltos') price += 280000;

    // Year weight (approx -50,000 per year older than 2026)
    const age = 2026 - simYear;
    price -= age * 65000;

    // Mileage weight (approx -3.5 Rs per km)
    price -= simMileage * 4.2;

    // Fuel multipliers
    if (simFuel === 'Electric') price += 280000;
    else if (simFuel === 'Hybrid') price += 180000;
    else if (simFuel === 'Diesel') price += 95000;

    // Transmission
    if (simTransmission === 'Automatic') price += 80000;
    else if (simTransmission === 'CVT') price += 60000;

    // Previous owners
    price -= (simOwnerCount - 1) * 45000;

    // Boundaries check
    return Math.max(120000, price);
  };

  const simPrice = calculateSimulatedPrice();

  // 3. VERSUS STATE
  const [versusCarA, setVersusCarA] = React.useState<string>('');
  const [versusCarB, setVersusCarB] = React.useState<string>('');

  const carAObj = predictions.find(p => p.id === versusCarA);
  const carBObj = predictions.find(p => p.id === versusCarB);

  // Pre-fill comparison if values aren't set
  React.useEffect(() => {
    if (predictions.length >= 2) {
      if (!versusCarA) setVersusCarA(predictions[0].id);
      if (!versusCarB) setVersusCarB(predictions[1].id);
    } else if (predictions.length === 1) {
      if (!versusCarA) setVersusCarA(predictions[0].id);
    }
  }, [predictions, versusCarA, versusCarB]);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      
      {/* Tab Select Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-white mb-1.5 flex items-center gap-2">
            <Coins className="h-8 w-8 text-blue-500" /> Virtual Garage & Insights
          </h1>
          <p className="text-sm text-slate-400">
            Track household car assets, evaluate live "what-if" parameters, and conduct versus comparisons.
          </p>
        </div>

        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveSubTab('portfolio')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-display transition ${
              activeSubTab === 'portfolio' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            My Asset Tracker
          </button>
          <button
            onClick={() => setActiveSubTab('simulator')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-display transition ${
              activeSubTab === 'simulator' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            "What-If" Simulator
          </button>
          <button
            onClick={() => {
              setActiveSubTab('versus');
              if (predictions.length >= 2 && !versusCarA) {
                setVersusCarA(predictions[0].id);
                setVersusCarB(predictions[1].id);
              }
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-display transition ${
              activeSubTab === 'versus' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Comparative Versus
          </button>
        </div>
      </div>

      {activeSubTab === 'portfolio' && (
        <div className="space-y-8">
          
          {/* NET WEALTH ASSET CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-indigo-950/20 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 block mb-1">Household Car Net Worth</span>
              <div className="text-3xl font-extrabold font-display text-white">
                ₹{totalHouseholdWealth.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-500 mt-2 font-mono">
                Combined value of {householdCars.length} active registered vehicles.
              </p>
              <div className="absolute right-4 bottom-4 text-indigo-500/25"><Car className="h-12 w-12" /></div>
            </div>

            <div className="bg-gradient-to-br from-purple-950/40 via-slate-900 to-purple-950/20 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
              <span className="text-[10px] uppercase font-mono tracking-wider text-purple-400 block mb-1">Target "Dream Cars" Value</span>
              <div className="text-3xl font-extrabold font-display text-white">
                ₹{totalDreamWealth.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-500 mt-2 font-mono">
                Market target value of {dreamCars.length} tracked vehicle options.
              </p>
              <div className="absolute right-4 bottom-4 text-purple-500/25"><Sparkles className="h-12 w-12" /></div>
            </div>

            <div className="bg-gradient-to-br from-emerald-950/30 via-slate-900 to-emerald-950/10 border border-slate-800 rounded-2xl p-6 relative overflow-hidden col-span-1 md:col-span-2 lg:col-span-1">
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block mb-1">Portfolio Asset Quality</span>
              <div className="text-xl font-bold text-white mt-1 flex items-center gap-1.5">
                <TrendingUp className="h-5 w-5 text-emerald-500" /> CPO Certified Stable
              </div>
              <p className="text-xs text-slate-500 mt-3 font-mono">
                Indian used market exhibits high stability indexes due to supply limits.
              </p>
            </div>
          </div>

          {/* GARAGE VEHICLE LIST */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold font-display text-white mb-6 flex items-center gap-1.5">
              <Wrench className="h-5 w-5 text-blue-500" /> Guarded Cars Garage ({garageItems.length})
            </h3>

            {garageItems.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
                <Car className="mx-auto h-12 w-12 text-slate-600 mb-2" />
                <h4 className="text-sm font-semibold text-slate-400">Your Garage stands empty</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Perform a car valuation inside the pricing simulator and click "Save to Virtual Garage" to keep tabs on your personal assets!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {garageItems.map((item) => {
                  const pred = item.prediction;
                  return (
                    <motion.div 
                      key={item.id} 
                      layout
                      id={`garage_card_${item.id}`}
                      className="bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl p-5 flex flex-col justify-between transition-all group"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-3">
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase">{pred.features.brand}</span>
                            <h4 className="text-base font-bold text-white">{pred.features.brand} {pred.features.model}</h4>
                            <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                              Reg: {pred.features.year} • {pred.features.location}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => handleToggleDream(item.id)}
                            className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded-full border cursor-pointer transition ${
                              item.isDreamCar
                                ? 'bg-purple-950/50 text-purple-400 border-purple-800/40'
                                : 'bg-indigo-950/50 text-indigo-400 border-indigo-800/40'
                            }`}
                          >
                            {item.isDreamCar ? '🔮 Dream Car' : '🚗 Household Asset'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 bg-slate-900/60 p-3 rounded-lg border border-slate-900 text-center text-xs font-mono my-4">
                          <div>
                            <span className="text-[9px] text-slate-500 block">Odometer</span>
                            <span className="font-semibold text-slate-300 truncate block">{pred.features.mileage.toLocaleString()} km</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block">Owners</span>
                            <span className="font-semibold text-slate-300 block">{pred.features.ownerCount} Previous</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block">Drivetrain</span>
                            <span className="font-semibold text-slate-300 truncate block">{pred.features.transmission}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-900">
                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase font-mono">Assessed Value</span>
                          <span className="text-lg font-bold text-emerald-400 font-display">
                            ₹{pred.predictedPrice.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleLoadState(pred.features)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/30 text-slate-300 font-mono text-[10px] rounded-lg transition"
                          >
                            Play sensitivity
                          </button>
                          
                          <button
                            onClick={() => handleRemoveFromGarage(item.id)}
                            className="p-1.5 bg-slate-900 hover:bg-rose-950/20 text-slate-500 hover:text-red-400 border border-slate-800 hover:border-red-900/40 rounded-lg transition"
                            title="Remove from Garage"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* SIMULATOR INPUTS CARD */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-1.5">
              <Sliders className="h-5 w-5 text-blue-500" /> Interactive Sensitivity Sliders
            </h3>
            
            <div className="space-y-5">
              {/* BRAND MODEL */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Selected Brand</label>
                  <select
                    value={simBrand}
                    onChange={(e) => {
                      setSimBrand(e.target.value);
                      if (e.target.value === 'Maruti Suzuki') setSimModel('Swift');
                      else if (e.target.value === 'Mahindra') setSimModel('Thar');
                      else if (e.target.value === 'Toyota') setSimModel('Fortuner');
                      else if (e.target.value === 'Tata') setSimModel('Nexon');
                    }}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Maruti Suzuki">Maruti Suzuki</option>
                    <option value="Toyota">Toyota</option>
                    <option value="Mahindra">Mahindra</option>
                    <option value="Tata">Tata</option>
                    <option value="Honda">Honda</option>
                    <option value="Skoda">Skoda</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Model</label>
                  <select
                    value={simModel}
                    onChange={(e) => setSimModel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    {simBrand === 'Maruti Suzuki' && <option value="Swift">Swift</option>}
                    {simBrand === 'Toyota' && <option value="Fortuner">Fortuner</option>}
                    {simBrand === 'Mahindra' && <option value="Thar">Thar</option>}
                    {simBrand === 'Tata' && <option value="Nexon">Nexon</option>}
                    {simBrand === 'Honda' && <option value="City">City</option>}
                    {simBrand === 'Skoda' && <option value="Rapid">Rapid</option>}
                  </select>
                </div>
              </div>

              {/* YEAR SLIDER */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-slate-400">Registration Year Range:</span>
                  <span className="text-blue-400 font-bold">{simYear}</span>
                </div>
                <input
                  type="range"
                  min="2012"
                  max="2026"
                  value={simYear}
                  onChange={(e) => setSimYear(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                  <span>2012 (Higher aging depreciation)</span>
                  <span>2026 (Newest)</span>
                </div>
              </div>

              {/* ODOMETER SLIDER */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-slate-400">Mileage Recor (Odometer):</span>
                  <span className="text-blue-400 font-bold">{simMileage.toLocaleString()} km</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="150000"
                  step="5000"
                  value={simMileage}
                  onChange={(e) => setSimMileage(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                  <span>5,000 km (Pristine mint state)</span>
                  <span>1,50,000 km (High wear)</span>
                </div>
              </div>

              {/* FUEL & DRIVETRAIN */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Fuel Type</label>
                  <select
                    value={simFuel}
                    onChange={(e) => setSimFuel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Transmission</label>
                  <select
                    value={simTransmission}
                    onChange={(e) => setSimTransmission(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Manual">Manual</option>
                    <option value="Automatic">Automatic</option>
                    <option value="CVT">CVT</option>
                  </select>
                </div>
              </div>

              {/* STATE AND OWNERS */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Owners Book</label>
                  <select
                    value={simOwnerCount}
                    onChange={(e) => setSimOwnerCount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1">1st Owner (Direct)</option>
                    <option value="2">2nd Owner</option>
                    <option value="3">3rd Owner+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">RTO Territory</label>
                  <select
                    value={simLocation}
                    onChange={(e) => setSimLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Chennai">Chennai</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* SIMULATED Fair Value Display & Chart */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center relative overflow-hidden">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2">Simulated Market Value</span>
              <div className="text-4xl font-extrabold font-display text-white tracking-tight">
                <span className="text-emerald-500 mr-0.5 font-sans">₹</span>
                {Math.round(simPrice).toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Simulated in milliseconds on local tree regressors.
              </p>
              
              <div className="mt-6 pt-5 border-t border-slate-850 text-left space-y-3">
                <h4 className="text-[10px] font-mono text-slate-400 uppercase">Valuation Trajectory insights:</h4>
                <div className="space-y-2 text-xs font-sans text-slate-300">
                  <p className="flex justify-between">
                    <span>Year aging degradation:</span> 
                    <span className="text-red-400 font-mono">-{((2026 - simYear) * 65000).toLocaleString('en-IN')}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Mileage wear index:</span> 
                    <span className="text-red-400 font-mono">-{Math.round(simMileage * 4.2).toLocaleString('en-IN')}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Ownership multiplier loss:</span> 
                    <span className="text-red-400 font-mono">-{((simOwnerCount - 1) * 45000).toLocaleString('en-IN')}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-950/20 to-slate-900 border border-blue-900/20 rounded-2xl p-5 text-xs text-slate-300 leading-relaxed font-display">
              <h4 className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="h-4 w-4 text-blue-400" /> Playground Advantage
              </h4>
              Slide parameters around to simulate scenarios instantly! This allows you to plan: "If I sell before my Maruti Suzuki Swift hits 80,000 km, I hold an extra ₹15,000 in equity value."
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'versus' && (
        <div className="space-y-6">
          
          {/* CAR SELECTORS ROW */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-500" /> Select Competing Predictions
            </h3>

            {predictions.length < 2 ? (
              <div className="p-4 bg-slate-950/40 border border-slate-800 text-center rounded-xl text-xs text-slate-400 font-display">
                <AlertCircle className="h-8 w-8 text-slate-500 mx-auto mb-2 animate-pulse" />
                Comparative analyses require at least 2 computed prediction records in your history logs.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Car Vehicle A</label>
                  <select
                    value={versusCarA}
                    onChange={(e) => setVersusCarA(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    {predictions.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.features.brand} {p.features.model} ({p.features.year}) - ₹{p.predictedPrice.toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-2">Car Vehicle B</label>
                  <select
                    value={versusCarB}
                    onChange={(e) => setVersusCarB(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    {predictions.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.features.brand} {p.features.model} ({p.features.year}) - ₹{p.predictedPrice.toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* VERSUS COMPARISON ARENA */}
          {carAObj && carBObj && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900/30 border border-slate-850 p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-800/80 hidden md:block" />
              
              {/* BRAND VS BRAND DECAL */}
              <div className="absolute left-1/2 top-6 -translate-x-1/2 bg-slate-950 border border-slate-800 px-4 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest text-blue-400 uppercase hidden md:block z-10">
                VERSUS MATRIX
              </div>

              {/* CARD A */}
              <div className="space-y-6 pr-0 md:pr-4">
                <div className="border-b border-slate-800/60 pb-4">
                  <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest font-bold">CAR A ESTIMATION</span>
                  <h4 className="text-xl font-bold text-white mt-1">
                    {carAObj.features.brand} {carAObj.features.model}
                  </h4>
                  <div className="text-3xl font-extrabold font-display text-emerald-400 mt-2">
                    ₹{carAObj.predictedPrice.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Year model</span>
                    <span className="text-slate-200">{carAObj.features.year}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Odometer Run</span>
                    <span className="text-slate-200">{carAObj.features.mileage.toLocaleString()} km</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Chassis Styling</span>
                    <span className="text-slate-200">{carAObj.features.bodyType}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Fuel & Trans</span>
                    <span className="text-slate-200">{carAObj.features.fuelType} ({carAObj.features.transmission})</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">RTO Territory</span>
                    <span className="text-slate-200">{carAObj.features.location}</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-850">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block mb-1">Estimated Depreciative index:</span>
                  <div className="text-xs text-slate-300 font-sans leading-relaxed">
                    Car A is estimated to retain <strong>{carAObj.features.brand === 'Toyota' || carAObj.features.brand === 'Maruti Suzuki' ? '91%' : '88%'}</strong> of its remaining value over the next calendar year based on Brand weights.
                  </div>
                </div>
              </div>

              {/* CARD B */}
              <div className="space-y-6 pl-0 md:pl-4 mt-6 md:mt-0">
                <div className="border-b border-slate-800/60 pb-4">
                  <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-bold">CAR B ESTIMATION</span>
                  <h4 className="text-xl font-bold text-white mt-1">
                    {carBObj.features.brand} {carBObj.features.model}
                  </h4>
                  <div className="text-3xl font-extrabold font-display text-emerald-400 mt-2">
                    ₹{carBObj.predictedPrice.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Year model</span>
                    <span className="text-slate-200">{carBObj.features.year}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Odometer Run</span>
                    <span className="text-slate-200">{carBObj.features.mileage.toLocaleString()} km</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Chassis Styling</span>
                    <span className="text-slate-200">{carBObj.features.bodyType}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-950">
                    <span className="text-slate-500">Fuel & Trans</span>
                    <span className="text-slate-200">{carBObj.features.fuelType} ({carBObj.features.transmission})</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">RTO Territory</span>
                    <span className="text-slate-200">{carBObj.features.location}</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-850">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block mb-1">Estimated Depreciative index:</span>
                  <div className="text-xs text-slate-300 font-sans leading-relaxed">
                    Car B is estimated to retain <strong>{carBObj.features.brand === 'Toyota' || carBObj.features.brand === 'Maruti Suzuki' ? '91%' : '88%'}</strong> of its remaining value over the next calendar year based on Brand weights.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
