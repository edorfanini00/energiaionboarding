import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Droplets, Thermometer, Gauge, Settings, Zap, Activity, AlertCircle, Check, Info } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const BoilerConfigurationScreen = ({ onComplete, onBack, formData, detectedBoilers }) => {
  const [boilerConfigs, setBoilerConfigs] = useState({});
  const [currentBoilerIndex, setCurrentBoilerIndex] = useState(0);

  // Initialize boiler config for current boiler if not exists
  const getCurrentBoilerConfig = () => {
    const currentBoiler = detectedBoilers[currentBoilerIndex];
    if (!currentBoiler) return {};
    
    return boilerConfigs[currentBoiler.id] || {
      servingType: '', // 'air_handler_vav', 'vav_only', 'ahu_only'
      flowSensorPresent: false,
      selectedFlowSensors: [], // Changed to array for multiple selection
      flowFormula: {
        numPumpsOn: '',
        pumpSpeedPercentage: '',
        designFlowRate: ''
      },
      heatingRate: '',
      coolingRate: '',
      reheatWaterSetpoint: '',
      coolingConnectionCoefficient: '',
      waterCapacityTank: '',
      tankLength: '',
      tankRadius: '',
      insulationConductivity: '',
      insulationThickness: '',
      pumpPowerPresent: false,
      waterPumpDifferentialHead: '',
      waterPumpEfficiency: ''
    };
  };

  const updateBoilerConfig = (updates) => {
    const currentBoiler = detectedBoilers[currentBoilerIndex];
    if (!currentBoiler) return;
    
    setBoilerConfigs(prev => ({
      ...prev,
      [currentBoiler.id]: {
        ...getCurrentBoilerConfig(),
        ...updates
      }
    }));
  };

  const handleNext = () => {
    if (currentBoilerIndex < detectedBoilers.length - 1) {
      setCurrentBoilerIndex(currentBoilerIndex + 1);
    } else {
      // All boilers configured, proceed to next step
      onComplete({ boilerConfigs });
    }
  };

  const handlePrevious = () => {
    if (currentBoilerIndex > 0) {
      setCurrentBoilerIndex(currentBoilerIndex - 1);
    } else {
      onBack();
    }
  };

  // REMOVED: All validation logic - now always returns true
  const isCurrentBoilerValid = () => {
    return true; // Always allow continuation
  };

  const getCompletionStatus = () => {
    const config = getCurrentBoilerConfig();
    
    // Count filled fields for progress indication
    let filledFields = 0;
    let totalFields = 0;
    
    // Basic fields
    if (config.servingType) filledFields++;
    totalFields++;
    
    if (config.heatingRate) filledFields++;
    totalFields++;
    
    if (config.coolingRate) filledFields++;
    totalFields++;
    
    // Water system fields
    if (config.reheatWaterSetpoint) filledFields++;
    totalFields++;
    
    if (config.coolingConnectionCoefficient) filledFields++;
    totalFields++;
    
    if (config.waterCapacityTank) filledFields++;
    totalFields++;
    
    if (config.tankLength) filledFields++;
    totalFields++;
    
    if (config.tankRadius) filledFields++;
    totalFields++;
    
    // Insulation fields
    if (config.insulationConductivity) filledFields++;
    totalFields++;
    
    if (config.insulationThickness) filledFields++;
    totalFields++;
    
    // Flow sensor fields (conditional) - inverted logic
    if (!config.flowSensorPresent) {
      // Manual formula inputs when sensor NOT present
      if (config.flowFormula?.numPumpsOn) filledFields++;
      totalFields++;
      if (config.flowFormula?.pumpSpeedPercentage) filledFields++;
      totalFields++;
      if (config.flowFormula?.designFlowRate) filledFields++;
      totalFields++;
    } else {
      // Sensor selection when present
      if (config.selectedFlowSensors && config.selectedFlowSensors.length > 0) filledFields++;
      totalFields++;
    }
    
    // Pump fields (conditional) - inverted logic
    if (!config.pumpPowerPresent) {
      if (config.waterPumpDifferentialHead) filledFields++;
      totalFields++;
      if (config.waterPumpEfficiency) filledFields++;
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

  const currentBoiler = detectedBoilers[currentBoilerIndex];
  const config = getCurrentBoilerConfig();
  const completionStatus = getCompletionStatus();

  // Mock flow sensors - in real implementation, these would come from BACnet discovery
  const availableFlowSensors = [
    { id: 'FS-001', name: 'Flow Sensor 1 - Supply Line', location: 'Main Supply' },
    { id: 'FS-002', name: 'Flow Sensor 2 - Return Line', location: 'Main Return' },
    { id: 'FS-003', name: 'Flow Sensor 3 - Branch A', location: 'Zone A Supply' },
    { id: 'FS-004', name: 'Flow Sensor 4 - Branch B', location: 'Zone B Supply' }
  ];

  if (!currentBoiler) {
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
              Boiler {currentBoilerIndex + 1} of {detectedBoilers.length}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-orange-500 h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentBoilerIndex + 1) / detectedBoilers.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-orange-500/20 border border-orange-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Flame className="w-12 h-12 text-orange-400" />
            </div>
            <div className="absolute -inset-2 bg-orange-500/10 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Boiler Configuration</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure {currentBoiler.name} serving configuration and parameters</p>
          <p className="text-white/40 font-light text-sm mt-2">All fields are optional - you can continue without filling everything</p>
        </div>

        {/* Boiler Info Card */}
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <h3 className="text-white font-medium text-lg">{currentBoiler.name}</h3>
                <p className="text-orange-300 text-sm">{currentBoiler.location} • {currentBoiler.type}</p>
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
                className="bg-orange-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionStatus.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Serving Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">What is this boiler serving?</h3>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                value: 'air_handler_vav',
                label: 'Air Handler & VAV',
                description: 'Serving both air handling units and VAV boxes',
                icon: Activity,
                color: 'blue'
              },
              {
                value: 'vav_only',
                label: 'VAV Only',
                description: 'Serving only VAV boxes',
                icon: Settings,
                color: 'cyan'
              },
              {
                value: 'ahu_only',
                label: 'AHU Only',
                description: 'Serving only air handling units',
                icon: Zap,
                color: 'green'
              }
            ].map((option) => {
              const isSelected = config.servingType === option.value;
              const IconComponent = option.icon;
              
              return (
                <div
                  key={option.value}
                  onClick={() => updateBoilerConfig({ servingType: option.value })}
                  className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    isSelected
                      ? option.color === 'blue'
                        ? 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/20'
                        : option.color === 'cyan'
                        ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                        : 'bg-green-500/10 border-green-500/40 shadow-lg shadow-green-500/20'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  {/* Selection indicator */}
                  <div className="absolute top-4 right-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? option.color === 'blue'
                          ? 'border-blue-400 bg-blue-400'
                          : option.color === 'cyan'
                          ? 'border-cyan-400 bg-cyan-400'
                          : 'border-green-400 bg-green-400'
                        : 'border-white/30'
                    }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-all duration-300 ${
                    isSelected
                      ? option.color === 'blue'
                        ? 'bg-blue-500/20'
                        : option.color === 'cyan'
                        ? 'bg-cyan-500/20'
                        : 'bg-green-500/20'
                      : 'bg-white/10'
                  }`}>
                    <IconComponent className={`w-6 h-6 transition-colors duration-300 ${
                      isSelected
                        ? option.color === 'blue'
                          ? 'text-blue-400'
                          : option.color === 'cyan'
                          ? 'text-cyan-400'
                          : 'text-green-400'
                        : 'text-white/60'
                    }`} />
                  </div>

                  {/* Content */}
                  <h4 className={`text-lg font-medium mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-white/80'
                  }`}>
                    {option.label}
                  </h4>
                  
                  <p className={`text-sm font-light transition-colors duration-300 ${
                    isSelected ? 'text-white/80' : 'text-white/60'
                  }`}>
                    {option.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Flow Sensor Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Flow Sensor Configuration</h3>

          {/* Flow Sensor Present Toggle */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <span className="text-white/70 font-medium">Flow sensor present?</span>
              <label className="relative cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.flowSensorPresent}
                  onChange={(e) => updateBoilerConfig({
                    flowSensorPresent: e.target.checked,
                    selectedFlowSensors: [],
                    flowFormula: {
                      numPumpsOn: '',
                      pumpSpeedPercentage: '',
                      designFlowRate: ''
                    }
                  })}
                  className="sr-only"
                />
                <div className={`w-16 h-8 rounded-full transition-all duration-300 shadow-inner ${
                  config.flowSensorPresent
                    ? 'bg-blue-500 shadow-blue-500/30'
                    : 'bg-white/20 shadow-white/10'
                }`}>
                  <div className={`w-7 h-7 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                    config.flowSensorPresent ? 'translate-x-8' : 'translate-x-0.5'
                  } translate-y-0.5 flex items-center justify-center`}>
                    {config.flowSensorPresent && <Check className="w-4 h-4 text-blue-500" />}
                  </div>
                </div>
              </label>
            </div>

            {/* Informational Note */}
            <div className="flex items-start space-x-2 text-white/50 text-xs max-w-md mx-auto">
              <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="font-light">
                {config.flowSensorPresent
                  ? 'Flow sensors detected on BACnet. Select one or more sensors - multiple selections will be added together.'
                  : 'No flow sensor detected. Enter manual formula parameters to calculate flow rate.'
                }
              </p>
            </div>
          </div>

          {/* Manual Flow Formula - Show when NOT present */}
          {!config.flowSensorPresent && (
            <div className="max-w-3xl mx-auto">
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">Use Flow Formula</h4>
                <p className="text-white/60 text-sm mb-6">Calculate flow using pump parameters instead of direct sensor reading</p>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Number of Pumps On
                    </label>
                    <input
                      type="number"
                      value={config.flowFormula?.numPumpsOn || ''}
                      onChange={(e) => updateBoilerConfig({
                        flowFormula: { ...config.flowFormula, numPumpsOn: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                      placeholder="e.g., 2"
                    />
                  </div>
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Pump Speed Percentage (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={config.flowFormula?.pumpSpeedPercentage || ''}
                      onChange={(e) => updateBoilerConfig({
                        flowFormula: { ...config.flowFormula, pumpSpeedPercentage: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                      placeholder="e.g., 75"
                    />
                  </div>
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Design Flow Rate (GPM)
                    </label>
                    <input
                      type="number"
                      value={config.flowFormula?.designFlowRate || ''}
                      onChange={(e) => updateBoilerConfig({
                        flowFormula: { ...config.flowFormula, designFlowRate: e.target.value }
                      })}
                      className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                      placeholder="e.g., 500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Flow Sensor Selection - Show when present (multiple selection) */}
          {config.flowSensorPresent && (
            <div className="max-w-3xl mx-auto">
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">Select Flow Sensor</h4>
                <div className="space-y-3">
                  {availableFlowSensors.map((sensor) => {
                    const isSelected = config.selectedFlowSensors?.includes(sensor.id);

                    return (
                      <label
                        key={sensor.id}
                        className={`flex items-center space-x-3 p-4 rounded-lg cursor-pointer transition-all duration-300 border ${
                          isSelected
                            ? 'bg-blue-500/10 border-blue-500/40'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            const currentSelections = config.selectedFlowSensors || [];
                            const newSelections = e.target.checked
                              ? [...currentSelections, sensor.id]
                              : currentSelections.filter(id => id !== sensor.id);
                            updateBoilerConfig({ selectedFlowSensors: newSelections });
                          }}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-300 ${
                          isSelected
                            ? 'border-blue-400 bg-blue-400'
                            : 'border-white/30'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <div className="flex-1">
                          <div className="text-white font-medium">{sensor.name}</div>
                          <div className="text-white/60 text-sm">{sensor.location}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Heating and Cooling Rates */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Heating & Cooling Rates</h3>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Heating Rate (BTU/hr)
              </label>
              <div className="relative">
                <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-red-400" />
                <input
                  type="number"
                  value={config.heatingRate}
                  onChange={(e) => updateBoilerConfig({ heatingRate: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-red-400/50"
                  placeholder="e.g., 1000000"
                />
              </div>
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Cooling Rate (BTU/hr)
              </label>
              <div className="relative">
                <Droplets className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-400" />
                <input
                  type="number"
                  value={config.coolingRate}
                  onChange={(e) => updateBoilerConfig({ coolingRate: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 800000"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Water System Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Water System Configuration</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Reheat Water Setpoint (°F)
              </label>
              <input
                type="number"
                value={config.reheatWaterSetpoint}
                onChange={(e) => updateBoilerConfig({ reheatWaterSetpoint: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                placeholder="e.g., 180"
              />
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Cooling Connection Coefficient
              </label>
              <input
                type="number"
                step="0.01"
                value={config.coolingConnectionCoefficient}
                onChange={(e) => updateBoilerConfig({ coolingConnectionCoefficient: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                placeholder="e.g., 0.85"
              />
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Water Capacity of Tank (gallons)
              </label>
              <input
                type="number"
                value={config.waterCapacityTank}
                onChange={(e) => updateBoilerConfig({ waterCapacityTank: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                placeholder="e.g., 500"
              />
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Tank Length (ft)
              </label>
              <input
                type="number"
                step="0.1"
                value={config.tankLength}
                onChange={(e) => updateBoilerConfig({ tankLength: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                placeholder="e.g., 8.0"
              />
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Tank Radius (ft)
              </label>
              <input
                type="number"
                step="0.1"
                value={config.tankRadius}
                onChange={(e) => updateBoilerConfig({ tankRadius: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                placeholder="e.g., 2.5"
              />
            </div>
          </div>
        </div>

        {/* Insulation Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Insulation Properties</h3>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Insulation Conductivity (BTU/hr·ft·°F)
              </label>
              <input
                type="number"
                step="0.001"
                value={config.insulationConductivity}
                onChange={(e) => updateBoilerConfig({ insulationConductivity: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-green-400/50"
                placeholder="e.g., 0.025"
              />
            </div>
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Insulation Thickness (inches)
              </label>
              <input
                type="number"
                step="0.1"
                value={config.insulationThickness}
                onChange={(e) => updateBoilerConfig({ insulationThickness: e.target.value })}
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-green-400/50"
                placeholder="e.g., 2.0"
              />
            </div>
          </div>
        </div>

        {/* Pump Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Water Pump Configuration</h3>

          {/* Pump Power Present Toggle */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <span className="text-white/70 font-medium">Pump power data present?</span>
              <label className="relative cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.pumpPowerPresent}
                  onChange={(e) => updateBoilerConfig({
                    pumpPowerPresent: e.target.checked,
                    waterPumpDifferentialHead: '',
                    waterPumpEfficiency: ''
                  })}
                  className="sr-only"
                />
                <div className={`w-16 h-8 rounded-full transition-all duration-300 shadow-inner ${
                  config.pumpPowerPresent
                    ? 'bg-purple-500 shadow-purple-500/30'
                    : 'bg-white/20 shadow-white/10'
                }`}>
                  <div className={`w-7 h-7 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                    config.pumpPowerPresent ? 'translate-x-8' : 'translate-x-0.5'
                  } translate-y-0.5 flex items-center justify-center`}>
                    {config.pumpPowerPresent && <Check className="w-4 h-4 text-purple-500" />}
                  </div>
                </div>
              </label>
            </div>

            {/* Informational Note */}
            <div className="flex items-start space-x-2 text-white/50 text-xs max-w-md mx-auto">
              <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p className="font-light">
                If enabled, pump data is available from BACnet. If disabled, manual configuration is required below.
              </p>
            </div>
          </div>

          {/* Pump Parameters - Show when NOT present (inverted logic) */}
          {!config.pumpPowerPresent && (
            <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <div>
                <label className="block text-white/80 font-light mb-2 text-sm">
                  Water Pump Differential Head (ft)
                </label>
                <div className="relative">
                  <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-purple-400" />
                  <input
                    type="number"
                    step="0.1"
                    value={config.waterPumpDifferentialHead}
                    onChange={(e) => updateBoilerConfig({ waterPumpDifferentialHead: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-purple-400/50"
                    placeholder="e.g., 50.0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-white/80 font-light mb-2 text-sm">
                  Water Pump Efficiency (%)
                </label>
                <div className="relative">
                  <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-purple-400" />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={config.waterPumpEfficiency}
                    onChange={(e) => updateBoilerConfig({ waterPumpEfficiency: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-purple-400/50"
                    placeholder="e.g., 85.0"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Completion Status */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center space-x-3">
            {completionStatus.isComplete ? (
              <>
                <Check className="w-5 h-5 text-green-400" />
                <span className="text-green-400 font-medium">Boiler configuration complete</span>
              </>
            ) : (
              <>
                <Info className="w-5 h-5 text-blue-400" />
                <span className="text-blue-400 font-medium">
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
            <span>{currentBoilerIndex === 0 ? 'Back' : 'Previous Boiler'}</span>
          </button>

          <button
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 rounded-lg text-orange-400 font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#f97316_1f] hover:shadow-[inset_0_-6px_12px_#f97316_2f]"
          >
            <span>
              {currentBoilerIndex === detectedBoilers.length - 1 ? 'Continue Setup' : 'Next Boiler'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BoilerConfigurationScreen;