import React from 'react';
import { ChevronDown } from 'lucide-react';

const SalesStatistic = () => {
  const data = [
    { year: '2017', value: 2.1 },
    { year: '2018', value: 1.8 },
    { year: '2019', value: 2.5 },
    { year: '2020', value: 2.8 },
    { year: '2021', value: 2.2 },
    { year: '2022', value: 1.9 },
  ];

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-[#1a1a1a] rounded-xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-white text-xl font-medium">Sales statistic</h3>
        <div className="flex items-center bg-[#2a2a2a] rounded-lg px-3 py-2 border border-gray-700">
          <span className="text-gray-300 text-sm font-medium mr-2">Annual</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      <div className="relative h-64">
        {/* Grid lines */}
        <div className="absolute inset-0">
          {[0, 1, 2, 3].map((line) => (
            <div
              key={line}
              className="absolute w-full border-t border-gray-700 border-dashed"
              style={{ top: `${line * 25}%` }}
            ></div>
          ))}
        </div>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-gray-400 text-sm -ml-12">
          <span>3M</span>
          <span>2M</span>
          <span>1M</span>
          <span>0</span>
        </div>

        {/* Bars */}
        <div className="h-full flex items-end justify-between px-4">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center mx-2">
              <div 
                className="w-full rounded-t-lg relative bg-gradient-to-t from-yellow-600 to-yellow-400"
                style={{
                  height: `${(item.value / maxValue) * 200}px`,
                }}
              >
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </div>
              <div className="text-gray-400 text-sm mt-4 font-medium">{item.year}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SalesStatistic;