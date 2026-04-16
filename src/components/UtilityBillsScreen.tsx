import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Receipt, Upload, Calendar, TrendingUp, Zap, Droplets, Flame, Check, AlertCircle, FileText, Download } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const UtilityBillsScreen = ({ onComplete, onBack, formData }) => {
  const [uploadMethod, setUploadMethod] = useState('manual');
  const [utilityFiles, setUtilityFiles] = useState({
    electricity: [],
    gas: [],
    water: []
  });
  const [manualData, setManualData] = useState({
    electricity: { provider: '', accountNumber: '', avgMonthlyUsage: '', avgMonthlyCost: '' },
    gas: { provider: '', accountNumber: '', avgMonthlyUsage: '', avgMonthlyCost: '' },
    water: { provider: '', accountNumber: '', avgMonthlyUsage: '', avgMonthlyCost: '' }
  });
  const [selectedUtilities, setSelectedUtilities] = useState(['electricity']);
  const [dataRange, setDataRange] = useState('12');

  const utilityTypes = [
    {
      id: 'electricity',
      name: 'Electricity',
      icon: Zap,
      color: 'yellow',
      unit: 'kWh',
      description: 'Electric utility bills and usage data'
    },
    {
      id: 'gas',
      name: 'Natural Gas',
      icon: Flame,
      color: 'orange',
      unit: 'therms',
      description: 'Natural gas consumption for heating'
    },
    {
      id: 'water',
      name: 'Water',
      icon: Droplets,
      color: 'blue',
      unit: 'gallons',
      description: 'Water usage for cooling systems'
    }
  ];

  const dataRangeOptions = [
    { value: '6', label: '6 Months', description: 'Minimum viable data for basic analysis' },
    { value: '12', label: '12 Months', description: 'Recommended for seasonal pattern analysis' },
    { value: '24', label: '24 Months', description: 'Optimal for comprehensive trend analysis' },
    { value: '36', label: '36+ Months', description: 'Maximum accuracy for long-term optimization' }
  ];

  const handleUtilityToggle = (utilityId) => {
    setSelectedUtilities(prev => 
      prev.includes(utilityId) 
        ? prev.filter(id => id !== utilityId)
        : [...prev, utilityId]
    );
  };

  const handleFileUpload = (utilityType, files) => {
    setUtilityFiles(prev => ({
      ...prev,
      [utilityType]: [...prev[utilityType], ...Array.from(files)]
    }));
  };

  const handleRemoveFile = (utilityType, index) => {
    setUtilityFiles(prev => ({
      ...prev,
      [utilityType]: prev[utilityType].filter((_, i) => i !== index)
    }));
  };

  const handleManualDataChange = (utilityType, field, value) => {
    setManualData(prev => ({
      ...prev,
      [utilityType]: {
        ...prev[utilityType],
        [field]: value
      }
    }));
  };

  const handleComplete = () => {
    const stepData = {
      uploadMethod,
      selectedUtilities,
      dataRange: parseInt(dataRange),
      utilityFiles: uploadMethod === 'upload' ? utilityFiles : null,
      manualData: uploadMethod === 'manual' ? manualData : null
    };
    onComplete(stepData);
  };

  const isFormValid = () => {
    if (selectedUtilities.length === 0) return false;
    
    if (uploadMethod === 'upload') {
      return selectedUtilities.some(utility => utilityFiles[utility].length > 0);
    } else {
      return selectedUtilities.some(utility => {
        const data = manualData[utility];
        return data.provider && data.avgMonthlyUsage && data.avgMonthlyCost;
      });
    }
  };

  const getTotalFiles = () => {
    return Object.values(utilityFiles).reduce((total, files) => total + files.length, 0);
  };

  const getUtilityIcon = (utilityId) => {
    const utility = utilityTypes.find(u => u.id === utilityId);
    return utility ? utility.icon : FileText;
  };

  const getUtilityColor = (utilityId) => {
    const utility = utilityTypes.find(u => u.id === utilityId);
    return utility ? utility.color : 'gray';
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
            <span className="text-sm text-white/50 font-light">Step 6 of 7</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(6 / 7) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Receipt className="w-12 h-12 text-white/80" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Utility Bills & Energy Data</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Upload utility bills or enter consumption data for baseline energy analysis</p>
        </div>

        {/* Data Input Method */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Data Input Method</h3>
          
          <div className="flex justify-center mb-8">
            <div className="flex bg-white/[0.02] rounded-lg p-1 border border-white/10">
              <button
                onClick={() => setUploadMethod('upload')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  uploadMethod === 'upload'
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/60 hover:text-white/80'
                }`}
              >
                Upload Bills
              </button>
              <button
                onClick={() => setUploadMethod('manual')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  uploadMethod === 'manual'
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/60 hover:text-white/80'
                }`}
              >
                Manual Entry
              </button>
            </div>
          </div>

          <p className="text-white/60 text-sm font-light text-center max-w-2xl mx-auto">
            {uploadMethod === 'upload' 
              ? 'Upload PDF or image files of your utility bills for automatic data extraction'
              : 'Manually enter utility provider information and average consumption data'
            }
          </p>
        </div>

        {/* Data Range Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Historical Data Range</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {dataRangeOptions.map((option) => (
              <label
                key={option.value}
                className={`p-4 rounded-xl cursor-pointer transition-all duration-300 border text-center ${
                  dataRange === option.value
                    ? 'bg-blue-500/10 border-blue-500/40'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="dataRange"
                  value={option.value}
                  checked={dataRange === option.value}
                  onChange={(e) => setDataRange(e.target.value)}
                  className="sr-only"
                />
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                  dataRange === option.value ? 'bg-blue-500/20' : 'bg-white/10'
                }`}>
                  <Calendar className={`w-4 h-4 ${
                    dataRange === option.value ? 'text-blue-400' : 'text-white/60'
                  }`} />
                </div>
                <div className={`font-medium mb-1 ${
                  dataRange === option.value ? 'text-white' : 'text-white/80'
                }`}>
                  {option.label}
                </div>
                <div className={`text-xs font-light ${
                  dataRange === option.value ? 'text-white/80' : 'text-white/60'
                }`}>
                  {option.description}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Utility Types Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Utility Types</h3>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {utilityTypes.map((utility) => {
              const isSelected = selectedUtilities.includes(utility.id);
              const IconComponent = utility.icon;
              
              return (
                <div
                  key={utility.id}
                  onClick={() => handleUtilityToggle(utility.id)}
                  className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    isSelected
                      ? utility.color === 'yellow'
                        ? 'bg-yellow-500/10 border-yellow-500/40 shadow-lg shadow-yellow-500/20'
                        : utility.color === 'orange'
                        ? 'bg-orange-500/10 border-orange-500/40 shadow-lg shadow-orange-500/20'
                        : 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/20'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  {/* Selection indicator */}
                  <div className="absolute top-4 right-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                      isSelected
                        ? utility.color === 'yellow'
                          ? 'border-yellow-400 bg-yellow-400'
                          : utility.color === 'orange'
                          ? 'border-orange-400 bg-orange-400'
                          : 'border-blue-400 bg-blue-400'
                        : 'border-white/30'
                    }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-all duration-300 ${
                    isSelected
                      ? utility.color === 'yellow'
                        ? 'bg-yellow-500/20'
                        : utility.color === 'orange'
                        ? 'bg-orange-500/20'
                        : 'bg-blue-500/20'
                      : 'bg-white/10'
                  }`}>
                    <IconComponent className={`w-6 h-6 transition-colors duration-300 ${
                      isSelected
                        ? utility.color === 'yellow'
                          ? 'text-yellow-400'
                          : utility.color === 'orange'
                          ? 'text-orange-400'
                          : 'text-blue-400'
                        : 'text-white/60'
                    }`} />
                  </div>

                  {/* Content */}
                  <h4 className={`text-lg font-medium mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-white/80'
                  }`}>
                    {utility.name}
                  </h4>
                  
                  <p className={`text-sm font-light mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-white/80' : 'text-white/60'
                  }`}>
                    {utility.description}
                  </p>

                  <div className={`text-xs font-light transition-colors duration-300 ${
                    isSelected ? 'text-white/70' : 'text-white/50'
                  }`}>
                    Measured in {utility.unit}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Data Input Forms */}
          {selectedUtilities.length > 0 && (
            <div className="space-y-6">
              {selectedUtilities.map((utilityId) => {
                const utility = utilityTypes.find(u => u.id === utilityId);
                const IconComponent = utility.icon;
                
                return (
                  <div key={utilityId} className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        utility.color === 'yellow'
                          ? 'bg-yellow-500/20'
                          : utility.color === 'orange'
                          ? 'bg-orange-500/20'
                          : 'bg-blue-500/20'
                      }`}>
                        <IconComponent className={`w-5 h-5 ${
                          utility.color === 'yellow'
                            ? 'text-yellow-400'
                            : utility.color === 'orange'
                            ? 'text-orange-400'
                            : 'text-blue-400'
                        }`} />
                      </div>
                      <h4 className="text-white font-medium text-lg">{utility.name}</h4>
                    </div>

                    {uploadMethod === 'upload' ? (
                      <div>
                        <div className="border-2 border-dashed border-white/20 rounded-lg p-6 hover:border-white/30 transition-colors mb-4">
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => handleFileUpload(utilityId, e.target.files)}
                            className="hidden"
                            id={`${utilityId}-files`}
                          />
                          <label htmlFor={`${utilityId}-files`} className="cursor-pointer block text-center">
                            <Upload className="w-8 h-8 text-white/60 mx-auto mb-3" />
                            <p className="text-white/80 font-medium mb-1">Upload {utility.name} Bills</p>
                            <p className="text-white/60 text-sm font-light">
                              PDF, JPG, PNG files • {dataRange} months of bills recommended
                            </p>
                          </label>
                        </div>

                        {/* Uploaded Files */}
                        {utilityFiles[utilityId].length > 0 && (
                          <div className="space-y-2">
                            <h5 className="text-white/80 font-medium text-sm">Uploaded Files:</h5>
                            {utilityFiles[utilityId].map((file, index) => (
                              <div key={index} className="flex items-center justify-between p-3 bg-white/[0.02] rounded-lg border border-white/10">
                                <div className="flex items-center space-x-3">
                                  <FileText className="w-4 h-4 text-white/60" />
                                  <span className="text-white/80 text-sm">{file.name}</span>
                                  <span className="text-white/50 text-xs">
                                    {(file.size / 1024 / 1024).toFixed(1)} MB
                                  </span>
                                </div>
                                <button
                                  onClick={() => handleRemoveFile(utilityId, index)}
                                  className="text-red-400 hover:text-red-300 transition-colors"
                                >
                                  <AlertCircle className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-white/80 font-light mb-2 text-sm">
                            Utility Provider
                          </label>
                          <input
                            type="text"
                            value={manualData[utilityId].provider}
                            onChange={(e) => handleManualDataChange(utilityId, 'provider', e.target.value)}
                            className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                            placeholder="e.g., Pacific Gas & Electric"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-white/80 font-light mb-2 text-sm">
                            Account Number
                          </label>
                          <input
                            type="text"
                            value={manualData[utilityId].accountNumber}
                            onChange={(e) => handleManualDataChange(utilityId, 'accountNumber', e.target.value)}
                            className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                            placeholder="Account number"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-white/80 font-light mb-2 text-sm">
                            Average Monthly Usage ({utility.unit})
                          </label>
                          <input
                            type="number"
                            value={manualData[utilityId].avgMonthlyUsage}
                            onChange={(e) => handleManualDataChange(utilityId, 'avgMonthlyUsage', e.target.value)}
                            className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                            placeholder={`Average ${utility.unit} per month`}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-white/80 font-light mb-2 text-sm">
                            Average Monthly Cost ($)
                          </label>
                          <input
                            type="number"
                            value={manualData[utilityId].avgMonthlyCost}
                            onChange={(e) => handleManualDataChange(utilityId, 'avgMonthlyCost', e.target.value)}
                            className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                            placeholder="Average cost per month"
                          />
                        </div>
                        
                        {/* Maximum Cost per Hour - only for electricity and gas */}
                        {(utilityId === 'electricity' || utilityId === 'gas') && (
                          <div>
                            <label className="block text-white/80 font-light mb-2 text-sm">
                              Maximum Cost per Hour ({utilityId === 'electricity' ? 'kWh' : 'MMBtu'})
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={manualData[utilityId].maxCostPerHour || ''}
                              onChange={(e) => handleManualDataChange(utilityId, 'maxCostPerHour', e.target.value)}
                              className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                              placeholder={`Maximum ${utilityId === 'electricity' ? 'kWh' : 'MMBtu'} cost per hour`}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Configuration Summary */}
        {selectedUtilities.length > 0 && (
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
            <h3 className="text-white font-medium mb-6 text-center">Configuration Summary</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Receipt className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {uploadMethod === 'upload' ? 'File Upload' : 'Manual Entry'}
                </div>
                <div className="text-white/60 text-sm font-light">Input Method</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">{dataRange} Months</div>
                <div className="text-white/60 text-sm font-light">Data Range</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">{selectedUtilities.length}</div>
                <div className="text-white/60 text-sm font-light">Utility Types</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-5 h-5 text-orange-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {uploadMethod === 'upload' ? getTotalFiles() : selectedUtilities.length}
                </div>
                <div className="text-white/60 text-sm font-light">
                  {uploadMethod === 'upload' ? 'Files Uploaded' : 'Entries'}
                </div>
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
            <span>Complete Setup</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UtilityBillsScreen;