import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Users, Calendar, Clock, Upload, Plus, Minus, Check, Building, Coffee, Moon, Sun } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const OccupancyConfigurationScreen = ({ onComplete, onBack, formData }) => {
  const [occupancyType, setOccupancyType] = useState('standard');
  const [scheduleMethod, setScheduleMethod] = useState('template');
  const [selectedTemplate, setSelectedTemplate] = useState('office');
  const [customSchedule, setCustomSchedule] = useState({
    monday: { start: '08:00', end: '17:00', occupied: true },
    tuesday: { start: '08:00', end: '17:00', occupied: true },
    wednesday: { start: '08:00', end: '17:00', occupied: true },
    thursday: { start: '08:00', end: '17:00', occupied: true },
    friday: { start: '08:00', end: '17:00', occupied: true },
    saturday: { start: '', end: '', occupied: false },
    sunday: { start: '', end: '', occupied: false }
  });
  const [holidaySchedule, setHolidaySchedule] = useState('reduced');
  const [occupancyFile, setOccupancyFile] = useState(null);

  const occupancyTypes = [
    {
      value: 'standard',
      label: 'Standard Occupancy',
      description: 'Regular business hours with predictable patterns',
      icon: Building,
      color: 'blue'
    },
    {
      value: 'continuous',
      label: 'Continuous Operation',
      description: '24/7 operation with shift-based occupancy',
      icon: Clock,
      color: 'green'
    }
  ];

  const scheduleTemplates = [
    {
      value: 'office',
      label: 'Standard Office',
      description: 'Monday-Friday, 8 AM - 5 PM',
      schedule: 'Weekdays: 8:00 AM - 5:00 PM\nWeekends: Unoccupied'
    },
    {
      value: 'retail',
      label: 'Retail Store',
      description: 'Monday-Saturday, 9 AM - 9 PM, Sunday 11 AM - 6 PM',
      schedule: 'Mon-Sat: 9:00 AM - 9:00 PM\nSunday: 11:00 AM - 6:00 PM'
    },
    {
      value: 'school',
      label: 'Educational Facility',
      description: 'Monday-Friday, 7 AM - 6 PM',
      schedule: 'Weekdays: 7:00 AM - 6:00 PM\nWeekends: Unoccupied'
    },
    {
      value: 'healthcare',
      label: 'Healthcare Facility',
      description: '24/7 operation with varying intensity',
      schedule: '24/7 Operation\nPeak: 6:00 AM - 10:00 PM'
    },
    {
      value: 'custom',
      label: 'Custom Schedule',
      description: 'Define your own occupancy patterns',
      schedule: 'User-defined schedule'
    }
  ];

  const holidayOptions = [
    { value: 'normal', label: 'Normal Operation', description: 'Maintain regular schedule during holidays' },
    { value: 'reduced', label: 'Reduced Hours', description: 'Limited occupancy during holiday periods' },
    { value: 'closed', label: 'Closed', description: 'Building unoccupied during major holidays' }
  ];

  const handleDayToggle = (day) => {
    setCustomSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        occupied: !prev[day].occupied,
        start: !prev[day].occupied ? '08:00' : '',
        end: !prev[day].occupied ? '17:00' : ''
      }
    }));
  };

  const handleTimeChange = (day, field, value) => {
    setCustomSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    setOccupancyFile(file);
  };

  const handleComplete = () => {
    const stepData = {
      occupancyType,
      scheduleMethod,
      selectedTemplate: scheduleMethod === 'template' ? selectedTemplate : null,
      customSchedule: scheduleMethod === 'custom' ? customSchedule : null,
      occupancyFile: scheduleMethod === 'upload' ? occupancyFile : null,
      holidaySchedule
    };
    onComplete(stepData);
  };

  const isFormValid = () => {
    if (scheduleMethod === 'upload') {
      return occupancyFile !== null;
    }
    if (scheduleMethod === 'custom') {
      return Object.values(customSchedule).some(day => day.occupied);
    }
    return selectedTemplate !== '';
  };

  const getDayName = (day) => {
    const names = {
      monday: 'Monday',
      tuesday: 'Tuesday',
      wednesday: 'Wednesday',
      thursday: 'Thursday',
      friday: 'Friday',
      saturday: 'Saturday',
      sunday: 'Sunday'
    };
    return names[day];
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
            <span className="text-sm text-white/50 font-light">Step 5 of 7</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(5 / 7) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Users className="w-12 h-12 text-white/80" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Occupancy Configuration</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure building occupancy patterns for optimal HVAC scheduling</p>
        </div>

        {/* Occupancy Type Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Occupancy Type</h3>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {occupancyTypes.map((type) => {
              const isSelected = occupancyType === type.value;
              const IconComponent = type.icon;
              
              return (
                <div
                  key={type.value}
                  onClick={() => setOccupancyType(type.value)}
                  className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border-2 ${
                    isSelected
                      ? type.color === 'blue'
                        ? 'bg-blue-500/10 border-blue-500/40 shadow-lg shadow-blue-500/20'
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
                        : 'bg-green-500/20'
                      : 'bg-white/10'
                  }`}>
                    <IconComponent className={`w-6 h-6 transition-colors duration-300 ${
                      isSelected
                        ? type.color === 'blue'
                          ? 'text-blue-400'
                          : 'text-green-400'
                        : 'text-white/60'
                    }`} />
                  </div>

                  {/* Content */}
                  <h4 className={`text-lg font-medium mb-2 transition-colors duration-300 ${
                    isSelected ? 'text-white' : 'text-white/80'
                  }`}>
                    {type.label}
                  </h4>
                  
                  <p className={`text-sm font-light transition-colors duration-300 ${
                    isSelected ? 'text-white/80' : 'text-white/60'
                  }`}>
                    {type.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Schedule Configuration Method */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Schedule Configuration</h3>
          
          <div className="flex justify-center mb-8">
            <div className="flex bg-white/[0.02] rounded-lg p-1 border border-white/10">
              <button
                onClick={() => setScheduleMethod('template')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  scheduleMethod === 'template'
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/60 hover:text-white/80'
                }`}
              >
                Use Template
              </button>
              <button
                onClick={() => setScheduleMethod('custom')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  scheduleMethod === 'custom'
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/60 hover:text-white/80'
                }`}
              >
                Custom Schedule
              </button>
              <button
                onClick={() => setScheduleMethod('upload')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  scheduleMethod === 'upload'
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/60 hover:text-white/80'
                }`}
              >
                Upload File
              </button>
            </div>
          </div>

          {/* Template Selection */}
          {scheduleMethod === 'template' && (
            <div className="space-y-4">
              {scheduleTemplates.map((template) => (
                <label
                  key={template.value}
                  className={`flex items-start space-x-4 p-6 rounded-xl cursor-pointer transition-all duration-300 border ${
                    selectedTemplate === template.value
                      ? 'bg-blue-500/10 border-blue-500/40'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="template"
                    value={template.value}
                    checked={selectedTemplate === template.value}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${
                    selectedTemplate === template.value
                      ? 'border-blue-400 bg-blue-400'
                      : 'border-white/30'
                  }`}>
                    {selectedTemplate === template.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="text-white font-medium">{template.label}</h4>
                      {template.value === 'office' && (
                        <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-full">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-white/60 text-sm font-light mb-2">{template.description}</p>
                    <div className="text-white/50 text-xs font-mono whitespace-pre-line">
                      {template.schedule}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}

          {/* Custom Schedule */}
          {scheduleMethod === 'custom' && (
            <div className="space-y-4">
              <p className="text-white/60 text-sm font-light text-center mb-6">
                Configure custom occupancy hours for each day of the week
              </p>
              {Object.entries(customSchedule).map(([day, schedule]) => (
                <div key={day} className="flex items-center space-x-4 p-4 bg-white/[0.02] rounded-lg border border-white/10">
                  <div className="w-24 text-white/80 font-medium">{getDayName(day)}</div>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={schedule.occupied}
                      onChange={() => handleDayToggle(day)}
                      className="w-4 h-4 rounded border-white/20 bg-white/[0.02] text-blue-500 focus:ring-blue-500/30"
                    />
                    <span className="text-white/70 text-sm">Occupied</span>
                  </label>

                  {schedule.occupied && (
                    <>
                      <div className="flex items-center space-x-2">
                        <Sun className="w-4 h-4 text-yellow-400" />
                        <input
                          type="time"
                          value={schedule.start}
                          onChange={(e) => handleTimeChange(day, 'start', e.target.value)}
                          className="px-3 py-2 bg-white/[0.02] border border-white/10 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                        />
                      </div>
                      
                      <span className="text-white/40">to</span>
                      
                      <div className="flex items-center space-x-2">
                        <Moon className="w-4 h-4 text-blue-400" />
                        <input
                          type="time"
                          value={schedule.end}
                          onChange={(e) => handleTimeChange(day, 'end', e.target.value)}
                          className="px-3 py-2 bg-white/[0.02] border border-white/10 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                        />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* File Upload */}
          {scheduleMethod === 'upload' && (
            <div className="text-center">
              <div className="border-2 border-dashed border-white/20 rounded-xl p-8 hover:border-white/30 transition-colors">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".csv,.xlsx,.json"
                  className="hidden"
                  id="occupancy-file"
                />
                <label htmlFor="occupancy-file" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-white/60 mx-auto mb-4" />
                  <h4 className="text-white font-medium mb-2">Upload Occupancy Schedule</h4>
                  <p className="text-white/60 text-sm font-light mb-4">
                    Upload a CSV, Excel, or JSON file with your occupancy schedule
                  </p>
                  {occupancyFile ? (
                    <div className="bg-green-500/20 border border-green-500/40 rounded-lg p-3 inline-block">
                      <span className="text-green-400 text-sm font-medium">{occupancyFile.name}</span>
                    </div>
                  ) : (
                    <div className="bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-6 py-3 inline-block transition-colors">
                      <span className="text-white text-sm">Choose File</span>
                    </div>
                  )}
                </label>
              </div>
              
              <div className="mt-6 text-left max-w-md mx-auto">
                <h5 className="text-white/80 font-medium mb-2 text-sm">Supported formats:</h5>
                <ul className="text-white/60 text-xs space-y-1">
                  <li>• CSV with columns: Day, Start Time, End Time, Occupied</li>
                  <li>• Excel spreadsheet with occupancy schedule</li>
                  <li>• JSON with structured occupancy data</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Holiday Schedule */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Holiday Schedule</h3>
          
          <div className="max-w-2xl mx-auto space-y-4">
            {holidayOptions.map((option) => (
              <label
                key={option.value}
                className={`flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all duration-300 border ${
                  holidaySchedule === option.value
                    ? 'bg-orange-500/10 border-orange-500/40'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="holiday"
                  value={option.value}
                  checked={holidaySchedule === option.value}
                  onChange={(e) => setHolidaySchedule(e.target.value)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  holidaySchedule === option.value
                    ? 'border-orange-400 bg-orange-400'
                    : 'border-white/30'
                }`}>
                  {holidaySchedule === option.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
                <div className="flex-1">
                  <div className="text-white font-medium">{option.label}</div>
                  <div className="text-white/60 text-sm font-light">{option.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Configuration Preview */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-white font-medium mb-6 text-center">Configuration Summary</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Building className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-lg font-light text-white mb-1">
                {occupancyTypes.find(t => t.value === occupancyType)?.label}
              </div>
              <div className="text-white/60 text-sm font-light">Occupancy Type</div>
            </div>
            <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-lg font-light text-white mb-1">
                {scheduleMethod === 'template' ? 'Template' : scheduleMethod === 'custom' ? 'Custom' : 'Upload'}
              </div>
              <div className="text-white/60 text-sm font-light">Schedule Method</div>
            </div>
            <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Coffee className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-lg font-light text-white mb-1">
                {holidayOptions.find(h => h.value === holidaySchedule)?.label}
              </div>
              <div className="text-white/60 text-sm font-light">Holiday Schedule</div>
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

export default OccupancyConfigurationScreen;