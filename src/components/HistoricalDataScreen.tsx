import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Database, Calendar, Plus, Minus, Check, AlertCircle, Activity, TrendingUp, Clock, Settings } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const HistoricalDataScreen = ({ onComplete, onBack, formData }) => {
  const [extractionStep, setExtractionStep] = useState('setup'); // 'setup', 'extracting', 'complete'
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [trainingDays, setTrainingDays] = useState(90); // Default 90 days
  const [missingValuesHandling, setMissingValuesHandling] = useState('interpolate');
  const [enableExtraction, setEnableExtraction] = useState(true);
  const [extractedDataStats, setExtractedDataStats] = useState(null);

  const minDays = 30;
  const maxDays = 365;
  const dayInterval = 30;

  const handleDaysIncrease = () => {
    if (trainingDays < maxDays) {
      setTrainingDays(prev => Math.min(maxDays, prev + dayInterval));
    }
  };

  const handleDaysDecrease = () => {
    if (trainingDays > minDays) {
      setTrainingDays(prev => Math.max(minDays, prev - dayInterval));
    }
  };

  const handleStartExtraction = () => {
    setExtractionStep('extracting');
    setExtractionProgress(0);
    
    // Simulate extraction progress
    const extractionInterval = setInterval(() => {
      setExtractionProgress(prev => {
        if (prev >= 100) {
          clearInterval(extractionInterval);
          setExtractionStep('complete');
          
          // Simulate extracted data statistics
          setExtractedDataStats({
            totalDataPoints: 2847392,
            timeRange: `${trainingDays} days`,
            systems: 24,
            completeness: 94.7,
            avgSamplingRate: '15 minutes',
            dataSize: '1.2 GB'
          });
          
          return 100;
        }
        return prev + 1.2;
      });
    }, 80);
  };

  const handleComplete = () => {
    const stepData = {
      enableExtraction,
      trainingDays,
      missingValuesHandling,
      extractedDataStats
    };
    onComplete(stepData);
  };

  const renderSetup = () => (
    <div className="text-center max-w-4xl mx-auto">
      {/* Step Number */}
      <div className="mb-8">
        <div className="flex items-center justify-center mb-4">
          <span className="text-sm text-white/50 font-light">Step 3 of 7</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
          <div 
            className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(3 / 7) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Header */}
      <div className="mb-12">
        <div className="relative mx-auto w-24 h-24 mb-8">
          <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Database className="w-12 h-12 text-white/80" />
          </div>
          <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
        </div>

        <h2 className="text-3xl font-light text-white mb-4">Historical Data Setup</h2>
        <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
        <p className="text-white/60 font-light">Configure BACnet historical data extraction parameters</p>
      </div>

      {/* Configuration Options - Stacked Vertically */}
      <div className="space-y-8 mb-12">
        {/* Enable Extraction Toggle */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <h3 className="text-xl font-medium text-white">Data Extraction</h3>
          </div>
          
          <div className="flex items-center justify-center space-x-4 mb-6">
            <span className="text-white/70 font-medium">Enable Historical Data Extraction</span>
            <label className="relative cursor-pointer">
              <input
                type="checkbox"
                checked={enableExtraction}
                onChange={(e) => setEnableExtraction(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-16 h-8 rounded-full transition-all duration-300 shadow-inner ${
                enableExtraction 
                  ? 'bg-white shadow-white/30' 
                  : 'bg-white/20 shadow-white/10'
              }`}>
                <div className={`w-7 h-7 bg-black rounded-full shadow-lg transform transition-transform duration-300 ${
                  enableExtraction ? 'translate-x-8' : 'translate-x-0.5'
                } translate-y-0.5 flex items-center justify-center`}>
                  {enableExtraction && <Check className="w-4 h-4 text-white" />}
                </div>
              </div>
            </label>
          </div>
          
          <p className="text-white/60 text-sm font-light">
            Extract BACnet historical data for AI training and optimization
          </p>
        </div>

        {/* Training Period Selector */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <h3 className="text-xl font-medium text-white">Training Period</h3>
          </div>
          
          <div className="mb-8">
            <p className="text-white/60 text-sm font-light mb-8 max-w-2xl mx-auto">
              Select the number of days of historical data to extract for AI training. More data generally leads to better AI performance.
            </p>
            
            {/* Day Counter with Plus/Minus - Enhanced Design */}
            <div className="flex items-center justify-center space-x-8 mb-8">
              <button
                onClick={handleDaysDecrease}
                disabled={trainingDays <= minDays}
                className={`group relative w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  trainingDays <= minDays
                    ? 'border-white/20 text-white/30 cursor-not-allowed'
                    : 'border-white/30 text-white hover:border-white hover:text-white hover:bg-white/10 hover:scale-110 hover:shadow-lg hover:shadow-white/20'
                }`}
              >
                <Minus className="w-6 h-6" />
                {trainingDays > minDays && (
                  <div className="absolute -inset-1 bg-white/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                )}
              </button>
              
              <div className="text-center bg-white/[0.02] border border-white/10 rounded-2xl px-8 py-6 min-w-[200px]">
                <div className="text-5xl font-light text-white mb-2">{trainingDays}</div>
                <div className="text-white/60 text-lg font-light">days</div>
                <div className="text-white/40 text-sm font-light mt-2">
                  {new Date(Date.now() - trainingDays * 24 * 60 * 60 * 1000).toLocaleDateString()} - {new Date().toLocaleDateString()}
                </div>
              </div>
              
              <button
                onClick={handleDaysIncrease}
                disabled={trainingDays >= maxDays}
                className={`group relative w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  trainingDays >= maxDays
                    ? 'border-white/20 text-white/30 cursor-not-allowed'
                    : 'border-white/30 text-white hover:border-white hover:text-white hover:bg-white/10 hover:scale-110 hover:shadow-lg hover:shadow-white/20'
                }`}
              >
                <Plus className="w-6 h-6" />
                {trainingDays < maxDays && (
                  <div className="absolute -inset-1 bg-white/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                )}
              </button>
            </div>
            
            {/* Enhanced Range Indicator - Updated to white theme */}
            <div className="relative max-w-md mx-auto">
              <div className="w-full bg-white/10 rounded-full h-3 mb-4 overflow-hidden">
                <div 
                  className="bg-white h-3 rounded-full transition-all duration-500 ease-out relative"
                  style={{ width: `${((trainingDays - minDays) / (maxDays - minDays)) * 100}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                </div>
              </div>
              <div className="flex justify-between text-white/40 text-sm">
                <span>{minDays} days</span>
                <span className="text-white/60">{trainingDays} days</span>
                <span>{maxDays} days</span>
              </div>
            </div>
            
            {/* Enhanced Recommendation - Updated to white theme */}
            <div className={`mt-8 rounded-xl p-6 border transition-all duration-300 ${
              trainingDays >= 180 
                ? 'bg-white/10 border-white/30' 
                : trainingDays >= 90 
                ? 'bg-white/10 border-white/30' 
                : 'bg-white/10 border-white/30'
            }`}>
              <div className="flex items-start space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  trainingDays >= 180 
                    ? 'bg-white/20' 
                    : trainingDays >= 90 
                    ? 'bg-white/20' 
                    : 'bg-white/20'
                }`}>
                  <TrendingUp className={`w-5 h-5 ${
                    trainingDays >= 180 
                      ? 'text-white' 
                      : trainingDays >= 90 
                      ? 'text-white' 
                      : 'text-white'
                  }`} />
                </div>
                <div className="text-left">
                  <h4 className={`font-medium text-sm mb-2 ${
                    trainingDays >= 180 
                      ? 'text-white' 
                      : trainingDays >= 90 
                      ? 'text-white' 
                      : 'text-white'
                  }`}>
                    {trainingDays >= 180 ? 'Excellent Choice' : trainingDays >= 90 ? 'Good Selection' : 'Minimum Viable'}
                  </h4>
                  <p className="text-white/70 text-sm font-light">
                    {trainingDays >= 180 
                      ? 'Excellent data coverage for robust AI training with seasonal patterns and comprehensive system behavior analysis.' 
                      : trainingDays >= 90 
                      ? 'Good data coverage for reliable AI training with sufficient pattern recognition capabilities.' 
                      : 'Minimum data coverage - consider more days for better accuracy and seasonal pattern detection.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Missing Values Handling - Enhanced Design with Colors */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <h3 className="text-xl font-medium text-white">Data Processing Options</h3>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <p className="text-white/60 text-sm font-light mb-8 text-center">
              Choose how to handle missing or incomplete data points during extraction
            </p>
            
            <div className="space-y-4">
              {[
                { 
                  value: 'interpolate', 
                  label: 'Smart Interpolation', 
                  desc: 'Fill gaps using advanced linear interpolation algorithms',
                  icon: TrendingUp,
                  color: 'cyan',
                  recommended: true
                },
                { 
                  value: 'default', 
                  label: 'System Defaults', 
                  desc: 'Replace missing values with manufacturer default values',
                  icon: Settings,
                  color: 'blue'
                },
                { 
                  value: 'skip', 
                  label: 'Skip Missing Data', 
                  desc: 'Exclude incomplete data points from training dataset',
                  icon: AlertCircle,
                  color: 'orange'
                }
              ].map((option) => {
                const isSelected = missingValuesHandling === option.value;
                const IconComponent = option.icon;
                
                return (
                  <label 
                    key={option.value} 
                    className={`relative flex items-start space-x-4 p-6 rounded-xl cursor-pointer transition-all duration-300 border-2 ${
                      isSelected 
                        ? option.color === 'cyan'
                          ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                          : option.color === 'blue'
                          ? 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/20'
                          : 'bg-orange-500/10 border-orange-500/40 shadow-lg shadow-orange-500/20'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="relative">
                      <input
                        type="radio"
                        name="missingValues"
                        value={option.value}
                        checked={isSelected}
                        onChange={(e) => setMissingValuesHandling(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                        isSelected 
                          ? option.color === 'cyan'
                            ? 'border-cyan-400 bg-cyan-400'
                            : option.color === 'blue'
                            ? 'border-blue-400 bg-blue-400'
                            : 'border-orange-400 bg-orange-400'
                          : 'border-white/30 bg-white/[0.02]'
                      }`}>
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                      </div>
                    </div>
                    
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                      isSelected 
                        ? option.color === 'cyan'
                          ? 'bg-cyan-500/20'
                          : option.color === 'blue'
                          ? 'bg-blue-500/20'
                          : 'bg-orange-500/20'
                        : 'bg-white/10'
                    }`}>
                      <IconComponent className={`w-6 h-6 transition-colors duration-300 ${
                        isSelected 
                          ? option.color === 'cyan'
                            ? 'text-cyan-400'
                            : option.color === 'blue'
                            ? 'text-blue-400'
                            : 'text-orange-400'
                          : 'text-white/60'
                      }`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`font-medium transition-colors duration-300 ${
                          isSelected ? 'text-white' : 'text-white/80'
                        }`}>
                          {option.label}
                        </span>
                        {option.recommended && (
                          <span className={`px-2 py-1 text-xs font-medium rounded-full transition-colors duration-300 ${
                            isSelected 
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-white/20 text-white'
                          }`}>
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className={`text-sm font-light transition-colors duration-300 ${
                        isSelected ? 'text-white/80' : 'text-white/60'
                      }`}>
                        {option.desc}
                      </p>
                    </div>
                    
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-4 right-4">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          option.color === 'cyan'
                            ? 'bg-cyan-400'
                            : option.color === 'blue'
                            ? 'bg-blue-400'
                            : 'bg-orange-400'
                        }`}>
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Extraction Preview - Enhanced */}
      <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
        <h3 className="text-white font-medium mb-6 text-center">Extraction Preview</h3>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-light text-white mb-1">{trainingDays}</div>
            <div className="text-white/60 text-sm font-light">Days of Data</div>
          </div>
          <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-light text-white mb-1">~{Math.round(trainingDays * 96).toLocaleString()}</div>
            <div className="text-white/60 text-sm font-light">Data Points</div>
          </div>
          <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-light text-white mb-1">24</div>
            <div className="text-white/60 text-sm font-light">HVAC Systems</div>
          </div>
          <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-light text-white mb-1">~{Math.round(trainingDays * 0.01 * 100) / 100} GB</div>
            <div className="text-white/60 text-sm font-light">Estimated Size</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          onClick={handleStartExtraction}
          disabled={!enableExtraction}
          className={`flex items-center space-x-2 px-8 py-3 border rounded-lg font-medium transition-all duration-300 hover:scale-[1.02] ${
            enableExtraction
              ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]'
              : 'bg-white/[0.02] border-white/10 text-white/40 cursor-not-allowed'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Start Data Extraction</span>
        </button>
      </div>
    </div>
  );

  const renderExtracting = () => (
    <div className="text-center max-w-3xl mx-auto">
      {/* Extraction Animation */}
      <div className="mb-12">
        <div className="relative mx-auto w-48 h-48">
          {/* Outer ring */}
          <div className="absolute inset-0 border-2 border-white/20 rounded-full"></div>
          
          {/* Animated extraction rings */}
          <div className="absolute inset-4 border-2 border-white/30 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
          <div className="absolute inset-8 border-2 border-white/40 rounded-full animate-ping" style={{ animationDelay: '0.7s', animationDuration: '2s' }}></div>
          <div className="absolute inset-12 border-2 border-white/50 rounded-full animate-ping" style={{ animationDelay: '1.3s', animationDuration: '2s' }}></div>
          
          {/* Center icon */}
          <div className="absolute inset-16 bg-white/20 rounded-full flex items-center justify-center">
            <Database className="w-8 h-8 text-white animate-pulse" style={{ animationDuration: '1.5s' }} />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Extracting Historical Data</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-8">
        Extracting {trainingDays} days of BACnet historical data from building systems...
      </p>
      
      {/* Progress Bar - Updated to white */}
      <div className="mb-8">
        <div className="bg-white/10 rounded-full h-3 mb-4">
          <div 
            className="bg-white h-3 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${extractionProgress}%` }}
          ></div>
        </div>
        <p className="text-white/60 text-sm font-light">Extracting data... {Math.round(extractionProgress)}%</p>
      </div>

      {/* Extraction Status */}
      <div className="grid md:grid-cols-3 gap-4 text-left">
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-white/80 text-sm font-light">BACnet Connection</span>
          </div>
          <p className="text-white/60 text-xs">Connected to building systems</p>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span className="text-white/80 text-sm font-light">Data Extraction</span>
          </div>
          <p className="text-white/60 text-xs">Processing historical records</p>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-white/40 rounded-full"></div>
            <span className="text-white/80 text-sm font-light">Data Validation</span>
          </div>
          <p className="text-white/60 text-xs">Pending completion</p>
        </div>
      </div>
    </div>
  );

  const renderComplete = () => (
    <div className="text-center max-w-4xl mx-auto">
      {/* Success Icon - Updated to green check like the first screen */}
      <div className="mb-8">
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 bg-green-500/20 border border-green-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Check className="w-12 h-12 text-green-400" />
          </div>
          <div className="absolute -inset-2 bg-green-500/10 rounded-full blur opacity-50 animate-pulse"></div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Data Extraction Complete</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-12">
        Successfully extracted and processed {trainingDays} days of historical data
      </p>

      {/* Data Statistics */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Database className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Data Points</h3>
          <p className="text-2xl font-light text-white mb-1">{extractedDataStats?.totalDataPoints.toLocaleString()}</p>
          <p className="text-white/60 text-sm font-light">Total measurements</p>
        </div>

        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Data Quality</h3>
          <p className="text-2xl font-light text-white mb-1">{extractedDataStats?.completeness}%</p>
          <p className="text-white/60 text-sm font-light">Completeness rate</p>
        </div>

        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Sampling Rate</h3>
          <p className="text-2xl font-light text-white mb-1">{extractedDataStats?.avgSamplingRate}</p>
          <p className="text-white/60 text-sm font-light">Average interval</p>
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
        <h3 className="text-xl font-medium text-white mb-6">Extraction Summary</h3>
        <div className="grid md:grid-cols-2 gap-8 text-left">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-white/70">Time Range:</span>
              <span className="text-white font-medium">{extractedDataStats?.timeRange}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Systems Monitored:</span>
              <span className="text-white font-medium">{extractedDataStats?.systems}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Data Size:</span>
              <span className="text-white font-medium">{extractedDataStats?.dataSize}</span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-white/70">Missing Values:</span>
              <span className="text-white font-medium">{missingValuesHandling === 'interpolate' ? 'Interpolated' : missingValuesHandling === 'default' ? 'Default Values' : 'Skipped'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Processing Status:</span>
              <span className="text-green-400 font-medium flex items-center">
                <Check className="w-4 h-4 mr-1" />
                Complete
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">Ready for Training:</span>
              <span className="text-green-400 font-medium">Yes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          onClick={handleComplete}
          className="flex items-center space-x-2 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]"
        >
          <span>Continue to Weather Setup</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        {extractionStep === 'setup' && renderSetup()}
        {extractionStep === 'extracting' && renderExtracting()}
        {extractionStep === 'complete' && renderComplete()}
      </div>
    </div>
  );
};

export default HistoricalDataScreen;