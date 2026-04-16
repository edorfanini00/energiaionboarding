import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Cloud, MapPin, Check, Globe, Calendar, TrendingUp, Thermometer, Wind, Droplets, Sun } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const WeatherIntegrationScreen = ({ onComplete, onBack, formData }) => {
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [selectedWeatherTypes, setSelectedWeatherTypes] = useState([]);
  const [weatherApi, setWeatherApi] = useState('openweather');
  const [isValidatingLocation, setIsValidatingLocation] = useState(false);
  const [locationValidated, setLocationValidated] = useState(false);

  const weatherDataTypes = [
    {
      id: 'historical',
      name: 'Historical Weather Data',
      description: 'Past weather patterns for baseline analysis and model training',
      icon: Calendar,
      color: 'blue',
      dataPoints: ['Temperature', 'Humidity', 'Pressure', 'Wind Speed', 'Precipitation'],
      timeRange: 'Up to 5 years of historical data'
    },
    {
      id: 'current',
      name: 'Current Weather Data',
      description: 'Real-time weather conditions for live system optimization',
      icon: Sun,
      color: 'cyan',
      dataPoints: ['Real-time Temperature', 'Current Humidity', 'Wind Conditions', 'Solar Radiation'],
      timeRange: 'Live updates every 15 minutes'
    },
    {
      id: 'forecast',
      name: 'Future Weather Data',
      description: 'Weather forecasts for predictive HVAC optimization',
      icon: TrendingUp,
      color: 'green',
      dataPoints: ['7-day Forecast', 'Hourly Predictions', 'Severe Weather Alerts'],
      timeRange: 'Up to 14 days forecast data'
    }
  ];

  const weatherApis = [
    { value: 'openweather', label: 'OpenWeather API', description: 'Comprehensive weather data with global coverage' },
    { value: 'weatherapi', label: 'WeatherAPI', description: 'High-accuracy weather data with detailed forecasts' },
    { value: 'tomorrow', label: 'Tomorrow.io', description: 'Advanced weather intelligence with hyperlocal forecasting' },
    { value: 'custom', label: 'Custom API', description: 'Use your own weather data source' }
  ];

  const handleWeatherTypeToggle = (typeId) => {
    setSelectedWeatherTypes(prev => 
      prev.includes(typeId) 
        ? prev.filter(id => id !== typeId)
        : [...prev, typeId]
    );
  };

  const handleValidateLocation = async () => {
    if (!latitude || !longitude) return;
    
    setIsValidatingLocation(true);
    
    // Simulate location validation
    setTimeout(() => {
      setIsValidatingLocation(false);
      setLocationValidated(true);
    }, 2000);
  };

  const handleComplete = () => {
    const stepData = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      weatherApi,
      selectedWeatherTypes,
      locationValidated
    };
    onComplete(stepData);
  };

  const isFormValid = () => {
    return latitude && longitude && selectedWeatherTypes.length > 0 && locationValidated;
  };

  const getLocationName = () => {
    // This would typically use reverse geocoding
    if (latitude && longitude) {
      return `${parseFloat(latitude).toFixed(4)}, ${parseFloat(longitude).toFixed(4)}`;
    }
    return '';
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Step Number */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="text-sm text-white/50 font-light">Step 4 of 7</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(4 / 7) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Cloud className="w-12 h-12 text-white/80" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Weather Integration</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure weather data integration for enhanced HVAC optimization</p>
        </div>

        {/* Location Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <MapPin className="w-6 h-6 text-white/80 mr-3" />
            <h3 className="text-xl font-medium text-white">Building Location</h3>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <p className="text-white/60 text-sm font-light mb-8 text-center">
              Enter the precise coordinates of your building for accurate weather data
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-white/80 font-light mb-2 text-sm">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => {
                    setLatitude(e.target.value);
                    setLocationValidated(false);
                  }}
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all backdrop-blur-sm"
                  placeholder="e.g., 37.7749"
                />
              </div>
              
              <div>
                <label className="block text-white/80 font-light mb-2 text-sm">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => {
                    setLongitude(e.target.value);
                    setLocationValidated(false);
                  }}
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all backdrop-blur-sm"
                  placeholder="e.g., -122.4194"
                />
              </div>
            </div>

            {/* Location Validation */}
            <div className="text-center mb-6">
              {!locationValidated && latitude && longitude && (
                <button
                  onClick={handleValidateLocation}
                  disabled={isValidatingLocation}
                  className={`flex items-center space-x-2 px-6 py-3 mx-auto border rounded-lg font-medium transition-all duration-300 ${
                    isValidatingLocation
                      ? 'bg-white/[0.02] border-white/10 text-white/40 cursor-not-allowed'
                      : 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-500/40 text-cyan-400 hover:scale-[1.02]'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>{isValidatingLocation ? 'Validating...' : 'Validate Location'}</span>
                </button>
              )}
              
              {locationValidated && (
                <div className="bg-green-500/20 border border-green-500/40 rounded-lg p-4">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Check className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 font-medium">Location Validated</span>
                  </div>
                  <p className="text-white/80 text-sm">
                    Coordinates: {getLocationName()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Weather API Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Weather API Provider</h3>
          
          <div className="max-w-2xl mx-auto space-y-4">
            {weatherApis.map((api) => (
              <label 
                key={api.value}
                className={`flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all duration-300 border ${
                  weatherApi === api.value
                    ? 'bg-blue-500/10 border-blue-500/40'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="weatherApi"
                  value={api.value}
                  checked={weatherApi === api.value}
                  onChange={(e) => setWeatherApi(e.target.value)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  weatherApi === api.value
                    ? 'border-blue-400 bg-blue-400'
                    : 'border-white/30'
                }`}>
                  {weatherApi === api.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <div className="flex-1">
                  <div className="text-white font-medium">{api.label}</div>
                  <div className="text-white/60 text-sm font-light">{api.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Weather Data Types Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Weather Data Types</h3>
          <p className="text-white/60 text-sm font-light mb-8 text-center max-w-2xl mx-auto">
            Select the types of weather data you want to integrate for HVAC optimization
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {weatherDataTypes.map((type) => {
              const isSelected = selectedWeatherTypes.includes(type.id);
              const IconComponent = type.icon;
              
              return (
                <div
                  key={type.id}
                  onClick={() => handleWeatherTypeToggle(type.id)}
                  className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    isSelected
                      ? type.color === 'blue'
                        ? 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/20'
                        : type.color === 'cyan'
                        ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/20'
                        : 'bg-green-500/10 border-green-500/40 shadow-lg shadow-green-500/20'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  {/* Selection indicator */}
                  <div className="absolute top-4 right-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? type.color === 'blue'
                          ? 'border-blue-400 bg-blue-400'
                          : type.color === 'cyan'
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
                      ? type.color === 'blue'
                        ? 'bg-blue-500/20'
                        : type.color === 'cyan'
                        ? 'bg-cyan-500/20'
                        : 'bg-green-500/20'
                      : 'bg-white/10'
                  }`}>
                    <IconComponent className={`w-6 h-6 transition-colors duration-300 ${
                      isSelected
                        ? type.color === 'blue'
                          ? 'text-blue-400'
                          : type.color === 'cyan'
                          ? 'text-cyan-400'
                          : 'text-green-400'
                        : 'text-white/60'
                    }`} />
                  </div>

                  {/* Content */}
                  <h4 className={`text-lg font-medium mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-white/80'
                  }`}>
                    {type.name}
                  </h4>
                  
                  <p className={`text-sm font-light mb-4 transition-colors duration-300 ${
                    isSelected ? 'text-white/80' : 'text-white/60'
                  }`}>
                    {type.description}
                  </p>

                  {/* Data Points */}
                  <div className="space-y-2 mb-4">
                    <div className="text-xs font-medium text-white/70 mb-2">Data Points:</div>
                    <div className="flex flex-wrap gap-1">
                      {type.dataPoints.slice(0, 3).map((point, index) => (
                        <span
                          key={index}
                          className={`px-2 py-1 rounded text-xs font-light transition-colors duration-300 ${
                            isSelected
                              ? type.color === 'blue'
                                ? 'bg-blue-500/20 text-blue-300'
                                : type.color === 'cyan'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-green-500/20 text-green-300'
                              : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {point}
                        </span>
                      ))}
                      {type.dataPoints.length > 3 && (
                        <span className="px-2 py-1 rounded text-xs font-light bg-white/10 text-white/40">
                          +{type.dataPoints.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Time Range */}
                  <div className="text-xs text-white/50 font-light">
                    {type.timeRange}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Integration Preview */}
        {selectedWeatherTypes.length > 0 && locationValidated && (
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
            <h3 className="text-white font-medium mb-6 text-center">Integration Preview</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <MapPin className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">Location</div>
                <div className="text-white/60 text-sm font-light">Validated</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Cloud className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">{weatherApis.find(api => api.value === weatherApi)?.label}</div>
                <div className="text-white/60 text-sm font-light">API Provider</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">{selectedWeatherTypes.length}</div>
                <div className="text-white/60 text-sm font-light">Data Types</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-blue-400/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Check className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">Ready</div>
                <div className="text-white/60 text-sm font-light">Integration</div>
              </div>
            </div>
          </div>
        )}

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
            disabled={!isFormValid()}
            className={`flex items-center space-x-2 px-8 py-3 border rounded-lg font-medium transition-all duration-300 hover:scale-[1.02] ${
              isFormValid()
                ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]'
                : 'bg-white/[0.02] border-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            <span>Continue to Training</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeatherIntegrationScreen;