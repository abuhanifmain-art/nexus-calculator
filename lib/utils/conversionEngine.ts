export type ConversionCategoryId =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'volume'
  | 'area'
  | 'speed'
  | 'time'
  | 'data'
  | 'pressure'
  | 'energy'
  | 'power'
  | 'fuel'
  | 'angle';

export interface UnitDefinition {
  id: string;
  symbol: string;
  name: string;
  /** Factor to convert 1 unit -> category base unit (ignored for affine/reciprocal categories) */
  toBase: number;
  /** Optional localized i18n key override (defaults to `unit_${id}`) */
  i18nKey?: string;
}

export interface CategoryDefinition {
  id: ConversionCategoryId;
  i18nKey: string;
  defaultFrom: string;
  defaultTo: string;
  kind: 'linear' | 'temperature' | 'fuel';
  units: UnitDefinition[];
}

export interface ConversionOutcome {
  value: number;
  formatted: string;
  inputDisplay: string;
  formulaText: string;
  unitRateText: string;
  belowAbsoluteZero: boolean;
}

export interface PopularPairPreset {
  id: string;
  label: string;
  category: ConversionCategoryId;
  from: string;
  to: string;
  sampleValue: string;
}

export const CONVERSION_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'length',
    i18nKey: 'catLength',
    defaultFrom: 'cm',
    defaultTo: 'in',
    kind: 'linear',
    units: [
      { id: 'pm', symbol: 'pm', name: 'Picometer', toBase: 1e-12 },
      { id: 'nm', symbol: 'nm', name: 'Nanometer', toBase: 1e-9 },
      { id: 'um', symbol: 'µm', name: 'Micrometer', toBase: 1e-6 },
      { id: 'mm', symbol: 'mm', name: 'Millimeter', toBase: 0.001 },
      { id: 'cm', symbol: 'cm', name: 'Centimeter', toBase: 0.01 },
      { id: 'dm', symbol: 'dm', name: 'Decimeter', toBase: 0.1 },
      { id: 'm', symbol: 'm', name: 'Meter', toBase: 1 },
      { id: 'km', symbol: 'km', name: 'Kilometer', toBase: 1000 },
      { id: 'mil', symbol: 'mil', name: 'Mil (Thou)', toBase: 0.0000254 },
      { id: 'in', symbol: 'in', name: 'Inch', toBase: 0.0254 },
      { id: 'hand', symbol: 'hh', name: 'Hand (Equine)', toBase: 0.1016 },
      { id: 'ft', symbol: 'ft', name: 'Foot', toBase: 0.3048 },
      { id: 'yd', symbol: 'yd', name: 'Yard', toBase: 0.9144 },
      { id: 'fur', symbol: 'fur', name: 'Furlong', toBase: 201.168 },
      { id: 'mi', symbol: 'mi', name: 'Mile (Statute)', toBase: 1609.344 },
      { id: 'nmi', symbol: 'nmi', name: 'Nautical Mile', toBase: 1852 },
      { id: 'au', symbol: 'AU', name: 'Astronomical Unit', toBase: 149597870700 },
      { id: 'ly', symbol: 'ly', name: 'Light-Year', toBase: 9.4607304725808e15 },
    ],
  },
  {
    id: 'weight',
    i18nKey: 'catWeight',
    defaultFrom: 'kg',
    defaultTo: 'lb',
    kind: 'linear',
    units: [
      { id: 'u', symbol: 'u', name: 'Atomic Mass Unit (Da)', toBase: 1.6605390666e-27 },
      { id: 'ug', symbol: 'µg', name: 'Microgram', toBase: 1e-9 },
      { id: 'mg', symbol: 'mg', name: 'Milligram', toBase: 1e-6 },
      { id: 'gr', symbol: 'gr', name: 'Grain', toBase: 0.00006479891 },
      { id: 'ct', symbol: 'ct', name: 'Metric Carat', toBase: 0.0002 },
      { id: 'g', symbol: 'g', name: 'Gram', toBase: 0.001 },
      { id: 'dr', symbol: 'dr', name: 'Dram (Avoirdupois)', toBase: 0.0017718451953125 },
      { id: 'oz', symbol: 'oz', name: 'Ounce (Avoirdupois)', toBase: 0.028349523125 },
      { id: 'ozt', symbol: 'oz t', name: 'Troy Ounce', toBase: 0.0311034768 },
      { id: 'lb', symbol: 'lb', name: 'Pound', toBase: 0.45359237 },
      { id: 'kg', symbol: 'kg', name: 'Kilogram', toBase: 1 },
      { id: 'st', symbol: 'st', name: 'Stone (UK)', toBase: 6.35029318 },
      { id: 'ton_us', symbol: 'US ton', name: 'US Short Ton (2,000 lb)', toBase: 907.18474 },
      { id: 't', symbol: 't', name: 'Metric Tonne (1,000 kg)', toBase: 1000 },
      { id: 'ton_uk', symbol: 'UK ton', name: 'UK Long Ton (2,240 lb)', toBase: 1016.0469088 },
    ],
  },
  {
    id: 'temperature',
    i18nKey: 'catTemp',
    defaultFrom: 'c',
    defaultTo: 'f',
    kind: 'temperature',
    units: [
      { id: 'c', symbol: '°C', name: 'Celsius', toBase: 1 },
      { id: 'f', symbol: '°F', name: 'Fahrenheit', toBase: 1 },
      { id: 'k', symbol: 'K', name: 'Kelvin', toBase: 1 },
      { id: 'r', symbol: '°R', name: 'Rankine', toBase: 1 },
    ],
  },
  {
    id: 'volume',
    i18nKey: 'catVolume',
    defaultFrom: 'l',
    defaultTo: 'gal',
    kind: 'linear',
    units: [
      { id: 'mm3', symbol: 'mm³', name: 'Cubic Millimeter', toBase: 1e-6 },
      { id: 'cm3', symbol: 'cm³', name: 'Cubic Centimeter (cc)', toBase: 0.001 },
      { id: 'ml', symbol: 'mL', name: 'Milliliter', toBase: 0.001 },
      { id: 'tsp_us', symbol: 'tsp', name: 'US Teaspoon', toBase: 0.00492892159375 },
      { id: 'cl', symbol: 'cL', name: 'Centiliter', toBase: 0.01 },
      { id: 'tbsp_us', symbol: 'tbsp', name: 'US Tablespoon', toBase: 0.01478676478125 },
      { id: 'in3', symbol: 'in³', name: 'Cubic Inch', toBase: 0.016387064 },
      { id: 'fl_oz_uk', symbol: 'UK fl oz', name: 'UK Imperial Fluid Ounce', toBase: 0.0284130625 },
      { id: 'fl_oz', symbol: 'US fl oz', name: 'US Fluid Ounce', toBase: 0.0295735295625, i18nKey: 'unit_floz' },
      { id: 'dl', symbol: 'dL', name: 'Deciliter', toBase: 0.1 },
      { id: 'cup', symbol: 'US cup', name: 'US Cup', toBase: 0.2365882365 },
      { id: 'pt', symbol: 'US pt', name: 'US Liquid Pint', toBase: 0.473176473 },
      { id: 'pt_uk', symbol: 'UK pt', name: 'UK Imperial Pint', toBase: 0.56826125 },
      { id: 'qt', symbol: 'US qt', name: 'US Liquid Quart', toBase: 0.946352946 },
      { id: 'l', symbol: 'L', name: 'Liter', toBase: 1 },
      { id: 'gal', symbol: 'US gal', name: 'US Liquid Gallon', toBase: 3.785411784 },
      { id: 'gal_uk', symbol: 'UK gal', name: 'UK Imperial Gallon', toBase: 4.54609 },
      { id: 'ft3', symbol: 'ft³', name: 'Cubic Foot', toBase: 28.316846592 },
      { id: 'yd3', symbol: 'yd³', name: 'Cubic Yard', toBase: 764.554857984 },
      { id: 'm3', symbol: 'm³', name: 'Cubic Meter', toBase: 1000 },
    ],
  },
  {
    id: 'area',
    i18nKey: 'catArea',
    defaultFrom: 'ft2',
    defaultTo: 'm2',
    kind: 'linear',
    units: [
      { id: 'mm2', symbol: 'mm²', name: 'Square Millimeter', toBase: 1e-6 },
      { id: 'cm2', symbol: 'cm²', name: 'Square Centimeter', toBase: 1e-4 },
      { id: 'in2', symbol: 'in²', name: 'Square Inch', toBase: 0.00064516 },
      { id: 'dm2', symbol: 'dm²', name: 'Square Decimeter', toBase: 0.01 },
      { id: 'ft2', symbol: 'ft²', name: 'Square Foot', toBase: 0.09290304 },
      { id: 'yd2', symbol: 'yd²', name: 'Square Yard', toBase: 0.83612736 },
      { id: 'm2', symbol: 'm²', name: 'Square Meter', toBase: 1 },
      { id: 'a', symbol: 'a', name: 'Are', toBase: 100 },
      { id: 'rood', symbol: 'rood', name: 'Rood', toBase: 1011.7141056 },
      { id: 'ac', symbol: 'ac', name: 'Acre', toBase: 4046.8564224 },
      { id: 'ha', symbol: 'ha', name: 'Hectare', toBase: 10000 },
      { id: 'km2', symbol: 'km²', name: 'Square Kilometer', toBase: 1e6 },
      { id: 'mi2', symbol: 'mi²', name: 'Square Mile', toBase: 2589988.110336 },
    ],
  },
  {
    id: 'speed',
    i18nKey: 'catSpeed',
    defaultFrom: 'mph',
    defaultTo: 'km_h',
    kind: 'linear',
    units: [
      { id: 'cm_s', symbol: 'cm/s', name: 'Centimeters / Second', toBase: 0.01 },
      { id: 'in_s', symbol: 'in/s', name: 'Inches / Second', toBase: 0.0254 },
      { id: 'km_h', symbol: 'km/h', name: 'Kilometers / Hour', toBase: 1 / 3.6 },
      { id: 'ft_s', symbol: 'ft/s', name: 'Feet / Second', toBase: 0.3048 },
      { id: 'mph', symbol: 'mph', name: 'Miles / Hour', toBase: 0.44704 },
      { id: 'kn', symbol: 'kn', name: 'Knot (Nautical mph)', toBase: 1852 / 3600 },
      { id: 'm_s', symbol: 'm/s', name: 'Meters / Second', toBase: 1 },
      { id: 'mach', symbol: 'Mach', name: 'Mach (Dry Air 20°C)', toBase: 343 },
      { id: 'km_s', symbol: 'km/s', name: 'Kilometers / Second', toBase: 1000 },
      { id: 'mi_s', symbol: 'mi/s', name: 'Miles / Second', toBase: 1609.344 },
      { id: 'c_light', symbol: 'c', name: 'Speed of Light', toBase: 299792458 },
    ],
  },
  {
    id: 'time',
    i18nKey: 'catTime',
    defaultFrom: 'h',
    defaultTo: 'min',
    kind: 'linear',
    units: [
      { id: 'ns', symbol: 'ns', name: 'Nanosecond', toBase: 1e-9 },
      { id: 'us', symbol: 'µs', name: 'Microsecond', toBase: 1e-6 },
      { id: 'ms', symbol: 'ms', name: 'Millisecond', toBase: 0.001 },
      { id: 's', symbol: 's', name: 'Second', toBase: 1 },
      { id: 'min', symbol: 'min', name: 'Minute', toBase: 60 },
      { id: 'h', symbol: 'h', name: 'Hour', toBase: 3600 },
      { id: 'd', symbol: 'd', name: 'Day', toBase: 86400 },
      { id: 'wk', symbol: 'wk', name: 'Week', toBase: 604800 },
      { id: 'fn', symbol: 'fn', name: 'Fortnight', toBase: 1209600 },
      { id: 'mo', symbol: 'mo', name: 'Month (Avg Gregorian)', toBase: 2629746 },
      { id: 'yr', symbol: 'yr', name: 'Year (Avg Gregorian)', toBase: 31556952 },
      { id: 'dec', symbol: 'dec', name: 'Decade', toBase: 315569520 },
      { id: 'cent', symbol: 'cent', name: 'Century', toBase: 3155695200 },
    ],
  },
  {
    id: 'data',
    i18nKey: 'catData',
    defaultFrom: 'GB',
    defaultTo: 'GiB',
    kind: 'linear',
    units: [
      { id: 'bit', symbol: 'b', name: 'Bit', toBase: 0.125 },
      { id: 'B', symbol: 'B', name: 'Byte', toBase: 1 },
      { id: 'kbit', symbol: 'kb', name: 'Kilobit (SI)', toBase: 125 },
      { id: 'KB', symbol: 'KB', name: 'Kilobyte (10³ B)', toBase: 1e3 },
      { id: 'KiB', symbol: 'KiB', name: 'Kibibyte (2¹⁰ B)', toBase: 1024 },
      { id: 'mbit', symbol: 'Mb', name: 'Megabit (SI)', toBase: 125000 },
      { id: 'MB', symbol: 'MB', name: 'Megabyte (10⁶ B)', toBase: 1e6 },
      { id: 'MiB', symbol: 'MiB', name: 'Mebibyte (2²⁰ B)', toBase: 1048576 },
      { id: 'gbit', symbol: 'Gb', name: 'Gigabit (SI)', toBase: 125000000 },
      { id: 'GB', symbol: 'GB', name: 'Gigabyte (10⁹ B)', toBase: 1e9 },
      { id: 'GiB', symbol: 'GiB', name: 'Gibibyte (2³⁰ B)', toBase: 1073741824 },
      { id: 'TB', symbol: 'TB', name: 'Terabyte (10¹² B)', toBase: 1e12 },
      { id: 'TiB', symbol: 'TiB', name: 'Tebibyte (2⁴⁰ B)', toBase: 1099511627776 },
      { id: 'PB', symbol: 'PB', name: 'Petabyte (10¹⁵ B)', toBase: 1e15 },
      { id: 'PiB', symbol: 'PiB', name: 'Pebibyte (2⁵⁰ B)', toBase: 1125899906842624 },
    ],
  },
  {
    id: 'pressure',
    i18nKey: 'catPressure',
    defaultFrom: 'psi',
    defaultTo: 'bar',
    kind: 'linear',
    units: [
      { id: 'Pa', symbol: 'Pa', name: 'Pascal', toBase: 1 },
      { id: 'hPa', symbol: 'hPa', name: 'Hectopascal', toBase: 100 },
      { id: 'mbar', symbol: 'mbar', name: 'Millibar', toBase: 100 },
      { id: 'torr', symbol: 'Torr', name: 'Torr', toBase: 101325 / 760 },
      { id: 'mmHg', symbol: 'mmHg', name: 'Millimeter of Mercury', toBase: 133.322387415 },
      { id: 'kPa', symbol: 'kPa', name: 'Kilopascal', toBase: 1000 },
      { id: 'inHg', symbol: 'inHg', name: 'Inch of Mercury', toBase: 3386.389 },
      { id: 'psi', symbol: 'psi', name: 'Pounds per Sq. Inch (PSI)', toBase: 6894.757293168 },
      { id: 'bar', symbol: 'bar', name: 'Bar', toBase: 100000 },
      { id: 'atm', symbol: 'atm', name: 'Standard Atmosphere', toBase: 101325 },
      { id: 'MPa', symbol: 'MPa', name: 'Megapascal', toBase: 1e6 },
      { id: 'ksi', symbol: 'ksi', name: 'Kilopound per Sq. Inch', toBase: 6894757.293168 },
    ],
  },
  {
    id: 'energy',
    i18nKey: 'catEnergy',
    defaultFrom: 'kcal',
    defaultTo: 'kJ',
    kind: 'linear',
    units: [
      { id: 'eV', symbol: 'eV', name: 'Electronvolt', toBase: 1.602176634e-19 },
      { id: 'J', symbol: 'J', name: 'Joule', toBase: 1 },
      { id: 'ft_lb', symbol: 'ft·lb', name: 'Foot-Pound', toBase: 1.3558179483314 },
      { id: 'cal', symbol: 'cal', name: 'Calorie (Thermochemical)', toBase: 4.184 },
      { id: 'kJ', symbol: 'kJ', name: 'Kilojoule', toBase: 1000 },
      { id: 'BTU', symbol: 'BTU', name: 'British Thermal Unit (IT)', toBase: 1055.05585262 },
      { id: 'Wh', symbol: 'Wh', name: 'Watt-Hour', toBase: 3600 },
      { id: 'kcal', symbol: 'kcal', name: 'Kilocalorie (Food Cal)', toBase: 4184 },
      { id: 'MJ', symbol: 'MJ', name: 'Megajoule', toBase: 1e6 },
      { id: 'kWh', symbol: 'kWh', name: 'Kilowatt-Hour', toBase: 3.6e6 },
      { id: 'MWh', symbol: 'MWh', name: 'Megawatt-Hour', toBase: 3.6e9 },
    ],
  },
  {
    id: 'power',
    i18nKey: 'catPower',
    defaultFrom: 'hp_mech',
    defaultTo: 'kW',
    kind: 'linear',
    units: [
      { id: 'mW', symbol: 'mW', name: 'Milliwatt', toBase: 0.001 },
      { id: 'btu_h', symbol: 'BTU/h', name: 'BTU per Hour', toBase: 1055.05585262 / 3600 },
      { id: 'W', symbol: 'W', name: 'Watt', toBase: 1 },
      { id: 'kcal_h', symbol: 'kcal/h', name: 'Kilocalorie / Hour', toBase: 4184 / 3600 },
      { id: 'hp_metric', symbol: 'PS', name: 'Metric Horsepower (PS)', toBase: 735.49875 },
      { id: 'hp_mech', symbol: 'hp', name: 'Mechanical Horsepower', toBase: 745.69987158227 },
      { id: 'kW', symbol: 'kW', name: 'Kilowatt', toBase: 1000 },
      { id: 'ton_ref', symbol: 'TR', name: 'Refrigeration Ton', toBase: 3516.852842 },
      { id: 'MW', symbol: 'MW', name: 'Megawatt', toBase: 1e6 },
      { id: 'GW', symbol: 'GW', name: 'Gigawatt', toBase: 1e9 },
    ],
  },
  {
    id: 'fuel',
    i18nKey: 'catFuel',
    defaultFrom: 'mpg_us',
    defaultTo: 'l_100km',
    kind: 'fuel',
    units: [
      { id: 'mpg_us', symbol: 'MPG (US)', name: 'Miles per US Gallon', toBase: 1.609344 / 3.785411784 },
      { id: 'mpg_uk', symbol: 'MPG (UK)', name: 'Miles per Imperial Gallon', toBase: 1.609344 / 4.54609 },
      { id: 'km_l', symbol: 'km/L', name: 'Kilometers per Liter', toBase: 1 },
      { id: 'mi_l', symbol: 'mi/L', name: 'Miles per Liter', toBase: 1.609344 },
      { id: 'l_100km', symbol: 'L/100km', name: 'Liters per 100 km', toBase: 100 },
    ],
  },
  {
    id: 'angle',
    i18nKey: 'catAngle',
    defaultFrom: 'deg',
    defaultTo: 'rad',
    kind: 'linear',
    units: [
      { id: 'arcsec', symbol: '"', name: 'Arcsecond', toBase: 1 / 3600 },
      { id: 'arcmin', symbol: "'", name: 'Arcminute', toBase: 1 / 60 },
      { id: 'grad', symbol: 'gon', name: 'Gradian (Gon)', toBase: 0.9 },
      { id: 'deg', symbol: '°', name: 'Degree', toBase: 1 },
      { id: 'rad', symbol: 'rad', name: 'Radian', toBase: 180 / Math.PI },
      { id: 'rev', symbol: 'rev', name: 'Full Revolution (Turn)', toBase: 360 },
    ],
  },
];

export const POPULAR_CONVERSION_PAIRS: PopularPairPreset[] = [
  { id: 'cm-in', label: 'cm → in', category: 'length', from: 'cm', to: 'in', sampleValue: '68.5' },
  { id: 'kg-lb', label: 'kg → lb', category: 'weight', from: 'kg', to: 'lb', sampleValue: '70' },
  { id: 'c-f', label: '°C → °F', category: 'temperature', from: 'c', to: 'f', sampleValue: '25' },
  { id: 'km-mi', label: 'km → mi', category: 'length', from: 'km', to: 'mi', sampleValue: '10' },
  { id: 'l-gal', label: 'L → US gal', category: 'volume', from: 'l', to: 'gal', sampleValue: '10' },
  { id: 'ft2-m2', label: 'ft² → m²', category: 'area', from: 'ft2', to: 'm2', sampleValue: '1000' },
  { id: 'mph-kmh', label: 'mph → km/h', category: 'speed', from: 'mph', to: 'km_h', sampleValue: '65' },
  { id: 'psi-bar', label: 'PSI → bar', category: 'pressure', from: 'psi', to: 'bar', sampleValue: '35' },
  { id: 'gb-gib', label: 'GB → GiB', category: 'data', from: 'GB', to: 'GiB', sampleValue: '512' },
  { id: 'mpg-l100', label: 'MPG → L/100km', category: 'fuel', from: 'mpg_us', to: 'l_100km', sampleValue: '30' },
];

export function getTotalUnitCount(): number {
  return CONVERSION_CATEGORIES.reduce((sum, c) => sum + c.units.length, 0);
}

export function getCategory(id: ConversionCategoryId): CategoryDefinition {
  return CONVERSION_CATEGORIES.find((c) => c.id === id) ?? CONVERSION_CATEGORIES[0];
}

export function getUnit(cat: CategoryDefinition, unitId: string): UnitDefinition {
  return cat.units.find((u) => u.id === unitId) ?? cat.units[0];
}

/**
 * Clean human-readable number formatting without ugly scientific notation for everyday ranges (1e-6 .. 1e12).
 */
export function formatCleanNumber(val: number, precision: 'auto' | number = 'auto'): string {
  if (!Number.isFinite(val)) return '';
  if (Object.is(val, -0) || val === 0) return '0';
  const abs = Math.abs(val);

  if (abs >= 1e12 || abs < 1e-6) {
    return val.toExponential(precision === 'auto' ? 5 : precision).replace(/\.?0+e/, 'e');
  }

  let decimals: number;
  if (precision !== 'auto') {
    decimals = precision;
  } else if (abs >= 10000) {
    decimals = 3;
  } else if (abs >= 1) {
    decimals = 6;
  } else {
    decimals = 8;
  }

  const fixed = val.toFixed(decimals);
  return fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
}

function toCelsius(val: number, unit: string): number {
  if (unit === 'f') return ((val - 32) * 5) / 9;
  if (unit === 'k') return val - 273.15;
  if (unit === 'r') return ((val - 491.67) * 5) / 9;
  return val;
}

function fromCelsius(c: number, unit: string): number {
  if (unit === 'f') return (c * 9) / 5 + 32;
  if (unit === 'k') return c + 273.15;
  if (unit === 'r') return ((c + 273.15) * 9) / 5;
  return c;
}

function getTempFormula(from: string, to: string): string {
  if (from === to) return 'T_out = T_in';
  const key = `${from}->${to}`;
  const map: Record<string, string> = {
    'c->f': '°F = (°C × 9/5) + 32',
    'f->c': '°C = (°F − 32) × 5/9',
    'c->k': 'K = °C + 273.15',
    'k->c': '°C = K − 273.15',
    'f->k': 'K = (°F − 32) × 5/9 + 273.15',
    'k->f': '°F = (K − 273.15) × 9/5 + 32',
    'c->r': '°R = (°C + 273.15) × 9/5',
    'r->c': '°C = (°R − 491.67) × 5/9',
    'f->r': '°R = °F + 459.67',
    'r->f': '°F = °R − 459.67',
    'k->r': '°R = K × 9/5',
    'r->k': 'K = °R × 5/9',
  };
  return map[key] ?? 'Affine temperature conversion';
}

function toKmPerLiter(val: number, unit: string, factor: number): number {
  if (unit === 'l_100km') return val === 0 ? 0 : 100 / val;
  return val * factor;
}

function fromKmPerLiter(kml: number, unit: string, factor: number): number {
  if (unit === 'l_100km') return kml === 0 ? 0 : 100 / kml;
  return kml / factor;
}

export function convertUnitValue(
  categoryId: ConversionCategoryId,
  fromUnitId: string,
  toUnitId: string,
  value: number,
  precision: 'auto' | 2 | 4 | 6 = 'auto'
): ConversionOutcome {
  const cat = getCategory(categoryId);
  const fromDef = getUnit(cat, fromUnitId);
  const toDef = getUnit(cat, toUnitId);

  if (!Number.isFinite(value)) {
    return {
      value: NaN,
      formatted: '',
      inputDisplay: '',
      formulaText: '',
      unitRateText: '',
      belowAbsoluteZero: false,
    };
  }

  if (cat.kind === 'temperature') {
    const c = toCelsius(value, fromDef.id);
    const out = fromCelsius(c, toDef.id);
    const belowAbsoluteZero = c < -273.1500001;
    const formatted = formatCleanNumber(out, precision);
    const oneOut = formatCleanNumber(fromCelsius(toCelsius(0, fromDef.id), toDef.id), 2);
    return {
      value: out,
      formatted,
      inputDisplay: formatted,
      formulaText: getTempFormula(fromDef.id, toDef.id),
      unitRateText: `0 ${fromDef.symbol} = ${oneOut} ${toDef.symbol}`,
      belowAbsoluteZero,
    };
  }

  if (cat.kind === 'fuel') {
    const kml = toKmPerLiter(value, fromDef.id, fromDef.toBase);
    const out = fromKmPerLiter(kml, toDef.id, toDef.toBase);
    const formatted = formatCleanNumber(out, precision);
    const involvesRecip = fromDef.id === 'l_100km' || toDef.id === 'l_100km';
    let formulaText = `Multiply by ${formatCleanNumber(fromDef.toBase / toDef.toBase, 6)}`;
    if (fromDef.id === toDef.id) {
      formulaText = 'Same unit (× 1)';
    } else if (involvesRecip) {
      const otherFactor = fromDef.id === 'l_100km' ? toDef.toBase : fromDef.toBase;
      const constK = formatCleanNumber(100 / otherFactor, 4);
      formulaText = `${toDef.symbol} = ${constK} ÷ ${fromDef.symbol}`;
    }
    const refVal = fromDef.id === 'l_100km' ? 10 : 30;
    const refOut = formatCleanNumber(fromKmPerLiter(toKmPerLiter(refVal, fromDef.id, fromDef.toBase), toDef.id, toDef.toBase), 3);
    return {
      value: out,
      formatted,
      inputDisplay: formatted,
      formulaText,
      unitRateText: `${refVal} ${fromDef.symbol} = ${refOut} ${toDef.symbol}`,
      belowAbsoluteZero: false,
    };
  }

  // Standard linear conversion
  const factor = fromDef.toBase / toDef.toBase;
  const out = value * factor;
  const formatted = formatCleanNumber(out, precision);
  let formulaText = 'Same unit (× 1)';
  if (fromDef.id !== toDef.id) {
    if (factor >= 1) {
      formulaText = `Multiply ${fromDef.symbol} by ${formatCleanNumber(factor, 6)}`;
    } else {
      formulaText = `Divide ${fromDef.symbol} by ${formatCleanNumber(1 / factor, 6)}`;
    }
  }

  return {
    value: out,
    formatted,
    inputDisplay: formatted,
    formulaText,
    unitRateText: `1 ${fromDef.symbol} = ${formatCleanNumber(factor, 6)} ${toDef.symbol}`,
    belowAbsoluteZero: false,
  };
}

export function convertToAllInCategory(
  categoryId: ConversionCategoryId,
  fromUnitId: string,
  value: number,
  precision: 'auto' | 2 | 4 | 6 = 'auto'
): Array<{ unit: UnitDefinition; formatted: string; numeric: number }> {
  const cat = getCategory(categoryId);
  return cat.units.map((u) => {
    const res = convertUnitValue(categoryId, fromUnitId, u.id, value, precision);
    return { unit: u, formatted: res.formatted, numeric: res.value };
  });
}

export function searchUnitsAcrossCategories(
  query: string
): Array<{ category: CategoryDefinition; unit: UnitDefinition }> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const matches: Array<{ category: CategoryDefinition; unit: UnitDefinition }> = [];
  for (const cat of CONVERSION_CATEGORIES) {
    for (const unit of cat.units) {
      if (
        unit.name.toLowerCase().includes(q) ||
        unit.symbol.toLowerCase().includes(q) ||
        unit.id.toLowerCase().includes(q) ||
        cat.id.toLowerCase().includes(q)
      ) {
        matches.push({ category: cat, unit });
      }
    }
  }
  return matches.slice(0, 12);
}
