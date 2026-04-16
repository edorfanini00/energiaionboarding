import React, { useEffect } from 'react';
import { GradientTracing } from './GradientTracing';
import { RetroGrid } from './RetroGrid';

const LoadingScreen = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 6000); // Extended from 3 seconds to 6 seconds

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 text-center max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <h1 className="text-4xl font-light text-white mb-4 tracking-wide">
            Initializing Energia AI
          </h1>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Preparing configuration interface...</p>
        </div>

        {/* Gradient Tracing Animation - Removed horizontal line */}
        <div className="mb-12 flex flex-col items-center space-y-8">
          {/* Vertical line */}
          <GradientTracing
            width={40}
            height={200}
            path="M20,0 L20,200"
            animationDuration={2}
            strokeWidth={2}
          />
          
          {/* Diagonal line */}
          <GradientTracing
            width={300}
            height={100}
            path="M0,80 Q150,20 300,80"
            animationDuration={2.5}
            strokeWidth={2}
          />
        </div>

        {/* Updated Description */}
        <div className="max-w-2xl mx-auto">
          <p className="text-white/70 font-light leading-relaxed">
            You're now setting up Energia AI for this building. This configuration wizard will walk you through connecting to the building's HVAC systems and establishing baseline parameters.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;