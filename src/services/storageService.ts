import { 
  EmergencyCardData, 
  TrustedContact, 
  EvidenceItem, 
  ResourceItem, 
  HazardAlert, 
  SosPacket 
} from '../types';
import { encryptData, decryptData, generateTamperHash } from './cryptoService';

const EMERGENCY_CARD_KEY = 'pm_enc_emergency_card';
const TRUSTED_CONTACTS_KEY = 'pm_trusted_contacts';
const EVIDENCE_VAULT_KEY = 'pm_enc_evidence_vault';
const CUSTOM_RESOURCES_KEY = 'pm_custom_resources';
const CACHED_ALERTS_KEY = 'pm_cached_alerts';

export class StorageService {
  // EMERGENCY CARD (Encrypted)
  public async getEmergencyCard(): Promise<EmergencyCardData | null> {
    const rawEnc = localStorage.getItem(EMERGENCY_CARD_KEY);
    if (!rawEnc) return null;
    const decrypted = await decryptData(rawEnc);
    if (!decrypted) return null;
    try {
      return JSON.parse(decrypted);
    } catch {
      return null;
    }
  }

  public async saveEmergencyCard(card: EmergencyCardData): Promise<void> {
    const jsonStr = JSON.stringify(card);
    const encrypted = await encryptData(jsonStr);
    localStorage.setItem(EMERGENCY_CARD_KEY, encrypted);
  }

  // TRUSTED CONTACTS (Max 5)
  public getTrustedContacts(): TrustedContact[] {
    const raw = localStorage.getItem(TRUSTED_CONTACTS_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  public saveTrustedContacts(contacts: TrustedContact[]): void {
    const trimmed = contacts.slice(0, 5); // Max 5 contacts
    localStorage.setItem(TRUSTED_CONTACTS_KEY, JSON.stringify(trimmed));
  }

  // EVIDENCE VAULT (Encrypted)
  public async getEvidenceVault(): Promise<EvidenceItem[]> {
    const rawEnc = localStorage.getItem(EVIDENCE_VAULT_KEY);
    if (!rawEnc) return [];
    const decrypted = await decryptData(rawEnc);
    if (!decrypted) return [];
    try {
      return JSON.parse(decrypted);
    } catch {
      return [];
    }
  }

  public async addEvidenceItem(item: Omit<EvidenceItem, 'id' | 'timestamp' | 'tamperHash'>): Promise<EvidenceItem> {
    const current = await this.getEvidenceVault();
    const timestamp = Date.now();
    const contentToHash = `${item.title}::${item.note || ''}::${item.fileDataUrl || ''}`;
    const tamperHash = await generateTamperHash(contentToHash, timestamp);

    const newItem: EvidenceItem = {
      ...item,
      id: `ev-${timestamp}-${Math.floor(Math.random() * 1000)}`,
      timestamp,
      tamperHash
    };

    const updated = [newItem, ...current];
    const encrypted = await encryptData(JSON.stringify(updated));
    localStorage.setItem(EVIDENCE_VAULT_KEY, encrypted);

    return newItem;
  }

  public async deleteEvidenceItem(id: string): Promise<void> {
    const current = await this.getEvidenceVault();
    const updated = current.filter(i => i.id !== id);
    const encrypted = await encryptData(JSON.stringify(updated));
    localStorage.setItem(EVIDENCE_VAULT_KEY, encrypted);
  }

  // CUSTOM LOCAL RESOURCES
  public getCustomResources(): ResourceItem[] {
    const raw = localStorage.getItem(CUSTOM_RESOURCES_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  public saveCustomResource(resource: ResourceItem): void {
    const current = this.getCustomResources();
    const updated = [resource, ...current];
    localStorage.setItem(CUSTOM_RESOURCES_KEY, JSON.stringify(updated));
  }

  // HAZARD ALERTS LOCAL CACHE
  public getCachedAlerts(): HazardAlert[] {
    const raw = localStorage.getItem(CACHED_ALERTS_KEY);
    if (!raw) return [];
    try {
      const list: HazardAlert[] = JSON.parse(raw);
      const now = Date.now();
      // Filter out auto-expired alerts (>30m)
      return list.filter(a => a.expiresAt > now);
    } catch {
      return [];
    }
  }

  public saveCachedAlerts(alerts: HazardAlert[]): void {
    const now = Date.now();
    const unexpired = alerts.filter(a => a.expiresAt > now);
    localStorage.setItem(CACHED_ALERTS_KEY, JSON.stringify(unexpired));
  }

  // PANIC WIPE (Instantly delete all local app data)
  public panicWipeAllData(): void {
    localStorage.clear();
    sessionStorage.clear();
  }
}

export const storageService = new StorageService();
