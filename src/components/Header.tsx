import React from 'react';
import { Bell, ChevronDown, Calendar, BarChart3, Zap } from 'lucide-react';

const Header = () => {
  return (
    <div className="bg-[#0a0a0a] px-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-medium mb-6">Summary Details</h1>
          <div className="flex space-x-8">
            <button className="flex items-center text-yellow-400 border-b-2 border-yellow-400 pb-3">
              <BarChart3 className="w-4 h-4 mr-2" />
              <span className="font-medium">Overview</span>
            </button>
            <button className="flex items-center text-gray-400 hover:text-white pb-3 transition-colors">
              <Zap className="w-4 h-4 mr-2" />
              <span className="font-medium">PPC</span>
            </button>
            <button className="flex items-center text-gray-400 hover:text-white pb-3 transition-colors">
              <Calendar className="w-4 h-4 mr-2" />
              <span className="font-medium">Year to year</span>
            </button>
            <button className="flex items-center text-gray-400 hover:text-white pb-3 transition-colors">
              <span className="mr-2">✏️</span>
              <span className="font-medium">Customize</span>
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Bell className="w-6 h-6 text-gray-400 hover:text-white cursor-pointer transition-colors" />
          <div className="flex items-center bg-[#1a1a1a] rounded-lg px-4 py-2 border border-gray-700">
            <Calendar className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-white font-medium">30 Days - 21 Oct 2024</span>
            <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;