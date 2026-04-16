import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Building2, Thermometer, Layers, Ruler, Check, Info, Calculator, Cuboid as Cube, ChevronDown, Edit3, Save, X, Home } from 'lucide-react';
import { RetroGrid } from './RetroGrid';

const BuildingPropertiesScreen = ({ onComplete, onBack, formData }) => {
  const [wallThickness, setWallThickness] = useState('10');
  const [wallThicknessUnit, setWallThicknessUnit] = useState('cm');
  const [controlVolumeSize, setControlVolumeSize] = useState('10');
  const [controlVolumeSizeUnit, setControlVolumeSizeUnit] = useState('cm');
  const [floorHeight, setFloorHeight] = useState('3');
  const [floorHeightUnit, setFloorHeightUnit] = useState('m');
  const [exteriorWallMaterial, setExteriorWallMaterial] = useState('');
  const [interiorWallMaterial, setInteriorWallMaterial] = useState('');
  const [showExteriorDropdown, setShowExteriorDropdown] = useState(false);
  const [showInteriorDropdown, setShowInteriorDropdown] = useState(false);
  const [isEditingExteriorProperties, setIsEditingExteriorProperties] = useState(false);
  const [isEditingInteriorProperties, setIsEditingInteriorProperties] = useState(false);
  const [editedExteriorProperties, setEditedExteriorProperties] = useState({});
  const [editedInteriorProperties, setEditedInteriorProperties] = useState({});
  const [dropdownPosition, setDropdownPosition] = useState({ exterior: 'bottom', interior: 'bottom' });
  
  // Refs for dropdown positioning
  const exteriorDropdownRef = useRef(null);
  const interiorDropdownRef = useRef(null);
  const exteriorButtonRef = useRef(null);
  const interiorButtonRef = useRef(null);

  // Calculate dropdown position
  const calculateDropdownPosition = (buttonRef, type) => {
    if (!buttonRef.current) return 'bottom';
    
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const dropdownHeight = 320; // Approximate height of dropdown
    const spaceBelow = viewportHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    
    // If there's not enough space below but enough space above, position above
    if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
      return 'top';
    }
    
    return 'bottom';
  };

  // Update dropdown position when opening
  const handleDropdownToggle = (type, isOpen) => {
    if (isOpen) {
      const buttonRef = type === 'exterior' ? exteriorButtonRef : interiorButtonRef;
      const position = calculateDropdownPosition(buttonRef, type);
      setDropdownPosition(prev => ({ ...prev, [type]: position }));
    }
    
    if (type === 'exterior') {
      setShowExteriorDropdown(isOpen);
      // Close interior dropdown when opening exterior
      if (isOpen) setShowInteriorDropdown(false);
    } else {
      setShowInteriorDropdown(isOpen);
      // Close exterior dropdown when opening interior
      if (isOpen) setShowExteriorDropdown(false);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exteriorDropdownRef.current && !exteriorDropdownRef.current.contains(event.target)) {
        setShowExteriorDropdown(false);
      }
      if (interiorDropdownRef.current && !interiorDropdownRef.current.contains(event.target)) {
        setShowInteriorDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Recalculate position on window resize
  useEffect(() => {
    const handleResize = () => {
      if (showExteriorDropdown) {
        const position = calculateDropdownPosition(exteriorButtonRef, 'exterior');
        setDropdownPosition(prev => ({ ...prev, exterior: position }));
      }
      if (showInteriorDropdown) {
        const position = calculateDropdownPosition(interiorButtonRef, 'interior');
        setDropdownPosition(prev => ({ ...prev, interior: position }));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [showExteriorDropdown, showInteriorDropdown]);

  const exteriorWallMaterials = [
    {
      id: 'solid_brick',
      name: 'Solid Brick Wall',
      thermalConductivity: 0.72,
      density: 1800,
      heatCapacity: 840,
      description: 'High heat transfer (poor insulator)',
      color: 'red'
    },
    {
      id: 'cavity_brick',
      name: 'Cavity Brick Wall (with insulation)',
      thermalConductivity: 0.40,
      density: 1400,
      heatCapacity: 850,
      description: 'Reduced heat transfer due to insulation',
      color: 'orange'
    },
    {
      id: 'reinforced_concrete',
      name: 'Reinforced Concrete',
      thermalConductivity: 1.40,
      density: 2300,
      heatCapacity: 880,
      description: 'Very high; conducts heat quickly',
      color: 'gray'
    },
    {
      id: 'precast_concrete',
      name: 'Precast Concrete Panels (Insulated)',
      thermalConductivity: 0.12,
      density: 1400,
      heatCapacity: 1000,
      description: 'Low due to built-in insulation',
      color: 'blue'
    },
    {
      id: 'hollow_concrete',
      name: 'Hollow Concrete Block (Uninsulated)',
      thermalConductivity: 0.45,
      density: 1600,
      heatCapacity: 840,
      description: 'Moderate thermal properties',
      color: 'slate'
    },
    {
      id: 'wood_fiberglass',
      name: 'Wood Frame + Fiberglass Insulation',
      thermalConductivity: 0.09,
      density: 250,
      heatCapacity: 1210,
      description: 'Very low (good insulator)',
      color: 'green'
    },
    {
      id: 'wood_cellulose',
      name: 'Wood Frame + Cellulose Insulation',
      thermalConductivity: 0.08,
      density: 220,
      heatCapacity: 1400,
      description: 'Excellent insulation properties',
      color: 'emerald'
    },
    {
      id: 'log_wall',
      name: 'Log Wall (Solid Wood)',
      thermalConductivity: 0.15,
      density: 600,
      heatCapacity: 1600,
      description: 'Natural wood thermal mass',
      color: 'amber'
    },
    {
      id: 'steel_mineral_wool',
      name: 'Steel Stud + Mineral Wool',
      thermalConductivity: 0.045,
      density: 200,
      heatCapacity: 840,
      description: 'Very low (high insulation)',
      color: 'zinc'
    },
    {
      id: 'steel_foam_board',
      name: 'Steel Stud + Foam Board',
      thermalConductivity: 0.035,
      density: 90,
      heatCapacity: 1030,
      description: 'Excellent thermal performance',
      color: 'sky'
    },
    {
      id: 'eifs',
      name: 'EIFS (Exterior Insulation Finish System)',
      thermalConductivity: 0.035,
      density: 90,
      heatCapacity: 1030,
      description: 'Superior insulation system',
      color: 'teal'
    },
    {
      id: 'structural_insulated_panels',
      name: 'Structural Insulated Panels (SIPs)',
      thermalConductivity: 0.035,
      density: 50,
      heatCapacity: 1400,
      description: 'High-performance building system',
      color: 'purple'
    },
    {
      id: 'glazed_curtain_wall',
      name: 'Glazed Curtain Wall (Glass + Metal)',
      thermalConductivity: 1.50,
      density: 2400,
      heatCapacity: 750,
      description: 'High thermal conductivity',
      color: 'cyan'
    },
    {
      id: 'double_skin_facade',
      name: 'Double-Skin Façade',
      thermalConductivity: 0.8,
      density: 1500,
      heatCapacity: 800,
      description: 'Effective average thermal performance',
      color: 'indigo'
    },
    {
      id: 'stone_wall',
      name: 'Stone Wall (Uninsulated)',
      thermalConductivity: 2.00,
      density: 2600,
      heatCapacity: 850,
      description: 'Very high; poor insulator',
      color: 'stone'
    }
  ];

  const interiorWallMaterials = [
    {
      id: 'drywall_gypsum',
      name: 'Drywall / Gypsum Board',
      thermalConductivity: 0.17,
      density: 800,
      heatCapacity: 1090,
      description: 'Standard interior wall material',
      color: 'gray'
    },
    {
      id: 'plaster_solid',
      name: 'Plaster (solid or on lath)',
      thermalConductivity: 0.22,
      density: 1200,
      heatCapacity: 840,
      description: 'Traditional wall finish',
      color: 'stone'
    },
    {
      id: 'wood_solid',
      name: 'Wood (solid lumber, studs, trim)',
      thermalConductivity: 0.12,
      density: 600,
      heatCapacity: 1800,
      description: 'Natural wood construction',
      color: 'amber'
    },
    {
      id: 'plywood_osb',
      name: 'Plywood / OSB',
      thermalConductivity: 0.13,
      density: 650,
      heatCapacity: 1210,
      description: 'Engineered wood products',
      color: 'orange'
    },
    {
      id: 'concrete_interior',
      name: 'Concrete (light interior slab or block)',
      thermalConductivity: 1.2,
      density: 2200,
      heatCapacity: 880,
      description: 'Lightweight concrete for interiors',
      color: 'slate'
    },
    {
      id: 'brick_partition',
      name: 'Brick (partition/non-loadbearing)',
      thermalConductivity: 0.75,
      density: 1700,
      heatCapacity: 840,
      description: 'Interior brick partitions',
      color: 'red'
    },
    {
      id: 'glass_partitions',
      name: 'Glass (partitions, decorative panels)',
      thermalConductivity: 0.93,
      density: 2500,
      heatCapacity: 840,
      description: 'Glass interior partitions',
      color: 'cyan'
    },
    {
      id: 'metal_stud_drywall',
      name: 'Metal Stud + Drywall',
      thermalConductivity: 0.25,
      density: 900,
      heatCapacity: 1000,
      description: 'Steel frame with gypsum board',
      color: 'zinc'
    },
    {
      id: 'wood_stud_drywall',
      name: 'Wood Stud + Drywall',
      thermalConductivity: 0.15,
      density: 700,
      heatCapacity: 1200,
      description: 'Wood frame with gypsum board',
      color: 'green'
    },
    {
      id: 'fiber_cement_board',
      name: 'Fiber Cement Board',
      thermalConductivity: 0.20,
      density: 1300,
      heatCapacity: 1050,
      description: 'Durable cement-based panel',
      color: 'blue'
    },
    {
      id: 'ceramic_tile',
      name: 'Ceramic Tile',
      thermalConductivity: 1.30,
      density: 2300,
      heatCapacity: 800,
      description: 'High thermal mass finish',
      color: 'emerald'
    },
    {
      id: 'vinyl_wallcovering',
      name: 'Vinyl Wallcovering',
      thermalConductivity: 0.19,
      density: 1200,
      heatCapacity: 1400,
      description: 'Flexible wall finish',
      color: 'purple'
    },
    {
      id: 'acoustic_panels',
      name: 'Acoustic Panels',
      thermalConductivity: 0.04,
      density: 100,
      heatCapacity: 1030,
      description: 'Sound-absorbing wall treatment',
      color: 'teal'
    },
    {
      id: 'insulated_metal_panels',
      name: 'Insulated Metal Panels',
      thermalConductivity: 0.03,
      density: 80,
      heatCapacity: 900,
      description: 'High-performance interior panels',
      color: 'sky'
    }
  ];

  const handleExteriorMaterialSelect = (materialId) => {
    setExteriorWallMaterial(materialId);
    setShowExteriorDropdown(false);
    setIsEditingExteriorProperties(false);
    
    const selectedMaterial = exteriorWallMaterials.find(m => m.id === materialId);
    if (selectedMaterial) {
      setEditedExteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
    }
  };

  const handleInteriorMaterialSelect = (materialId) => {
    setInteriorWallMaterial(materialId);
    setShowInteriorDropdown(false);
    setIsEditingInteriorProperties(false);
    
    const selectedMaterial = interiorWallMaterials.find(m => m.id === materialId);
    if (selectedMaterial) {
      setEditedInteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
    }
  };

  const handleEditExteriorProperties = () => {
    const selectedMaterial = getSelectedExteriorMaterial();
    if (selectedMaterial) {
      setEditedExteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
      setIsEditingExteriorProperties(true);
    }
  };

  const handleEditInteriorProperties = () => {
    const selectedMaterial = getSelectedInteriorMaterial();
    if (selectedMaterial) {
      setEditedInteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
      setIsEditingInteriorProperties(true);
    }
  };

  const handleSaveExteriorProperties = () => {
    setIsEditingExteriorProperties(false);
  };

  const handleSaveInteriorProperties = () => {
    setIsEditingInteriorProperties(false);
  };

  const handleCancelExteriorEdit = () => {
    setIsEditingExteriorProperties(false);
    const selectedMaterial = getSelectedExteriorMaterial();
    if (selectedMaterial) {
      setEditedExteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
    }
  };

  const handleCancelInteriorEdit = () => {
    setIsEditingInteriorProperties(false);
    const selectedMaterial = getSelectedInteriorMaterial();
    if (selectedMaterial) {
      setEditedInteriorProperties({
        thermalConductivity: selectedMaterial.thermalConductivity,
        density: selectedMaterial.density,
        heatCapacity: selectedMaterial.heatCapacity
      });
    }
  };

  const handleComplete = () => {
    const selectedExteriorMaterial = getSelectedExteriorMaterial();
    const selectedInteriorMaterial = getSelectedInteriorMaterial();
    
    const finalExteriorProperties = isEditingExteriorProperties || Object.keys(editedExteriorProperties).length > 0 
      ? editedExteriorProperties 
      : selectedExteriorMaterial;

    const finalInteriorProperties = isEditingInteriorProperties || Object.keys(editedInteriorProperties).length > 0 
      ? editedInteriorProperties 
      : selectedInteriorMaterial;

    const stepData = {
      wallThickness: parseFloat(wallThickness),
      wallThicknessUnit,
      controlVolumeSize: parseFloat(controlVolumeSize),
      controlVolumeSizeUnit,
      floorHeight: parseFloat(floorHeight),
      floorHeightUnit,
      exteriorWallMaterial,
      interiorWallMaterial,
      exteriorMaterialProperties: {
        ...selectedExteriorMaterial,
        ...finalExteriorProperties
      },
      interiorMaterialProperties: {
        ...selectedInteriorMaterial,
        ...finalInteriorProperties
      }
    };
    onComplete(stepData);
  };

  // Always allow continuation - no validation required
  const isFormValid = () => {
    return true;
  };

  const getSelectedExteriorMaterial = () => {
    return exteriorWallMaterials.find(m => m.id === exteriorWallMaterial);
  };

  const getSelectedInteriorMaterial = () => {
    return interiorWallMaterials.find(m => m.id === interiorWallMaterial);
  };

  const getCurrentExteriorProperties = () => {
    if (Object.keys(editedExteriorProperties).length > 0) {
      return editedExteriorProperties;
    }
    return getSelectedExteriorMaterial();
  };

  const getCurrentInteriorProperties = () => {
    if (Object.keys(editedInteriorProperties).length > 0) {
      return editedInteriorProperties;
    }
    return getSelectedInteriorMaterial();
  };

  const getMaterialColor = (materialId, materialList) => {
    const material = materialList.find(m => m.id === materialId);
    const colorMap = {
      red: 'red-500',
      orange: 'orange-500',
      gray: 'gray-500',
      blue: 'blue-500',
      slate: 'slate-500',
      green: 'green-500',
      emerald: 'emerald-500',
      amber: 'amber-500',
      zinc: 'zinc-500',
      sky: 'sky-500',
      teal: 'teal-500',
      purple: 'purple-500',
      cyan: 'cyan-500',
      indigo: 'indigo-500',
      stone: 'stone-500'
    };
    return colorMap[material?.color] || 'gray-500';
  };

  const renderMaterialProperties = (material, properties, isEditing, onEdit, onSave, onCancel, onPropertyChange, type) => {
    if (!material) return null;

    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-medium text-white">Thermal Properties</h4>
            {!isEditing && (
              <button
                onClick={onEdit}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 rounded-lg text-blue-400 transition-all duration-300"
              >
                <Edit3 className="w-4 h-4" />
                <span className="text-sm">Edit Properties</span>
              </button>
            )}
            {isEditing && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onSave}
                  className="flex items-center space-x-2 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 rounded-lg text-green-400 transition-all duration-300"
                >
                  <Save className="w-4 h-4" />
                  <span className="text-sm">Save</span>
                </button>
                <button
                  onClick={onCancel}
                  className="flex items-center space-x-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-red-400 transition-all duration-300"
                >
                  <X className="w-4 h-4" />
                  <span className="text-sm">Cancel</span>
                </button>
              </div>
            )}
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {/* Thermal Conductivity */}
            <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
              <div className="text-white/60 text-sm font-light mb-2">Thermal Conductivity</div>
              {isEditing ? (
                <input
                  type="number"
                  step="0.01"
                  value={properties.thermalConductivity || ''}
                  onChange={(e) => onPropertyChange('thermalConductivity', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded text-white text-lg font-medium focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                />
              ) : (
                <div className="text-white text-lg font-medium">
                  {properties?.thermalConductivity} W/m·K
                </div>
              )}
              <div className="text-white/40 text-xs mt-1">Heat transfer rate</div>
            </div>

            {/* Density */}
            <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
              <div className="text-white/60 text-sm font-light mb-2">Density</div>
              {isEditing ? (
                <input
                  type="number"
                  step="1"
                  value={properties.density || ''}
                  onChange={(e) => onPropertyChange('density', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded text-white text-lg font-medium focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                />
              ) : (
                <div className="text-white text-lg font-medium">
                  {properties?.density} kg/m³
                </div>
              )}
              <div className="text-white/40 text-xs mt-1">Material mass</div>
            </div>

            {/* Heat Capacity */}
            <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4">
              <div className="text-white/60 text-sm font-light mb-2">Heat Capacity</div>
              {isEditing ? (
                <input
                  type="number"
                  step="1"
                  value={properties.heatCapacity || ''}
                  onChange={(e) => onPropertyChange('heatCapacity', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 rounded text-white text-lg font-medium focus:outline-none focus:ring-1 focus:ring-blue-400/50"
                />
              ) : (
                <div className="text-white text-lg font-medium">
                  {properties?.heatCapacity} J/kg·K
                </div>
              )}
              <div className="text-white/40 text-xs mt-1">Thermal storage</div>
            </div>
          </div>

          {/* Material Description */}
          <div className="mt-4 p-3 bg-white/[0.02] rounded-lg border border-white/10">
            <div className="text-white/80 text-sm">
              <strong>Material:</strong> {material?.name}
            </div>
            <div className="text-white/60 text-sm mt-1">
              {material?.description}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMaterialDropdown = (materials, selectedMaterial, showDropdown, onToggle, onSelect, type, dropdownRef, buttonRef) => {
    return (
      <div className={`max-w-2xl mx-auto mb-8 ${type === 'exterior' ? 'relative z-50' : 'relative z-40'}`}>
        <div className="relative" ref={dropdownRef}>
          <button
            ref={buttonRef}
            onClick={() => onToggle(!showDropdown)}
            className={`w-full flex items-center justify-between p-4 border rounded-lg text-white transition-all duration-300 ${
              showDropdown 
                ? 'bg-white/[0.08] border-white/30' 
                : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.04]'
            }`}
          >
            <div className="flex items-center space-x-3">
              {selectedMaterial ? (
                <>
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    {type === 'exterior' ? <Building2 className="w-4 h-4 text-white" /> : <Home className="w-4 h-4 text-white" />}
                  </div>
                  <span className="font-medium">{materials.find(m => m.id === selectedMaterial)?.name}</span>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                    {type === 'exterior' ? <Building2 className="w-4 h-4 text-white/60" /> : <Home className="w-4 h-4 text-white/60" />}
                  </div>
                  <span className="text-white/60">Select {type} wall material...</span>
                </>
              )}
            </div>
            <ChevronDown className={`w-5 h-5 text-white/60 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Dropdown Menu */}
          {showDropdown && (
            <div className={`absolute top-full left-0 right-0 mt-2 bg-black/95 border border-white/20 rounded-lg backdrop-blur-md shadow-2xl max-h-80 overflow-y-auto ${
              type === 'exterior' ? 'z-[60]' : 'z-[50]'
            }`}>
              {materials.map((material) => (
                <button
                  key={material.id}
                  onClick={() => onSelect(material.id)}
                  className={`w-full flex items-center space-x-3 p-4 text-left hover:bg-white/[0.08] transition-all duration-300 border-b border-white/5 last:border-b-0 ${
                    selectedMaterial === material.id ? 'bg-white/[0.06]' : ''
                  }`}
                >
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    {type === 'exterior' ? <Building2 className="w-4 h-4 text-white" /> : <Home className="w-4 h-4 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium">{material.name}</div>
                    <div className="text-white/60 text-sm font-light">{material.description}</div>
                    <div className="text-white/40 text-xs mt-1">
                      TC: {material.thermalConductivity} W/m·K • Density: {material.density} kg/m³
                    </div>
                  </div>
                  {selectedMaterial === material.id && (
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black p-8 relative overflow-hidden dark">
      {/* RetroGrid Background */}
      <RetroGrid />
      
      {/* Subtle background effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      {/* Scrollable Content Container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Step Number */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <span className="text-sm text-white/50 font-light">Step 7 of 7</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1 max-w-md mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(7 / 7) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Building2 className="w-12 h-12 text-white/80" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>

          <h2 className="text-3xl font-light text-white mb-4">Building Properties</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-white/60 font-light">Configure building structure and thermal properties for accurate energy modeling</p>
        </div>

        {/* Structural Dimensions - Combined Section */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <Ruler className="w-6 h-6 text-white/80 mr-3" />
            <h3 className="text-xl font-medium text-white">Structural Dimensions</h3>
          </div>
          
          <p className="text-white/60 text-sm font-light mb-8 text-center">
            Configure the key structural dimensions for thermal modeling
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Wall Thickness */}
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-center mb-4">
                <Layers className="w-5 h-5 text-blue-400 mr-2" />
                <h4 className="text-lg font-medium text-white">Wall Thickness</h4>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <input
                    type="number"
                    step="0.1"
                    value={wallThickness}
                    onChange={(e) => setWallThickness(e.target.value)}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white text-center text-xl font-light focus:outline-none focus:ring-1 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all backdrop-blur-sm"
                    placeholder="10"
                  />
                </div>
                
                <div className="flex bg-white/[0.02] rounded-lg p-1 border border-white/10">
                  <button
                    onClick={() => setWallThicknessUnit('cm')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                      wallThicknessUnit === 'cm'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-white/60 hover:text-white/80'
                    }`}
                  >
                    cm
                  </button>
                  <button
                    onClick={() => setWallThicknessUnit('inch')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                      wallThicknessUnit === 'inch'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-white/60 hover:text-white/80'
                    }`}
                  >
                    inch
                  </button>
                </div>
              </div>
              
              <div className="text-center mt-3">
                <span className="text-white/40 text-sm">Default: 10cm</span>
              </div>
            </div>

            {/* Control Volume Size */}
            <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-center mb-4">
                <Cube className="w-5 h-5 text-cyan-400 mr-2" />
                <h4 className="text-lg font-medium text-white">Control Volume Size</h4>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <input
                    type="number"
                    step="0.1"
                    value={controlVolumeSize}
                    onChange={(e) => setControlVolumeSize(e.target.value)}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white text-center text-xl font-light focus:outline-none focus:ring-1 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all backdrop-blur-sm"
                    placeholder="10"
                  />
                </div>
                
                <div className="flex bg-white/[0.02] rounded-lg p-1 border border-white/10">
                  <button
                    onClick={() => setControlVolumeSizeUnit('cm')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                      controlVolumeSizeUnit === 'cm'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-white/60 hover:text-white/80'
                    }`}
                  >
                    cm
                  </button>
                  <button
                    onClick={() => setControlVolumeSizeUnit('inch')}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                      controlVolumeSizeUnit === 'inch'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-white/60 hover:text-white/80'
                    }`}
                  >
                    inch
                  </button>
                </div>
              </div>
              
              <div className="text-center mt-3">
                <span className="text-white/40 text-sm">Standard: 10cm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floor Height Configuration */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <Layers className="w-6 h-6 text-white/80 mr-3" />
            <h3 className="text-xl font-medium text-white">Floor Height</h3>
          </div>
          
          <div className="max-w-md mx-auto">
            <p className="text-white/60 text-sm font-light mb-6 text-center">
              Specify the height of each floor
            </p>
            
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="number"
                  step="0.1"
                  value={floorHeight}
                  onChange={(e) => setFloorHeight(e.target.value)}
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/10 rounded-lg text-white text-center text-2xl font-light focus:outline-none focus:ring-1 focus:ring-green-400/50 focus:border-green-400/50 transition-all backdrop-blur-sm"
                  placeholder="3"
                />
              </div>
              
              <div className="flex bg-white/[0.02] rounded-lg p-1 border border-white/10">
                <button
                  onClick={() => setFloorHeightUnit('m')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                    floorHeightUnit === 'm'
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  m
                </button>
                <button
                  onClick={() => setFloorHeightUnit('ft')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                    floorHeightUnit === 'ft'
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  ft
                </button>
              </div>
            </div>
            
            <div className="text-center mt-4">
              <span className="text-white/40 text-sm">Typical: 3m (10ft)</span>
            </div>
          </div>
        </div>

        {/* Exterior Wall Material Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm relative z-20">
          <div className="flex items-center justify-center mb-6">
            <Building2 className="w-6 h-6 text-white/80 mr-3" />
            <h3 className="text-xl font-medium text-white">Exterior Wall Material</h3>
          </div>
          
          <p className="text-white/60 text-sm font-light mb-8 text-center max-w-2xl mx-auto">
            Select the primary exterior wall material. Thermal properties will be automatically configured and can be customized if needed.
          </p>
          
          {/* Material Dropdown */}
          {renderMaterialDropdown(
            exteriorWallMaterials,
            exteriorWallMaterial,
            showExteriorDropdown,
            (isOpen) => handleDropdownToggle('exterior', isOpen),
            handleExteriorMaterialSelect,
            'exterior',
            exteriorDropdownRef,
            exteriorButtonRef
          )}

          {/* Material Properties Display/Edit */}
          {exteriorWallMaterial && renderMaterialProperties(
            getSelectedExteriorMaterial(),
            getCurrentExteriorProperties(),
            isEditingExteriorProperties,
            handleEditExteriorProperties,
            handleSaveExteriorProperties,
            handleCancelExteriorEdit,
            (property, value) => setEditedExteriorProperties(prev => ({ ...prev, [property]: value })),
            'exterior'
          )}
        </div>

        {/* Interior Wall Material Selection */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm relative z-10">
          <div className="flex items-center justify-center mb-6">
            <Home className="w-6 h-6 text-white/80 mr-3" />
            <h3 className="text-xl font-medium text-white">Interior Wall Material</h3>
          </div>
          
          <p className="text-white/60 text-sm font-light mb-8 text-center max-w-2xl mx-auto">
            Select the primary interior wall material for partitions and internal structures.
          </p>
          
          {/* Material Dropdown */}
          {renderMaterialDropdown(
            interiorWallMaterials,
            interiorWallMaterial,
            showInteriorDropdown,
            (isOpen) => handleDropdownToggle('interior', isOpen),
            handleInteriorMaterialSelect,
            'interior',
            interiorDropdownRef,
            interiorButtonRef
          )}

          {/* Material Properties Display/Edit */}
          {interiorWallMaterial && renderMaterialProperties(
            getSelectedInteriorMaterial(),
            getCurrentInteriorProperties(),
            isEditingInteriorProperties,
            handleEditInteriorProperties,
            handleSaveInteriorProperties,
            handleCancelInteriorEdit,
            (property, value) => setEditedInteriorProperties(prev => ({ ...prev, [property]: value })),
            'interior'
          )}
        </div>

        {/* Configuration Summary */}
        {isFormValid() && (
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
            <h3 className="text-white font-medium mb-6 text-center">Building Configuration Summary</h3>
            <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Layers className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {wallThickness} {wallThicknessUnit}
                </div>
                <div className="text-white/60 text-sm font-light">Wall Thickness</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Cube className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {controlVolumeSize} {controlVolumeSizeUnit}
                </div>
                <div className="text-white/60 text-sm font-light">Control Volume</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Ruler className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {floorHeight} {floorHeightUnit}
                </div>
                <div className="text-white/60 text-sm font-light">Floor Height</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className={`w-10 h-10 bg-${getMaterialColor(exteriorWallMaterial, exteriorWallMaterials)}/20 rounded-lg flex items-center justify-center mx-auto mb-3`}>
                  <Building2 className={`w-5 h-5 text-${getMaterialColor(exteriorWallMaterial, exteriorWallMaterials)}`} />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {getSelectedExteriorMaterial()?.name.split(' ')[0]}
                </div>
                <div className="text-white/60 text-sm font-light">Exterior Wall</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className={`w-10 h-10 bg-${getMaterialColor(interiorWallMaterial, interiorWallMaterials)}/20 rounded-lg flex items-center justify-center mx-auto mb-3`}>
                  <Home className={`w-5 h-5 text-${getMaterialColor(interiorWallMaterial, interiorWallMaterials)}`} />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {getSelectedInteriorMaterial()?.name.split(' ')[0]}
                </div>
                <div className="text-white/60 text-sm font-light">Interior Wall</div>
              </div>
              <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/10">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Calculator className="w-5 h-5 text-orange-400" />
                </div>
                <div className="text-lg font-light text-white mb-1">
                  {getCurrentExteriorProperties()?.thermalConductivity}
                </div>
                <div className="text-white/60 text-sm font-light">Ext. Thermal Cond.</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 px-6 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-lg text-white/80 transition-all duration-300 font-light"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            onClick={handleComplete}
            className="flex items-center space-x-2 px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-[1.02] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]"
          >
            <span>Complete Configuration</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuildingPropertiesScreen;