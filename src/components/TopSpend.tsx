import React from 'react';

const TopSpend = () => {
  return (
    <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
      <h3 className="text-white text-xl font-medium mb-8">Top Spend</h3>
      
      {/* Donut Chart */}
      <div className="flex items-center justify-center mb-8">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r="70"
              fill="none"
              stroke="#2a2a2a"
              strokeWidth="20"
            />
            {/* Progress circle */}
            <circle
              cx="100"
              cy="100"
              r="70"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="20"
              strokeDasharray={`${2 * Math.PI * 70 * 0.75} ${2 * Math.PI * 70}`}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-white text-lg font-medium">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Total Number */}
      <div className="text-center mb-8">
        <div className="text-white text-5xl font-light">5,388</div>
      </div>

      {/* Bottom Card */}
      <div className="bg-[#2a2a2a] rounded-lg p-4 text-center">
        <div className="text-yellow-400 text-xl font-medium">$2,981</div>
        <div className="text-gray-400 text-sm mt-1">BGT 7417010</div>
      </div>
    </div>
  );
};

export default TopSpend;