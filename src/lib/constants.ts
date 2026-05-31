/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CAR_BRAND_REGISTRY: Record<string, string[]> = {
  'Maruti Suzuki': ['Alto', 'Swift', 'Baleno', 'Dzire', 'Ertiga', 'Gypsy', 'Zen', 'WagonR'],
  'Hyundai': ['i10', 'i20', 'Creta', 'Verna', 'Santro', 'Accent', 'Elantra'],
  'Tata': ['Nexon', 'Harrier', 'Safari', 'Altroz', 'Tiago', 'Indica', 'Sumo', 'Punch'],
  'Mahindra': ['Thar', 'Scorpio', 'XUV700', 'Bolero', 'XUV300', 'Xylo'],
  'Toyota': ['Innova Crysta', 'Fortuner', 'Corolla Altis', 'Camry Hybrid', 'Qualis', 'Glanza'],
  'Honda': ['City', 'Amaze', 'Civic', 'Jazz', 'Accord', 'CR-V'],
  'Kia': ['Seltos', 'Sonet', 'Carens', 'Carnival'],
  'Skoda': ['Octavia', 'Rapid', 'Slavia', 'Kushaq', 'Superb']
};

export interface CarSpec {
  bodyType: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Wagon';
  introducedYear: number;
  engineSizeMap: (year: number) => number;
}

export const CAR_SPECIFICATIONS: Record<string, Record<string, CarSpec>> = {
  'Maruti Suzuki': {
    'Alto': { bodyType: 'Hatchback', introducedYear: 2000, engineSizeMap: (y: number) => (y >= 2010 ? 1.0 : 0.8) },
    'Swift': { bodyType: 'Hatchback', introducedYear: 2005, engineSizeMap: (y: number) => 1.2 },
    'Baleno': { bodyType: 'Hatchback', introducedYear: 2015, engineSizeMap: (y: number) => 1.2 },
    'Dzire': { bodyType: 'Sedan', introducedYear: 2008, engineSizeMap: (y: number) => 1.2 },
    'WagonR': { bodyType: 'Hatchback', introducedYear: 1999, engineSizeMap: (y: number) => (y >= 2019 ? 1.2 : 1.0) },
    'Ertiga': { bodyType: 'Wagon', introducedYear: 2012, engineSizeMap: (y: number) => 1.5 },
    'Gypsy': { bodyType: 'SUV', introducedYear: 1985, engineSizeMap: (y: number) => 1.3 },
    'Zen': { bodyType: 'Hatchback', introducedYear: 1993, engineSizeMap: (y: number) => 1.0 }
  },
  'Hyundai': {
    'i10': { bodyType: 'Hatchback', introducedYear: 2007, engineSizeMap: (y: number) => (y >= 2013 ? 1.2 : 1.1) },
    'i20': { bodyType: 'Hatchback', introducedYear: 2008, engineSizeMap: (y: number) => 1.2 },
    'Creta': { bodyType: 'SUV', introducedYear: 2015, engineSizeMap: (y: number) => 1.5 },
    'Verna': { bodyType: 'Sedan', introducedYear: 2006, engineSizeMap: (y: number) => 1.5 },
    'Santro': { bodyType: 'Hatchback', introducedYear: 1998, engineSizeMap: (y: number) => (y >= 2018 ? 1.1 : 1.0) },
    'Accent': { bodyType: 'Sedan', introducedYear: 1999, engineSizeMap: (y: number) => 1.5 },
    'Elantra': { bodyType: 'Sedan', introducedYear: 2004, engineSizeMap: (y: number) => 2.0 }
  },
  'Tata': {
    'Nexon': { bodyType: 'SUV', introducedYear: 2017, engineSizeMap: (y: number) => 1.2 },
    'Harrier': { bodyType: 'SUV', introducedYear: 2019, engineSizeMap: (y: number) => 2.0 },
    'Safari': { bodyType: 'SUV', introducedYear: 1998, engineSizeMap: (y: number) => (y >= 2021 ? 2.0 : 2.2) },
    'Altroz': { bodyType: 'Hatchback', introducedYear: 2020, engineSizeMap: (y: number) => 1.2 },
    'Tiago': { bodyType: 'Hatchback', introducedYear: 2016, engineSizeMap: (y: number) => 1.2 },
    'Indica': { bodyType: 'Hatchback', introducedYear: 1998, engineSizeMap: (y: number) => 1.4 },
    'Sumo': { bodyType: 'SUV', introducedYear: 1994, engineSizeMap: (y: number) => 3.0 },
    'Punch': { bodyType: 'SUV', introducedYear: 2021, engineSizeMap: (y: number) => 1.2 }
  },
  'Mahindra': {
    'Thar': { bodyType: 'SUV', introducedYear: 2010, engineSizeMap: (y: number) => 2.2 },
    'Scorpio': { bodyType: 'SUV', introducedYear: 2002, engineSizeMap: (y: number) => 2.2 },
    'XUV700': { bodyType: 'SUV', introducedYear: 2021, engineSizeMap: (y: number) => 2.2 },
    'Bolero': { bodyType: 'SUV', introducedYear: 2000, engineSizeMap: (y: number) => (y >= 2020 ? 1.5 : 2.5) },
    'XUV300': { bodyType: 'SUV', introducedYear: 2019, engineSizeMap: (y: number) => 1.5 },
    'Xylo': { bodyType: 'SUV', introducedYear: 2009, engineSizeMap: (y: number) => 2.2 }
  },
  'Toyota': {
    'Innova Crysta': { bodyType: 'SUV', introducedYear: 2016, engineSizeMap: (y: number) => 2.4 },
    'Fortuner': { bodyType: 'SUV', introducedYear: 2009, engineSizeMap: (y: number) => 2.8 },
    'Corolla Altis': { bodyType: 'Sedan', introducedYear: 2003, engineSizeMap: (y: number) => 1.8 },
    'Camry Hybrid': { bodyType: 'Sedan', introducedYear: 2002, engineSizeMap: (y: number) => 2.5 },
    'Qualis': { bodyType: 'SUV', introducedYear: 2000, engineSizeMap: (y: number) => 2.4 },
    'Glanza': { bodyType: 'Hatchback', introducedYear: 2019, engineSizeMap: (y: number) => 1.2 }
  },
  'Honda': {
    'City': { bodyType: 'Sedan', introducedYear: 1998, engineSizeMap: (y: number) => 1.5 },
    'Amaze': { bodyType: 'Sedan', introducedYear: 2013, engineSizeMap: (y: number) => 1.2 },
    'Civic': { bodyType: 'Sedan', introducedYear: 2006, engineSizeMap: (y: number) => 1.8 },
    'Jazz': { bodyType: 'Hatchback', introducedYear: 2009, engineSizeMap: (y: number) => 1.2 },
    'Accord': { bodyType: 'Sedan', introducedYear: 2001, engineSizeMap: (y: number) => 2.4 },
    'CR-V': { bodyType: 'SUV', introducedYear: 2003, engineSizeMap: (y: number) => 2.0 }
  },
  'Kia': {
    'Seltos': { bodyType: 'SUV', introducedYear: 2019, engineSizeMap: (y: number) => 1.5 },
    'Sonet': { bodyType: 'SUV', introducedYear: 2020, engineSizeMap: (y: number) => 1.2 },
    'Carens': { bodyType: 'Wagon', introducedYear: 2022, engineSizeMap: (y: number) => 1.5 },
    'Carnival': { bodyType: 'Wagon', introducedYear: 2020, engineSizeMap: (y: number) => 2.2 }
  },
  'Skoda': {
    'Octavia': { bodyType: 'Sedan', introducedYear: 2001, engineSizeMap: (y: number) => 2.0 },
    'Rapid': { bodyType: 'Sedan', introducedYear: 2011, engineSizeMap: (y: number) => (y >= 2020 ? 1.0 : 1.6) },
    'Slavia': { bodyType: 'Sedan', introducedYear: 2021, engineSizeMap: (y: number) => 1.0 },
    'Kushaq': { bodyType: 'SUV', introducedYear: 2021, engineSizeMap: (y: number) => 1.0 },
    'Superb': { bodyType: 'Sedan', introducedYear: 2004, engineSizeMap: (y: number) => 2.0 }
  }
};

export const COLOR_OPTIONS = [
  'Pearl Arctic White', 'Midnight Black', 'Silky Silver', 'Nexa Blue', 
  'Daytona Grey', 'Napoli Black', 'Blazing Red', 'Ranger Khaki', 'Outback Bronze'
];

export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid'] as const;

export const TRANSMISSIONS = ['Manual', 'Automatic', 'Dual-Clutch', 'CVT'] as const;

export const LOCATIONS = [
  'Delhi NCR', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'
] as const;

export const BODY_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Wagon'] as const;

export const TEST_DATASET_HEADER = [
  'brand', 'model', 'year', 'mileage', 'fuelType', 'transmission', 'engineSize', 'ownerCount', 'location', 'bodyType', 'color', 'price'
];

export const SAMPLE_CSV_DATA = [
  { brand: 'Maruti Suzuki', model: 'Swift', year: '2021', mileage: '45000', fuelType: 'Petrol', transmission: 'Manual', engineSize: '1.2', ownerCount: '1', location: 'Delhi NCR', bodyType: 'Hatchback', color: 'Silky Silver', price: '580000' },
  { brand: 'Mahindra', model: 'Thar', year: '2022', mileage: '22000', fuelType: 'Diesel', transmission: 'Manual', engineSize: '2.2', ownerCount: '1', location: 'Mumbai', bodyType: 'SUV', color: 'Napoli Black', price: '1355000' },
  { brand: 'Tata', model: 'Nexon', year: '2023', mileage: '15000', fuelType: 'Electric', transmission: 'Automatic', engineSize: '0.1', ownerCount: '1', location: 'Bangalore', bodyType: 'SUV', color: 'Daytona Grey', price: '1540000' },
  { brand: 'Toyota', model: 'Innova Crysta', year: '2018', mileage: '95000', fuelType: 'Diesel', transmission: 'Automatic', engineSize: '2.4', ownerCount: '2', location: 'Chennai', bodyType: 'SUV', color: 'Pearl Arctic White', price: '1680000' },
  { brand: 'Hyundai', model: 'i20', year: '2019', mileage: '58000', fuelType: 'Petrol', transmission: 'Manual', engineSize: '1.2', ownerCount: '2', location: 'Pune', bodyType: 'Hatchback', color: 'Blazing Red', price: '495000' },
  { brand: 'Honda', model: 'City', year: '2020', mileage: '42000', fuelType: 'Petrol', transmission: 'CVT', engineSize: '1.5', ownerCount: '1', location: 'Delhi NCR', bodyType: 'Sedan', color: 'Nexa Blue', price: '985000' }
];
