import { ResourceItem } from '../types';

const NOW = Date.now();
const HOUR = 60 * 60 * 1000;

export const INITIAL_OFFLINE_RESOURCES: ResourceItem[] = [
  {
    id: 'res-001',
    name: 'Red Cross Emergency Medical Post A',
    category: 'Medical Camp',
    lat: 28.6139,
    lng: 77.2090,
    address: 'Near Central Park Gate 3, Connaught Place',
    status: 'Open',
    lastVerified: NOW - (1.5 * HOUR), // Verified 1.5 hrs ago
    capacityNote: 'Trauma kits, saline wash & paramedics available. Low queue.',
    phone: '+91 11 2371 6441'
  },
  {
    id: 'res-002',
    name: 'Volunteer Doctors First Aid Tent',
    category: 'Medical Camp',
    lat: 28.6250,
    lng: 77.2180,
    address: 'Outside Jantar Mantar North Wing',
    status: 'Open',
    lastVerified: NOW - (0.5 * HOUR), // Verified 30 mins ago
    capacityNote: 'Tear gas eye-flush station active. Burn ointments supplied.',
    phone: '+91 98765 43210'
  },
  {
    id: 'res-003',
    name: 'Community Sewa Food & Clean Water Hub',
    category: 'Food/Water',
    lat: 28.6180,
    lng: 77.2120,
    address: 'Gurudwara Bangla Sahib Outer Ring',
    status: 'Open',
    lastVerified: NOW - (2 * HOUR),
    capacityNote: 'Fresh drinking water refill points & ORS packs. Unlimited.',
    phone: '+91 11 2336 5486'
  },
  {
    id: 'res-004',
    name: 'Mobile Water Distribution Van 4',
    category: 'Food/Water',
    lat: 28.6280,
    lng: 77.2250,
    address: 'Mandi House Metro Station Gate 2',
    status: 'Full',
    lastVerified: NOW - (8 * HOUR), // Stale verification! (>6h)
    capacityNote: 'High crowd density (~45 min queue for water tanks).',
  },
  {
    id: 'res-005',
    name: 'Legal Observers & Rights Helpline Desk',
    category: 'Legal Aid',
    lat: 28.6120,
    lng: 77.2150,
    address: 'Bar Council Legal Desk, Janpath Crossing',
    status: 'Open',
    lastVerified: NOW - (1 * HOUR),
    capacityNote: 'Free legal advice, arrest tracking logs, bail assistance forms.',
    phone: '+91 11 2436 0011'
  },
  {
    id: 'res-006',
    name: 'Human Rights Advocates Legal Standby',
    category: 'Legal Aid',
    lat: 28.6320,
    lng: 77.2200,
    address: 'Supreme Court Gate 4 Service Lane',
    status: 'Open',
    lastVerified: NOW - (4 * HOUR),
    capacityNote: 'Lawyers on standby for illegal detention representation.',
  },
  {
    id: 'res-007',
    name: 'Solar Power & Battery Charging Point',
    category: 'Rest/Charging Point',
    lat: 28.6210,
    lng: 77.2050,
    address: 'YMCA Main Courtyard, Jai Singh Road',
    status: 'Open',
    lastVerified: NOW - (3 * HOUR),
    capacityNote: 'Power banks, multi-USB charging stations, shady seating.',
  },
  {
    id: 'res-008',
    name: 'Community Rest & Hydration Canopy',
    category: 'Rest/Charging Point',
    lat: 28.6300,
    lng: 77.2100,
    address: 'Palika Bazaar Underground Plaza Exit B',
    status: 'Closed',
    lastVerified: NOW - (9 * HOUR), // Stale (>6h)
    capacityNote: 'Temporarily closed due to nearby police barricading.',
  },
  {
    id: 'res-009',
    name: 'Central Assembly Ground (Safe Zone 1)',
    category: 'Safe Assembly Zone',
    lat: 28.6150,
    lng: 77.2220,
    address: 'India Gate C-Hexagon Lawn Lawn East',
    status: 'Open',
    lastVerified: NOW - (0.8 * HOUR),
    capacityNote: 'Broad open area. Volunteer marshals on perimeter duty.',
  },
  {
    id: 'res-0010',
    name: 'Stadium Open Grounds (Safe Zone 2)',
    category: 'Safe Assembly Zone',
    lat: 28.6080,
    lng: 77.2300,
    address: 'National Stadium Outer Complex Gate 1',
    status: 'Open',
    lastVerified: NOW - (12 * HOUR), // Stale
    capacityNote: 'Designated safe assembly area for medical triage & peaceful group assembly.',
  }
];
