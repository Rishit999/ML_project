import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  DollarSign, FileDown, ArrowRight, 
  MapPin, Clock, Calendar, CheckSquare, Sparkles, RefreshCw,
  Save, CheckCircle2, CircleHelp, Scale, TrendingDown, Eye
} from 'lucide-react';
import { PredictionResult } from '../types';
import { jsPDF } from 'jspdf';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

interface PredictionDetailsProps {
  prediction: PredictionResult;
  currentUser: any;
  onReset: () => void;
}

export default function PredictionDetails({ prediction, currentUser, onReset }: PredictionDetailsProps) {
  const [downloadSuccess, setDownloadSuccess] = React.useState(false);
  const [activeTip, setActiveTip] = React.useState<'depressing' | 'premium' | null>(null);
  const [saveGarageSuccess, setSaveGarageSuccess] = React.useState(false);

  // Bargaining & Negotiation interactive tool states
  const [askingPrice, setAskingPrice] = React.useState<number | ''>('');
  const [dealScore, setDealScore] = React.useState<'excellent' | 'fair' | 'overpriced' | null>(null);

  // Animated increment count-up logic
  const [displayPrice, setDisplayPrice] = React.useState(0);
  React.useEffect(() => {
    let start = 0;
    const end = prediction.predictedPrice;
    const duration = 1200; // ms
    const increment = end / (duration / 16); // 60fps approx
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayPrice(end);
        clearInterval(timer);
      } else {
        setDisplayPrice(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [prediction.predictedPrice]);

  // Execute download by generating standard, high-fidelity PDF certificate offline!
  const handleDownloadPDF = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
    
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const features = prediction.features;
      
      // Outer elegant luxury border layout
      doc.setDrawColor(30, 41, 59);
      doc.setLineWidth(1);
      doc.rect(8, 8, 194, 281);
      doc.rect(10, 10, 190, 277);

      // Solid charcoal header bar
      doc.setFillColor(15, 23, 42);
      doc.rect(10, 10, 190, 30, 'F');
      
      // Branded logo text
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('CarPricerAI', 20, 28);
      
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(59, 130, 246);
      doc.text('PREMIUM VALUATION CERTIFICATE', 124, 28);
      
      // Metadata fields
      doc.setTextColor(30, 41, 59);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('OFFICIAL AUTOMOTIVE EVALUATION', 20, 60);
      
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Certificate ID: CPO-${prediction.id.toUpperCase()}`, 20, 68);
      doc.text(`Issue Date: ${new Date(prediction.timestamp).toLocaleDateString('en-IN')}`, 130, 68);
      
      // Horizontal Rule
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(20, 74, 190, 74);
      
      // Left grid: SPECIFICATIONS
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('VEHICLE SPECIFICATIONS', 20, 85);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      
      const specs = [
        ['Manufacturer Brand', features.brand],
        ['Model Designation', features.model],
        ['Registration Year', String(features.year)],
        ['Odometer (Mileage)', `${features.mileage.toLocaleString()} km`],
        ['Primary Fuel Profile', features.fuelType],
        ['Drivetrain Trans', features.transmission],
        ['Engine Capacity', `${features.engineSize} L`],
        ['RTO Territory Code', features.location],
        ['Chassis Style', features.bodyType],
        ['Color Tone', features.color]
      ];
      
      let specY = 96;
      specs.forEach(([label, val]) => {
        doc.setFont('Helvetica', 'bold');
        doc.text(label, 20, specY);
        doc.setFont('Helvetica', 'normal');
        doc.text(val, 72, specY);
        specY += 8.2;
      });
      
      // Right grid: XGBOOST VALUATION RESULTS
      doc.setFillColor(240, 253, 244);
      doc.rect(115, 85, 75, 52, 'F');
      doc.setDrawColor(187, 247, 208);
      doc.rect(115, 85, 75, 52, 'S');
      
      doc.setTextColor(5, 150, 105);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('ESTIMATED MARKET VALUE', 120, 95);
      
      doc.setFontSize(18);
      doc.text(`Rs ${prediction.predictedPrice.toLocaleString('en-IN')}`, 120, 106);
      
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Trading Band: ${prediction.marketBand}`, 120, 116);
      doc.text('95% Bayesian Confidence Range:', 120, 122);
      doc.setFont('Helvetica', 'bold');
      doc.text(`Rs ${prediction.confidenceLower.toLocaleString('en-IN')} - ${prediction.confidenceUpper.toLocaleString('en-IN')}`, 120, 128);
      
      // Section: Local Tree Attributions (SHAP)
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('XGBOOST FEATURE SHAP CONTRIBUTIONS', 20, 185);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('Additive impacts relative to the Indian base car calibration rate (Rs 6,50,000):', 20, 191);
      
      let shapY = 202;
      prediction.shapValues.forEach((shap) => {
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(shap.feature, 25, shapY);
        
        const isPos = shap.effect === 'positive';
        doc.setFont('Helvetica', 'bold');
        if (isPos) {
          doc.setTextColor(16, 185, 129);
          doc.text(`+ Rs ${Math.round(shap.value).toLocaleString('en-IN')}`, 125, shapY);
        } else {
          doc.setTextColor(239, 68, 68);
          doc.text(`- Rs ${Math.round(Math.abs(shap.value)).toLocaleString('en-IN')}`, 125, shapY);
        }
        shapY += 8;
      });
      
      // Footer/Seal Section
      doc.setDrawColor(226, 232, 240);
      doc.line(20, 252, 190, 252);
      
      doc.setTextColor(100, 116, 139);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text('Disclaimer: Computations are generated algorithmically using historical market patterns under Indian transport specifications.', 20, 259);
      doc.text('Official CPO registry check. Verified and issued in PDF format by CarPricerAI Machine Learning pipeline.', 20, 263);
      
      // Seal circle
      doc.setDrawColor(37, 99, 235);
      doc.setFillColor(239, 246, 255);
      doc.circle(165, 222, 12, 'FD');
      doc.setFontSize(6);
      doc.setTextColor(37, 99, 235);
      doc.setFont('Helvetica', 'bold');
      doc.text('APPROVED', 165, 221, { align: 'center' });
      doc.text('VALUATION', 165, 224, { align: 'center' });
      
      doc.save(`CarPricerAI_Certificate_${prediction.id}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error rendering PDF certificate.');
    }
  };

  // Save directly to user's personalized Virtual Garage
  const handleSaveToGarage = () => {
    try {
      const gKey = `carpricer_garage_${currentUser?.uid}`;
      const cached = localStorage.getItem(gKey);
      const list = cached ? JSON.parse(cached) : [];
      
      if (list.some((item: any) => item.prediction.id === prediction.id)) {
        setSaveGarageSuccess(true);
        setTimeout(() => setSaveGarageSuccess(false), 3500);
        return;
      }

      const newItem = {
        id: `garage_${Math.random().toString(36).substring(2, 11)}`,
        userId: currentUser?.uid,
        prediction,
        isDreamCar: false,
        savedAt: new Date().toISOString()
      };

      list.push(newItem);
      localStorage.setItem(gKey, JSON.stringify(list));
      setSaveGarageSuccess(true);
      setTimeout(() => setSaveGarageSuccess(false), 3500);
    } catch (err) {
      console.error('Failed to save to virtual garage portfolio:', err);
    }
  };

  // Evaluate interactive bargaining listed price
  React.useEffect(() => {
    if (!askingPrice) {
      setDealScore(null);
      return;
    }
    const ratio = askingPrice / prediction.predictedPrice;
    if (ratio < 0.94) {
      setDealScore('excellent');
    } else if (ratio <= 1.05) {
      setDealScore('fair');
    } else {
      setDealScore('overpriced');
    }
  }, [askingPrice, prediction.predictedPrice]);

  // Generate multi-year decay forecast datasets dynamically
  const getDepreciationData = () => {
    const brand = prediction.features.brand;
    // Brand custom decay rates
    let decay = 0.11; // Standard
    if (brand === 'Toyota' || brand === 'Maruti Suzuki') decay = 0.085; // Low depreciation
    else if (brand === 'Skoda') decay = 0.145; // High depreciation
    else if (brand === 'Mahindra' || brand === 'Tata') decay = 0.12;

    const currentYear = new Date().getFullYear();
    const currentPrice = prediction.predictedPrice;

    return [
      { year: `${currentYear}`, ResidualValue: currentPrice, ProjectedOdometer: prediction.features.mileage },
      { year: `${currentYear + 1}`, ResidualValue: Math.round(currentPrice * (1 - decay)), ProjectedOdometer: prediction.features.mileage + 10000 },
      { year: `${currentYear + 2}`, ResidualValue: Math.round(currentPrice * Math.pow(1 - decay, 2)), ProjectedOdometer: prediction.features.mileage + 20000 },
      { year: `${currentYear + 3}`, ResidualValue: Math.round(currentPrice * Math.pow(1 - decay, 3)), ProjectedOdometer: prediction.features.mileage + 30000 },
      { year: `${currentYear + 4}`, ResidualValue: Math.round(currentPrice * Math.pow(1 - decay, 4)), ProjectedOdometer: prediction.features.mileage + 40000 },
      { year: `${currentYear + 5}`, ResidualValue: Math.round(currentPrice * Math.pow(1 - decay, 5)), ProjectedOdometer: prediction.features.mileage + 50000 },
    ];
  };

  const lineData = getDepreciationData();

  const marketBandColors = {
    'Below market': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'Fair': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'Above market': 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  };

  // Interactive negotiation leverage bullet points
  const getNegotiationPoints = () => {
    const features = prediction.features;
    const points = [];

    if (features.mileage > 45000) {
      points.push(`Odometer run of ${features.mileage.toLocaleString()} km is above typical annual commuting thresholds. Mention eventual tire and suspension replacement liabilities to negotiate down.`);
    } else {
      points.push(`Extremely low odometer run of only ${features.mileage.toLocaleString()} km represents stellar mechanical freshness. Defend your asking price with this premium point.`);
    }

    if (features.ownerCount > 1) {
      points.push(`This car has had ${features.ownerCount} previous registrants. Multi-owner histories typically reduce long-term price retainment—demand a 4% - 6% deduction.`);
    } else {
      points.push(`Single-owner direct registrations command a premium brand retainment in India. Leverage ownership exclusivity.`);
    }

    if (features.year < 2021) {
      points.push(`Entering older wear cycle (${features.year}). Potential engine accessory reconditioning costs can be leveraged during final discussions.`);
    }

    if (features.brand === 'Skoda') {
      points.push('Skoda models carry high authorized spares pricing in India. Demand receipt proof of recent mechanical inspections.');
    }

    return points;
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-mono text-blue-500 font-bold block mb-1">
             XGBoost Valuation Issued
          </span>
          <h2 className="text-3xl font-bold font-display text-white tracking-tight">Car Valuation Report</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onReset}
            id="btn_predict_new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/40 text-slate-300 hover:text-white hover:bg-slate-850 transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" /> New Prediction
          </button>
          
          <button
            onClick={handleSaveToGarage}
            id="btn_predict_save_garage"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-900/40 bg-blue-950/25 text-blue-400 hover:text-white hover:bg-blue-900/30 transition cursor-pointer"
          >
            <Save className="h-4 w-4" /> {saveGarageSuccess ? 'Saved in Garage!' : 'Save to Garage'}
          </button>

          <button
            onClick={handleDownloadPDF}
            id="btn_predict_download"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition cursor-pointer"
          >
            <FileDown className="h-4 w-4" /> {downloadSuccess ? 'Generating PDF Certificate...' : 'Download PDF Certificate'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* PRICE SUMMARY CARD */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 h-24 w-24 bg-rose-500/5 blur-3xl rounded-full" />
            
            <span className="text-xs text-slate-400 font-mono block mb-2">Estimated Value</span>
            <div className="text-4xl font-extrabold font-display text-white tracking-tight flex items-baseline">
              <span className="text-emerald-500 text-3xl font-sans">₹</span>
              {displayPrice.toLocaleString('en-IN')}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-slate-400">Trading Band</span>
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${marketBandColors[prediction.marketBand]}`}>
                {prediction.marketBand}
              </span>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-850 space-y-3">
              <div className="text-xs text-slate-400 font-medium">95% Bayesian Confidence Range:</div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-slate-950/60 p-2.5 border border-slate-850 rounded-lg">
                  <span className="text-[10px] text-slate-500 block">Lower Bound</span>
                  <span className="text-sm font-semibold text-slate-300">₹{prediction.confidenceLower.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-slate-950/60 p-2.5 border border-slate-850 rounded-lg">
                  <span className="text-[10px] text-slate-500 block">Upper Bound</span>
                  <span className="text-sm font-semibold text-slate-300">₹{prediction.confidenceUpper.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Specifications list */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider mb-4">Specs Overview</h3>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-mono">
              <div className="text-slate-500">Brand</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.brand}</div>
              
              <div className="text-slate-500">Model</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.model}</div>

              <div className="text-slate-500">Year</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.year}</div>

              <div className="text-slate-500">Odometer</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.mileage.toLocaleString()} km</div>

              <div className="text-slate-500">Fuel Type</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.fuelType}</div>

              <div className="text-slate-500">Transmission</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.transmission}</div>

              <div className="text-slate-500">Engine Size</div>
              <div className="text-slate-300 font-semibold text-right">{prediction.features.engineSize} L</div>
            </div>
          </div>
        </div>

        {/* SHAP COEF CHART */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">
                XGBoost SHAP Attributions
              </h3>
              <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">
                Local Trees
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-6 font-display">
              Additive values quantifying the positive (+) or negative (-) price impact compared to the base car estimate (₹6,50,000).
            </p>

            <div className="space-y-4">
              {prediction.shapValues.map((shap, index) => {
                const maxVal = Math.max(...prediction.shapValues.map(s => Math.abs(s.value)));
                const absPercent = maxVal > 0 ? (Math.abs(shap.value) / maxVal) * 100 : 0;
                const isPos = shap.effect === 'positive';
                
                return (
                  <div key={shap.feature} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300 font-medium">{shap.feature}</span>
                      <span className={isPos ? 'text-emerald-400' : 'text-red-400'}>
                        {isPos ? '+' : ''}₹{Math.round(shap.value).toLocaleString('en-IN')}
                      </span>
                    </div>
                    
                    <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden flex relative">
                      {/* Midline point divider */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-800" />
                      
                      {isPos ? (
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-r-full transition-all duration-500"
                          style={{
                            width: `${absPercent / 2}%`,
                            marginLeft: '50%'
                          }}
                        />
                      ) : (
                        <div 
                          className="h-full bg-gradient-to-l from-red-600 to-rose-500 rounded-l-full transition-all duration-500"
                          style={{
                            width: `${absPercent / 2}%`,
                            marginLeft: `${50 - (absPercent / 2)}%`
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Functional Factors Slider */}
            <div className="mt-6 pt-4 border-t border-slate-850">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <button 
                  onClick={() => setActiveTip(activeTip === 'depressing' ? null : 'depressing')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/30 hover:border-red-800 transition cursor-pointer"
                >
                  ← Click Depressing Factors
                </button>
                <button 
                  onClick={() => setActiveTip(activeTip === 'premium' ? null : 'premium')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 hover:border-emerald-800 transition cursor-pointer"
                >
                  Premium Factors Click →
                </button>
              </div>

              {/* Toggle Tips Panel */}
              {activeTip && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className={`mt-4 p-3.5 rounded-xl border text-xs leading-relaxed ${
                    activeTip === 'depressing' 
                      ? 'bg-red-950/20 border-red-900/40 text-red-300' 
                      : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300'
                  }`}
                >
                  <p className="font-semibold mb-1">
                    {activeTip === 'depressing' ? '📉 Mitigation Actions for Negative Features:' : '📈 Ways to Maintain Premium Valuation:'}
                  </p>
                  <p>
                    {activeTip === 'depressing' ? (
                      "To offset depreciative factors: 1) Keep ownership transfers low as each transfer drops equity by ₹45,000, 2) Perform routine certified services to preserve engine state, and 3) Minimize daily run mileage or opt for professional paint reconditioning."
                    ) : (
                      "To preserve standard premium offsets: 1) Ensure the battery state is certified for electric profiles to keep the ₹2,80,000 premium intact, 2) Highlight original accessories for SUV body layouts, and 3) De-register vehicle in low-tax RTO or trade in premium regions like Mumbai / Bangalore."
                    )}
                  </p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Artificial intelligence advice widget */}
          <div className="bg-gradient-to-br from-blue-950/20 to-slate-900 border border-blue-900/30 rounded-2xl p-6 relative overflow-hidden">
            <Sparkles className="absolute top-4 right-4 h-5 w-5 text-blue-400 animate-pulse" />
            <h4 className="text-sm font-bold font-display text-blue-400 mb-2 flex items-center gap-2">
               Smart Valuation Recommendation
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-display">
              {prediction.marketBand === 'Above market' ? (
                "This car commands a higher price band primarily due to premium brand weighting, a highly sought-after hybrid/electric fuel profile, or exceptionally low mileage. We recommend listing at the fair mid-point to optimize negotiation buffers."
              ) : prediction.marketBand === 'Below market' ? (
                "The lower valuation reflects cumulative depreciation from multiple previous owners or older registration parameters. Ideal for value-focused deal flippers looking to flip the chassis with minimal reconditioning."
              ) : (
                "Our neural networks rank this vehicle as highly stable in price retention. This matches peak market patterns with standard pricing intervals. Ideal for steady dealership stock or certified pre-owned listings."
              )}
            </p>
          </div>
        </div>

      </div>

      {/* NEW LOWER GRID FOR FORECASTER AND NEGOTIATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12 pt-12 border-t border-slate-800/80">
        
        {/* MULTI-YEAR DEPRECIATION FORECASTER */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div>
            <span className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-bold">
              <TrendingDown className="h-4 w-4" /> Forward-Looking Projections
            </span>
            <h3 className="text-lg font-bold font-display text-white mt-1">
              Multi-Year Depreciation Forecaster
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mt-1">
              Automated 5-year simulation forecasting value decay using dynamic age multipliers and projected mileage accumulation (+10,000 km/year).
            </p>
          </div>

          <div className="h-64 w-full bg-slate-950/40 p-3 rounded-xl border border-slate-900">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#64748b" fontSize={11} />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickFormatter={(val) => `₹${(val / 100000).toFixed(1)}L`} 
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                  formatter={(value: any) => [`₹${value.toLocaleString('en-IN')}`, 'Residual Value']}
                />
                <Line 
                  type="monotone" 
                  dataKey="ResidualValue" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  activeDot={{ r: 8 }} 
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[10px] font-mono text-slate-500 leading-tight block">
            * Decay curves calculate brand resale index weights (Toyota/Suzuki: stable -8.5% drop/annum; Skoda: higher -14.5% drop/annum).
          </div>
        </div>

        {/* DYNAMIC NEGOTIATION AND DEAL QUALITY SCORE */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div>
            <span className="flex items-center gap-1 text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">
              <Scale className="h-4 w-4" /> Interactive Deal Check
            </span>
            <h3 className="text-lg font-bold font-display text-white mt-1">
              Deal Quality & Negotiation Assistant
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Compare an asking price to evaluate the listing class, and use the dynamic data-backed bullet points to bargain effectively.
            </p>
          </div>

          {/* Inputs section */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-2">💰 Enter Asking/Listed Price (₹)</label>
            <input
              type="number"
              value={askingPrice || ''}
              onChange={(e) => setAskingPrice(e.target.value ? Number(e.target.value) : '')}
              placeholder="e.g. 550000"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm transition font-mono"
            />
          </div>

          <AnimatePresence>
            {dealScore && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-4 rounded-xl border flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden"
                style={{
                  backgroundColor: dealScore === 'excellent' ? 'rgba(16, 185, 129, 0.05)' : dealScore === 'fair' ? 'rgba(59, 130, 246, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                  borderColor: dealScore === 'excellent' ? 'rgba(16, 185, 129, 0.2)' : dealScore === 'fair' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(245, 158, 11, 0.2)'
                }}
              >
                <div className="text-[10px] font-mono uppercase text-slate-500">Classified Deal Grade:</div>
                <div className="text-xl font-black uppercase tracking-wider font-display"
                  style={{
                    color: dealScore === 'excellent' ? '#10b981' : dealScore === 'fair' ? '#3b82f6' : '#f59e0b'
                  }}
                >
                  {dealScore === 'excellent' ? '🌟 EXCELLENT DEAL (Below market weights)' : dealScore === 'fair' ? '🛡️ FAIR MARKET RANGE' : '⚠️ HIGH BAR / OVERPRICED'}
                </div>
                <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
                  {dealScore === 'excellent' ? 'The proposed deal sits comfortably below fair parameters. High transactional value for purchasers.' : dealScore === 'fair' ? 'Priced perfectly inside normal bayesian bounds. Matches steady retail indices for standard pre-owned vehicles.' : 'Potential luxury tax. We suggest leveraging the bargaining counters listed below to request reductions.'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bargaining Leverage List */}
          <div className="space-y-3 pt-3 border-t border-slate-850">
            <h4 className="text-[11px] font-mono text-slate-400 uppercase tracking-tight flex items-center gap-1">
              <CircleHelp className="h-4 w-4 text-slate-500" /> Dynamic bargaining counters for this car:
            </h4>
            <ul className="text-xs text-slate-300 space-y-2.5 font-sans leading-relaxed">
              {getNegotiationPoints().map((pt, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-indigo-500 font-bold shrink-0">❖</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>

    </div>
  );
}
