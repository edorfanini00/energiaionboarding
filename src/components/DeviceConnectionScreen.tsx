import React, { useState, useEffect } from 'react';
import { Wifi, Power, Search, CheckCircle, AlertCircle, Router, Database, Thermometer, Zap, Wind, Droplets, Eye, Activity, Edit3, Check, X, RefreshCw, Flame } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const DeviceConnectionScreen = ({ onComplete, initialStep = 'instructions' }) => {
  const [connectionStep, setConnectionStep] = useState('instructions'); // 'instructions', 'searching', 'found', 'connected', 'discovering', 'discovery-complete'
  const [searchProgress, setSearchProgress] = useState(0);
  const [discoveryProgress, setDiscoveryProgress] = useState(0);
  const [foundDevices, setFoundDevices] = useState([]);
  const [discoveredSystems, setDiscoveredSystems] = useState([]);
  const [detectedBoilers, setDetectedBoilers] = useState([]);

  // Set initial step when component mounts
  React.useEffect(() => {
    setConnectionStep(initialStep);
  }, [initialStep]);

  const handleConfirmConnection = () => {
    setConnectionStep('searching');
    setSearchProgress(0);
    
    // Simulate search progress
    const searchInterval = setInterval(() => {
      setSearchProgress(prev => {
        if (prev >= 100) {
          clearInterval(searchInterval);
          setConnectionStep('found');
          setFoundDevices([
            { id: 'EG-001', name: 'Energia Gateway', signal: 'Strong', status: 'Ready', ip: '192.168.1.100' },
            { id: 'EG-002', name: 'Energia Gateway Pro', signal: 'Medium', status: 'Ready', ip: '192.168.1.101' }
          ]);
          return 100;
        }
        return prev + 2;
      });
    }, 80);
  };

  const handleSelectDevice = (device) => {
    setConnectionStep('connected');
    setTimeout(() => {
      setConnectionStep('discovering');
      startDiscovery();
    }, 2000);
  };

  const startDiscovery = () => {
    setDiscoveryProgress(0);
    
    // Simulate discovery progress
    const discoveryInterval = setInterval(() => {
      setDiscoveryProgress(prev => {
        if (prev >= 100) {
          clearInterval(discoveryInterval);
          const systems = [
            {
              id: 'AHU-001',
              name: 'Air Handler Unit 1',
              type: 'AHU',
              location: 'Roof Level 1',
              status: 'Online',
              dataPoints: [
                { name: 'Supply Air Temperature', value: '72.5°F', type: 'temperature', trend: 'stable' },
                { name: 'Return Air Temperature', value: '75.2°F', type: 'temperature', trend: 'rising' },
                { name: 'Supply Fan Speed', value: '65%', type: 'percentage', trend: 'stable' },
                { name: 'Damper Position', value: '45%', type: 'percentage', trend: 'stable' },
                { name: 'Filter Pressure', value: '0.8 in WC', type: 'pressure', trend: 'stable' }
              ]
            },
            {
              id: 'RTU-002',
              name: 'Rooftop Unit 2',
              type: 'RTU',
              location: 'Roof Level 2',
              status: 'Online',
              dataPoints: [
                { name: 'Zone Temperature', value: '73.1°F', type: 'temperature', trend: 'stable' },
                { name: 'Cooling Output', value: '42%', type: 'percentage', trend: 'decreasing' },
                { name: 'Heating Output', value: '0%', type: 'percentage', trend: 'stable' },
                { name: 'Outdoor Air Damper', value: '25%', type: 'percentage', trend: 'stable' }
              ]
            },
            {
              id: 'VAV-003',
              name: 'VAV Box - Conference Room',
              type: 'VAV',
              location: 'Floor 3 - East Wing',
              status: 'Online',
              dataPoints: [
                { name: 'Room Temperature', value: '74.0°F', type: 'temperature', trend: 'stable' },
                { name: 'Airflow Rate', value: '350 CFM', type: 'airflow', trend: 'stable' },
                { name: 'Damper Position', value: '60%', type: 'percentage', trend: 'stable' },
                { name: 'Reheat Valve', value: '15%', type: 'percentage', trend: 'stable' }
              ]
            },
            {
              id: 'CHLR-001',
              name: 'Chiller Plant 1',
              type: 'Chiller',
              location: 'Mechanical Room B1',
              status: 'Online',
              dataPoints: [
                { name: 'Chilled Water Supply Temp', value: '44.2°F', type: 'temperature', trend: 'stable' },
                { name: 'Chilled Water Return Temp', value: '54.8°F', type: 'temperature', trend: 'stable' },
                { name: 'Compressor Load', value: '78%', type: 'percentage', trend: 'stable' },
                { name: 'Condenser Water Flow', value: '1250 GPM', type: 'flow', trend: 'stable' }
              ]
            },
            // Add boilers to the discovered systems
            {
              id: 'BOILER-001',
              name: 'Hot Water Boiler 1',
              type: 'Boiler',
              location: 'Mechanical Room B1',
              status: 'Online',
              dataPoints: [
                { name: 'Supply Water Temperature', value: '180°F', type: 'temperature', trend: 'stable' },
                { name: 'Return Water Temperature', value: '160°F', type: 'temperature', trend: 'stable' },
                { name: 'Boiler Load', value: '65%', type: 'percentage', trend: 'stable' },
                { name: 'Water Flow Rate', value: '450 GPM', type: 'flow', trend: 'stable' },
                { name: 'Gas Valve Position', value: '70%', type: 'percentage', trend: 'stable' }
              ]
            },
            {
              id: 'BOILER-002',
              name: 'Hot Water Boiler 2',
              type: 'Boiler',
              location: 'Mechanical Room B2',
              status: 'Online',
              dataPoints: [
                { name: 'Supply Water Temperature', value: '175°F', type: 'temperature', trend: 'stable' },
                { name: 'Return Water Temperature', value: '155°F', type: 'temperature', trend: 'stable' },
                { name: 'Boiler Load', value: '45%', type: 'percentage', trend: 'stable' },
                { name: 'Water Flow Rate', value: '320 GPM', type: 'flow', trend: 'stable' },
                { name: 'Gas Valve Position', value: '50%', type: 'percentage', trend: 'stable' }
              ]
            },
            // Add chillers to the discovered systems
            {
              id: 'CHLR-002',
              name: 'Chiller Plant 2',
              type: 'Chiller',
              location: 'Mechanical Room B2',
              status: 'Online',
              dataPoints: [
                { name: 'Chilled Water Supply Temp', value: '42.8°F', type: 'temperature', trend: 'stable' },
                { name: 'Chilled Water Return Temp', value: '52.5°F', type: 'temperature', trend: 'stable' },
                { name: 'Compressor Load', value: '65%', type: 'percentage', trend: 'stable' },
                { name: 'Condenser Water Flow', value: '1100 GPM', type: 'flow', trend: 'stable' },
                { name: 'Cooling Tower Fan Speed', value: '80%', type: 'percentage', trend: 'stable' }
              ]
            }
          ];
          
          // Extract boilers from discovered systems
          const boilers = systems.filter(system => system.type === 'Boiler');
          const chillers = systems.filter(system => system.type === 'Chiller');
          setDetectedBoilers(boilers);
          // Note: We're not setting detected chillers here as it's handled in OnboardingFlow
          setDiscoveredSystems(systems);
          setConnectionStep('discovery-complete');
          return 100;
        }
        return prev + 1.5;
      });
    }, 100);
  };

  const handleManualAdjustment = () => {
    // This would typically open a more detailed configuration interface
    // For now, we'll just proceed to complete the connection
    onComplete({ discoveredSystems, detectedBoilers });
  };

  const handleRescan = () => {
    // Reset and restart the discovery process
    setDiscoveredSystems([]);
    setDetectedBoilers([]);
    setConnectionStep('discovering');
    startDiscovery();
  };

  const handleContinue = () => {
    // When continuing from device discovery, proceed to the next step in the onboarding flow
    onComplete({ discoveredSystems, detectedBoilers });
  };

  const handleEdit = () => {
    // Allow editing - this could open a more detailed configuration interface
    // For now, we'll just proceed to complete the connection with current data
    onComplete({ discoveredSystems, detectedBoilers });
  };

  const getDataPointIcon = (type) => {
    switch (type) {
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      case 'percentage': return <Activity className="w-4 h-4" />;
      case 'airflow': return <Wind className="w-4 h-4" />;
      case 'pressure': return <Droplets className="w-4 h-4" />;
      case 'flow': return <Droplets className="w-4 h-4" />;
      default: return <Database className="w-4 h-4" />;
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'rising': return 'text-orange-400';
      case 'decreasing': return 'text-blue-400';
      case 'stable': return 'text-green-400';
      default: return 'text-white/60';
    }
  };

  const getSystemIcon = (type) => {
    switch (type) {
      case 'Boiler': return <Flame className="w-5 h-5" />;
      case 'Chiller': return <Droplets className="w-5 h-5" />;
      case 'AHU': return <Wind className="w-5 h-5" />;
      case 'RTU': return <Zap className="w-5 h-5" />;
      case 'VAV': return <Activity className="w-5 h-5" />;
      default: return <Database className="w-5 h-5" />;
    }
  };

  const getSystemColor = (type) => {
    switch (type) {
      case 'Boiler': return 'text-orange-400';
      case 'Chiller': return 'text-blue-400';
      case 'AHU': return 'text-cyan-400';
      case 'RTU': return 'text-green-400';
      case 'VAV': return 'text-purple-400';
      default: return 'text-white/80';
    }
  };

  const renderInstructions = () => (
    <div className="text-center max-w-2xl mx-auto">
      {/* Device Illustration */}
      <div className="mb-12">
        <div className="relative mx-auto w-48 h-32 bg-white/[0.02] border border-white/10 rounded-2xl backdrop-blur-sm flex items-center justify-center">
          <Router className="w-16 h-16 text-white/60" />
          
          {/* Connection indicators */}
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/20 border border-red-500/40 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          </div>
          
          {/* Power indicator */}
          <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-white/10 border border-white/20 rounded-full flex items-center justify-center">
            <Power className="w-3 h-3 text-white/60" />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Connect Energia Gateway</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <div className="space-y-6 mb-12 text-left">
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-white text-sm font-medium">1</span>
          </div>
          <div>
            <h3 className="text-white font-medium mb-1">Connect to Building Network</h3>
            <p className="text-white/60 font-light text-sm">Plug the Energia Gateway into the building's network switch using the provided ethernet cable.</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-white text-sm font-medium">2</span>
          </div>
          <div>
            <h3 className="text-white font-medium mb-1">Power On Device</h3>
            <p className="text-white/60 font-light text-sm">Connect the power adapter and wait for the status LED to turn solid blue (approximately 60 seconds).</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-4">
          <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-white text-sm font-medium">3</span>
          </div>
          <div>
            <h3 className="text-white font-medium mb-1">Verify Connection</h3>
            <p className="text-white/60 font-light text-sm">Ensure the device has network connectivity and can communicate with building systems.</p>
          </div>
        </div>
      </div>

      <button
        onClick={handleConfirmConnection}
        className="px-12 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]"
      >
        Device is Connected & Powered On
      </button>
    </div>
  );

  const renderSearching = () => (
    <div className="text-center max-w-2xl mx-auto">
      {/* Searching Animation */}
      <div className="mb-12">
        <div className="relative mx-auto w-48 h-48">
          {/* Outer ring */}
          <div className="absolute inset-0 border-2 border-white/10 rounded-full"></div>
          
          {/* Animated search rings */}
          <div className="absolute inset-4 border-2 border-white/20 rounded-full animate-ping"></div>
          <div className="absolute inset-8 border-2 border-white/30 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute inset-12 border-2 border-white/40 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
          
          {/* Center icon */}
          <div className="absolute inset-16 bg-white/10 rounded-full flex items-center justify-center">
            <Search className="w-8 h-8 text-white animate-pulse" />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Searching for Devices</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-8">Scanning building network for Energia Gateway devices...</p>
      
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="bg-white/10 rounded-full h-2 mb-4">
          <div 
            className="bg-white h-2 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${searchProgress}%` }}
          ></div>
        </div>
        <p className="text-white/60 text-sm font-light">Scanning... {searchProgress}%</p>
      </div>
    </div>
  );

  const renderFound = () => (
    <div className="text-center max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <CheckCircle className="w-12 h-12 text-green-400" />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Devices Found</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-8">Select your Energia Gateway to continue setup</p>
      
      <div className="space-y-4 mb-8">
        {foundDevices.map((device) => (
          <button
            key={device.id}
            onClick={() => handleSelectDevice(device)}
            className="w-full p-6 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-white/20 rounded-2xl transition-all duration-300 text-left group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
                  <Router className="w-6 h-6 text-white/80" />
                </div>
                <div>
                  <h3 className="text-white font-medium">{device.name}</h3>
                  <p className="text-white/60 text-sm font-light">ID: {device.id} • IP: {device.ip}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 mb-1">
                  <Wifi className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 text-sm font-light">{device.signal}</span>
                </div>
                <p className="text-white/60 text-sm font-light">{device.status}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderConnected = () => (
    <div className="text-center max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 bg-green-500/20 border border-green-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
            <CheckCircle className="w-12 h-12 text-green-400" />
          </div>
          <div className="absolute -inset-2 bg-green-500/10 rounded-full blur opacity-50 animate-pulse"></div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Gateway Connected</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-4">Successfully connected to Energia Gateway</p>
      <p className="text-white/40 font-light text-sm">Initiating BACnet discovery...</p>
      
      <div className="mt-8">
        <div className="flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-400 text-sm font-light">Device Online</span>
        </div>
      </div>
    </div>
  );

  const renderDiscovering = () => (
    <div className="text-center max-w-3xl mx-auto">
      {/* Discovery Animation */}
      <div className="mb-12">
        <div className="relative mx-auto w-48 h-48">
          {/* Outer ring */}
          <div className="absolute inset-0 border-2 border-blue-500/20 rounded-full"></div>
          
          {/* Animated discovery rings - medium speed pulse */}
          <div className="absolute inset-4 border-2 border-blue-400/30 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
          <div className="absolute inset-8 border-2 border-blue-300/40 rounded-full animate-ping" style={{ animationDelay: '0.7s', animationDuration: '2s' }}></div>
          <div className="absolute inset-12 border-2 border-blue-200/50 rounded-full animate-ping" style={{ animationDelay: '1.3s', animationDuration: '2s' }}></div>
          
          {/* Center icon - medium speed pulse */}
          <div className="absolute inset-16 bg-blue-500/20 rounded-full flex items-center justify-center">
            <Database className="w-8 h-8 text-blue-400 animate-pulse" style={{ animationDuration: '1.5s' }} />
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Discovering BACnet Systems</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-8">Scanning building network for HVAC systems and data points...</p>
      
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="bg-white/10 rounded-full h-2 mb-4">
          <div 
            className="bg-white h-2 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${discoveryProgress}%` }}
          ></div>
        </div>
        <p className="text-white/60 text-sm font-light">Discovering systems... {Math.round(discoveryProgress)}%</p>
      </div>

      {/* Discovery Status */}
      <div className="grid md:grid-cols-2 gap-4 text-left">
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{ animationDuration: '1.5s' }}></div>
            <span className="text-white/80 text-sm font-light">BACnet/IP Discovery</span>
          </div>
          <p className="text-white/60 text-xs">Scanning network segments...</p>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" style={{ animationDuration: '1.5s' }}></div>
            <span className="text-white/80 text-sm font-light">Device Enumeration</span>
          </div>
          <p className="text-white/60 text-xs">Identifying HVAC controllers...</p>
        </div>
      </div>
    </div>
  );

  const renderDiscoveryComplete = () => (
    <div className="text-center max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 bg-blue-500/20 border border-blue-500/40 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Database className="w-12 h-12 text-blue-400" />
          </div>
          <div className="absolute -inset-2 bg-blue-500/10 rounded-full blur opacity-50 animate-pulse"></div>
        </div>
      </div>

      <h2 className="text-3xl font-light text-white mb-4">Systems Discovered</h2>
      <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-8"></div>
      
      <p className="text-white/60 font-light mb-4">Found {discoveredSystems.length} HVAC systems with {discoveredSystems.reduce((total, system) => total + system.dataPoints.length, 0)} data points</p>
      
      {/* Boiler Detection Alert */}
      {detectedBoilers.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Flame className="w-6 h-6 text-orange-400" />
            <h3 className="text-xl font-medium text-white">Boiler Systems Detected</h3>
          </div>
          <p className="text-orange-300 mb-4">
            Found {detectedBoilers.length} boiler system{detectedBoilers.length > 1 ? 's' : ''} that require additional configuration
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {detectedBoilers.map((boiler) => (
              <div key={boiler.id} className="bg-orange-500/20 border border-orange-500/40 rounded-lg px-4 py-2">
                <span className="text-orange-300 text-sm font-medium">{boiler.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Systems Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-12 text-left">
        {discoveredSystems.map((system) => (
          <div key={system.id} className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center ${getSystemColor(system.type)}`}>
                  {getSystemIcon(system.type)}
                </div>
                <div>
                  <h3 className="text-white font-medium">{system.name}</h3>
                  <p className="text-white/60 text-sm font-light">{system.type} • {system.location}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-400 text-sm font-light">{system.status}</span>
              </div>
            </div>

            {/* Data Points */}
            <div className="space-y-3">
              <h4 className="text-white/80 text-sm font-medium mb-2">Data Points ({system.dataPoints.length})</h4>
              {system.dataPoints.slice(0, 3).map((point, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 bg-white/[0.02] rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="text-white/60">
                      {getDataPointIcon(point.type)}
                    </div>
                    <span className="text-white/80 text-sm font-light">{point.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-medium text-sm">{point.value}</span>
                    <div className={`w-1 h-1 rounded-full ${getTrendColor(point.trend)}`}></div>
                  </div>
                </div>
              ))}
              {system.dataPoints.length > 3 && (
                <div className="text-white/40 text-xs text-center py-1">
                  +{system.dataPoints.length - 3} more data points
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Verification Question */}
      <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
        <div className="mb-6">
          <h3 className="text-xl font-medium text-white mb-2">System Verification</h3>
          <p className="text-white/70 font-light">Is this an accurate representation of your building systems?</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleEdit}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-red-400 font-medium transition-all duration-300 hover:scale-[1.02]"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit</span>
          </button>

          <button
            onClick={handleRescan}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 rounded-lg text-yellow-400 font-medium transition-all duration-300 hover:scale-[1.02]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Rescan</span>
          </button>

          <button
            onClick={handleContinue}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 rounded-lg text-green-400 font-medium transition-all duration-300 hover:scale-[1.02]"
          >
            <Check className="w-4 h-4" />
            <span>Yes, Continue</span>
          </button>
        </div>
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
        {connectionStep === 'instructions' && renderInstructions()}
        {connectionStep === 'searching' && renderSearching()}
        {connectionStep === 'found' && renderFound()}
        {connectionStep === 'connected' && renderConnected()}
        {connectionStep === 'discovering' && renderDiscovering()}
        {connectionStep === 'discovery-complete' && renderDiscoveryComplete()}
      </div>
    </div>
  );
};

export default DeviceConnectionScreen;