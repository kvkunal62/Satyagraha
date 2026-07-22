export type TabType = 'resources' | 'alerts' | 'sos' | 'info';

export type ResourceCategory = 
  | 'Medical Camp' 
  | 'Food/Water' 
  | 'Legal Aid' 
  | 'Rest/Charging Point' 
  | 'Safe Assembly Zone';

export type ResourceStatus = 'Open' | 'Closed' | 'Full';

export interface ResourceItem {
  id: string;
  name: string;
  category: ResourceCategory;
  lat: number;
  lng: number;
  address: string;
  status: ResourceStatus;
  lastVerified: number; // timestamp ms
  capacityNote?: string;
  phone?: string;
  distanceKm?: number;
}

export type HazardType = 
  | 'Tear Gas' 
  | 'Police Advancing' 
  | 'Baton Charge' 
  | 'Road Blocked' 
  | 'Crowd Crush' 
  | 'Medical Emergency Nearby';

export interface HazardAlert {
  id: string;
  type: HazardType;
  roughLat: number; // rounded to ~100m (~0.001 deg)
  roughLng: number; // rounded to ~100m (~0.001 deg)
  timestamp: number; // ms
  expiresAt: number; // timestamp ms (20-30 min)
  deviceIdHash: string; // anonymized hash of sender ID
  corroborationCount: number; // count of matching nearby alerts
  isCorroborated: boolean; // 3+ nearby matching alerts
}

export type SosType = 'Medical' | 'Lost' | 'Need Water' | 'Need Legal Help' | 'Need Pickup';

export interface SosPacket {
  id: string;
  type: SosType;
  timestamp: number;
  expiresAt: number;
  roughLat?: number;
  roughLng?: number;
  deviceIdHash: string;
  durationMinutes: number;
  active: boolean;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  pubKeyOrMeshId?: string;
}

export interface EmergencyCardData {
  name: string;
  bloodType: string;
  allergies: string;
  medications: string;
  emergencyContact: string;
  pin: string; // 4-digit lock PIN
  updatedAt: number;
}

export interface FirstAidTopic {
  id: string;
  title: string;
  category: 'Chemical/Gas' | 'Thermal/Heat' | 'Trauma/Bleeding' | 'Respiration' | 'Basic Life Support';
  summary: string;
  symptoms: string[];
  steps: string[];
  warnings: string[];
  illustrationSvg?: string;
}

export interface LegalRightTopic {
  id: string;
  title: string;
  lawReference: string;
  keyPoints: string[];
  advice: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  type: 'photo' | 'video' | 'audio' | 'text' | 'note';
  timestamp: number;
  fileDataUrl?: string; // encrypted or base64
  note?: string;
  lat?: number;
  lng?: number;
  tamperHash: string;
}

export interface MeshNode {
  id: string;
  lastSeen: number;
  rssi: number;
  hops: number;
}
