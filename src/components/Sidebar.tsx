import React from 'react';
import { 
  Home, 
  BarChart3, 
  MessageSquare, 
  Package, 
  Plus, 
  List, 
  Upload,
  RefreshCw,
  Eye,
  ChevronDown,
  Zap
} from 'lucide-react';

const Sidebar = () => {
  return (
    <div className="w-64 bg-[#1a1a1a] min-h-screen p-4 border-r border-gray-800">
      {/* Logo */}
      <div className="flex items-center mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center mr-3">
          <Zap className="w-5 h-5 text-black" />
        </div>
        <span className="text-white text-xl font-medium">Gudwork</span>
      </div>

      {/* Dashboard Label */}
      <div className="text-gray-500 text-sm mb-4 font-medium">Dashboard</div>

      {/* Navigation Menu */}
      <nav className="space-y-1 mb-8">
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <ChevronDown className="w-4 h-4 text-gray-400 mr-2" />
          <Home className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 font-medium">Home</span>
        </div>
        
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-800 cursor-pointer">
          <div className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-3 text-yellow-400" />
            <span className="text-white font-medium">Summary Details</span>
          </div>
          <div className="text-gray-400">›</div>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <MessageSquare className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 font-medium">Discussions</span>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <Package className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 font-medium">Products</span>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <Plus className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 font-medium">Add Product</span>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <List className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 font-medium">Product Lists</span>
        </div>
      </nav>

      {/* Status Items */}
      <div className="space-y-2">
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <Upload className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-gray-300 text-sm">Automated imports</span>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <RefreshCw className="w-5 h-5 mr-3 text-gray-400" />
          <div className="flex flex-col">
            <span className="text-gray-300 text-sm">Salesforce</span>
            <span className="text-gray-500 text-xs">last sync yesterday</span>
          </div>
        </div>
        
        <div className="flex items-center p-3 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
          <Eye className="w-5 h-5 mr-3 text-gray-400" />
          <div className="flex flex-col">
            <span className="text-gray-300 text-sm">Viewers</span>
            <span className="text-gray-500 text-xs">last sync yesterday</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;