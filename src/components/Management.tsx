import React from 'react';

const Management = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
  const data = [0.8, 1.0, 0.6, 0.9, 1.2];

  return (
    <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
      <h3 className="text-white text-xl font-medium mb-2">Management</h3>
      <div className="text-gray-400 text-sm mb-8">bom</div>
      
      {/* Main Number */}
      <div className="text-center mb-8">
        <div className="text-white text-5xl font-light">40-189</div>
      </div>

      {/* Bar Chart */}
      <div className="flex items-end justify-between space-x-3 h-24">
        {months.map((month, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div className="w-full flex flex-col space-y-1">
              <div 
                className="w-full bg-gradient-to-t from-yellow-600 to-yellow-400 rounded-full"
                style={{ height: `${data[index] * 35}px` }}
              ></div>
              <div 
                className="w-full bg-gradient-to-t from-gray-600 to-gray-400 rounded-full"
                style={{ height: `${(1.5 - data[index]) * 20}px` }}
              ></div>
            </div>
            <div className="text-gray-400 text-xs mt-3 font-medium">{month}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Management;