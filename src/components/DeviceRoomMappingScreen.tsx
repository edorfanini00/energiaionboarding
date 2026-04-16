import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Check, X, RotateCcw, ZoomIn, ZoomOut, Move3D, Grip } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const DeviceRoomMappingScreen = ({ onComplete, onBack, discoveredDevices }) => {
  const [deviceMappings, setDeviceMappings] = useState({});
  const [draggedDevice, setDraggedDevice] = useState(null);
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [transitioningRooms, setTransitioningRooms] = useState(new Set());
  const [completedRooms, setCompletedRooms] = useState(new Set());
  const [floorplanScale, setFloorplanScale] = useState(1);
  const [floorplanOffset, setFloorplanOffset] = useState({ x: 0, y: 0 });
  const [isDraggingFloorplan, setIsDraggingFloorplan] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const floorplanRef = useRef(null);

  // Sample building floorplan with rooms
  const buildingFloorplan = {
    width: 800,
    height: 600,
    rooms: [
      { id: 'lobby', name: 'Main Lobby', x: 50, y: 50, width: 200, height: 120, type: 'lobby' },
      { id: 'conf-a', name: 'Conference Room A', x: 280, y: 50, width: 150, height: 100, type: 'conference' },
      { id: 'conf-b', name: 'Conference Room B', x: 460, y: 50, width: 150, height: 100, type: 'conference' },
      { id: 'office-101', name: 'Office 101', x: 50, y: 200, width: 120, height: 100, type: 'office' },
      { id: 'office-102', name: 'Office 102', x: 200, y: 200, width: 120, height: 100, type: 'office' },
      { id: 'office-103', name: 'Office 103', x: 350, y: 200, width: 120, height: 100, type: 'office' },
      { id: 'open-office', name: 'Open Office Area', x: 500, y: 200, width: 250, height: 150, type: 'open-office' },
      { id: 'break-room', name: 'Break Room', x: 50, y: 330, width: 100, height: 80, type: 'break-room' },
      { id: 'server-room', name: 'Server Room', x: 180, y: 330, width: 80, height: 80, type: 'server' },
      { id: 'storage', name: 'Storage', x: 290, y: 330, width: 80, height: 80, type: 'storage' },
      { id: 'restroom-m', name: 'Men\'s Restroom', x: 50, y: 440, width: 70, height: 60, type: 'restroom' },
      { id: 'restroom-w', name: 'Women\'s Restroom', x: 140, y: 440, width: 70, height: 60, type: 'restroom' },
      { id: 'mechanical', name: 'Mechanical Room', x: 240, y: 440, width: 120, height: 100, type: 'mechanical' },
    ]
  };

  // Sample discovered devices
  const defaultDevices = [
    { id: 'VAV-001', name: 'VAV Box 1', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
    { id: 'VAV-002', name: 'VAV Box 2', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
    { id: 'VAV-003', name: 'VAV Box 3', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
    { id: 'VAV-004', name: 'VAV Box 4', type: 'VAV', status: 'Online', description: 'Variable Air Volume Box' },
    { id: 'FCU-001', name: 'Fan Coil Unit 1', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
    { id: 'FCU-002', name: 'Fan Coil Unit 2', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
    { id: 'FCU-003', name: 'Fan Coil Unit 3', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
    { id: 'FCU-004', name: 'Fan Coil Unit 4', type: 'FCU', status: 'Online', description: 'Fan Coil Unit' },
  ];

  const devices = discoveredDevices || defaultDevices;

  // Track mouse position for 3D pin
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (draggedDevice && floorplanRef.current) {
        const rect = floorplanRef.current.getBoundingClientRect();
        setMousePosition({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        });
      }
    };

    if (draggedDevice) {
      document.addEventListener('mousemove', handleMouseMove);
      return () => document.removeEventListener('mousemove', handleMouseMove);
    }
  }, [draggedDevice]);

  // Handle floorplan pan and zoom
  const handleFloorplanMouseDown = (e) => {
    if (e.target.closest('.room') || draggedDevice) return;
    setIsDraggingFloorplan(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleFloorplanMouseMove = (e) => {
    if (!isDraggingFloorplan) return;
    
    const deltaX = e.clientX - lastMousePos.x;
    const deltaY = e.clientY - lastMousePos.y;
    
    setFloorplanOffset(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY
    }));
    
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleFloorplanMouseUp = () => {
    setIsDraggingFloorplan(false);
  };

  useEffect(() => {
    if (isDraggingFloorplan) {
      document.addEventListener('mousemove', handleFloorplanMouseMove);
      document.addEventListener('mouseup', handleFloorplanMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleFloorplanMouseMove);
        document.removeEventListener('mouseup', handleFloorplanMouseUp);
      };
    }
  }, [isDraggingFloorplan, lastMousePos]);

  // Drag and drop handlers
  const handleDragStart = (e, device) => {
    setDraggedDevice(device);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', device.id);
    
    // Set a transparent drag image to hide the default one
    const dragImage = new Image();
    dragImage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
    e.dataTransfer.setDragImage(dragImage, 0, 0);
  };

  const handleDragEnd = () => {
    setDraggedDevice(null);
    setHoveredRoom(null);
    setMousePosition({ x: 0, y: 0 });
  };

  const handleRoomDragOver = (e, room) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedDevice) {
      setHoveredRoom(room.id);
    }
  };

  const handleRoomDragLeave = (e, room) => {
    // Only clear hover if we're actually leaving the room element
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setHoveredRoom(null);
    }
  };

  const handleRoomDrop = (e, room) => {
    e.preventDefault();
    if (!draggedDevice) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const floorplanRect = floorplanRef.current.getBoundingClientRect();
    
    // Calculate position relative to the SVG coordinate system
    const svgX = (e.clientX - floorplanRect.left - floorplanOffset.x) / floorplanScale;
    const svgY = (e.clientY - floorplanRect.top - floorplanOffset.y) / floorplanScale;
    
    // Adjust for SVG centering
    const centerOffsetX = (floorplanRect.width / 2 - buildingFloorplan.width / 2);
    const centerOffsetY = (floorplanRect.height / 2 - buildingFloorplan.height / 2);
    
    const dropX = svgX - centerOffsetX / floorplanScale;
    const dropY = svgY - centerOffsetY / floorplanScale;

    // Start transition animation
    setTransitioningRooms(prev => new Set([...prev, room.id]));
    
    // Add device mapping
    setDeviceMappings(prev => ({
      ...prev,
      [draggedDevice.id]: {
        room: room,
        position: { x: dropX, y: dropY },
        timestamp: Date.now()
      }
    }));

    // Complete transition after animation
    setTimeout(() => {
      setTransitioningRooms(prev => {
        const newSet = new Set(prev);
        newSet.delete(room.id);
        return newSet;
      });
      setCompletedRooms(prev => new Set([...prev, room.id]));
    }, 1500);

    setDraggedDevice(null);
    setHoveredRoom(null);
    setMousePosition({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
    setFloorplanScale(prev => Math.min(2, prev + 0.2));
  };

  const handleZoomOut = () => {
    setFloorplanScale(prev => Math.max(0.5, prev - 0.2));
  };

  const handleResetView = () => {
    setFloorplanScale(1);
    setFloorplanOffset({ x: 0, y: 0 });
  };

  const getMappedDevicesCount = () => {
    return Object.keys(deviceMappings).length;
  };

  const getUnmappedDevices = () => {
    return devices.filter(device => !deviceMappings[device.id]);
  };

  const getMappedDevicesForRoom = (roomId) => {
    return Object.entries(deviceMappings)
      .filter(([_, mapping]) => mapping.room.id === roomId)
      .map(([deviceId, mapping]) => ({
        device: devices.find(d => d.id === deviceId),
        mapping
      }));
  };

  const handleComplete = () => {
    onComplete(deviceMappings);
  };

  const getRoomStyle = (room) => {
    const isHovered = hoveredRoom === room.id;
    const isTransitioning = transitioningRooms.has(room.id);
    const isCompleted = completedRooms.has(room.id);
    const hasMappedDevices = getMappedDevicesForRoom(room.id).length > 0;

    let fillColor = 'rgba(255,255,255,0.05)';
    let strokeColor = 'rgba(255,255,255,0.3)';
    let strokeWidth = '1';

    if (isTransitioning) {
      fillColor = 'rgba(34, 197, 94, 0.2)';
      strokeColor = '#22c55e';
      strokeWidth = '2';
    } else if (isCompleted || hasMappedDevices) {
      fillColor = 'rgba(34, 197, 94, 0.1)';
      strokeColor = 'rgba(34, 197, 94, 0.6)';
      strokeWidth = '1';
    } else if (isHovered && draggedDevice) {
      fillColor = 'rgba(34, 197, 94, 0.15)';
      strokeColor = '#22c55e';
      strokeWidth = '2';
    }

    return { fillColor, strokeColor, strokeWidth };
  };

  // Convert mouse position to SVG coordinates for the 3D pin
  const getSvgMousePosition = () => {
    if (!draggedDevice || !floorplanRef.current) return { x: 0, y: 0 };
    
    const rect = floorplanRef.current.getBoundingClientRect();
    const svgX = (mousePosition.x - floorplanOffset.x) / floorplanScale;
    const svgY = (mousePosition.y - floorplanOffset.y) / floorplanScale;
    
    // Adjust for SVG centering
    const centerOffsetX = (rect.width / 2 - buildingFloorplan.width / 2);
    const centerOffsetY = (rect.height / 2 - buildingFloorplan.height / 2);
    
    return {
      x: svgX - centerOffsetX / floorplanScale,
      y: svgY - centerOffsetY / floorplanScale
    };
  };

  const svgMousePos = getSvgMousePosition();

  return (
    <div className="min-h-screen bg-black flex p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex gap-8">
        {/* Left Side - 2D Floorplan */}
        <div className="flex-1 bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-medium mb-1">Building Floorplan</h3>
              <p className="text-white/60 text-sm font-light">Drop devices onto rooms to assign locations</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleZoomOut}
                className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white transition-all duration-300"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleZoomIn}
                className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white transition-all duration-300"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetView}
                className="p-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white transition-all duration-300"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Floorplan Container */}
          <div 
            ref={floorplanRef}
            className="relative h-[600px] bg-gradient-to-br from-gray-900 to-black rounded-xl overflow-hidden border border-white/10"
            onMouseDown={handleFloorplanMouseDown}
            style={{ cursor: isDraggingFloorplan ? 'grabbing' : (draggedDevice ? 'crosshair' : 'grab') }}
          >
            {/* Floorplan SVG */}
            <div
              className="absolute inset-0 transition-transform duration-300 ease-out"
              style={{
                transform: `translate(${floorplanOffset.x}px, ${floorplanOffset.y}px) scale(${floorplanScale})`,
                transformOrigin: 'center center'
              }}
            >
              <svg
                width={buildingFloorplan.width}
                height={buildingFloorplan.height}
                viewBox={`0 0 ${buildingFloorplan.width} ${buildingFloorplan.height}`}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              >
                {/* Building outline */}
                <rect
                  x="40"
                  y="40"
                  width={buildingFloorplan.width - 80}
                  height={buildingFloorplan.height - 80}
                  fill="none"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                />

                {/* Grid pattern */}
                <defs>
                  <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                    <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
                  </pattern>
                  
                  {/* Futuristic 3D Pin gradients */}
                  <linearGradient id="futuristicPinMain" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00f5ff" />
                    <stop offset="30%" stopColor="#0ea5e9" />
                    <stop offset="70%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1e40af" />
                  </linearGradient>
                  
                  <linearGradient id="futuristicPinCore" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#00f5ff" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                  
                  <linearGradient id="futuristicPinGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22c55e" />
                    <stop offset="50%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  
                  {/* Pin shadow gradient */}
                  <radialGradient id="futuristicPinShadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(0, 245, 255, 0.4)" />
                    <stop offset="100%" stopColor="rgba(0, 245, 255, 0)" />
                  </radialGradient>
                  
                  {/* Pulsing energy core */}
                  <radialGradient id="energyCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="30%" stopColor="#00f5ff" />
                    <stop offset="70%" stopColor="rgba(0, 245, 255, 0.6)" />
                    <stop offset="100%" stopColor="rgba(0, 245, 255, 0)" />
                  </radialGradient>
                  
                  {/* Holographic ring */}
                  <linearGradient id="holoRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(34, 197, 94, 0.8)" />
                    <stop offset="50%" stopColor="rgba(16, 185, 129, 0.6)" />
                    <stop offset="100%" stopColor="rgba(5, 150, 105, 0.4)" />
                  </linearGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Rooms */}
                {buildingFloorplan.rooms.map((room) => {
                  const { fillColor, strokeColor, strokeWidth } = getRoomStyle(room);
                  const mappedDevices = getMappedDevicesForRoom(room.id);
                  
                  return (
                    <g key={room.id}>
                      {/* Room rectangle */}
                      <rect
                        x={room.x}
                        y={room.y}
                        width={room.width}
                        height={room.height}
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        className="room transition-all duration-300 cursor-pointer"
                        onDragOver={(e) => handleRoomDragOver(e, room)}
                        onDragLeave={(e) => handleRoomDragLeave(e, room)}
                        onDrop={(e) => handleRoomDrop(e, room)}
                      />
                      
                      {/* Room label */}
                      <text
                        x={room.x + room.width / 2}
                        y={room.y + room.height / 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="text-xs fill-white/80 pointer-events-none select-none"
                        style={{ fontSize: '12px' }}
                      >
                        {room.name}
                      </text>

                      {/* Futuristic device pins for placed devices */}
                      {mappedDevices.map(({ device, mapping }, index) => (
                        <g key={device.id}>
                          {/* Pin shadow/glow base */}
                          <ellipse
                            cx={mapping.position.x}
                            cy={mapping.position.y + 12}
                            rx="18"
                            ry="8"
                            fill="url(#futuristicPinShadow)"
                            className="opacity-60"
                          />
                          
                          {/* Holographic base ring */}
                          <circle
                            cx={mapping.position.x}
                            cy={mapping.position.y}
                            r="12"
                            fill="none"
                            stroke="url(#holoRing)"
                            strokeWidth="2"
                            className="animate-pulse"
                            style={{ animationDuration: '2s' }}
                          />
                          
                          {/* Main pin body - sleek vertical design */}
                          <g>
                            {/* Pin base platform */}
                            <circle
                              cx={mapping.position.x}
                              cy={mapping.position.y}
                              r="8"
                              fill="url(#futuristicPinMain)"
                              stroke="#ffffff"
                              strokeWidth="1"
                              style={{
                                filter: 'drop-shadow(0 2px 4px rgba(0, 245, 255, 0.3))'
                              }}
                            />
                            
                            {/* Pin shaft - sleek cylinder */}
                            <rect
                              x={mapping.position.x - 4}
                              y={mapping.position.y - 16}
                              width="8"
                              height="16"
                              fill="url(#futuristicPinMain)"
                              stroke="#ffffff"
                              strokeWidth="1"
                              rx="4"
                              style={{
                                filter: 'drop-shadow(0 2px 4px rgba(0, 245, 255, 0.3))'
                              }}
                            />
                            
                            {/* Pin top - crystal-like head */}
                            <polygon
                              points={`${mapping.position.x},${mapping.position.y - 20} ${mapping.position.x - 6},${mapping.position.y - 14} ${mapping.position.x + 6},${mapping.position.y - 14}`}
                              fill="url(#futuristicPinCore)"
                              stroke="#ffffff"
                              strokeWidth="1"
                              style={{
                                filter: 'drop-shadow(0 2px 4px rgba(0, 245, 255, 0.4))'
                              }}
                            />
                            
                            {/* Energy core - pulsing center */}
                            <circle
                              cx={mapping.position.x}
                              cy={mapping.position.y - 8}
                              r="3"
                              fill="url(#energyCore)"
                              className="animate-pulse"
                              style={{ animationDuration: '1.5s' }}
                            />
                            
                            {/* Holographic data streams */}
                            <circle
                              cx={mapping.position.x}
                              cy={mapping.position.y - 8}
                              r="6"
                              fill="none"
                              stroke="rgba(0, 245, 255, 0.6)"
                              strokeWidth="1"
                              strokeDasharray="2,2"
                              className="animate-spin"
                              style={{ animationDuration: '3s' }}
                            />
                          </g>
                          
                          {/* Device type label with futuristic styling */}
                          <text
                            x={mapping.position.x}
                            y={mapping.position.y - 28}
                            textAnchor="middle"
                            className="fill-cyan-400 font-bold pointer-events-none select-none"
                            style={{ 
                              fontSize: '10px',
                              filter: 'drop-shadow(0 0 2px rgba(0, 245, 255, 0.8))'
                            }}
                          >
                            {device.type}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })}

                {/* Futuristic Moving Pin */}
                {draggedDevice && svgMousePos.x > 0 && svgMousePos.y > 0 && (
                  <g className="pointer-events-none">
                    {/* Pin shadow/glow base */}
                    <ellipse
                      cx={svgMousePos.x}
                      cy={svgMousePos.y + 15}
                      rx="22"
                      ry="10"
                      fill="url(#futuristicPinShadow)"
                      className="opacity-80"
                    />
                    
                    {/* Holographic base ring */}
                    <circle
                      cx={svgMousePos.x}
                      cy={svgMousePos.y}
                      r="15"
                      fill="none"
                      stroke="url(#holoRing)"
                      strokeWidth="3"
                      className="animate-pulse"
                      style={{ animationDuration: '1s' }}
                    />
                    
                    {/* Main pin body - larger for dragging */}
                    <g>
                      {/* Pin base platform */}
                      <circle
                        cx={svgMousePos.x}
                        cy={svgMousePos.y}
                        r="10"
                        fill="url(#futuristicPinMain)"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{
                          filter: 'drop-shadow(0 4px 8px rgba(0, 245, 255, 0.5))'
                        }}
                      />
                      
                      {/* Pin shaft - sleek cylinder */}
                      <rect
                        x={svgMousePos.x - 5}
                        y={svgMousePos.y - 20}
                        width="10"
                        height="20"
                        fill="url(#futuristicPinMain)"
                        stroke="#ffffff"
                        strokeWidth="2"
                        rx="5"
                        style={{
                          filter: 'drop-shadow(0 4px 8px rgba(0, 245, 255, 0.5))'
                        }}
                      />
                      
                      {/* Pin top - crystal-like head */}
                      <polygon
                        points={`${svgMousePos.x},${svgMousePos.y - 25} ${svgMousePos.x - 8},${svgMousePos.y - 18} ${svgMousePos.x + 8},${svgMousePos.y - 18}`}
                        fill="url(#futuristicPinCore)"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{
                          filter: 'drop-shadow(0 4px 8px rgba(0, 245, 255, 0.6))'
                        }}
                      />
                      
                      {/* Energy core - pulsing center */}
                      <circle
                        cx={svgMousePos.x}
                        cy={svgMousePos.y - 10}
                        r="4"
                        fill="url(#energyCore)"
                        className="animate-pulse"
                        style={{ animationDuration: '0.8s' }}
                      />
                      
                      {/* Holographic data streams */}
                      <circle
                        cx={svgMousePos.x}
                        cy={svgMousePos.y - 10}
                        r="8"
                        fill="none"
                        stroke="rgba(0, 245, 255, 0.8)"
                        strokeWidth="1"
                        strokeDasharray="3,3"
                        className="animate-spin"
                        style={{ animationDuration: '2s' }}
                      />
                      
                      {/* Secondary data ring */}
                      <circle
                        cx={svgMousePos.x}
                        cy={svgMousePos.y - 10}
                        r="12"
                        fill="none"
                        stroke="rgba(34, 197, 94, 0.6)"
                        strokeWidth="1"
                        strokeDasharray="2,4"
                        className="animate-spin"
                        style={{ animationDuration: '3s', animationDirection: 'reverse' }}
                      />
                    </g>
                    
                    {/* Device type in pin with glow */}
                    <text
                      x={svgMousePos.x}
                      y={svgMousePos.y - 7}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-white font-bold pointer-events-none select-none"
                      style={{ 
                        fontSize: '8px',
                        filter: 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.8))'
                      }}
                    >
                      {draggedDevice.type}
                    </text>
                    
                    {/* Device name label with futuristic glow */}
                    <text
                      x={svgMousePos.x}
                      y={svgMousePos.y - 35}
                      textAnchor="middle"
                      className="fill-cyan-400 font-bold pointer-events-none select-none"
                      style={{ 
                        fontSize: '12px',
                        filter: 'drop-shadow(0 0 4px rgba(0, 245, 255, 1))'
                      }}
                    >
                      {draggedDevice.name}
                    </text>
                    
                    {/* Pulsing energy rings */}
                    <circle
                      cx={svgMousePos.x}
                      cy={svgMousePos.y - 10}
                      r="20"
                      fill="none"
                      stroke="rgba(0, 245, 255, 0.4)"
                      strokeWidth="2"
                      className="animate-ping"
                      style={{ animationDuration: '1s' }}
                    />
                    <circle
                      cx={svgMousePos.x}
                      cy={svgMousePos.y - 10}
                      r="30"
                      fill="none"
                      stroke="rgba(34, 197, 94, 0.3)"
                      strokeWidth="1"
                      className="animate-ping"
                      style={{ animationDuration: '1.5s', animationDelay: '0.3s' }}
                    />
                    <circle
                      cx={svgMousePos.x}
                      cy={svgMousePos.y - 10}
                      r="40"
                      fill="none"
                      stroke="rgba(0, 245, 255, 0.2)"
                      strokeWidth="1"
                      className="animate-ping"
                      style={{ animationDuration: '2s', animationDelay: '0.6s' }}
                    />
                  </g>
                )}
              </svg>
            </div>

            {/* Controls hint */}
            <div className="absolute bottom-4 left-4 text-white/40 text-xs font-light">
              <div className="flex items-center space-x-2">
                <Move3D className="w-4 h-4" />
                <span>Click and drag to pan • Use zoom controls</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Device List */}
        <div className="w-80 flex-shrink-0 space-y-6">
          {/* Header */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-2xl font-light text-white mb-2">Device Mapping</h2>
            <div className="w-16 h-px bg-white/30 mb-4"></div>
            <p className="text-white/60 font-light text-sm mb-4">
              Drag devices from the list to rooms on the floorplan
            </p>
            <div className="text-white/40 text-sm">
              {getMappedDevicesCount()} of {devices.length} devices mapped
            </div>
          </div>

          {/* Progress */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/80 text-sm">Progress</span>
              <span className="text-white/60 text-sm">{Math.round((getMappedDevicesCount() / devices.length) * 100)}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(getMappedDevicesCount() / devices.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Unmapped Devices */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-medium mb-4">Available Devices</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {getUnmappedDevices().map((device) => (
                <div
                  key={device.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, device)}
                  onDragEnd={handleDragEnd}
                  className="flex items-center space-x-3 p-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-cyan-500/30 rounded-lg cursor-grab active:cursor-grabbing transition-all duration-300 group hover:shadow-lg hover:shadow-cyan-500/10"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{device.type}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{device.name}</div>
                    <div className="text-white/60 text-xs truncate">{device.description}</div>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                    <Grip className="w-4 h-4 text-white/40 group-hover:text-cyan-400" />
                  </div>
                </div>
              ))}
              {getUnmappedDevices().length === 0 && (
                <div className="text-center py-8">
                  <Check className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                  <p className="text-white/60 text-sm">All devices mapped!</p>
                </div>
              )}
            </div>
          </div>

          {/* Mapped Devices Summary */}
          {getMappedDevicesCount() > 0 && (
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-white font-medium mb-4">Mapped Devices</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {Object.entries(deviceMappings).map(([deviceId, mapping]) => {
                  const device = devices.find(d => d.id === deviceId);
                  return (
                    <div key={deviceId} className="flex items-center space-x-3 p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                      <div className="w-6 h-6 bg-cyan-500/20 rounded flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-medium truncate">{device?.name}</div>
                        <div className="text-cyan-400 text-xs truncate">{mapping.room.name}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              onClick={handleComplete}
              disabled={getMappedDevicesCount() === 0}
              className={`flex items-center space-x-2 px-8 py-3 border rounded-lg font-medium transition-all duration-300 hover:scale-[1.02] ${
                getMappedDevicesCount() > 0
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]'
                  : 'bg-white/[0.02] border-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              <span>Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceRoomMappingScreen;