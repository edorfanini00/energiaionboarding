import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

interface StepScreenProps {
  step: {
    id: number;
    title: string;
    subtitle: string;
    fields: Array<{
      name: string;
      label: string;
      type: string;
      required?: boolean;
      placeholder?: string;
      min?: string;
      max?: string;
      options?: string[];
      accept?: string;
      multiple?: boolean;
    }>;
  };
  currentStep: number;
  totalSteps: number;
  onNext: (data: any) => void;
  onBack: () => void;
  formData: any;
}

const StepScreen: React.FC<StepScreenProps> = ({
  step,
  currentStep,
  totalSteps,
  onNext,
  onBack,
  formData
}) => {
  const [stepData, setStepData] = useState<any>({});

  const handleInputChange = (fieldName: string, value: any) => {
    setStepData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleNext = () => {
    onNext(stepData);
  };

  const renderField = (field: any) => {
    const value = stepData[field.name] || formData[field.name] || '';

    // Helper function to render tooltip for productivity parameters
    const renderTooltip = (fieldName: string) => {
      const tooltips = {
        maxProductivityPerPerson: "Highest estimated productivity per occupant per hour under optimal conditions",
        minProductivityPerPerson: "Lowest productivity per occupant under uncomfortable conditions", 
        productivityMidpointDelta: "Comfort drift threshold: How far comfort can drift before productivity drops halfway. Lower values = more sensitive.",
        productivityDecayStiffness: "Productivity decline rate: How steeply productivity drops once comfort is lost. Higher values = steeper decline."
      };

      const tooltipText = tooltips[fieldName as keyof typeof tooltips];
      if (!tooltipText) return null;

      return (
        <div className="relative group ml-2">
          <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center cursor-help text-white/60 text-xs">
            ?
          </div>
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
            <div className="bg-gray-900/95 border border-white/20 rounded-lg px-4 py-3 text-sm text-white shadow-lg backdrop-blur-sm w-80">
              {tooltipText}
            </div>
          </div>
        </div>
      );
    };

    switch (field.type) {
      case 'text':
      case 'number':
        return (
          <div key={field.name} className="mb-6">
            <label className="flex items-center text-white/80 font-light mb-2 text-sm">
              {field.label}
              {['maxProductivityPerPerson', 'minProductivityPerPerson', 'productivityMidpointDelta', 'productivityDecayStiffness'].includes(field.name) && renderTooltip(field.name)}
            </label>
            <input
              type={field.type}
              value={value}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
              placeholder={field.placeholder}
              min={field.min}
              max={field.max}
              step={field.type === 'number' ? 'any' : undefined}
            />
          </div>
        );

      case 'select':
        return (
          <div key={field.name} className="mb-6">
            <label className="block text-white/80 font-light mb-2 text-sm">
              {field.label}
            </label>
            <select
              value={value}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
            >
              <option value="">Select {field.label}</option>
              {field.options?.map((option) => (
                <option key={option} value={option} className="bg-gray-900">
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.name} className="mb-6">
            <label className="block text-white/80 font-light mb-3 text-sm">
              {field.label}
            </label>
            <div className="space-y-2">
              {field.options?.map((option) => (
                <label key={option} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(value || []).includes(option)}
                    onChange={(e) => {
                      const currentValues = value || [];
                      if (e.target.checked) {
                        handleInputChange(field.name, [...currentValues, option]);
                      } else {
                        handleInputChange(field.name, currentValues.filter((v: string) => v !== option));
                      }
                    }}
                    className="w-4 h-4 rounded border-white/20 bg-white/[0.02] text-blue-500 focus:ring-blue-500/30"
                  />
                  <span className="text-white/80 text-sm">{option}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'file':
        return (
          <div key={field.name} className="mb-6">
            <label className="block text-white/80 font-light mb-2 text-sm">
              {field.label}
            </label>
            <input
              type="file"
              onChange={(e) => handleInputChange(field.name, e.target.files)}
              className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 transition-all backdrop-blur-sm"
              accept={field.accept}
              multiple={field.multiple}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 w-full max-w-4xl mx-auto">
        {/* Step Progress */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="text-sm text-white/50 font-light">
              Step {currentStep} of {totalSteps}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Info className="w-12 h-12 text-white/80" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">{step.title}</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">{step.subtitle}</p>
        </div>

        {/* Form Fields */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <div className="max-w-2xl mx-auto">
            {step.fields.map(renderField)}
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
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]"
          >
            <span>Continue</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepScreen;