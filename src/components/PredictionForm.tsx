/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, ChevronRight, ChevronLeft, Calendar, 
  MapPin, Sliders, Cpu, Key, Compass, Camera, UploadCloud, RefreshCw, Car, UserCheck
} from 'lucide-react';
import { 
  CAR_BRAND_REGISTRY, COLOR_OPTIONS, FUEL_TYPES, 
  TRANSMISSIONS, LOCATIONS, BODY_TYPES, CAR_SPECIFICATIONS 
} from '../lib/constants';
import { PredictionFeatures, PredictionResult } from '../types';

interface PredictionFormProps {
  onSubmitPrediction: (features: PredictionFeatures) => Promise<PredictionResult>;
  currentUser: any;
}

export default function PredictionForm({ onSubmitPrediction, currentUser }: PredictionFormProps) {
  const [step, setStep] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // AI Multimodal camera upload scanner states
  const [imageLoading, setImageLoading] = React.useState(false);
  const [imageError, setImageError] = React.useState<string | null>(null);
  const [imageSuccessMsg, setImageSuccessMsg] = React.useState<string | null>(null);

  // Form State Values - defaulting to Indian-market specifications
  const [brand, setBrand] = React.useState('Maruti Suzuki');
  const [model, setModel] = React.useState('Swift');
  const [year, setYear] = React.useState<number>(2021);
  const [mileage, setMileage] = React.useState<number>(45000);
  const [fuelType, setFuelType] = React.useState<PredictionFeatures['fuelType']>('Petrol');
  const [transmission, setTransmission] = React.useState<PredictionFeatures['transmission']>('Manual');
  const [engineSize, setEngineSize] = React.useState<number>(1.2);
  const [ownerCount, setOwnerCount] = React.useState<number>(1);
  const [location, setLocation] = React.useState<string>('Mumbai');
  const [bodyType, setBodyType] = React.useState<PredictionFeatures['bodyType']>('Hatchback');
  const [color, setColor] = React.useState('Sleek Silver');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageLoading(true);
    setImageError(null);
    setImageSuccessMsg(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const response = await fetch('/api/predict-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            imageBase64: base64String,
            userId: currentUser?.uid || 'anonymous_user'
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'AI multimodal scanner is currently busy.');
        }

        const data = await response.json();
        if (data.success && data.prediction) {
          const { brand, model, year, bodyType, mileage, fuelType, transmission, engineSize, ownerCount, location, color } = data.features;
          setBrand(brand);
          setModel(model);
          setYear(year);
          setBodyType(bodyType);
          setMileage(mileage);
          setFuelType(fuelType);
          setTransmission(transmission);
          setEngineSize(engineSize);
          setOwnerCount(ownerCount);
          setLocation(location);
          setColor(color);
          
          setImageSuccessMsg(`📸 Multi-segment scan successful! We have identified a ${brand} ${model} (${year} ${bodyType}). Please scroll down to review and specify the correct Odometer runtime, Fuel type, Transmission, Engine size, Owner tier, and Territory (RTO location), then submit to calculate customized tree values!`);
        } else {
          throw new Error('Geometric assessment returned empty. Please configure manually.');
        }
      } catch (err: any) {
        console.error('multimodal parsing failed:', err);
        setImageError(err.message || 'Underlying Gemini model failed to parse vehicle.');
      } finally {
        setImageLoading(false);
      }
    };
    reader.onerror = () => {
      setImageError('Failed to read image file.');
      setImageLoading(false);
    };
    reader.readAsDataURL(file);
  };

  // Sync available models based on brand
  React.useEffect(() => {
    const models = CAR_BRAND_REGISTRY[brand] || [];
    if (models.length > 0 && !models.includes(model)) {
      setModel(models[0]);
    }
  }, [brand]);

  // Sync engine capacity and body type automatically based on year, brand, and model
  React.useEffect(() => {
    const brandSpecs = CAR_SPECIFICATIONS[brand];
    if (brandSpecs) {
      const spec = brandSpecs[model];
      if (spec) {
        setBodyType(spec.bodyType as any);
        setEngineSize(spec.engineSizeMap(year));
      }
    }
  }, [brand, model, year]);

  // Invalid specifications tracking configuration
  const selectedSpec = CAR_SPECIFICATIONS[brand]?.[model];
  const isIncorrectBodyType = selectedSpec ? selectedSpec.bodyType !== bodyType : false;
  const isIncorrectYear = selectedSpec ? year < selectedSpec.introducedYear : false;
  const isStep1Invalid = isIncorrectBodyType || isIncorrectYear || year < 1980 || year > 2027;

  const handleNext = () => {
    if (step < 3 && !isStep1Invalid) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent premature submissions from hitting Enter key inside Step 1 or Step 2
    if (step < 3) {
      handleNext();
      return;
    }

    if (isStep1Invalid) {
      setError('Please resolve all base specification errors before continuing.');
      setStep(1);
      return;
    }

    setError(null);
    setLoading(true);

    const features: PredictionFeatures = {
      brand,
      model,
      year: Number(year),
      mileage: Number(mileage),
      fuelType,
      transmission,
      engineSize: Number(engineSize),
      ownerCount: Number(ownerCount),
      location,
      bodyType,
      color,
    };

    try {
      await onSubmitPrediction(features);
    } catch (err: any) {
      setError(err.message || 'Server XGBoost engine was unreachable.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      
      {/* Title block */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight text-white sm:text-4xl">
          Automotive XGBoost Valuation
        </h1>
        <p className="mt-2 text-slate-400">
          State-of-the-art decision regressors mapping depreciation curves with 95% certainty.
        </p>
      </div>

      {/* AI IMAGE PREDICTOR (CAM ACCELERATOR) */}
      <div className="bg-gradient-to-r from-blue-950/20 via-slate-900 to-indigo-950/20 border border-slate-800 rounded-2xl p-6 mb-8 text-center relative overflow-hidden shadow-xl">
        <div className="absolute top-2.5 right-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[9px] px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
          AI Multimodal V2.5
        </div>
        <h3 className="text-sm font-bold font-display text-white flex items-center justify-center gap-2 mb-2">
          <Camera className="h-5 w-5 text-blue-400 animate-pulse" /> Multimodal Vehicle Scanner
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
          Upload or take a picture of any vehicle. Gemini will automatically extract its brand, model, registration year range, and body geometry to forecast price instantly.
        </p>
        
        <div className="flex justify-center">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-800 hover:border-blue-500/50 bg-slate-1000/20 hover:bg-slate-950/80 rounded-xl px-12 py-5 cursor-pointer transition w-full max-w-md">
            {imageLoading ? (
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="h-8 w-8 text-blue-500 animate-spin" />
                <span className="text-xs text-slate-400 font-mono">Gemini analyzing vehicle geometry...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <UploadCloud className="h-8 w-8 text-slate-500 hover:text-blue-500 transition" />
                <span className="text-xs font-semibold text-slate-300">Click to Snap or Upload Car Photo</span>
                <span className="text-[10px] text-slate-500 font-mono">JPG, PNG up to 5MB</span>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              disabled={imageLoading}
              className="hidden" 
            />
          </label>
        </div>
        {imageError && (
          <p className="text-xs text-red-400 font-mono mt-2">{imageError}</p>
        )}
        {imageSuccessMsg && (
          <div className="mt-4 p-3.5 bg-emerald-950/20 border border-emerald-900/40 text-emerald-300 text-xs rounded-xl flex items-start gap-2.5 max-w-md mx-auto relative overflow-hidden">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
            <span className="text-left leading-relaxed">{imageSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Progress Stepper Indicator */}
      <div className="mb-10 px-6">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-800 -translate-y-1/2 -z-10" />
          <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-blue-500 transition-all duration-300 -translate-y-1/2 -z-10" 
               style={{ width: `${((step - 1) / 2) * 100}%` }} />
          
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              disabled={s > 1 && isStep1Invalid}
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-350 cursor-pointer ${
                step === s
                  ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]'
                  : step > s
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              {step > s ? <CheckCircle2 className="h-5 w-5" /> : s}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs font-display font-medium text-slate-400 mt-2">
          <span>Base Specifications</span>
          <span>Mechanical Profile</span>
          <span>Owner & Territory</span>
        </div>
      </div>

      {/* Form Card wrapper */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Subtle grid lines matching high tech look */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b10_1px,transparent_1px),linear-gradient(to_bottom,#1e293b10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

        <form onSubmit={handleFormSubmit}>
          <AnimatePresence mode="wait">
            
            {/* STEP 1: BASE COUPE / SEDAN / DETAILS */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold font-display text-white flex items-center gap-2 mb-4">
                    <Car className="text-blue-500 h-5 w-5" /> 1. Vehicle Base Specifications
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Manufacturer Brand</label>
                      <select
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {Object.keys(CAR_BRAND_REGISTRY).map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Model Class</label>
                      <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {(CAR_BRAND_REGISTRY[brand] || []).map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Registration Year</label>
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
                        <input
                          type="number"
                          min="1980"
                          max="2027"
                          value={year}
                          onChange={(e) => setYear(Number(e.target.value))}
                          className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Body Chassis Styling</label>
                      <select
                        value={bodyType}
                        onChange={(e) => setBodyType(e.target.value as any)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {BODY_TYPES.map(bt => (
                          <option key={bt} value={bt}>{bt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* HIGH CONTRAST LIVE WARNING SYSTEM FOR INVALID CONFIGURATIONS */}
                  {selectedSpec && (isIncorrectBodyType || isIncorrectYear) && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-4 bg-amber-950/40 border border-amber-900/60 rounded-xl space-y-2 text-xs text-amber-300"
                    >
                      <p className="font-bold flex items-center gap-2">
                        <span className="text-amber-500 text-sm">⚠️</span> Core Specification Alert
                      </p>
                      {isIncorrectBodyType && (
                        <p>
                          <strong>Incorrect body styling!</strong> {brand} {model} is configured with Body Style: <span className="underline font-mono uppercase">{selectedSpec.bodyType}</span> (selected: <span className="font-mono uppercase text-red-400">{bodyType}</span>).
                        </p>
                      )}
                      {isIncorrectYear && (
                        <p>
                          <strong>Incorrect registration year!</strong> {brand} {model} was introduced in the Indian market in <span className="underline font-mono">{selectedSpec.introducedYear}</span> (selected: <span className="font-mono text-red-400">{year}</span>).
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: MECHANICAL MATRIX */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold font-display text-white flex items-center gap-2 mb-4">
                    <Sliders className="text-blue-500 h-5 w-5" /> 2. Mechanical Profile
                  </h3>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Odometer Mileage (km)</label>
                      <div className="relative">
                        <Compass className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
                        <input
                          type="number"
                          min="0"
                          value={mileage}
                          onChange={(e) => setMileage(Number(e.target.value))}
                          className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                          placeholder="e.g. 45000"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Fuel System Profile</label>
                      <select
                        value={fuelType}
                        onChange={(e) => setFuelType(e.target.value as any)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {FUEL_TYPES.map(ft => (
                          <option key={ft} value={ft}>{ft}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Transmission Styling</label>
                      <select
                        value={transmission}
                        onChange={(e) => setTransmission(e.target.value as any)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {TRANSMISSIONS.map(tr => (
                          <option key={tr} value={tr}>{tr}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Engine Sizes (Liters)</label>
                      <div className="relative">
                        <Cpu className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500" />
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="12.0"
                          value={engineSize}
                          onChange={(e) => setEngineSize(Number(e.target.value))}
                          className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: LOGISTICS & COLOR */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold font-display text-white flex items-center gap-2 mb-4">
                    <MapPin className="text-blue-500 h-5 w-5" /> 3. Ownership & Regional Demographics
                  </h3>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Trading Location Region</label>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {LOCATIONS.map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Paint Finish Tint</label>
                      <select
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition"
                      >
                        {COLOR_OPTIONS.map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Previous Owners Count</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500 font-medium z-10 animate-none pointer-events-none" />
                        <select
                          value={ownerCount}
                          onChange={(e) => setOwnerCount(Number(e.target.value))}
                          className="w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-slate-700 transition appearance-none cursor-pointer"
                        >
                          <option value={1}>1st Owner (Single Direct Owner)</option>
                          <option value={2}>2nd Owner</option>
                          <option value={3}>3rd Owner</option>
                          <option value={4}>4th Owner or more</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Form Action Controls */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 flex justify-between items-center">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 font-display transition cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={isStep1Invalid}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-display font-medium shadow transition cursor-pointer ml-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-bold shadow-[0_0_20px_rgba(59,130,246,0.3)] transition cursor-pointer ml-auto disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 mr-1 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Executing XGBoost Regressor...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-5 w-5" /> Compute Valuation Check
                  </>
                )}
              </button>
            )}
          </div>
          
          {error && (
            <div className="mt-4 p-4 bg-red-950/40 border border-red-900 rounded-xl text-xs text-red-400">
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
