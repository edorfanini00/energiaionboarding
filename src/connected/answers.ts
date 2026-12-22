// What each onboarding screen may send, and how saved answers fill the screens again. Only the fields named here
// leave the browser: no files, no file names, no simulated readings, and never a full utility account number.

import type { ReactNode } from 'react';

// The screens are untyped, and so is what they hand over.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;
export type Json = Record<string, Loose>;
export type Step = 'building' | 'systems' | 'rooms' | 'utility' | 'gateway' | 'review';
export type Screen = 'building' | 'devices' | 'airhandler' | 'chiller' | 'boiler' | 'schematics' | 'mapping' | 'historical'
  | 'weather' | 'occupancy' | 'utility' | 'properties' | 'training';
/** The saved answers of every step, as the server returns them: step name to screen name to answers. */
export type Answers = Partial<Record<Step, Json>>;

/** What the flow receives when it runs on a server. */
export interface ConnectedFlow {
  timezones: string[];
  resume: ReturnType<typeof restore> | null;
  save: (screen: Screen, data: Json, advance: (data: Json) => void) => void;
  completion: ReactNode;
}

/** The screens in the order the flow shows them, and the server step that stores each one. */
export const SCREENS: [Screen, Step][] = [
  ['building', 'building'], ['devices', 'systems'], ['airhandler', 'systems'], ['chiller', 'systems'], ['boiler', 'systems'],
  ['schematics', 'building'], ['mapping', 'rooms'], ['historical', 'building'], ['weather', 'building'],
  ['occupancy', 'rooms'], ['utility', 'utility'], ['properties', 'building'], ['training', 'review']
];
export const stepOf = (screen: Screen): Step => SCREENS.find(([name]) => name === screen)![1];

/** The server takes only named time zones: "UTC-5 (EST)" is wrong for half of the year. */
export const TIMEZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'Pacific/Honolulu'];

const FIELDS: Partial<Record<Screen, string[]>> = {
  building: ['buildingName', 'address', 'location', 'squareFootage', 'hvacSystemType', 'occupancyType', 'timezone'],
  schematics: ['buildingOrientation', 'constructionYear', 'lastRenovation', 'buildingHeight'],
  historical: ['enableExtraction', 'trainingDays', 'missingValuesHandling'],
  weather: ['latitude', 'longitude', 'weatherApi', 'selectedWeatherTypes', 'locationValidated'],
  occupancy: ['occupancyType', 'scheduleMethod', 'selectedTemplate', 'customSchedule', 'holidaySchedule'],
  properties: ['wallThickness', 'wallThicknessUnit', 'controlVolumeSize', 'controlVolumeSizeUnit', 'floorHeight', 'floorHeightUnit',
    'exteriorWallMaterial', 'interiorWallMaterial', 'exteriorMaterialProperties', 'interiorMaterialProperties'],
  training: ['productivityWeight', 'energyCostWeight', 'carbonEmissionWeight', 'maxProductivityPerPerson',
    'minProductivityPerPerson', 'productivityMidpointDelta', 'productivityDecayStiffness'],
  airhandler: ['airHandlerConfigs'],
  chiller: ['chillerConfigs'],
  boiler: ['boilerConfigs']
};

const plain = (value: unknown): Loose => {
  if (Array.isArray(value)) return value.map(plain);
  if (value !== null && typeof value === 'object') {
    if (Object.getPrototypeOf(value) !== Object.prototype) return null; // a File, for example
    return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [k, plain(v)]));
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  return typeof value === 'string' || typeof value === 'boolean' ? value : null;
};
const pick = (data: Json, fields: string[]): Json =>
  Object.fromEntries(fields.filter((f) => data[f] !== undefined).map((f) => [f, plain(data[f])]));

export const last4 = (account: unknown): string | null => {
  const text = String(account ?? '').replace(/[^0-9A-Za-z]/g, '');
  return text.length > 4 ? text.slice(-4) : null; // a shorter entry would be sent whole
};

export function answersFor(screen: Screen, data: Json): Json {
  if (screen === 'devices') {
    return {
      simulatedScan: true,
      discoveredSystems: data.discoveredSystems.map((d: Json) => pick(d, ['id', 'name', 'type', 'location']))
    };
  }
  if (screen === 'mapping') {
    return Object.fromEntries(Object.entries(data).map(([id, m]: [string, Loose]) =>
      [id, { room: pick(m.room, ['id', 'name']), position: plain(m.position) }]));
  }
  if (screen === 'utility') {
    const manual = Object.entries(data.manualData || {}).filter(([kind]) => data.selectedUtilities.includes(kind));
    return {
      ...pick(data, ['uploadMethod', 'selectedUtilities', 'dataRange']),
      manualData: Object.fromEntries(manual.map(([kind, bill]: [string, Loose]) =>
        [kind, { ...pick(bill, ['provider', 'avgMonthlyUsage', 'avgMonthlyCost']), accountLast4: last4(bill.accountNumber) }]))
    };
  }
  return pick(data, FIELDS[screen]!);
}

export interface Equipment { legacy_onboarding_id: string; equipment_type: string; display_name: string }
const EQUIPMENT: Record<string, string> = { AHU: 'ahu', RTU: 'rtu', VAV: 'vav', FCU: 'fcu', Chiller: 'chiller', Boiler: 'boiler' };

/** The scan screen is a simulation, so what it "finds" is registered under a name that says so. */
export const equipmentFor = (devices: Json[]): Equipment[] => devices.map((d) => ({
  legacy_onboarding_id: d.id.replace(/^BOILER-/, 'BLR-'), // the server takes at most five letters
  equipment_type: EQUIPMENT[d.type] || 'other',
  display_name: `${d.name} (simulated scan)`
}));

export interface Meter { meter_ref: string; meter_kind: string; commodity: string; unit: string; utility_account_last4?: string }
export const metersFor = (utility: Json): Meter[] => [
  ['electricity', 'ELEC-MAIN', 'electricity', 'kWh'], ['gas', 'GAS-MAIN', 'natural_gas', 'therm']
].filter(([kind]) => utility.selectedUtilities.includes(kind)).map(([kind, meter_ref, commodity, unit]) => {
  const digits = utility.manualData[kind]?.accountLast4;
  return { meter_ref, meter_kind: 'utility_revenue', commodity, unit, ...(digits ? { utility_account_last4: digits } : {}) };
});

/** The first screen without a saved answer, or 'complete'. Equipment screens count only when such equipment was found. */
export function nextScreen(answers: Answers): Screen | 'complete' {
  if (answers.review?.training) return 'complete';
  const types = (answers.systems?.devices?.discoveredSystems || []).map((d: Json) => d.type);
  const needed: Partial<Record<Screen, boolean>> = {
    airhandler: types.includes('AHU') || types.includes('RTU'), chiller: types.includes('Chiller'), boiler: types.includes('Boiler')
  };
  return SCREENS.find(([screen, step]) => needed[screen] !== false && !answers[step]?.[screen])![0];
}

/** Saved answers in the shape the flow keeps them while it runs. */
export function restore(answers: Answers) {
  const { building = {}, systems = {}, rooms = {}, utility = {}, review = {} } = answers;
  const devices = (systems.devices?.discoveredSystems || []).map((d: Json) => ({ ...d, status: 'Saved', dataPoints: [] }));
  const formData: Json = {
    ...building.building, ...building.schematics, ...systems.airhandler, ...systems.chiller, ...systems.boiler, ...review.training,
    discoveredSystems: devices, deviceMappings: rooms.mapping, occupancyConfig: rooms.occupancy, utilityBillsConfig: utility.utility,
    historicalDataConfig: building.historical, weatherConfig: building.weather, buildingPropertiesConfig: building.properties
  };
  return { screen: nextScreen(answers), formData, devices, mapping: Boolean(building.schematics) };
}
