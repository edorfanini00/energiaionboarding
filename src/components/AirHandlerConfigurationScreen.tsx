import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Wind, Thermometer, Gauge, Settings, Zap, Activity, AlertCircle, Check, Info } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const AirHandlerConfigurationScreen = ({ onComplete, onBack, formData, detectedAirHandlers }) => {
  const [airHandlerConfigs, setAirHandlerConfigs] = useState({});
  const [currentAirHandlerIndex, setCurrentAirHandlerIndex] = useState(0);

  // Initialize air handler config for current air handler if not exists
  const getCurrentAirHandlerConfig = () => {
    const currentAirHandler = detectedAirHandlers[currentAirHandlerIndex];
    if (!currentAirHandler) return {};
    
    return airHandlerConfigs[currentAirHandler.id] || {
      // Regulation parameters
      heatingAirTempSetpoint: '',
      coolingAirTempSetpoint: '',
      fanDifferentialPressure: '',
      fanEfficiency: '',
      maxAirFlowRate: '8.67', // Hardcoded default value
      
      // BACnet data availability
      fanPowerAvailable: false,
      fanSpeedPercentageAvailable: false,
      
      // Calculated fields (when BACnet data not available)
      fanMaximumPower: '',
      
      // Additional fields for when no BACnet data available
      manualFanDifferentialPressureInput: '',
      manualFanEfficiencyInput: '',
      manualMaxAirFlowRateInput: ''
    };
  };

  const updateAirHandlerConfig = (updates) => {
    const currentAirHandler = detectedAirHandlers[currentAirHandlerIndex];
    if (!currentAirHandler) return;
    
    setAirHandlerConfigs(prev => ({
      ...prev,
      [currentAirHandler.id]: {
        ...getCurrentAirHandlerConfig(),
        ...updates
      }
    }));
  };

  const handleNext = () => {
    if (currentAirHandlerIndex < detectedAirHandlers.length - 1) {
      setCurrentAirHandlerIndex(currentAirHandlerIndex + 1);
    } else {
      // All air handlers configured, proceed to next step
      onComplete({ airHandlerConfigs });
    }
  };

  const handlePrevious = () => {
    if (currentAirHandlerIndex > 0) {
      setCurrentAirHandlerIndex(currentAirHandlerIndex - 1);
    } else {
      onBack();
    }
  };

  // Always allow continuation - no validation required
  const isCurrentAirHandlerValid = () => {
    return true;
  };

  const getCompletionStatus = () => {
    const config = getCurrentAirHandlerConfig();
    
    // Count filled fields for progress indication
    let filledFields = 0;
    let totalFields = 0;
    
    // Basic regulation fields
    if (config.heatingAirTempSetpoint) filledFields++;
    totalFields++;
    
    if (config.coolingAirTempSetpoint) filledFields++;
    totalFields++;
    
    if (config.fanDifferentialPressure) filledFields++;
    totalFields++;
    
    if (config.fanEfficiency) filledFields++;
    totalFields++;
    
    // Max air flow rate (has default, so count as filled if present)
    if (config.maxAirFlowRate) filledFields++;
    totalFields++;
    
    // Conditional fields based on BACnet availability
    if (config.fanSpeedPercentageAvailable && !config.fanPowerAvailable) {
      if (config.fanMaximumPower) filledFields++;
      totalFields++;
    } else if (!config.fanPowerAvailable && !config.fanSpeedPercentageAvailable) {
      // When no BACnet data, count manual input fields
      if (config.manualFanDifferentialPressureInput) filledFields++;
      totalFields++;
      if (config.manualFanEfficiencyInput) filledFields++;
      totalFields++;
      if (config.manualMaxAirFlowRateInput) filledFields++;
      totalFields++;
    }
    
    const percentage = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
    
    return {
      filledFields,
      totalFields,
      percentage,
      isComplete: percentage === 100
    };
  };

  const currentAirHandler = detectedAirHandlers[currentAirHandlerIndex];
  const config = getCurrentAirHandlerConfig();
  const completionStatus = getCompletionStatus();

  if (!currentAirHandler) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Progress Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="text-sm text-white/50 font-light">
              Air Handler {currentAirHandlerIndex + 1} of {detectedAirHandlers.length}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-cyan-500 h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentAirHandlerIndex + 1) / detectedAirHandlers.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-cyan-500/20 border border-cyan-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Wind className="w-12 h-12 text-cyan-400" />
            </div>
            <div className="absolute -inset-2 bg-cyan-500/10 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Air Handler Configuration</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure {currentAirHandler.name} parameters and BACnet data settings</p>
          <p className="text-white/40 font-light text-sm mt-2">All fields are optional - you can continue without filling everything</p>
        </div>

        {/* Air Handler Info Card */}
        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Wind className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-white font-medium text-lg">{currentAirHandler.name}</h3>
                <p className="text-cyan-300 text-sm">{currentAirHandler.location} • {currentAirHandler.type}</p>
              </div>
            </div>
            
            {/* Completion Status */}
            <div className="text-right">
              <div className="text-white/80 text-sm font-medium">
                {completionStatus.filledFields} of {completionStatus.totalFields} fields completed
              </div>
              <div className="text-white/60 text-xs">
                {completionStatus.percentage}% complete
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-white/10 rounded-full h-2">
              <div 
                className="bg-cyan-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionStatus.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Regulation Parameters */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Regulation Parameters</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Heating Air Temperature Setpoint (°F)
              </label>
              <div className="relative">
                <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-red-400" />
                <input
                  type="number"
                  value={config.heatingAirTempSetpoint}
                  onChange={(e) => updateAirHandlerConfig({ heatingAirTempSetpoint: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                  placeholder="e.g., 72"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Cooling Air Temperature Setpoint (°F)
              </label>
              <div className="relative">
                <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-400" />
                <input
                  type="number"
                  value={config.coolingAirTempSetpoint}
                  onChange={(e) => updateAirHandlerConfig({ coolingAirTempSetpoint: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                  placeholder="e.g., 55"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Fan Differential Pressure (Pa)
              </label>
              <div className="relative">
                <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-purple-400" />
                <input
                  type="number"
                  step="0.1"
                  value={config.fanDifferentialPressure}
                  onChange={(e) => updateAirHandlerConfig({ fanDifferentialPressure: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                  placeholder="e.g., 250.0"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Fan Efficiency (0-1)
              </label>
              <div className="relative">
                <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={config.fanEfficiency}
                  onChange={(e) => updateAirHandlerConfig({ fanEfficiency: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                  placeholder="e.g., 0.85"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Max Air Flow Rate (m³/s)
              </label>
              <div className="relative">
                <Wind className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-cyan-400" />
                <input
                  type="number"
                  step="0.01"
                  value={config.maxAirFlowRate}
                  onChange={(e) => updateAirHandlerConfig({ maxAirFlowRate: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                  placeholder="8.67"
                />
              </div>
              <div className="text-white/40 text-xs mt-1">Default hardcoded value: 8.67</div>
            </div>
          </div>
        </div>

        {/* BACnet Data Availability */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">BACnet Data Availability</h3>
          <p className="text-white/60 text-sm font-light mb-8 text-center max-w-2xl mx-auto">
            Indicate what fan data is available from your BACnet system
          </p>
          
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Fan Power */}
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Fan Power from BACnet</h4>
                  <p className="text-white/60 text-sm">Direct fan power measurement available</p>
                </div>
                <label className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.fanPowerAvailable}
                    onChange={(e) => updateAirHandlerConfig({ 
                      fanPowerAvailable: e.target.checked,
                      fanSpeedPercentageAvailable: e.target.checked ? false : config.fanSpeedPercentageAvailable
                    })}
                    className="sr-only"
                  />
                  <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                    config.fanPowerAvailable ? 'bg-cyan-500' : 'bg-white/20'
                  }`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                      config.fanPowerAvailable ? 'translate-x-6' : 'translate-x-0.5'
                    } translate-y-0.5`}></div>
                  </div>
                </label>
              </div>
              
              {/* Fan Power Detected Message */}
              {config.fanPowerAvailable && (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/40 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 font-medium">Fan Power Detected</span>
                  </div>
                  <p className="text-white/80 text-sm mt-1">
                    Using direct fan power measurement from BACnet - no additional configuration needed
                  </p>
                </div>
              )}
            </div>

            {/* Fan Speed Percentage */}
            {!config.fanPowerAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Fan Speed Percentage from BACnet</h4>
                    <p className="text-white/60 text-sm">Variable speed drive percentage available</p>
                  </div>
                  <label className="relative cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.fanSpeedPercentageAvailable}
                      onChange={(e) => updateAirHandlerConfig({ fanSpeedPercentageAvailable: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                      config.fanSpeedPercentageAvailable ? 'bg-cyan-500' : 'bg-white/20'
                    }`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                        config.fanSpeedPercentageAvailable ? 'translate-x-6' : 'translate-x-0.5'
                      } translate-y-0.5`}></div>
                    </div>
                  </label>
                </div>

                {/* Fan Speed Percentage Detected + Maximum Power Input */}
                {config.fanSpeedPercentageAvailable && (
                  <div className="mt-4 space-y-4">
                    <div className="p-4 bg-cyan-500/20 border border-cyan-500/40 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Check className="w-5 h-5 text-cyan-400" />
                        <span className="text-cyan-400 font-medium">Fan Speed Percentage Detected</span>
                      </div>
                      <p className="text-white/80 text-sm">
                        Using fan speed percentage from BACnet for energy calculations
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-white/80 font-light mb-2 text-sm">
                        Maximum Fan Power (W) <span className="text-red-400">*</span>
                      </label>
                      <div className="text-white/60 text-xs mb-2">
                        Formula: Maximum fan power * (fan speed percentage)^2.5
                      </div>
                      <input
                        type="number"
                        value={config.fanMaximumPower}
                        onChange={(e) => updateAirHandlerConfig({ fanMaximumPower: e.target.value })}
                        className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
                        placeholder="e.g., 5000"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* No BACnet Data Available */}
            {!config.fanPowerAvailable && !config.fanSpeedPercentageAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-orange-400" />
                    <h4 className="text-white font-medium">No Fan Data Available from BACnet</h4>
                  </div>
                  <p className="text-white/60 text-sm mb-6">
                    Please provide the following manual parameters for fan energy calculations
                  </p>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Fan Differential Pressure (Pa)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.manualFanDifferentialPressureInput}
                      onChange={(e) => updateAirHandlerConfig({ manualFanDifferentialPressureInput: e.target.value })}
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                      placeholder="e.g., 250.0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Fan Efficiency (0-1)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={config.manualFanEfficiencyInput}
                      onChange={(e) => updateAirHandlerConfig({ manualFanEfficiencyInput: e.target.value })}
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                      placeholder="e.g., 0.85"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Max Air Flow Rate (m³/s)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={config.manualMaxAirFlowRateInput}
                      onChange={(e) => updateAirHandlerConfig({ manualMaxAirFlowRateInput: e.target.value })}
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                      placeholder="e.g., 8.67"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Completion Status */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center space-x-3">
            {completionStatus.isComplete ? (
              <>
                <Check className="w-5 h-5 text-green-400" />
                <span className="text-green-400 font-medium">Air handler configuration complete</span>
              </>
            ) : (
              <>
                <Info className="w-5 h-5 text-cyan-400" />
                <span className="text-cyan-400 font-medium">
                  Configuration in progress ({completionStatus.percentage}% complete) - you can continue anytime
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            className="flex items-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{currentAirHandlerIndex === 0 ? 'Back' : 'Previous Air Handler'}</span>
          </button>

          <button
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 rounded-lg text-cyan-400 font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#06b6d4_1f] hover:shadow-[inset_0_-6px_12px_#06b6d4_2f]"
          >
            <span>
              {currentAirHandlerIndex === detectedAirHandlers.length - 1 ? 'Continue Setup' : 'Next Air Handler'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AirHandlerConfigurationScreen;