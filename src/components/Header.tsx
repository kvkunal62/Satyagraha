import React, { useState, useEffect } from 'react';
import { 
  WifiOff, 
  Radio, 
  Battery, 
  BatteryCharging, 
  EyeOff, 
  RotateCw, 
  AlertTriangle,
  Wifi,
  SignalHigh
} from 'lucide-react';
import { getOrCreateDeviceId, rotateDeviceIdNow } from '../services/cryptoService';
import { meshService } from '../services/meshService';

interface HeaderProps {
  onOpenDisguise: () => void;
  onOpenMeshInspector: () => void;
  onQuickSos: () => void;
  isBatterySaver: boolean;
  onToggleBatterySaver: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenDisguise,
  onOpenMeshInspector,
  onQuickSos,
  isBatterySaver,
  onToggleBatterySaver
}) => {
  const [deviceId, setDeviceId] = useState<string>('');
  const [peerCount, setPeerCount] = useState<number>(0);
  const [batteryLevel, setBatteryLevel] = useState<number>(85);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [netStatus, setNetStatus] = useState<{ type: string; isOnline: boolean }>({
    type: 'MESH',
    isOnline: navigator.onLine
  });

  useEffect(() => {
    setDeviceId(getOrCreateDeviceId());

    const unsubscribe = meshService.subscribeNodes(nodes => {
      setPeerCount(nodes.length);
    });

    // Network connection detection
    const updateNetworkStatus = () => {
      const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      let connType = 'MESH';
      if (conn) {
        if (conn.type === 'wifi') connType = 'Wi-Fi';
        else if (conn.type === 'cellular' || conn.effectiveType) connType = conn.effectiveType?.toUpperCase() || '4G';
      }
      setNetStatus({
        type: connType,
        isOnline: navigator.onLine
      });
    };

    updateNetworkStatus();
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    // Try to get real battery level if supported
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        const updateBattery = () => {
          const level = Math.round(battery.level * 100);
          setBatteryLevel(level);
          if (level < 20 && !isBatterySaver) {
            onToggleBatterySaver();
          }
        };
        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
      }).catch(() => {});
    }

    return () => {
      unsubscribe();
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
    };
  }, [isBatterySaver, onToggleBatterySaver]);

  const handleRotateId = () => {
    if ('vibrate' in navigator) navigator.vibrate(40);
    const newId = rotateDeviceIdNow();
    setDeviceId(newId);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <header className="bg-slate-900 text-white border-b-2 border-[#FF9933] sticky top-0 z-40 shadow-md">
      {/* Top Emergency & Status Banner */}
      <div className="bg-gradient-to-r from-[#FF9933] via-slate-900 to-[#138808] h-1.5 w-full"></div>

      <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 max-w-md mx-auto w-full overflow-hidden">
        {/* Brand Title + Mesh Status */}
        <div className="flex items-center gap-1.5 min-w-0 shrink">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF9933] to-[#138808] text-white font-black text-xs shadow shrink-0">
            S
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="font-extrabold text-xs sm:text-sm tracking-tight text-white truncate">
                Satyagraha
              </h1>
              <span className={`text-[9px] px-1 py-0.5 rounded font-medium flex items-center gap-0.5 shrink-0 border ${
                netStatus.isOnline 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}>
                {netStatus.isOnline ? (
                  <>
                    <SignalHigh className="w-2.5 h-2.5 text-emerald-400" /> {netStatus.type}
                  </>
                ) : (
                  <>
                    <WifiOff className="w-2.5 h-2.5" /> OFF
                  </>
                )}
              </span>
            </div>

            {/* Rotating Device ID badge */}
            <div className="flex items-center gap-1 text-[10px] text-slate-300">
              <span className="font-mono text-slate-300 truncate max-w-[85px] sm:max-w-[110px]" title="Non-persistent rotating ID">
                {deviceId || 'PM-MESH'}
              </span>
              <button 
                onClick={handleRotateId}
                className="p-0.5 hover:text-amber-400 text-slate-400 transition-colors shrink-0"
                title="Rotate device ID now"
              >
                <RotateCw className={`w-2.5 h-2.5 ${isCopied ? 'text-green-400 animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Status Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* BLE Mesh Node Count Button */}
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(30);
              onOpenMeshInspector();
            }}
            className="flex items-center gap-1 px-1.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-sky-300 transition-colors"
            title="Inspect Mesh Nodes & Network"
          >
            <Radio className="w-3 h-3 text-sky-400 animate-pulse" />
            <span className="font-mono">{peerCount}</span>
            <span className="hidden xs:inline text-[10px]">Peers</span>
          </button>

          {/* Battery Saver Button */}
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(30);
              onToggleBatterySaver();
            }}
            className={`px-1.5 py-1 rounded text-[11px] font-medium border transition-colors flex items-center gap-0.5 ${
              isBatterySaver 
                ? 'bg-amber-950/80 text-amber-300 border-amber-600' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title={isBatterySaver ? "Battery Saver Active (<20% optimize)" : "Toggle Battery Saver"}
          >
            <Battery className={`w-3.5 h-3.5 ${batteryLevel <= 20 ? 'text-amber-400' : 'text-emerald-400'}`} />
            <span className="font-mono text-[10px]">{batteryLevel}%</span>
          </button>

          {/* Calculator Disguise Toggle */}
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(50);
              onOpenDisguise();
            }}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Switch to Disguise Mode (Calculator)"
          >
            <EyeOff className="w-3.5 h-3.5 text-slate-300" />
          </button>

          {/* Quick SOS Trigger Button */}
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
              onQuickSos();
            }}
            className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold text-[11px] px-2 py-1 rounded shadow-md border border-red-400 flex items-center gap-0.5 transition-all animate-pulse"
            title="Quick SOS Trigger"
          >
            <AlertTriangle className="w-3 h-3 text-yellow-300" />
            <span>SOS</span>
          </button>
        </div>
      </div>

      {/* Battery Saver Active Banner */}
      {isBatterySaver && (
        <div className="bg-amber-900/90 text-amber-200 text-[11px] px-3 py-1 text-center font-medium flex items-center justify-center gap-1.5 border-t border-amber-700">
          <BatteryCharging className="w-3.5 h-3.5 text-amber-400" />
          <span>Battery Saver Active: GPS polling reduced, background animations dimmed.</span>
        </div>
      )}
    </header>
  );
};
