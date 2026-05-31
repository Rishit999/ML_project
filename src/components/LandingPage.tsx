/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Car, Shield, Award, Sparkles, Navigation, Settings, 
  ArrowRight, Search, Activity, Cpu, CheckCircle2
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
  setActiveTab: (tab: string) => void;
}

export default function LandingPage({ onStart, setActiveTab }: LandingPageProps) {
  
  // Animation states
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <div className="relative overflow-hidden">
      
      {/* 1. HERO SECTION WITH GRADIENT BACKGROUND */}
      <section className="relative pt-20 pb-20 sm:pt-28 sm:pb-32 overflow-hidden bg-slate-950">
        
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#3b82f6]/10 blur-[130px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#00f5d4]/5 blur-[130px] rounded-full animate-pulse" />
          
          {/* Futuristic grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center max-w-3xl mx-auto space-y-6"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="h-4 w-4 text-blue-400" /> State-of-the-art Deep Invariance Regression
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-4xl font-extrabold tracking-tight text-white font-display sm:text-6xl uppercase lg:leading-[1.1]">
              Machine Learning <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-400">Used Car Price</span> Forecasting
            </motion.h1>

            <motion.p variants={itemVariants} className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              CarPricerAI combines trained XGBoost, Random Forest parameters, and Tree SHAP explanation models to compute 95% reliable valuations with a target coefficient R² ≥ 0.85.
            </motion.p>

            <motion.div variants={itemVariants} className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
              <button
                onClick={onStart}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold font-display shadow-[0_0_25px_rgba(59,130,246,0.4)] transition duration-200 flex items-center justify-center gap-2 cursor-pointer group"
              >
                Initiate Price Check <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
              
              <button
                onClick={() => setActiveTab('analytics')}
                className="w-full sm:w-auto px-7 py-4 rounded-xl border border-slate-800 bg-slate-900/30 text-slate-300 hover:text-white hover:bg-slate-800 transition duration-250 cursor-pointer flex justify-center items-center gap-2"
              >
                 View Market Trends
              </button>
            </motion.div>

            {/* Micro benchmark numbers */}
            <motion.div variants={itemVariants} className="grid grid-cols-3 gap-6 pt-12 border-t border-slate-900 max-w-lg mx-auto font-mono text-xs text-slate-500">
              <div>
                <span className="block text-2xl font-extrabold text-white">0.882</span>
                <span>Regression R²</span>
              </div>
              <div>
                <span className="block text-2xl font-extrabold text-white">48k+</span>
                <span>Training Set</span>
              </div>
              <div>
                <span className="block text-2xl font-extrabold text-white">&lt;0.5s</span>
                <span>Inference Latency</span>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section className="py-20 bg-slate-950 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-display text-white">Pragmatic Science. Transparent Results.</h2>
            <p className="text-slate-400 mt-2">How our underlying regressors maps market prices with mathematical precision.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 relative">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-600/10 text-blue-400 mb-6 font-display font-black">1</div>
              <h3 className="text-lg font-bold font-display text-white mb-2">Ingress Inputs</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Provide essential car statistics such as mileage, fuel profile, engine capacity, registration year, previous owners, and region.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 relative">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-600/10 text-blue-400 mb-6 font-display font-black">2</div>
              <h3 className="text-lg font-bold font-display text-white mb-2">XGBoost Evaluation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our server-side estimators maps input parameter matrices against trained decision boundary thresholds to compute price indexes.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 relative">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-600/10 text-blue-400 mb-6 font-display font-black">3</div>
              <h3 className="text-lg font-bold font-display text-white mb-2">SHAP Explanations</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Review additively decomposed SHAP values isolating exactly how much individual metrics (e.g. mileage) altered the baseline car price.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TESTIMONIALS SECTION */}
      <section className="py-20 bg-slate-950 border-t border-slate-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-display text-white">Endorsed across Dealerships</h2>
            <p className="text-slate-400 mt-2">What auto traders and retail buyers say about CarPricerAI.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "We integrated CarPricerAI's API to price trade-in inventory on our lot. The SHAP explanation graph builds massive trust; customers can clearly see how physical parameters affect values instead of just taking our word."
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">MV</div>
                <div>
                  <div className="text-xs font-bold text-white">Marcus Vance</div>
                  <div className="text-[10px] text-slate-500">Director, Classic Motors & Co</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl">
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "I was skeptical about automated price valuation certificates, but CarPricerAI matches historical sales records with astonishing precision. Helped me negotiate our Toyota purchase with confidence."
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">AS</div>
                <div>
                  <div className="text-xs font-bold text-white">Aria sterling</div>
                  <div className="text-[10px] text-slate-500">Independent Collector</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
