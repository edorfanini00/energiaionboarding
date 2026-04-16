import React, { useState, useEffect } from 'react';
import { Check, Zap, Database, Settings, Download, ArrowRight, FileText } from 'lucide-react';
import jsPDF from 'jspdf';

const CompletionScreen = ({ formData }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<'pdf' | 'json'>('pdf');

  useEffect(() => {
    setIsAnimating(true);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const handleDownloadConfig = () => {
    const config = JSON.stringify(formData, null, 2);
    const blob = new Blob([config], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'energia-ai-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ─── PDF Generation ───────────────────────────────────────────
  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      const colors = {
        primary: [255, 255, 255],
        accent: [100, 160, 255],
        muted: [160, 160, 170],
        bg: [10, 10, 14],
        cardBg: [22, 22, 28],
        border: [45, 45, 55],
        sectionAccent: [80, 140, 240],
      };

      // ── helpers ──
      const checkPage = (needed: number) => {
        if (y + needed > pageHeight - margin) {
          doc.addPage();
          y = margin;
          // page bg
          doc.setFillColor(...colors.bg);
          doc.rect(0, 0, pageWidth, pageHeight, 'F');
        }
      };

      const drawSectionHeader = (title: string) => {
        checkPage(18);
        // accent line
        doc.setDrawColor(...colors.sectionAccent);
        doc.setLineWidth(0.8);
        doc.line(margin, y, margin + contentWidth, y);
        y += 6;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(...colors.accent);
        doc.text(title.toUpperCase(), margin, y);
        y += 8;
      };

      const drawKeyValue = (key: string, value: string, indent = 0) => {
        checkPage(8);
        const keyX = margin + indent;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...colors.muted);
        doc.text(key, keyX, y);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...colors.primary);
        // Wrap long values
        const maxValWidth = contentWidth - 70 - indent;
        const lines = doc.splitTextToSize(String(value || '—'), maxValWidth);
        doc.text(lines, keyX + 65, y);
        y += Math.max(lines.length, 1) * 5 + 2;
      };

      const drawSubHeader = (title: string) => {
        checkPage(12);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(180, 200, 255);
        doc.text(title, margin + 4, y);
        y += 6;
      };

      const safe = (val: any): string => {
        if (val === undefined || val === null || val === '') return '—';
        if (Array.isArray(val)) return val.length > 0 ? val.join(', ') : '—';
        if (typeof val === 'object') return JSON.stringify(val);
        return String(val);
      };

      // ── Page 1 background ──
      doc.setFillColor(...colors.bg);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');

      // ── Title ──
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(24);
      doc.setTextColor(...colors.primary);
      doc.text('Energia AI', margin, y + 5);
      y += 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(...colors.muted);
      doc.text('Onboarding Configuration Report', margin, y + 2);
      y += 8;

      // Timestamp
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 130);
      doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
      y += 12;

      // ── Divider ──
      doc.setDrawColor(...colors.border);
      doc.setLineWidth(0.4);
      doc.line(margin, y, margin + contentWidth, y);
      y += 10;

      // =====================================================
      // 1. BUILDING INFORMATION
      // =====================================================
      drawSectionHeader('Building Information');
      drawKeyValue('Building Name', safe(formData.buildingName));
      drawKeyValue('Address', safe(formData.address));
      drawKeyValue('Location', safe(formData.location));
      drawKeyValue('Square Footage', safe(formData.squareFootage));
      drawKeyValue('HVAC System Type', safe(formData.hvacSystemType));
      drawKeyValue('Occupancy Type', safe(formData.occupancyType));
      drawKeyValue('Timezone', safe(formData.timezone));
      y += 4;

      // =====================================================
      // 2. BUILDING SCHEMATICS
      // =====================================================
      drawSectionHeader('Building Schematics');
      drawKeyValue('Floor Plans', formData.floorPlans ? `${formData.floorPlans.length} file(s) uploaded` : '—');
      drawKeyValue('HVAC Drawings', formData.hvacDrawings ? `${formData.hvacDrawings.length} file(s) uploaded` : '—');
      drawKeyValue('Electrical Drawings', formData.electricalDrawings ? `${formData.electricalDrawings.length} file(s) uploaded` : '—');
      drawKeyValue('Mechanical Drawings', formData.mechanicalDrawings ? `${formData.mechanicalDrawings.length} file(s) uploaded` : '—');
      drawKeyValue('Building Orientation', safe(formData.buildingOrientation));
      drawKeyValue('Year of Construction', safe(formData.constructionYear));
      drawKeyValue('Last Renovation', safe(formData.lastRenovation));
      drawKeyValue('Number of Floors', safe(formData.buildingHeight));
      y += 4;

      // =====================================================
      // 3. TRAINING CONFIGURATION
      // =====================================================
      drawSectionHeader('Training Configuration');
      drawKeyValue('Productivity Weight', safe(formData.productivityWeight));
      drawKeyValue('Energy Cost Weight', safe(formData.energyCostWeight));
      drawKeyValue('Carbon Emission Weight', safe(formData.carbonEmissionWeight));
      drawKeyValue('Max Productivity/Person', safe(formData.maxProductivityPerPerson));
      drawKeyValue('Min Productivity/Person', safe(formData.minProductivityPerPerson));
      drawKeyValue('Productivity Midpoint Δ', safe(formData.productivityMidpointDelta));
      drawKeyValue('Decay Stiffness', safe(formData.productivityDecayStiffness));
      y += 4;

      // =====================================================
      // 4. DISCOVERED DEVICES
      // =====================================================
      if (formData.discoveredSystems && formData.discoveredSystems.length > 0) {
        drawSectionHeader('Discovered HVAC Systems');
        formData.discoveredSystems.forEach((system: any) => {
          drawKeyValue(system.name, `${system.type} — ${system.location} — ${system.status}`);
        });
        y += 4;
      }

      // =====================================================
      // 5. BOILER CONFIGURATION
      // =====================================================
      if (formData.boilerConfigs) {
        drawSectionHeader('Boiler Configuration');
        const boilerConfigs = formData.boilerConfigs;
        Object.keys(boilerConfigs).forEach((boilerId: string) => {
          const cfg = boilerConfigs[boilerId];
          drawSubHeader(`Boiler: ${boilerId}`);
          drawKeyValue('Serving Type', safe(cfg.servingType), 4);
          drawKeyValue('Flow Sensor Present', cfg.flowSensorPresent ? 'Yes' : 'No', 4);
          if (cfg.flowSensorPresent) {
            drawKeyValue('Selected Sensors', safe(cfg.selectedFlowSensors), 4);
          } else {
            drawKeyValue('Num Pumps On', safe(cfg.flowFormula?.numPumpsOn), 4);
            drawKeyValue('Pump Speed %', safe(cfg.flowFormula?.pumpSpeedPercentage), 4);
            drawKeyValue('Design Flow Rate', safe(cfg.flowFormula?.designFlowRate), 4);
          }
          drawKeyValue('Heating Rate (BTU/hr)', safe(cfg.heatingRate), 4);
          drawKeyValue('Cooling Rate (BTU/hr)', safe(cfg.coolingRate), 4);
          drawKeyValue('Reheat Water Setpoint', safe(cfg.reheatWaterSetpoint), 4);
          drawKeyValue('Cooling Conn. Coeff.', safe(cfg.coolingConnectionCoefficient), 4);
          drawKeyValue('Water Capacity Tank', safe(cfg.waterCapacityTank), 4);
          drawKeyValue('Tank Length', safe(cfg.tankLength), 4);
          drawKeyValue('Tank Radius', safe(cfg.tankRadius), 4);
          drawKeyValue('Insulation Conductivity', safe(cfg.insulationConductivity), 4);
          drawKeyValue('Insulation Thickness', safe(cfg.insulationThickness), 4);
          drawKeyValue('Pump Power Present', cfg.pumpPowerPresent ? 'Yes' : 'No', 4);
          if (!cfg.pumpPowerPresent) {
            drawKeyValue('Pump Diff. Head (ft)', safe(cfg.waterPumpDifferentialHead), 4);
            drawKeyValue('Pump Efficiency (%)', safe(cfg.waterPumpEfficiency), 4);
          }
          y += 2;
        });
        y += 4;
      }

      // =====================================================
      // 6. AIR HANDLER CONFIGURATION
      // =====================================================
      if (formData.airHandlerConfigs) {
        drawSectionHeader('Air Handler Configuration');
        const ahConfigs = formData.airHandlerConfigs;
        Object.keys(ahConfigs).forEach((ahId: string) => {
          const cfg = ahConfigs[ahId];
          drawSubHeader(`Air Handler: ${ahId}`);
          Object.keys(cfg).forEach((key: string) => {
            const val = cfg[key];
            if (typeof val === 'object' && val !== null) {
              drawKeyValue(key, JSON.stringify(val), 4);
            } else {
              drawKeyValue(key, safe(val), 4);
            }
          });
          y += 2;
        });
        y += 4;
      }

      // =====================================================
      // 7. CHILLER CONFIGURATION
      // =====================================================
      if (formData.chillerConfigs) {
        drawSectionHeader('Chiller Configuration');
        const chConfigs = formData.chillerConfigs;
        Object.keys(chConfigs).forEach((chId: string) => {
          const cfg = chConfigs[chId];
          drawSubHeader(`Chiller: ${chId}`);
          Object.keys(cfg).forEach((key: string) => {
            const val = cfg[key];
            if (typeof val === 'object' && val !== null) {
              drawKeyValue(key, JSON.stringify(val), 4);
            } else {
              drawKeyValue(key, safe(val), 4);
            }
          });
          y += 2;
        });
        y += 4;
      }

      // =====================================================
      // 8. DEVICE-ROOM MAPPING
      // =====================================================
      if (formData.deviceMappings) {
        drawSectionHeader('Device-Room Mapping');
        if (Array.isArray(formData.deviceMappings)) {
          formData.deviceMappings.forEach((mapping: any) => {
            drawKeyValue(safe(mapping.deviceName || mapping.deviceId), safe(mapping.room || mapping.zone));
          });
        } else if (typeof formData.deviceMappings === 'object') {
          Object.keys(formData.deviceMappings).forEach((key: string) => {
            drawKeyValue(key, safe(formData.deviceMappings[key]));
          });
        }
        y += 4;
      }

      // =====================================================
      // 9. HISTORICAL DATA
      // =====================================================
      if (formData.historicalDataConfig) {
        drawSectionHeader('Historical Data Configuration');
        const hdc = formData.historicalDataConfig;
        drawKeyValue('Extraction Enabled', hdc.enableExtraction ? 'Yes' : 'No');
        drawKeyValue('Training Days', safe(hdc.trainingDays));
        drawKeyValue('Missing Values', safe(hdc.missingValuesHandling));
        if (hdc.extractedDataStats) {
          drawKeyValue('Total Data Points', safe(hdc.extractedDataStats.totalDataPoints?.toLocaleString()));
          drawKeyValue('Completeness', safe(hdc.extractedDataStats.completeness ? `${hdc.extractedDataStats.completeness}%` : undefined));
          drawKeyValue('Avg Sampling Rate', safe(hdc.extractedDataStats.avgSamplingRate));
          drawKeyValue('Data Size', safe(hdc.extractedDataStats.dataSize));
        }
        y += 4;
      }

      // =====================================================
      // 10. WEATHER INTEGRATION
      // =====================================================
      if (formData.weatherConfig) {
        drawSectionHeader('Weather Integration');
        const wc = formData.weatherConfig;
        drawKeyValue('Latitude', safe(wc.latitude));
        drawKeyValue('Longitude', safe(wc.longitude));
        drawKeyValue('API Provider', safe(wc.weatherApi));
        drawKeyValue('Data Types', safe(wc.selectedWeatherTypes));
        drawKeyValue('Location Validated', wc.locationValidated ? 'Yes' : 'No');
        y += 4;
      }

      // =====================================================
      // 11. OCCUPANCY CONFIGURATION
      // =====================================================
      if (formData.occupancyConfig) {
        drawSectionHeader('Occupancy Configuration');
        const oc = formData.occupancyConfig;
        drawKeyValue('Occupancy Type', safe(oc.occupancyType));
        drawKeyValue('Schedule Method', safe(oc.scheduleMethod));
        drawKeyValue('Holiday Schedule', safe(oc.holidaySchedule));
        if (oc.selectedTemplate) {
          drawKeyValue('Template', safe(oc.selectedTemplate));
        }
        if (oc.customSchedule) {
          drawSubHeader('Custom Schedule');
          Object.entries(oc.customSchedule).forEach(([day, sched]: [string, any]) => {
            const label = day.charAt(0).toUpperCase() + day.slice(1);
            if (sched.occupied) {
              drawKeyValue(label, `${sched.start} – ${sched.end}`, 4);
            } else {
              drawKeyValue(label, 'Unoccupied', 4);
            }
          });
        }
        y += 4;
      }

      // =====================================================
      // 12. UTILITY BILLS
      // =====================================================
      if (formData.utilityBillsConfig) {
        drawSectionHeader('Utility Bills & Energy Data');
        const ub = formData.utilityBillsConfig;
        drawKeyValue('Input Method', safe(ub.uploadMethod));
        drawKeyValue('Data Range', safe(ub.dataRange ? `${ub.dataRange} months` : undefined));
        drawKeyValue('Selected Utilities', safe(ub.selectedUtilities));
        if (ub.manualData) {
          Object.entries(ub.manualData).forEach(([utility, data]: [string, any]) => {
            if (data.provider || data.avgMonthlyUsage || data.avgMonthlyCost) {
              drawSubHeader(utility.charAt(0).toUpperCase() + utility.slice(1));
              drawKeyValue('Provider', safe(data.provider), 4);
              drawKeyValue('Account #', safe(data.accountNumber), 4);
              drawKeyValue('Avg Monthly Usage', safe(data.avgMonthlyUsage), 4);
              drawKeyValue('Avg Monthly Cost', data.avgMonthlyCost ? `$${data.avgMonthlyCost}` : '—', 4);
              if (data.maxCostPerHour) {
                drawKeyValue('Max Cost/Hour', `$${data.maxCostPerHour}`, 4);
              }
            }
          });
        }
        y += 4;
      }

      // =====================================================
      // 13. BUILDING PROPERTIES
      // =====================================================
      if (formData.buildingPropertiesConfig) {
        drawSectionHeader('Building Properties');
        const bp = formData.buildingPropertiesConfig;
        drawKeyValue('Wall Thickness', bp.wallThickness ? `${bp.wallThickness} ${bp.wallThicknessUnit || ''}` : '—');
        drawKeyValue('Control Volume Size', bp.controlVolumeSize ? `${bp.controlVolumeSize} ${bp.controlVolumeSizeUnit || ''}` : '—');
        drawKeyValue('Floor Height', bp.floorHeight ? `${bp.floorHeight} ${bp.floorHeightUnit || ''}` : '—');

        if (bp.exteriorMaterialProperties) {
          drawSubHeader('Exterior Wall Material');
          drawKeyValue('Material', safe(bp.exteriorMaterialProperties.name), 4);
          drawKeyValue('Thermal Conductivity', bp.exteriorMaterialProperties.thermalConductivity ? `${bp.exteriorMaterialProperties.thermalConductivity} W/m·K` : '—', 4);
          drawKeyValue('Density', bp.exteriorMaterialProperties.density ? `${bp.exteriorMaterialProperties.density} kg/m³` : '—', 4);
          drawKeyValue('Heat Capacity', bp.exteriorMaterialProperties.heatCapacity ? `${bp.exteriorMaterialProperties.heatCapacity} J/kg·K` : '—', 4);
        }

        if (bp.interiorMaterialProperties) {
          drawSubHeader('Interior Wall Material');
          drawKeyValue('Material', safe(bp.interiorMaterialProperties.name), 4);
          drawKeyValue('Thermal Conductivity', bp.interiorMaterialProperties.thermalConductivity ? `${bp.interiorMaterialProperties.thermalConductivity} W/m·K` : '—', 4);
          drawKeyValue('Density', bp.interiorMaterialProperties.density ? `${bp.interiorMaterialProperties.density} kg/m³` : '—', 4);
          drawKeyValue('Heat Capacity', bp.interiorMaterialProperties.heatCapacity ? `${bp.interiorMaterialProperties.heatCapacity} J/kg·K` : '—', 4);
        }
        y += 4;
      }

      // ── Footer on each page ──
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        // bg for pages that got added
        if (i > 1) {
          // already drawn above via checkPage
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 100, 110);
        doc.text(
          `Energia AI — Onboarding Report — Page ${i} of ${pageCount}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      doc.save('energia-ai-onboarding-report.pdf');
    } catch (error) {
      console.error('PDF generation error:', error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden">
      {/* Subtle background effects only */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/[0.02] rounded-full blur-3xl"></div>

      <div className={`relative z-10 text-center max-w-4xl mx-auto transition-all duration-1000 ${isAnimating ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
        {/* Success Icon */}
        <div className="mb-8">
          <div className="relative mx-auto w-24 h-24">
            <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Check className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -inset-2 bg-white/5 rounded-full blur opacity-50"></div>
          </div>
        </div>

        {/* Success Message */}
        <div className="mb-12">
          <h1 className="text-4xl font-light text-white mb-4">
            Configuration Complete
          </h1>
          <div className="w-32 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-6"></div>
          <p className="text-xl text-white/70 mb-2 font-light">System initialization in progress</p>
          <p className="text-white/50 font-light">Building integration and AI training will begin automatically</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="bg-white/10 rounded-full h-2 mb-4">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-white/60 text-sm font-light">Initializing systems... {progress}%</p>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Database className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Data Integration</h3>
            <p className="text-white/60 text-sm font-light mb-3">Building systems connected successfully</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-green-400 text-sm font-light">Active</span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Zap className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">AI Training</h3>
            <p className="text-white/60 text-sm font-light mb-3">Machine learning models initializing</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse mr-2"></div>
              <span className="text-yellow-400 text-sm font-light">Processing</span>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Settings className="w-5 h-5 text-white/80" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Optimization</h3>
            <p className="text-white/60 text-sm font-light mb-3">Energy optimization scheduled</p>
            <div className="flex items-center justify-center">
              <div className="w-2 h-2 bg-white/40 rounded-full mr-2"></div>
              <span className="text-white/60 text-sm font-light">Pending</span>
            </div>
          </div>
        </div>

        {/* Export Configuration Card */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 mb-8 backdrop-blur-sm">
          <h3 className="text-lg font-medium text-white mb-2">Export Configuration</h3>
          <p className="text-white/50 text-sm font-light mb-6">Choose your preferred format to download all onboarding data</p>

          {/* Format Picker */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex bg-white/[0.04] rounded-xl p-1.5 border border-white/10">
              {/* PDF Option */}
              <button
                onClick={() => setDownloadFormat('pdf')}
                className={`relative flex items-center space-x-3 px-6 py-3 rounded-lg transition-all duration-300 ${
                  downloadFormat === 'pdf'
                    ? 'bg-white/15 border border-white/20 shadow-lg shadow-white/5'
                    : 'text-white/50 hover:text-white/80 border border-transparent'
                }`}
              >
                <FileText className={`w-5 h-5 transition-colors duration-300 ${downloadFormat === 'pdf' ? 'text-white' : 'text-white/50'}`} />
                <div className="text-left">
                  <div className={`text-sm font-medium transition-colors duration-300 ${downloadFormat === 'pdf' ? 'text-white' : 'text-white/60'}`}>
                    PDF Report
                  </div>
                  <div className={`text-xs font-light transition-colors duration-300 ${downloadFormat === 'pdf' ? 'text-white/60' : 'text-white/40'}`}>
                    Formatted document
                  </div>
                </div>
                {downloadFormat === 'pdf' && (
                  <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium bg-green-500/20 text-green-400 rounded-full border border-green-500/30">
                    REC
                  </span>
                )}
              </button>

              {/* Divider */}
              <div className="w-px bg-white/10 mx-1 my-2"></div>

              {/* JSON Option */}
              <button
                onClick={() => setDownloadFormat('json')}
                className={`relative flex items-center space-x-3 px-6 py-3 rounded-lg transition-all duration-300 ${
                  downloadFormat === 'json'
                    ? 'bg-white/15 border border-white/20 shadow-lg shadow-white/5'
                    : 'text-white/50 hover:text-white/80 border border-transparent'
                }`}
              >
                <Download className={`w-5 h-5 transition-colors duration-300 ${downloadFormat === 'json' ? 'text-white' : 'text-white/50'}`} />
                <div className="text-left">
                  <div className={`text-sm font-medium transition-colors duration-300 ${downloadFormat === 'json' ? 'text-white' : 'text-white/60'}`}>
                    JSON Data
                  </div>
                  <div className={`text-xs font-light transition-colors duration-300 ${downloadFormat === 'json' ? 'text-white/60' : 'text-white/40'}`}>
                    Raw configuration
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Download Button */}
          <div className="flex justify-center gap-4">
            <button
              onClick={downloadFormat === 'pdf' ? handleDownloadPdf : handleDownloadConfig}
              disabled={isGeneratingPdf}
              className="group relative flex items-center justify-center space-x-3 px-10 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-medium transition-all duration-300 hover:scale-[1.03] shadow-[inset_0_-4px_8px_#ffffff1f] hover:shadow-[inset_0_-6px_12px_#ffffff2f]"
            >
              {downloadFormat === 'pdf' ? <FileText className="w-5 h-5" /> : <Download className="w-5 h-5" />}
              <span>
                {isGeneratingPdf
                  ? 'Generating…'
                  : downloadFormat === 'pdf'
                  ? 'Download PDF Report'
                  : 'Download JSON File'}
              </span>
              <div className="absolute -inset-px rounded-xl bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            </button>

            <button className="flex items-center justify-center space-x-2 px-8 py-4 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-xl text-white/80 font-light transition-all duration-300 hover:scale-[1.02]">
              <span>Access Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Technical Details */}
        <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-medium text-white mb-4">System Status</h3>
          <div className="grid md:grid-cols-2 gap-4 text-left text-sm">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">1</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Data Collection</h4>
                <p className="text-white/60 font-light">Baseline data collection initiated (24-48 hours)</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">2</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Model Training</h4>
                <p className="text-white/60 font-light">AI models learning building patterns</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">3</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Optimization</h4>
                <p className="text-white/60 font-light">Energy optimization deployment</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">4</span>
              </div>
              <div>
                <h4 className="text-white font-medium">Monitoring</h4>
                <p className="text-white/60 font-light">Real-time performance tracking</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletionScreen;