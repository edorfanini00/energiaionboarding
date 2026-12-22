import React, { useState } from 'react';
import WelcomeScreen from './WelcomeScreen';
import LoadingScreen from './LoadingScreen';
import DeviceConnectionScreen from './DeviceConnectionScreen';
import BoilerConfigurationScreen from './BoilerConfigurationScreen';
import AirHandlerConfigurationScreen from './AirHandlerConfigurationScreen';
import ChillerConfigurationScreen from './ChillerConfigurationScreen';
import DeviceRoomMappingScreen from './DeviceRoomMappingScreen';
import HistoricalDataScreen from './HistoricalDataScreen';
import WeatherIntegrationScreen from './WeatherIntegrationScreen';
import OccupancyConfigurationScreen from './OccupancyConfigurationScreen';
import UtilityBillsScreen from './UtilityBillsScreen';
import BuildingPropertiesScreen from './BuildingPropertiesScreen';
import StepScreen from './StepScreen';
import CompletionScreen from './CompletionScreen';
import type { ConnectedFlow } from '../connected/answers';

// Simulate discovered devices from BACnet discovery
const mockDiscoveredDevices = [
  { id: 'VAV-001', name: 'VAV Box - Conference Room A', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
  { id: 'VAV-002', name: 'VAV Box - Open Office', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
  { id: 'VAV-003', name: 'VAV Box - Break Room', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
  { id: 'VAV-004', name: 'VAV Box - Lobby', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
  { id: 'FCU-001', name: 'Fan Coil Unit - Office 101', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
  { id: 'FCU-002', name: 'Fan Coil Unit - Office 102', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
  { id: 'FCU-003', name: 'Fan Coil Unit - Server Room', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
  { id: 'FCU-004', name: 'Fan Coil Unit - Storage', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' }
];

// `connected` is set only when the app runs on a server (src/connected). It saves each screen before the next one opens
// and gives the screen and answers to resume from. Without it, the flow runs in the browser alone.
const OnboardingFlow = ({ connected }: { connected?: ConnectedFlow }) => {
  const resume = connected?.resume;
  const resumeAt = (screen) => resume?.screen === screen;
  const systemsOf = (...types) => (resume?.devices || []).filter(system => types.includes(system.type));
  const onSave = (screen, advance) => connected ? (data) => connected.save(screen, data, advance) : advance;
  const [currentStep, setCurrentStep] = useState(() => {
    if (!resume) return 0;
    return { building: 1, devices: 1, airhandler: 1, chiller: 1, boiler: 1, training: 3, complete: 4 }[resume.screen] || 2;
  });
  const [showLoading, setShowLoading] = useState(false);
  const [showDeviceConnection, setShowDeviceConnection] = useState(resumeAt('devices'));
  const [showBoilerConfiguration, setShowBoilerConfiguration] = useState(resumeAt('boiler'));
  const [showAirHandlerConfiguration, setShowAirHandlerConfiguration] = useState(resumeAt('airhandler'));
  const [showChillerConfiguration, setShowChillerConfiguration] = useState(resumeAt('chiller'));
  const [showDeviceMapping, setShowDeviceMapping] = useState(resumeAt('mapping'));
  const [showHistoricalData, setShowHistoricalData] = useState(resumeAt('historical'));
  const [showWeatherIntegration, setShowWeatherIntegration] = useState(resumeAt('weather'));
  const [showOccupancyConfiguration, setShowOccupancyConfiguration] = useState(resumeAt('occupancy'));
  const [showUtilityBills, setShowUtilityBills] = useState(resumeAt('utility'));
  const [showBuildingProperties, setShowBuildingProperties] = useState(resumeAt('properties'));
  const [formData, setFormData] = useState(resume?.formData || {});
  const [discoveredDevices, setDiscoveredDevices] = useState(resume?.mapping ? mockDiscoveredDevices : resume?.devices || []);
  const [detectedBoilers, setDetectedBoilers] = useState(systemsOf('Boiler'));
  const [detectedAirHandlers, setDetectedAirHandlers] = useState(systemsOf('AHU', 'RTU'));
  const [detectedChillers, setDetectedChillers] = useState(systemsOf('Chiller'));
  const [configurationFlow, setConfigurationFlow] = useState(() => [ // Track the flow sequence
    ...(systemsOf('AHU', 'RTU').length > 0 ? ['airhandler'] : []),
    ...(systemsOf('Chiller').length > 0 ? ['chiller'] : []),
    ...(systemsOf('Boiler').length > 0 ? ['boiler'] : [])
  ]);

  const steps = [
    {
      id: 1,
      title: "Building Information",
      subtitle: "Configure building details and location",
      fields: [
        { name: "buildingName", label: "Building Name", type: "text", required: false },
        { name: "address", label: "Building Address", type: "text", required: false },
        { name: "location", label: "Location (auto-suggest w/ map)", type: "text", required: false, placeholder: "Enter city, state or coordinates" },
        { name: "squareFootage", label: "Square Footage", type: "number", required: false, placeholder: "Enter total square footage" },
        { name: "hvacSystemType", label: "Primary HVAC System Type", type: "checkbox", options: ["RTU", "AHU + VAV", "Fan Coil", "Chiller + Boiler", "VRF", "Split System", "Heat Pump", "Other"], required: false },
        { name: "occupancyType", label: "Occupancy Type", type: "select", options: ["Office", "School", "Retail", "Lab", "Hotel", "Residential", "Healthcare", "Manufacturing", "Warehouse", "Other"], required: false },
        { name: "timezone", label: "Timezone", type: "select", options: connected ? connected.timezones : ["UTC-8 (PST)", "UTC-7 (MST)", "UTC-6 (CST)", "UTC-5 (EST)", "UTC-4 (AST)"], required: false }
      ]
    },
    {
      id: 2,
      title: "Building Schematics",
      subtitle: "Upload building plans and architectural drawings",
      fields: [
        { name: "floorPlans", label: "Floor Plans", type: "file", accept: ".pdf,.dwg,.dxf,.png,.jpg,.jpeg", multiple: true, required: false },
        { name: "hvacDrawings", label: "HVAC System Drawings", type: "file", accept: ".pdf,.dwg,.dxf,.png,.jpg,.jpeg", multiple: true, required: false },
        { name: "electricalDrawings", label: "Electrical Schematics", type: "file", accept: ".pdf,.dwg,.dxf,.png,.jpg,.jpeg", multiple: true, required: false },
        { name: "mechanicalDrawings", label: "Mechanical Drawings", type: "file", accept: ".pdf,.dwg,.dxf,.png,.jpg,.jpeg", multiple: true, required: false },
        { name: "buildingOrientation", label: "Building Orientation", type: "select", options: ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"], required: false },
        { name: "constructionYear", label: "Year of Construction", type: "number", min: "1900", max: "2024", required: false },
        { name: "lastRenovation", label: "Last Major Renovation", type: "number", min: "1900", max: "2024", required: false },
        { name: "buildingHeight", label: "Number of Floors", type: "number", min: "1", max: "100", required: false }
      ]
    },
    {
      id: 3,
      title: "Training Configuration",
      subtitle: "Configure AI training parameters and occupancy schedule",
      fields: [
        { name: "productivityWeight", label: "Productivity Weight", type: "number", placeholder: "0.2", min: "0.0", max: "1.0", required: false },
        { name: "energyCostWeight", label: "Energy Cost Weight", type: "number", placeholder: "0.4", min: "0.0", max: "1.0", required: false },
        { name: "carbonEmissionWeight", label: "Carbon Emission Weight", type: "number", placeholder: "0.4", min: "0.0", max: "1.0", required: false },
        { name: "maxProductivityPerPerson", label: "Max Productivity per Person (USD/hour)", type: "number", placeholder: "1.0", required: false },
        { name: "minProductivityPerPerson", label: "Min Productivity per Person (USD/hour)", type: "number", placeholder: "0.5", required: false },
        { name: "productivityMidpointDelta", label: "Productivity Midpoint Delta (°F)", type: "number", placeholder: "2.0", required: false },
        { name: "productivityDecayStiffness", label: "Productivity Decay Stiffness", type: "number", placeholder: "4.3", required: false }
      ]
    }
  ];

  const handleNext = (stepData) => {
    setFormData(prev => ({ ...prev, ...stepData }));
    
    // After step 1 (Building Information), show device connection
    if (currentStep === 1) {
      setShowDeviceConnection(true);
      return;
    }
    
    // After step 2 (Building Schematics), show device mapping
    if (currentStep === 2) {
      setDiscoveredDevices(mockDiscoveredDevices);
      setShowDeviceMapping(true);
      return;
    }
    
    // After step 3 (Training Configuration), go to completion
    if (currentStep === 3) {
      setCurrentStep(steps.length + 1); // Go to completion screen
      return;
    }
    
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (showBuildingProperties) {
      setShowBuildingProperties(false);
      setShowUtilityBills(true);
      return;
    }
    
    if (showUtilityBills) {
      setShowUtilityBills(false);
      setShowOccupancyConfiguration(true);
      return;
    }
    
    if (showOccupancyConfiguration) {
      setShowOccupancyConfiguration(false);
      setShowWeatherIntegration(true);
      return;
    }
    
    if (showWeatherIntegration) {
      setShowWeatherIntegration(false);
      setShowHistoricalData(true);
      return;
    }
    
    if (showHistoricalData) {
      setShowHistoricalData(false);
      setShowDeviceMapping(true);
      return;
    }
    
    if (showDeviceMapping) {
      setShowDeviceMapping(false);
      // Go back through the configuration flow in reverse order
      const lastConfigScreen = configurationFlow[configurationFlow.length - 1];
      if (lastConfigScreen === 'chiller') {
        setShowChillerConfiguration(true);
      } else if (lastConfigScreen === 'boiler') {
        setShowBoilerConfiguration(true);
      } else if (lastConfigScreen === 'airhandler') {
        setShowAirHandlerConfiguration(true);
      } else {
        // No configuration screens, go back to device connection
        setShowDeviceConnection(true);
      }
      return;
    }
    
    if (showBoilerConfiguration) {
      setShowBoilerConfiguration(false);
      // Check what came before boilers in the flow
      const boilerIndex = configurationFlow.indexOf('boiler');
      if (boilerIndex > 0 && configurationFlow[boilerIndex - 1] === 'chiller') {
        setShowChillerConfiguration(true);
      } else if (boilerIndex > 0 && configurationFlow[boilerIndex - 1] === 'airhandler') {
        setShowAirHandlerConfiguration(true);
      } else {
        // Go back to device connection for edit/rescan
        setShowDeviceConnection(true);
      }
      return;
    }
    
    if (showChillerConfiguration) {
      setShowChillerConfiguration(false);
      // Check what came before chillers in the flow
      const chillerIndex = configurationFlow.indexOf('chiller');
      if (chillerIndex > 0 && configurationFlow[chillerIndex - 1] === 'airhandler') {
        setShowAirHandlerConfiguration(true);
      } else {
        // Go back to device connection discovery-complete state to show scanned devices
        setShowDeviceConnection(true);
      }
      return;
    }
    
    if (showAirHandlerConfiguration) {
      setShowAirHandlerConfiguration(false);
      // Go back to device connection discovery-complete state to show scanned devices
      setShowDeviceConnection(true);
      return;
    }
    
    if (showDeviceConnection) {
      setShowDeviceConnection(false);
      setCurrentStep(1);
      return;
    }
    
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Helper function to determine and set the configuration flow
  const determineConfigurationFlow = (discoveredSystems, detectedBoilers) => {
    const flow = [];
    
    // Extract air handlers from discovered systems
    const airHandlers = (discoveredSystems || []).filter(system => 
      system.type === 'AHU' || system.type === 'RTU'
    );
    
    // Extract chillers from discovered systems
    const chillers = (discoveredSystems || []).filter(system => 
      system.type === 'Chiller'
    );
    
    // Air handlers come first if detected
    if (airHandlers.length > 0) {
      flow.push('airhandler');
    }
    
    // Chillers come second if detected
    if (chillers.length > 0) {
      flow.push('chiller');
    }
    
    // Boilers come third if detected
    if (detectedBoilers && detectedBoilers.length > 0) {
      flow.push('boiler');
    }
    
    setConfigurationFlow(flow);
    return { airHandlers, chillers, flow };
  };

  const handleStart = () => {
    setShowLoading(true);
  };

  const handleLoadingComplete = () => {
    setShowLoading(false);
    setCurrentStep(1);
  };

  const handleDeviceConnectionComplete = (data) => {
    setFormData(prev => ({ ...prev, ...data }));
    setDiscoveredDevices(data.discoveredSystems || []);
    setDetectedBoilers(data.detectedBoilers || []);
    
    // Determine the configuration flow and get air handlers
    const { airHandlers, chillers } = determineConfigurationFlow(data.discoveredSystems, data.detectedBoilers);
    setDetectedAirHandlers(airHandlers);
    setDetectedChillers(chillers);
    
    // Priority: Air Handlers -> Chillers -> Boilers -> Device Mapping
    if (airHandlers.length > 0) {
      setShowDeviceConnection(false);
      setShowAirHandlerConfiguration(true);
    } else if (chillers.length > 0) {
      setShowDeviceConnection(false);
      setShowChillerConfiguration(true);
    } else if (data.detectedBoilers && data.detectedBoilers.length > 0) {
      setShowDeviceConnection(false);
      setShowBoilerConfiguration(true);
    } else {
      // No air handlers or boilers, proceed to device mapping
      setShowDeviceConnection(false);
      setCurrentStep(2);
    }
  };

  const handleAirHandlerConfigurationComplete = (airHandlerData) => {
    setFormData(prev => ({ ...prev, ...airHandlerData }));
    setShowAirHandlerConfiguration(false);
    
    // After air handlers, check for chillers, then boilers
    if (detectedChillers.length > 0) {
      setShowChillerConfiguration(true);
    } else if (detectedBoilers.length > 0) {
      setShowBoilerConfiguration(true);
    } else {
      // No chillers or boilers, proceed to device mapping
      setCurrentStep(2);
    }
  };

  const handleChillerConfigurationComplete = (chillerData) => {
    setFormData(prev => ({ ...prev, ...chillerData }));
    setShowChillerConfiguration(false);
    
    // After chillers, check for boilers
    if (detectedBoilers.length > 0) {
      setShowBoilerConfiguration(true);
    } else {
      // No boilers, proceed to device mapping
      setCurrentStep(2);
    }
  };

  const handleBoilerConfigurationComplete = (boilerData) => {
    setFormData(prev => ({ ...prev, ...boilerData }));
    setShowBoilerConfiguration(false);
    // After boilers, proceed to device mapping
    setCurrentStep(2);
  };

  const handleDeviceMappingComplete = (deviceMappings) => {
    setFormData(prev => ({ ...prev, deviceMappings }));
    setShowDeviceMapping(false);
    setShowHistoricalData(true);
  };

  const handleHistoricalDataComplete = (historicalDataConfig) => {
    setFormData(prev => ({ ...prev, historicalDataConfig }));
    setShowHistoricalData(false);
    setShowWeatherIntegration(true);
  };

  const handleWeatherIntegrationComplete = (weatherConfig) => {
    setFormData(prev => ({ ...prev, weatherConfig }));
    setShowWeatherIntegration(false);
    setShowOccupancyConfiguration(true);
  };

  const handleOccupancyConfigurationComplete = (occupancyConfig) => {
    setFormData(prev => ({ ...prev, occupancyConfig }));
    setShowOccupancyConfiguration(false);
    setShowUtilityBills(true);
  };

  const handleUtilityBillsComplete = (utilityBillsConfig) => {
    setFormData(prev => ({ ...prev, utilityBillsConfig }));
    setShowUtilityBills(false);
    setShowBuildingProperties(true);
  };

  const handleBuildingPropertiesComplete = (buildingPropertiesConfig) => {
    setFormData(prev => ({ ...prev, buildingPropertiesConfig }));
    setShowBuildingProperties(false);
    setCurrentStep(3);
  };

  if (currentStep === 0 && !showLoading) {
    return <WelcomeScreen onStart={handleStart} />;
  }

  if (showLoading) {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  if (showDeviceConnection) {
    // When coming back from configuration screens, show the discovery-complete step
    const shouldShowDiscoveryComplete = discoveredDevices.length > 0 || detectedBoilers.length > 0;
    return (
      <DeviceConnectionScreen 
        onComplete={onSave('devices', handleDeviceConnectionComplete)} 
        initialStep={shouldShowDiscoveryComplete ? 'discovery-complete' : 'instructions'}
      />
    );
  }

  if (showBoilerConfiguration) {
    return (
      <BoilerConfigurationScreen 
        onComplete={onSave('boiler', handleBoilerConfigurationComplete)}
        onBack={handleBack}
        formData={formData}
        detectedBoilers={detectedBoilers}
      />
    );
  }

  if (showAirHandlerConfiguration) {
    return (
      <AirHandlerConfigurationScreen 
        onComplete={onSave('airhandler', handleAirHandlerConfigurationComplete)}
        onBack={handleBack}
        formData={formData}
        detectedAirHandlers={detectedAirHandlers}
      />
    );
  }

  if (showChillerConfiguration) {
    return (
      <ChillerConfigurationScreen 
        onComplete={onSave('chiller', handleChillerConfigurationComplete)}
        onBack={handleBack}
        formData={formData}
        detectedChillers={detectedChillers}
      />
    );
  }

  if (showDeviceMapping) {
    return (
      <DeviceRoomMappingScreen 
        onComplete={onSave('mapping', handleDeviceMappingComplete)}
        onBack={handleBack}
        discoveredDevices={discoveredDevices}
      />
    );
  }

  if (showHistoricalData) {
    return (
      <HistoricalDataScreen
        onComplete={onSave('historical', handleHistoricalDataComplete)}
        onBack={handleBack}
        formData={formData}
      />
    );
  }

  if (showWeatherIntegration) {
    return (
      <WeatherIntegrationScreen
        onComplete={onSave('weather', handleWeatherIntegrationComplete)}
        onBack={handleBack}
        formData={formData}
      />
    );
  }

  if (showOccupancyConfiguration) {
    return (
      <OccupancyConfigurationScreen
        onComplete={onSave('occupancy', handleOccupancyConfigurationComplete)}
        onBack={handleBack}
        formData={formData}
      />
    );
  }

  if (showUtilityBills) {
    return (
      <UtilityBillsScreen
        onComplete={onSave('utility', handleUtilityBillsComplete)}
        onBack={handleBack}
        formData={formData}
      />
    );
  }

  if (showBuildingProperties) {
    return (
      <BuildingPropertiesScreen
        onComplete={onSave('properties', handleBuildingPropertiesComplete)}
        onBack={handleBack}
        formData={formData}
      />
    );
  }

  if (currentStep > steps.length) {
    return connected ? connected.completion : <CompletionScreen formData={formData} />;
  }

  return (
    <StepScreen
      step={steps[currentStep - 1]}
      currentStep={currentStep}
      totalSteps={steps.length}
      onNext={onSave({ 1: 'building', 2: 'schematics', 3: 'training' }[currentStep], handleNext)}
      onBack={handleBack}
      formData={formData}
    />
  );
};

export default OnboardingFlow;