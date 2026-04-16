import React, { useState, useEffect } from 'react';
import { Check, Zap, Database, Settings, Download, ArrowRight } from 'lucide-react';

const CompletionScreen = ({ formData }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setIsAnimating(true);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const handleDownloadConfig = () => {
    const config = JSON.stringify(formData, null, 2);
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'energia-ai-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden">
      {/* Subtle background effects only */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className={`relative z-10 text-center max-w-4xl mx-auto transition-all duration-1000 ${isAnimating ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
        {/* Success Icon */}
        <div className="mb-8">
          <div className="relative mx-auto w-24 h-24">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Check className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>
        </div>

        {/* Success Message */}
        <div className="mb-12">
          <h1 className="text-4xl font-light text-white mb-4">
            Configuration Complete
          </h1>
          <div className="w-32 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-xl text-white/70 mb-2 font-light">System initialization in progress</p>
          <p className="text-white/50 font-light">Building integration and AI training will begin automatically</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="bg-white/10 rounded-full h-2 mb-4">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-white/60 text-sm font-light">Initializing systems... {progress}%</p>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Database className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Data Integration</h3>
            <p className="text-white/60 text-sm font-light mb-3">Building systems connected successfully</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-green-400 text-sm font-light">Active</span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Zap className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">AI Training</h3>
            <p className="text-white/60 text-sm font-light mb-3">Machine learning models initializing</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse mr-2"></div>
              <span className="text-yellow-400 text-sm font-light">Processing</span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Settings className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Optimization</h3>
            <p className="text-white/60 text-sm font-light mb-3">Energy optimization scheduled</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-white/40 rounded-full mr-2"></div>
              <span className="text-white/60 text-sm font-light">Pending</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <button
            onClick={handleDownloadConfig}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
          >
            <Download className="w-4 h-4" />
            <span>Download Configuration</span>
          </button>

          <button className="flex items-center justify-center space-x-2 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]">
            <span>Access Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Technical Details */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-medium text-white mb-4">System Status</h3>
          <div className="grid md:grid-cols-2 gap-4 text-left text-sm">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Data Collection</h4>
                <p className="text-white/60 font-light">Baseline data collection initiated (24-48 hours)</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Model Training</h4>
                <p className="text-white/60 font-light">AI models learning building patterns</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Optimization</h4>
                <p className="text-white/60 font-light">Energy optimization deployment</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">4</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Monitoring</h4>
                <p className="text-white/60 font-light">Real-time performance tracking</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletionScreen;