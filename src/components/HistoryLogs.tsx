/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Search, ShieldAlert, FileText, Trash2, SlidersHorizontal, 
  CalendarRange, Car, ChevronDown, Download, AlertCircle
} from 'lucide-react';
import { PredictionResult } from '../types';
import { jsPDF } from 'jspdf';

interface HistoryLogsProps {
  predictions: PredictionResult[];
  onDelete: (id: string) => void;
  currentUser: any;
}

export default function HistoryLogs({ predictions, onDelete, currentUser }: HistoryLogsProps) {
  // Securely filter predictions based on user authorization (new/standard users only see their own work)
  const userPredictions = currentUser?.role === 'admin'
    ? predictions
    : predictions.filter((p) => p.userId === currentUser?.uid);

  // Filters state
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedBrand, setSelectedBrand] = React.useState('All');
  const [minPrice, setMinPrice] = React.useState<number>(0);
  const [maxPrice, setMaxPrice] = React.useState<number>(10000000); // Expanded for full Indian budget categories
  const [dateFilter, setDateFilter] = React.useState('All');
  const [sortBy, setSortBy] = React.useState<'date' | 'price' | 'mileage'>('date');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc');

  // Trigger individual PDF download offline
  const handleLaunchPDF = (pred: PredictionResult) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const features = pred.features;
      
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
      doc.text(`Certificate ID: CPO-${pred.id.toUpperCase()}`, 20, 68);
      doc.text(`Issue Date: ${new Date(pred.timestamp).toLocaleDateString('en-IN')}`, 130, 68);
      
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
      doc.text(`Rs ${pred.predictedPrice.toLocaleString('en-IN')}`, 120, 106);
      
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Trading Band: ${pred.marketBand}`, 120, 116);
      doc.text('95% Bayesian Confidence Range:', 120, 122);
      doc.setFont('Helvetica', 'bold');
      doc.text(`Rs ${pred.confidenceLower.toLocaleString('en-IN')} - ${pred.confidenceUpper.toLocaleString('en-IN')}`, 120, 128);
      
      // Section: Local Tree Attributions (SHAP)
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('XGBOOST FEATURE SHAP CONTRIBUTIONS', 20, 185);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('Additive impacts relative to the Indian base car calibration rate (Rs 6,50,050):', 20, 191);
      
      let shapY = 202;
      pred.shapValues.forEach((shap) => {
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
      
      doc.save(`CarPricerAI_Certificate_${pred.id}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error rendering PDF certificate.');
    }
  };

  // Get unique brands for the filter dropdown
  const uniqueBrands = ['All', ...new Set(userPredictions.map((p) => p.features.brand))];

  // Filtering Logic
  const filteredPredictions = userPredictions.filter((pred) => {
    // 1. Text Search Box (Brand or Model matching)
    const normalizedQuery = searchTerm.toLowerCase();
    const brandMatch = pred.features.brand.toLowerCase().includes(normalizedQuery);
    const modelMatch = pred.features.model.toLowerCase().includes(normalizedQuery);
    const textMatch = brandMatch || modelMatch;

    // 2. Brand Dropdown
    const brandMatchDropdown = selectedBrand === 'All' || pred.features.brand === selectedBrand;

    // 3. Price Bounds
    const priceMatch = pred.predictedPrice >= minPrice && pred.predictedPrice <= maxPrice;

    // 4. Date Intervals
    const predDate = new Date(pred.timestamp);
    const now = new Date();
    let dateMatch = true;
    if (dateFilter === '7days') {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateMatch = predDate >= sevenDaysAgo;
    } else if (dateFilter === '30days') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateMatch = predDate >= thirtyDaysAgo;
    } else if (dateFilter === 'quarter') {
      const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      dateMatch = predDate >= quarterAgo;
    }

    return textMatch && brandMatchDropdown && priceMatch && dateMatch;
  });

  // Sorting Logic
  const sortedPredictions = [...filteredPredictions].sort((a, b) => {
    let propA: any = a.timestamp;
    let propB: any = b.timestamp;

    if (sortBy === 'price') {
      propA = a.predictedPrice;
      propB = b.predictedPrice;
    } else if (sortBy === 'mileage') {
      propA = a.features.mileage;
      propB = b.features.mileage;
    }

    if (propA < propB) return sortOrder === 'asc' ? -1 : 1;
    if (propA > propB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const toggleSort = (field: 'date' | 'price' | 'mileage') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc'); // Default to high-to-low/new-to-old
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      
      {/* Upper header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display tracking-tight text-white">
          Predictions Log History
        </h1>
        <p className="mt-2 text-slate-400">
          List, query, filter, and audit past XGBoost evaluations securely logged.
        </p>
      </div>

      {/* FILTER CONTROLS HUB */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 mb-8 space-y-4">
        
        <div className="flex items-center gap-2 text-blue-400 font-display font-medium text-xs uppercase tracking-wider mb-2">
          <SlidersHorizontal className="h-4 w-4" /> Filter & Search Registry
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Keyword search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search specs (e.g. Camry)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Brand select */}
          <div>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Manufacturers</option>
              {uniqueBrands.filter(b => b !== 'All').map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* Date Range Select */}
          <div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Historical Dates</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="quarter">Last Quarter (90D)</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min Price"
              value={minPrice || ''}
              onChange={(e) => setMinPrice(Number(e.target.value))}
              className="w-1/2 bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-slate-600">-</span>
            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice || ''}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-1/2 bg-slate-950/70 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

        </div>
      </div>

      {/* RESULT LOG TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {sortedPredictions.length === 0 ? (
          <div className="text-center py-16 px-4">
            <AlertCircle className="mx-auto h-12 w-12 text-slate-500 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold font-display text-white">No Predictions Found</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
              Your current search filters didn't match any logged car valuations. Try widening your price ranges or changing the brand filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-xs font-mono font-semibold uppercase tracking-wider">
                  <th 
                    onClick={() => toggleSort('date')}
                    className="p-4 cursor-pointer hover:bg-slate-900 transition"
                  >
                    Valuation Date {sortBy === 'date' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-4">Car Vehicle Features & Spec</th>
                  <th 
                    onClick={() => toggleSort('mileage')}
                    className="p-4 cursor-pointer hover:bg-slate-900 transition"
                  >
                    Mileage {sortBy === 'mileage' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th 
                    onClick={() => toggleSort('price')}
                    className="p-4 cursor-pointer hover:bg-slate-900 transition"
                  >
                    XGBoost Price Estimate {sortBy === 'price' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-4 text-center">Confidence (95%)</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                {sortedPredictions.map((pred) => (
                  <tr key={pred.id} className="hover:bg-slate-900/30 transition">
                    
                    {/* Timestamp */}
                    <td className="p-4 font-mono text-xs text-slate-400">
                      {new Date(pred.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>

                    {/* Brand Model Year body */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-500/10 text-blue-400">
                          <Car className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-white">
                            {pred.features.brand} {pred.features.model}
                          </div>
                          <div className="text-xs text-slate-500">
                            {pred.features.year} &bull; {pred.features.bodyType} &bull; {pred.features.fuelType}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Mileage */}
                    <td className="p-4 font-mono font-medium">
                      {pred.features.mileage.toLocaleString()} km
                    </td>

                    {/* Predicted price */}
                    <td className="p-4 font-display font-bold text-white text-base">
                      ₹{pred.predictedPrice.toLocaleString('en-IN')}
                    </td>

                    {/* Confidence bounds */}
                    <td className="p-4 font-mono text-xs text-slate-400 text-center">
                      ₹{pred.confidenceLower.toLocaleString('en-IN')} - ₹{pred.confidenceUpper.toLocaleString('en-IN')}
                    </td>

                    {/* Launch / print actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleLaunchPDF(pred)}
                          className="p-2 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-blue-400 transition"
                          title="Generate Branded PDF Valuation"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        
                        {(currentUser?.role === 'admin' || currentUser?.uid === pred.userId) && (
                          <button
                            onClick={() => onDelete(pred.id)}
                            className="p-2 rounded bg-slate-950 hover:bg-red-950/40 border border-slate-800 hover:border-red-900 text-slate-500 hover:text-red-400 transition"
                            title="Delete Record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
