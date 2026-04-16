import React from 'react';

const ActiveBuyers = () => {
  return (
    <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
      <h3 className="text-white text-xl font-medium mb-8">Active Buyers</h3>
      
      {/* Main Number */}
      <div className="text-center mb-8">
        <div className="text-white text-5xl font-light">10.8k</div>
      </div>

      {/* Progress Bars */}
      <div className="space-y-6 mb-8">
        <div className="flex items-center justify-between">
          <span className="text-gray-300 font-medium">THAI</span>
          <div className="flex items-center">
            <div className="w-24 h-2 bg-gray-700 rounded-full mr-4">
              <div className="w-1/2 h-full bg-yellow-400 rounded-full"></div>
            </div>
            <span className="text-white font-medium text-sm">50%</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-300 font-medium">AFR</span>
          <div className="flex items-center">
            <div className="w-24 h-2 bg-gray-700 rounded-full mr-4">
              <div className="w-3/10 h-full bg-yellow-600 rounded-full" style={{width: '30%'}}></div>
            </div>
            <span className="text-white font-medium text-sm">30%</span>
          </div>
        </div>
      </div>

      {/* World Map Placeholder */}
      <div className="bg-[#2a2a2a] rounded-lg h-32 flex items-center justify-center border border-gray-700">
        <div className="text-gray-500 text-4xl">🗺️</div>
      </div>
    </div>
  );
};

export default ActiveBuyers;