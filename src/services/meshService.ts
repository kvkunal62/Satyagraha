import { HazardAlert, SosPacket, MeshNode, HazardType } from '../types';
import { getOrCreateDeviceId, hashDeviceId } from './cryptoService';

export interface MeshPacket {
  id: string;
  type: 'HAZARD_ALERT' | 'SOS_BROADCAST' | 'TRUSTED_SAFE_UPDATE' | 'RESOURCE_SYNC' | 'PING';
  originHash: string;
  timestamp: number;
  hops: number;
  ttl: number;
  payload: any;
}

type PacketListener = (packet: MeshPacket) => void;
type NodeListener = (nodes: MeshNode[]) => void;

class MeshService {
  private channel: BroadcastChannel | null = null;
  private listeners: PacketListener[] = [];
  private nodeListeners: NodeListener[] = [];
  private seenPacketIds: Set<string> = new Set();
  private localNodes: Map<string, MeshNode> = new Map();
  private lastAlertTime: number = 0;
  private isConnected: boolean = true;

  constructor() {
    this.initBroadcastChannel();
    this.startHeartbeat();
  }

  private initBroadcastChannel() {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel('protectmesh_ble_mesh_v1');
        this.channel.onmessage = (event) => {
          this.handleIncomingPacket(event.data);
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported in this environment');
      }
    }
  }

  private startHeartbeat() {
    // Periodically send ping to advertise device on local mesh channel
    setInterval(async () => {
      const myId = getOrCreateDeviceId();
      const myHash = await hashDeviceId(myId);
      
      const pingPacket: MeshPacket = {
        id: `ping-${myHash}-${Date.now()}`,
        type: 'PING',
        originHash: myHash,
        timestamp: Date.now(),
        hops: 0,
        ttl: 1,
        payload: { deviceHash: myHash, time: Date.now() }
      };

      this.relayPacket(pingPacket);
      this.cleanupStaleNodes();
    }, 10000);
  }

  private cleanupStaleNodes() {
    const now = Date.now();
    let changed = false;
    for (const [id, node] of this.localNodes.entries()) {
      if (now - node.lastSeen > 35000) {
        this.localNodes.delete(id);
        changed = true;
      }
    }
    if (changed) {
      this.notifyNodeListeners();
    }
  }

  public subscribePackets(listener: PacketListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public subscribeNodes(listener: NodeListener): () => void {
    this.nodeListeners.push(listener);
    listener(Array.from(this.localNodes.values()));
    return () => {
      this.nodeListeners = this.nodeListeners.filter(l => l !== listener);
    };
  }

  private notifyNodeListeners() {
    const list = Array.from(this.localNodes.values());
    this.nodeListeners.forEach(fn => fn(list));
  }

  private handleIncomingPacket(packet: MeshPacket) {
    if (!packet || !packet.id) return;
    
    // Deduplicate
    if (this.seenPacketIds.has(packet.id)) return;
    this.seenPacketIds.add(packet.id);

    // Keep size of seen set bounded
    if (this.seenPacketIds.size > 1000) {
      const arr = Array.from(this.seenPacketIds);
      this.seenPacketIds = new Set(arr.slice(500));
    }

    // Register node
    if (packet.originHash) {
      this.localNodes.set(packet.originHash, {
        id: packet.originHash,
        lastSeen: Date.now(),
        rssi: -45 - Math.floor(Math.random() * 30),
        hops: packet.hops
      });
      this.notifyNodeListeners();
    }

    // Notify listeners
    this.listeners.forEach(fn => fn(packet));

    // Store and forward relay if TTL > 0
    if (packet.ttl > 0 && packet.hops < 5) {
      const relayedPacket: MeshPacket = {
        ...packet,
        hops: packet.hops + 1,
        ttl: packet.ttl - 1
      };

      setTimeout(() => {
        this.relayPacket(relayedPacket);
      }, 200 + Math.random() * 400); // Small random delay to simulate mesh propagation
    }
  }

  private relayPacket(packet: MeshPacket) {
    if (this.channel) {
      try {
        this.channel.postMessage(packet);
      } catch (e) {
        console.error('Failed to post message over mesh channel', e);
      }
    }
  }

  // RATE LIMIT CHECK: 1 alert per 2 minutes (120,000 ms)
  public canBroadcastAlert(): { allowed: boolean; remainingSecs: number } {
    const now = Date.now();
    const elapsed = now - this.lastAlertTime;
    const cooldownMs = 2 * 60 * 1000;

    if (elapsed < cooldownMs) {
      return {
        allowed: false,
        remainingSecs: Math.ceil((cooldownMs - elapsed) / 1000)
      };
    }
    return { allowed: true, remainingSecs: 0 };
  }

  public async broadcastHazardAlert(type: HazardType, lat: number, lng: number): Promise<MeshPacket | null> {
    const limit = this.canBroadcastAlert();
    if (!limit.allowed) {
      throw new Error(`Rate limit active. Please wait ${limit.remainingSecs}s before broadcasting another alert.`);
    }

    const deviceId = getOrCreateDeviceId();
    const deviceHash = await hashDeviceId(deviceId);

    // Round geotag to ~100m (~0.001 degree) for privacy protection
    const roughLat = Math.round(lat * 1000) / 1000;
    const roughLng = Math.round(lng * 1000) / 1000;

    const alertId = `hazard-${deviceHash}-${Date.now()}`;
    const now = Date.now();
    const expiresAt = now + (25 * 60 * 1000); // 25 minutes auto-expiry

    const hazardAlert: HazardAlert = {
      id: alertId,
      type,
      roughLat,
      roughLng,
      timestamp: now,
      expiresAt,
      deviceIdHash: deviceHash,
      corroborationCount: 1,
      isCorroborated: false
    };

    const packet: MeshPacket = {
      id: alertId,
      type: 'HAZARD_ALERT',
      originHash: deviceHash,
      timestamp: now,
      hops: 0,
      ttl: 4,
      payload: hazardAlert
    };

    this.lastAlertTime = now;
    this.seenPacketIds.add(alertId);
    this.relayPacket(packet);

    return packet;
  }

  public async broadcastSos(type: any, durationMinutes: number, lat?: number, lng?: number): Promise<MeshPacket> {
    const deviceId = getOrCreateDeviceId();
    const deviceHash = await hashDeviceId(deviceId);

    const sosId = `sos-${deviceHash}-${Date.now()}`;
    const now = Date.now();
    const expiresAt = now + (durationMinutes * 60 * 1000);

    const sosPayload: SosPacket = {
      id: sosId,
      type,
      timestamp: now,
      expiresAt,
      roughLat: lat ? Math.round(lat * 1000) / 1000 : undefined,
      roughLng: lng ? Math.round(lng * 1000) / 1000 : undefined,
      deviceIdHash: deviceHash,
      durationMinutes,
      active: true
    };

    const packet: MeshPacket = {
      id: sosId,
      type: 'SOS_BROADCAST',
      originHash: deviceHash,
      timestamp: now,
      hops: 0,
      ttl: 5,
      payload: sosPayload
    };

    this.seenPacketIds.add(sosId);
    this.relayPacket(packet);

    return packet;
  }

  public async sendImSafeToTrustedContacts(contactPhones: string[], lat?: number, lng?: number): Promise<MeshPacket> {
    const deviceId = getOrCreateDeviceId();
    const deviceHash = await hashDeviceId(deviceId);

    const updateId = `safe-${deviceHash}-${Date.now()}`;
    const now = Date.now();

    const payload = {
      updateId,
      status: 'SAFE',
      timestamp: now,
      senderHash: deviceHash,
      targetContacts: contactPhones,
      lat: lat ? Math.round(lat * 1000) / 1000 : undefined,
      lng: lng ? Math.round(lng * 1000) / 1000 : undefined,
      message: 'I am safe. Position update sent via ProtectMesh network.'
    };

    const packet: MeshPacket = {
      id: updateId,
      type: 'TRUSTED_SAFE_UPDATE',
      originHash: deviceHash,
      timestamp: now,
      hops: 0,
      ttl: 5,
      payload
    };

    this.seenPacketIds.add(updateId);
    this.relayPacket(packet);

    return packet;
  }

  public getConnectedNodeCount(): number {
    return this.localNodes.size;
  }
}

export const meshService = new MeshService();
