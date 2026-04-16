import React, { useState } from 'react';
import ShimmerButton from './ShimmerButton';
import { RetroGrid } from './RetroGrid';

const WelcomeScreen = ({ onStart }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleGetStarted = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onStart();
    }, 600);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle glow effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className={`relative z-10 text-center max-w-4xl mx-auto transition-all duration-600 ${isAnimating ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}`}>
        {/* Header */}
        <div className="mb-16">
          <h1 className="text-5xl font-light text-white mb-4 tracking-wide">
            Energia AI
          </h1>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-xl text-white/70 mb-2 font-light">Technician Setup Interface</p>
          <p className="text-white/50 font-light">Commercial Building Intelligence Configuration</p>
        </div>

        {/* Main CTA - Centered */}
        <div className="flex justify-center mb-16">
          <ShimmerButton
            onClick={handleGetStarted}
            className="px-12 py-4 text-lg font-medium"
            shimmerDuration="2s"
          >
            Initialize Setup
          </ShimmerButton>
        </div>

        {/* Setup info */}
        <div className="text-center">
          <p className="text-white/40 text-sm font-light mb-6">3-step configuration process</p>
          <div className="flex justify-center space-x-8 text-center">
            <div>
              <div className="text-lg font-medium text-white">~10min</div>
              <div className="text-white/50 text-xs font-light">Setup Time</div>
            </div>
            <div className="w-px h-8 bg-white/20"></div>
            <div>
              <div className="text-lg font-medium text-white">Auto</div>
              <div className="text-white/50 text-xs font-light">Validation</div>
            </div>
            <div className="w-px h-8 bg-white/20"></div>
            <div>
              <div className="text-lg font-medium text-white">Secure</div>
              <div className="text-white/50 text-xs font-light">Protocol</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;