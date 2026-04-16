import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Thermometer, Gauge, Settings, Zap, Activity, AlertCircle, Check, Info, Snowflake } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const ChillerConfigurationScreen = ({ onComplete, onBack, formData, detectedChillers }) => {
  const [chillerConfigs, setChillerConfigs] = useState({});
  const [currentChillerIndex, setCurrentChillerIndex] = useState(0);

  // Initialize chiller config for current chiller if not exists
  const getCurrentChillerConfig = () => {
    const currentChiller = detectedChillers[currentChillerIndex];
    if (!currentChiller) return {};
    
    return chillerConfigs[currentChiller.id] || {
      // Required fields from the image
      chilledWaterSetpoint: '', // °C or K (from BACnet in real time)
      coolingCapacity: '', // kW or estimate from specs
      cop: '', // Coefficient of Performance
      pumpEfficiency: '', // 0 to 1
      towerFanPower: '', // W

      // Chilled Water Pump Configuration
      chilledWaterPumpPowerAvailable: false,
      chilledWaterPumpSpeedAvailable: false,
      chilledWaterPumpMaxPower: '',
      chilledWaterPumpEfficiency: '',
      chilledWaterPumpHead: '', // m
      chilledWaterFlowSensors: [], // Selected sensors for chilled water flow
      chilledWaterFlowSensorSelection: 'single', // 'single' or 'multiple'

      // Condenser Water Pump Configuration
      condenserWaterPumpPowerAvailable: false,
      condenserWaterPumpSpeedAvailable: false,
      condenserWaterPumpMaxPower: '',
      condenserWaterPumpEfficiency: '',
      condenserWaterPumpHead: '', // m
      condenserWaterFlowSensors: [], // Selected sensors for condenser water flow
      condenserWaterFlowSensorSelection: 'single', // 'single' or 'multiple'

      modeConfig: 'VFD', // "VFD", "2 Speed", or "Constant"
      loadThreshold: '', // only required if mode = "2 Speed"
      fanSpeedSensor: false, // only required if mode = "VFD" - should be a bacnet point

      // Additional configuration options
      enableOptimization: true,
      maintenanceMode: false
    };
  };

  const updateChillerConfig = (updates) => {
    const currentChiller = detectedChillers[currentChillerIndex];
    if (!currentChiller) return;
    
    setChillerConfigs(prev => ({
      ...prev,
      [currentChiller.id]: {
        ...getCurrentChillerConfig(),
        ...updates
      }
    }));
  };

  const handleNext = () => {
    if (currentChillerIndex < detectedChillers.length - 1) {
      setCurrentChillerIndex(currentChillerIndex + 1);
    } else {
      // All chillers configured, proceed to next step
      onComplete({ chillerConfigs });
    }
  };

  const handlePrevious = () => {
    if (currentChillerIndex > 0) {
      setCurrentChillerIndex(currentChillerIndex - 1);
    } else {
      onBack();
    }
  };

  // Always allow continuation - no validation required
  const isCurrentChillerValid = () => {
    return true;
  };

  const getCompletionStatus = () => {
    const config = getCurrentChillerConfig();
    
    // Count filled fields for progress indication
    let filledFields = 0;
    let totalFields = 0;
    
    // Basic required fields
    if (config.chilledWaterSetpoint) filledFields++;
    totalFields++;
    
    if (config.coolingCapacity) filledFields++;
    totalFields++;
    
    if (config.cop) filledFields++;
    totalFields++;
    
    if (config.chilledWaterPumpHead) filledFields++;
    totalFields++;
    
    if (config.condenserWaterPumpHead) filledFields++;
    totalFields++;
    
    if (config.pumpEfficiency) filledFields++;
    totalFields++;
    
    // Chilled Water Pump fields (conditional based on availability)
    if (config.chilledWaterPumpPowerAvailable) {
      // No additional fields needed when power is directly available
    } else if (config.chilledWaterPumpSpeedAvailable) {
      if (config.chilledWaterPumpMaxPower) filledFields++;
      totalFields++;
    } else {
      // When neither power nor speed available
      if (config.chilledWaterPumpEfficiency) filledFields++;
      totalFields++;
      if (config.chilledWaterPumpHead) filledFields++;
      totalFields++;
      if (config.chilledWaterFlowSensors.length > 0) filledFields++;
      totalFields++;
    }
    
    // Condenser Water Pump fields (conditional based on availability)
    if (config.condenserWaterPumpPowerAvailable) {
      // No additional fields needed when power is directly available
    } else if (config.condenserWaterPumpSpeedAvailable) {
      if (config.condenserWaterPumpMaxPower) filledFields++;
      totalFields++;
    } else {
      // When neither power nor speed available
      if (config.condenserWaterPumpEfficiency) filledFields++;
      totalFields++;
      if (config.condenserWaterPumpHead) filledFields++;
      totalFields++;
      if (config.condenserWaterFlowSensors.length > 0) filledFields++;
      totalFields++;
    }
    
    if (config.towerFanPower) filledFields++;
    totalFields++;
    
    if (config.modeConfig) filledFields++;
    totalFields++;
    
    // Conditional fields based on mode
    if (config.modeConfig === '2 Speed') {
      if (config.loadThreshold) filledFields++;
      totalFields++;
    }
    
    if (config.modeConfig === 'VFD') {
      // Fan speed sensor is boolean, so count as filled if set
      filledFields++;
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

  const currentChiller = detectedChillers[currentChillerIndex];
  const config = getCurrentChillerConfig();
  const completionStatus = getCompletionStatus();
  
  // Mock flow sensors - in real implementation, these would come from BACnet discovery
  const availableFlowSensors = [
    { id: 'CWS-001', name: 'Chilled Water Supply Flow', location: 'Main Chilled Water Supply', type: 'chilled' },
    { id: 'CWR-001', name: 'Chilled Water Return Flow', location: 'Main Chilled Water Return', type: 'chilled' },
    { id: 'CWS-002', name: 'Chilled Water Flow - Branch A', location: 'Zone A Supply', type: 'chilled' },
    { id: 'CWS-003', name: 'Chilled Water Flow - Branch B', location: 'Zone B Supply', type: 'chilled' },
    { id: 'CDW-001', name: 'Condenser Water Supply Flow', location: 'Condenser Water Supply', type: 'condenser' },
    { id: 'CDW-002', name: 'Condenser Water Return Flow', location: 'Condenser Water Return', type: 'condenser' },
    { id: 'CDW-003', name: 'Cooling Tower Flow', location: 'Cooling Tower Circuit', type: 'condenser' }
  ];
  
  const getFlowSensorsForType = (type) => {
    return availableFlowSensors.filter(sensor => sensor.type === type);
  };
  
  const handleFlowSensorToggle = (sensorId, pumpType) => {
    const configKey = `${pumpType}WaterFlowSensors`;
    const currentSensors = config[configKey] || [];
    
    const updatedSensors = currentSensors.includes(sensorId)
      ? currentSensors.filter(id => id !== sensorId)
      : [...currentSensors, sensorId];
    
    updateChillerConfig({ [configKey]: updatedSensors });
  };

  if (!currentChiller) {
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
              Chiller {currentChillerIndex + 1} of {detectedChillers.length}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-blue-500 h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentChillerIndex + 1) / detectedChillers.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-blue-500/20 border border-blue-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Snowflake className="w-12 h-12 text-blue-400" />
            </div>
            <div className="absolute -inset-2 bg-blue-500/10 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Chiller Configuration</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure {currentChiller.name} parameters and cooling system settings</p>
          <p className="text-white/40 font-light text-sm mt-2">All fields are optional - you can continue without filling everything</p>
        </div>

        {/* Chiller Info Card */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Snowflake className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-medium text-lg">{currentChiller.name}</h3>
                <p className="text-blue-300 text-sm">{currentChiller.location} • {currentChiller.type}</p>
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
                className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionStatus.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Basic Chiller Parameters */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Basic Chiller Parameters</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Chilled Water Setpoint (°C or K)
              </label>
              <div className="relative">
                <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-400" />
                <input
                  type="number"
                  step="0.1"
                  value={config.chilledWaterSetpoint}
                  onChange={(e) => updateChillerConfig({ chilledWaterSetpoint: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 7.0"
                />
              </div>
              <div className="text-white/40 text-xs mt-1">From BACnet in real time</div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Cooling Capacity (kW)
              </label>
              <div className="relative">
                <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-cyan-400" />
                <input
                  type="number"
                  value={config.coolingCapacity}
                  onChange={(e) => updateChillerConfig({ coolingCapacity: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 500"
                />
              </div>
              <div className="text-white/40 text-xs mt-1">Or estimate from specs</div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                COP (Coefficient of Performance)
              </label>
              <div className="relative">
                <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-400" />
                <input
                  type="number"
                  step="0.1"
                  value={config.cop}
                  onChange={(e) => updateChillerConfig({ cop: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 5.5"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pump Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Basic Pump Parameters</h3>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Chilled Water Pump Head (m)
              </label>
              <div className="relative">
                <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-400" />
                <input
                  type="number"
                  step="0.1"
                  value={config.chilledWaterPumpHead}
                  onChange={(e) => updateChillerConfig({ chilledWaterPumpHead: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 30.0"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Condenser Water Pump Head (m)
              </label>
              <div className="relative">
                <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                <input
                  type="number"
                  step="0.1"
                  value={config.condenserWaterPumpHead}
                  onChange={(e) => updateChillerConfig({ condenserWaterPumpHead: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 25.0"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Pump Efficiency (0 to 1)
              </label>
              <div className="relative">
                <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={config.pumpEfficiency}
                  onChange={(e) => updateChillerConfig({ pumpEfficiency: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 0.85"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Chilled Water Pump Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Chilled Water Pump Configuration</h3>
          
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Pump Power Available */}
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Chilled Water Pump Power from BACnet</h4>
                  <p className="text-white/60 text-sm">Direct pump power measurement available</p>
                </div>
                <label className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.chilledWaterPumpPowerAvailable}
                    onChange={(e) => updateChillerConfig({ 
                      chilledWaterPumpPowerAvailable: e.target.checked,
                      chilledWaterPumpSpeedAvailable: e.target.checked ? false : config.chilledWaterPumpSpeedAvailable
                    })}
                    className="sr-only"
                  />
                  <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                    config.chilledWaterPumpPowerAvailable ? 'bg-blue-500' : 'bg-white/20'
                  }`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                      config.chilledWaterPumpPowerAvailable ? 'translate-x-6' : 'translate-x-0.5'
                    } translate-y-0.5`}></div>
                  </div>
                </label>
              </div>
              
              {config.chilledWaterPumpPowerAvailable && (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/40 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 font-medium">Chilled Water Pump Power Detected</span>
                  </div>
                  <p className="text-white/80 text-sm mt-1">
                    Using direct pump power measurement from BACnet - no additional configuration needed
                  </p>
                </div>
              )}
            </div>

            {/* Pump Speed Available (only if power not available) */}
            {!config.chilledWaterPumpPowerAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Chilled Water Pump Speed from BACnet</h4>
                    <p className="text-white/60 text-sm">Variable speed drive percentage available</p>
                  </div>
                  <label className="relative cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.chilledWaterPumpSpeedAvailable}
                      onChange={(e) => updateChillerConfig({ chilledWaterPumpSpeedAvailable: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                      config.chilledWaterPumpSpeedAvailable ? 'bg-blue-500' : 'bg-white/20'
                    }`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                        config.chilledWaterPumpSpeedAvailable ? 'translate-x-6' : 'translate-x-0.5'
                      } translate-y-0.5`}></div>
                    </div>
                  </label>
                </div>

                {config.chilledWaterPumpSpeedAvailable && (
                  <div className="mt-4 space-y-4">
                    <div className="p-4 bg-blue-500/20 border border-blue-500/40 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Check className="w-5 h-5 text-blue-400" />
                        <span className="text-blue-400 font-medium">Chilled Water Pump Speed Detected</span>
                      </div>
                      <p className="text-white/80 text-sm">
                        Using pump speed percentage from BACnet for energy calculations
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-white/80 font-light mb-2 text-sm">
                        Maximum Chilled Water Pump Power (W) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={config.chilledWaterPumpMaxPower}
                        onChange={(e) => updateChillerConfig({ chilledWaterPumpMaxPower: e.target.value })}
                        className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                        placeholder="e.g., 15000"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Manual Configuration (when neither power nor speed available) */}
            {!config.chilledWaterPumpPowerAvailable && !config.chilledWaterPumpSpeedAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-6">
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                  <h4 className="text-white font-medium">Manual Chilled Water Pump Configuration</h4>
                </div>
                <p className="text-white/60 text-sm mb-6">
                  No pump data available from BACnet. Please provide pump efficiency and select flow sensors.
                </p>
                
                <div className="space-y-6">
                  {/* Pump Efficiency */}
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Chilled Water Pump Efficiency (0-1)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={config.chilledWaterPumpEfficiency}
                      onChange={(e) => updateChillerConfig({ chilledWaterPumpEfficiency: e.target.value })}
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                      placeholder="e.g., 0.85"
                    />
                  </div>

                  {/* Pump Head */}
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Chilled Water Pump Head (m)
                    </label>
                    <div className="relative">
                      <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-400" />
                      <input
                        type="number"
                        step="0.1"
                        value={config.chilledWaterPumpHead}
                        onChange={(e) => updateChillerConfig({ chilledWaterPumpHead: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                        placeholder="e.g., 30.0"
                      />
                    </div>
                  </div>

                  {/* Flow Sensor Selection */}
                  <div>
                    <h5 className="text-white/80 font-medium mb-4">Chilled Water Flow Sensors</h5>
                    <p className="text-white/60 text-sm mb-4">
                      Select which BACnet sensors should be used for chilled water flow measurement:
                    </p>
                    
                    <div className="space-y-3">
                      {getFlowSensorsForType('chilled').map((sensor) => (
                        <label
                          key={sensor.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-300 border ${
                            config.chilledWaterFlowSensors?.includes(sensor.id)
                              ? 'bg-blue-500/10 border-blue-500/40'
                              : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={config.chilledWaterFlowSensors?.includes(sensor.id) || false}
                            onChange={() => handleFlowSensorToggle(sensor.id, 'chilled')}
                            className="sr-only"
                          />
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                            config.chilledWaterFlowSensors?.includes(sensor.id)
                              ? 'border-blue-400 bg-blue-400'
                              : 'border-white/30'
                          }`}>
                            {config.chilledWaterFlowSensors?.includes(sensor.id) && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-white font-medium text-sm">{sensor.name}</div>
                            <div className="text-white/60 text-xs">{sensor.location}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                    
                    {config.chilledWaterFlowSensors?.length > 1 && (
                      <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                        <p className="text-blue-300 text-sm">
                          <strong>Multiple sensors selected:</strong> Should I sum these for total flow?
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Condenser Water Pump Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Condenser Water Pump Configuration</h3>
          
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Pump Power Available */}
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Condenser Water Pump Power from BACnet</h4>
                  <p className="text-white/60 text-sm">Direct pump power measurement available</p>
                </div>
                <label className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.condenserWaterPumpPowerAvailable}
                    onChange={(e) => updateChillerConfig({ 
                      condenserWaterPumpPowerAvailable: e.target.checked,
                      condenserWaterPumpSpeedAvailable: e.target.checked ? false : config.condenserWaterPumpSpeedAvailable
                    })}
                    className="sr-only"
                  />
                  <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                    config.condenserWaterPumpPowerAvailable ? 'bg-orange-500' : 'bg-white/20'
                  }`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                      config.condenserWaterPumpPowerAvailable ? 'translate-x-6' : 'translate-x-0.5'
                    } translate-y-0.5`}></div>
                  </div>
                </label>
              </div>
              
              {config.condenserWaterPumpPowerAvailable && (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/40 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 font-medium">Condenser Water Pump Power Detected</span>
                  </div>
                  <p className="text-white/80 text-sm mt-1">
                    Using direct pump power measurement from BACnet - no additional configuration needed
                  </p>
                </div>
              )}
            </div>

            {/* Pump Speed Available (only if power not available) */}
            {!config.condenserWaterPumpPowerAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium">Condenser Water Pump Speed from BACnet</h4>
                    <p className="text-white/60 text-sm">Variable speed drive percentage available</p>
                  </div>
                  <label className="relative cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.condenserWaterPumpSpeedAvailable}
                      onChange={(e) => updateChillerConfig({ condenserWaterPumpSpeedAvailable: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                      config.condenserWaterPumpSpeedAvailable ? 'bg-orange-500' : 'bg-white/20'
                    }`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                        config.condenserWaterPumpSpeedAvailable ? 'translate-x-6' : 'translate-x-0.5'
                      } translate-y-0.5`}></div>
                    </div>
                  </label>
                </div>

                {config.condenserWaterPumpSpeedAvailable && (
                  <div className="mt-4 space-y-4">
                    <div className="p-4 bg-orange-500/20 border border-orange-500/40 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Check className="w-5 h-5 text-orange-400" />
                        <span className="text-orange-400 font-medium">Condenser Water Pump Speed Detected</span>
                      </div>
                      <p className="text-white/80 text-sm">
                        Using pump speed percentage from BACnet for energy calculations
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-white/80 font-light mb-2 text-sm">
                        Maximum Condenser Water Pump Power (W) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="number"
                        value={config.condenserWaterPumpMaxPower}
                        onChange={(e) => updateChillerConfig({ condenserWaterPumpMaxPower: e.target.value })}
                        className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                        placeholder="e.g., 12000"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Manual Configuration (when neither power nor speed available) */}
            {!config.condenserWaterPumpPowerAvailable && !config.condenserWaterPumpSpeedAvailable && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-6">
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                  <h4 className="text-white font-medium">Manual Condenser Water Pump Configuration</h4>
                </div>
                <p className="text-white/60 text-sm mb-6">
                  No pump data available from BACnet. Please provide pump efficiency and select flow sensors.
                </p>
                
                <div className="space-y-6">
                  {/* Pump Efficiency */}
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Condenser Water Pump Efficiency (0-1)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={config.condenserWaterPumpEfficiency}
                      onChange={(e) => updateChillerConfig({ condenserWaterPumpEfficiency: e.target.value })}
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                      placeholder="e.g., 0.80"
                    />
                  </div>

                  {/* Pump Head */}
                  <div>
                    <label className="block text-white/80 font-light mb-2 text-sm">
                      Condenser Water Pump Head (m)
                    </label>
                    <div className="relative">
                      <Gauge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                      <input
                        type="number"
                        step="0.1"
                        value={config.condenserWaterPumpHead}
                        onChange={(e) => updateChillerConfig({ condenserWaterPumpHead: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                        placeholder="e.g., 25.0"
                      />
                    </div>
                  </div>

                  {/* Flow Sensor Selection */}
                  <div>
                    <h5 className="text-white/80 font-medium mb-4">Condenser Water Flow Sensors</h5>
                    <p className="text-white/60 text-sm mb-4">
                      Select which BACnet sensors should be used for condenser water flow measurement:
                    </p>
                    
                    <div className="space-y-3">
                      {getFlowSensorsForType('condenser').map((sensor) => (
                        <label
                          key={sensor.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-300 border ${
                            config.condenserWaterFlowSensors?.includes(sensor.id)
                              ? 'bg-orange-500/10 border-orange-500/40'
                              : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={config.condenserWaterFlowSensors?.includes(sensor.id) || false}
                            onChange={() => handleFlowSensorToggle(sensor.id, 'condenser')}
                            className="sr-only"
                          />
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                            config.condenserWaterFlowSensors?.includes(sensor.id)
                              ? 'border-orange-400 bg-orange-400'
                              : 'border-white/30'
                          }`}>
                            {config.condenserWaterFlowSensors?.includes(sensor.id) && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-white font-medium text-sm">{sensor.name}</div>
                            <div className="text-white/60 text-xs">{sensor.location}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                    
                    {config.condenserWaterFlowSensors?.length > 1 && (
                      <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                        <p className="text-orange-300 text-sm">
                          <strong>Multiple sensors selected:</strong> Should I sum these for total flow?
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cooling Tower Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Cooling Tower Configuration</h3>
          
          <div className="max-w-md mx-auto">
            <div>
              <label className="block text-white/80 font-light mb-2 text-sm">
                Tower Fan Power (W)
              </label>
              <div className="relative">
                <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-purple-400" />
                <input
                  type="number"
                  value={config.towerFanPower}
                  onChange={(e) => updateChillerConfig({ towerFanPower: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                  placeholder="e.g., 7500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mode Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Fan Control Mode Configuration</h3>
          
          <div className="max-w-3xl mx-auto">
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              {[
                { value: 'VFD', label: 'VFD', description: 'Variable Frequency Drive' },
                { value: '2 Speed', label: '2 Speed', description: 'Two-speed fan control' },
                { value: 'Constant', label: 'Constant', description: 'Constant speed operation' }
              ].map((mode) => (
                <label
                  key={mode.value}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-300 border text-center ${
                    config.modeConfig === mode.value
                      ? 'bg-blue-500/10 border-blue-500/40'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="modeConfig"
                    value={mode.value}
                    checked={config.modeConfig === mode.value}
                    onChange={(e) => updateChillerConfig({ modeConfig: e.target.value })}
                    className="sr-only"
                  />
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                    config.modeConfig === mode.value ? 'bg-blue-500/20' : 'bg-white/10'
                  }`}>
                    <Settings className={`w-4 h-4 ${
                      config.modeConfig === mode.value ? 'text-blue-400' : 'text-white/60'
                    }`} />
                  </div>
                  <div className={`font-medium mb-1 ${
                    config.modeConfig === mode.value ? 'text-white' : 'text-white/80'
                  }`}>
                    {mode.label}
                  </div>
                  <div className={`text-xs font-light ${
                    config.modeConfig === mode.value ? 'text-white/80' : 'text-white/60'
                  }`}>
                    {mode.description}
                  </div>
                </label>
              ))}
            </div>

            {/* Conditional Fields Based on Mode */}
            {config.modeConfig === '2 Speed' && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">2 Speed Configuration</h4>
                <div>
                  <label className="block text-white/80 font-light mb-2 text-sm">
                    Load Threshold (%)
                  </label>
                  <div className="text-white/60 text-xs mb-2">
                    Determines at what load the speed changes from 50% to 100% or vice versa
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={config.loadThreshold}
                    onChange={(e) => updateChillerConfig({ loadThreshold: e.target.value })}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                    placeholder="e.g., 75"
                  />
                </div>
              </div>
            )}

            {config.modeConfig === 'VFD' && (
              <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                <h4 className="text-white font-medium mb-4">VFD Configuration</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white/80 font-medium">Fan Speed Sensor Available</div>
                    <div className="text-white/60 text-sm">BACnet point for fan speed feedback</div>
                  </div>
                  <label className="relative cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.fanSpeedSensor}
                      onChange={(e) => updateChillerConfig({ fanSpeedSensor: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-all duration-300 ${
                      config.fanSpeedSensor ? 'bg-blue-500' : 'bg-white/20'
                    }`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                        config.fanSpeedSensor ? 'translate-x-6' : 'translate-x-0.5'
                      } translate-y-0.5`}></div>
                    </div>
                  </label>
                </div>
                
                {config.fanSpeedSensor && (
                  <div className="mt-4 p-4 bg-blue-500/20 border border-blue-500/40 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Check className="w-5 h-5 text-blue-400" />
                      <span className="text-blue-400 font-medium">Fan Speed Sensor Configured</span>
                    </div>
                    <p className="text-white/80 text-sm mt-1">
                      Using BACnet fan speed sensor for precise VFD control
                    </p>
                  </div>
                )}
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
                <span className="text-green-400 font-medium">Chiller configuration complete</span>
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
            <span>{currentChillerIndex === 0 ? 'Back' : 'Previous Chiller'}</span>
          </button>

          <button
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 rounded-lg text-blue-400 font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#3b82f6_1f] hover:shadow-[inset_0_-6px_12px_#3b82f6_2f]"
          >
            <span>
              {currentChillerIndex === detectedChillers.length - 1 ? 'Continue Setup' : 'Next Chiller'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChillerConfigurationScreen;