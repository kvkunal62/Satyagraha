import React, { useState, useEffect } from 'react';
import { HazardAlert, HazardType } from '../types';
import { meshService, MeshPacket } from '../services/meshService';
import { storageService } from '../services/storageService';
import { 
  AlertOctagon, 
  Radio, 
  Send, 
  Clock, 
  MapPin, 
  Flame, 
  ShieldAlert, 
  Users, 
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

const FIXED_HAZARD_TYPES: HazardType[] = [
  'Tear Gas',
  'Police Advancing',
  'Baton Charge',
  'Road Blocked',
  'Crowd Crush',
  'Medical Emergency Nearby'
];

interface AlertsTabProps {
  userCoords: { lat: number; lng: number } | null;
}

export const AlertsTab: React.FC<AlertsTabProps> = ({ userCoords }) => {
  const [alerts, setAlerts] = useState<HazardAlert[]>([]);
  const [selectedType, setSelectedType] = useState<HazardType>('Tear Gas');
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [broadcastError, setBroadcastError] = useState<string | null>(null);
  const [broadcastSuccess, setBroadcastSuccess] = useState<string | null>(null);
  const [rateLimitSecs, setRateLimitSecs] = useState<number>(0);

  useEffect(() => {
    // Load cached alerts
    const cached = storageService.getCachedAlerts();
    setAlerts(cached);

    // Subscribe to incoming BLE mesh packets
    const unsubscribe = meshService.subscribePackets((packet: MeshPacket) => {
      if (packet.type === 'HAZARD_ALERT' && packet.payload) {
        handleIncomingHazard(packet.payload as HazardAlert);
      }
    });

    // Timer to update live countdowns and rate limits
    const timer = setInterval(() => {
      setAlerts(prev => {
        const now = Date.now();
        const unexpired = prev.filter(a => a.expiresAt > now);
        return recalculateCorroboration(unexpired);
      });

      const limit = meshService.canBroadcastAlert();
      setRateLimitSecs(limit.remainingSecs);
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);

  const handleIncomingHazard = (newAlert: HazardAlert) => {
    setAlerts(prev => {
      // Check if alert ID already exists
      const exists = prev.some(a => a.id === newAlert.id);
      let updatedList = prev;
      if (!exists) {
        updatedList = [newAlert, ...prev];
      }
      const recalculated = recalculateCorroboration(updatedList);
      storageService.saveCachedAlerts(recalculated);
      return recalculated;
    });
  };

  // Corroboration logic: count matching alert types from distinct device hashes within 500m & 15 mins
  const recalculateCorroboration = (list: HazardAlert[]): HazardAlert[] => {
    return list.map(target => {
      const matchingDevices = new Set<string>();
      matchingDevices.add(target.deviceIdHash);

      list.forEach(item => {
        if (
          item.type === target.type &&
          Math.abs(item.roughLat - target.roughLat) < 0.005 && // ~500m
          Math.abs(item.roughLng - target.roughLng) < 0.005 &&
          Math.abs(item.timestamp - target.timestamp) < 15 * 60 * 1000 // within 15 min
        ) {
          matchingDevices.add(item.deviceIdHash);
        }
      });

      const count = matchingDevices.size;
      return {
        ...target,
        corroborationCount: count,
        isCorroborated: count >= 3 // 3+ independent devices
      };
    });
  };

  const handleBroadcastAlert = async () => {
    setBroadcastError(null);
    setBroadcastSuccess(null);

    const check = meshService.canBroadcastAlert();
    if (!check.allowed) {
      setBroadcastError(`Rate limited: Please wait ${check.remainingSecs} seconds before broadcasting again.`);
      return;
    }

    setIsBroadcasting(true);

    try {
      const lat = userCoords ? userCoords.lat : 28.6139;
      const lng = userCoords ? userCoords.lng : 77.2090;

      const packet = await meshService.broadcastHazardAlert(selectedType, lat, lng);
      if (packet && packet.payload) {
        handleIncomingHazard(packet.payload as HazardAlert);
        setBroadcastSuccess(`Broadcast "${selectedType}" alert across local BLE mesh network.`);
        setTimeout(() => setBroadcastSuccess(null), 4000);
      }
    } catch (err: any) {
      setBroadcastError(err.message || 'Failed to broadcast alert');
    } finally {
      setIsBroadcasting(false);
    }
  };

  const getHazardBadgeColor = (type: HazardType) => {
    switch (type) {
      case 'Tear Gas':
        return 'bg-amber-950 text-amber-300 border-amber-600';
      case 'Police Advancing':
        return 'bg-blue-950 text-sky-300 border-blue-600';
      case 'Baton Charge':
        return 'bg-rose-950 text-rose-300 border-rose-600';
      case 'Road Blocked':
        return 'bg-purple-950 text-purple-300 border-purple-600';
      case 'Crowd Crush':
        return 'bg-orange-950 text-orange-300 border-orange-600';
      case 'Medical Emergency Nearby':
        return 'bg-red-950 text-red-300 border-red-600';
      default:
        return 'bg-slate-800 text-slate-200 border-slate-700';
    }
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto w-full space-y-4 overflow-x-hidden">
      {/* Broadcast Hazard Drawer Card */}
      <div className="bg-slate-900 border-2 border-amber-500/80 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-amber-400 animate-pulse" />
            <h2 className="font-extrabold text-sm text-white tracking-tight">
              Broadcast BLE Mesh Hazard Alert
            </h2>
          </div>
          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            Fixed Types Only
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-snug">
          Select a verified hazard type below. Geotag is rounded (~100m) to preserve privacy. No free-text allowed to eliminate misinformation.
        </p>

        {/* Fixed Dropdown Alert Selection */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300">Hazard Type</label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as HazardType)}
            className="w-full bg-slate-950 border-2 border-amber-500/60 rounded-xl p-3 text-sm text-white font-bold focus:outline-none focus:border-amber-400"
            style={{ minHeight: '48px' }}
          >
            {FIXED_HAZARD_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Rate limit status & Broadcast Action */}
        <div className="space-y-2 pt-1">
          {rateLimitSecs > 0 ? (
            <div className="bg-slate-950 p-2.5 rounded-xl border border-amber-500/40 text-xs text-amber-300 flex items-center justify-between font-mono">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                Rate limit active (1 alert / 2 mins)
              </span>
              <span className="font-bold text-amber-400 text-sm">{rateLimitSecs}s</span>
            </div>
          ) : null}

          <button
            onClick={handleBroadcastAlert}
            disabled={isBroadcasting || rateLimitSecs > 0}
            className="w-full bg-[#FF9933] hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all border border-amber-300 disabled:opacity-50 disabled:scale-100"
            style={{ minHeight: '52px' }}
          >
            <Send className={`w-4 h-4 ${isBroadcasting ? 'animate-bounce' : ''}`} />
            <span>
              {isBroadcasting ? 'Relaying Over Mesh...' : `BROADCAST "${selectedType.toUpperCase()}" NOW`}
            </span>
          </button>
        </div>

        {broadcastError && (
          <div className="bg-rose-950 border border-rose-600 text-rose-200 text-xs p-2.5 rounded-xl flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{broadcastError}</span>
          </div>
        )}

        {broadcastSuccess && (
          <div className="bg-emerald-950 border border-emerald-600 text-emerald-200 text-xs p-2.5 rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{broadcastSuccess}</span>
          </div>
        )}
      </div>

      {/* Active Hazard Alerts Mesh Feed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-sky-400" />
            <span>Active Nearby Hazard Mesh ({alerts.length})</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">Auto-expires in 20-30m</span>
        </div>

        {alerts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 space-y-2">
            <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="font-semibold text-sm text-slate-300">No active hazard alerts nearby</p>
            <p className="text-xs text-slate-500">
              When nearby devices broadcast hazard packets over BLE mesh, they will appear here in real time.
            </p>
          </div>
        ) : (
          alerts.map((alert) => {
            const now = Date.now();
            const remainingMins = Math.max(0, Math.ceil((alert.expiresAt - now) / (60 * 1000)));

            return (
              <div
                key={alert.id}
                className={`bg-slate-900 border-2 rounded-2xl p-4 space-y-2.5 transition-all shadow-md ${
                  alert.isCorroborated 
                    ? 'border-amber-500 bg-amber-950/20' 
                    : 'border-slate-800'
                }`}
              >
                {/* Corroboration Badge if 3+ independent devices reported */}
                {alert.isCorroborated && (
                  <div className="bg-amber-500 text-slate-950 font-black text-xs px-3 py-1 rounded-lg flex items-center justify-between shadow border border-amber-300">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-4 h-4 fill-slate-950" />
                      <span>MULTIPLY REPORTED (3+ Mesh Sources)</span>
                    </span>
                    <span className="font-mono bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded text-[10px]">
                      {alert.corroborationCount} Devices
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border inline-block ${getHazardBadgeColor(alert.type)}`}>
                      {alert.type}
                    </span>
                  </div>

                  <div className="text-right text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1 justify-end text-amber-400 font-semibold">
                      <Clock className="w-3 h-3" />
                      {remainingMins}m left
                    </span>
                  </div>
                </div>

                {/* Rounded Location & Anonymized Mesh Sender ID */}
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-center justify-between font-mono">
                  <span className="flex items-center gap-1 text-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>~{alert.roughLat}°N, {alert.roughLng}°E (~100m geotag)</span>
                  </span>

                  <span className="text-[10px] text-slate-400">
                    Node: #{alert.deviceIdHash}
                  </span>
                </div>

                {/* Corroboration count detail */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Users className="w-3.5 h-3.5 text-sky-400" />
                    <span>{alert.corroborationCount} mesh report{alert.corroborationCount > 1 ? 's' : ''} in area</span>
                  </span>
                  <span>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
