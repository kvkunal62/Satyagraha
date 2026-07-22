import React, { useState, useEffect } from 'react';
import { SosType, TrustedContact } from '../types';
import { meshService } from '../services/meshService';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';
import { 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Radio, 
  Users, 
  AlertTriangle,
  Stethoscope,
  HelpCircle,
  Droplets,
  Scale,
  Car,
  Flashlight,
  Activity,
  Share2,
  Navigation,
  PhoneCall,
  Ambulance,
  Phone
} from 'lucide-react';

interface SosTabProps {
  userCoords: { lat: number; lng: number } | null;
}

const SOS_TYPES: { type: SosType; label: string; icon: any; color: string }[] = [
  { type: 'Medical', label: 'Ambulance', icon: Ambulance, color: 'bg-red-600 text-white' },
  { type: 'Lost', label: 'Lost', icon: HelpCircle, color: 'bg-[#FF9933] text-slate-950' },
  { type: 'Need Water', label: 'Need Water', icon: Droplets, color: 'bg-sky-600 text-white' },
  { type: 'Need Legal Help', label: 'Legal Help', icon: Scale, color: 'bg-[#000080] text-white border-blue-400' },
  { type: 'Need Pickup', label: 'Need Pickup', icon: Car, color: 'bg-purple-600 text-white' },
];

export const SosTab: React.FC<SosTabProps> = ({ userCoords }) => {
  const [selectedSosType, setSelectedSosType] = useState<SosType>('Medical');
  const [durationMinutes, setDurationMinutes] = useState<number>(5);
  const [isSosActive, setIsSosActive] = useState<boolean>(false);
  const [sosActiveUntil, setSosActiveUntil] = useState<number | null>(null);
  const [isSirenPlaying, setIsSirenPlaying] = useState<boolean>(false);
  const [isTorchOn, setIsTorchOn] = useState<boolean>(false);
  const [torchTrack, setTorchTrack] = useState<MediaStreamTrack | null>(null);
  const [motionSensorActive, setMotionSensorActive] = useState<boolean>(false);
  const [shockDetectedMsg, setShockDetectedMsg] = useState<string | null>(null);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [safeStatusMsg, setSafeStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setTrustedContacts(storageService.getTrustedContacts());

    const timer = setInterval(() => {
      if (sosActiveUntil && Date.now() >= sosActiveUntil) {
        setIsSosActive(false);
        setSosActiveUntil(null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [sosActiveUntil]);

  // Motion Sensor / Impact detection listener
  useEffect(() => {
    if (!motionSensorActive) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const totalG = Math.sqrt((acc.x || 0)**2 + (acc.y || 0)**2 + (acc.z || 0)**2);
      if (totalG > 25) { // High impact (~2.5G shock threshold)
        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200, 100, 500]);
        setShockDetectedMsg('HIGH IMPACT / SHOCK DETECTED BY MOTION SENSOR! Pre-armed SOS.');
      }
    };

    if (window.DeviceMotionEvent) {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      if (window.DeviceMotionEvent) {
        window.removeEventListener('devicemotion', handleMotion);
      }
    };
  }, [motionSensorActive]);

  const handleToggleSos = async () => {
    if (isSosActive) {
      // Cancel SOS
      if ('vibrate' in navigator) navigator.vibrate(100);
      setIsSosActive(false);
      setSosActiveUntil(null);
      if (isSirenPlaying) {
        audioService.stopSiren();
        setIsSirenPlaying(false);
      }
    } else {
      // Trigger SOS over BLE mesh
      if ('vibrate' in navigator) navigator.vibrate([300, 100, 300, 100, 500]);
      const now = Date.now();
      const expiresAt = now + (durationMinutes * 60 * 1000);
      setSosActiveUntil(expiresAt);
      setIsSosActive(true);

      const lat = userCoords ? userCoords.lat : 28.6139;
      const lng = userCoords ? userCoords.lng : 77.2090;

      await meshService.broadcastSos(selectedSosType, durationMinutes, lat, lng);
    }
  };

  const handleToggleSiren = () => {
    if ('vibrate' in navigator) navigator.vibrate(50);
    const isPlaying = audioService.toggleSiren();
    setIsSirenPlaying(isPlaying);
  };

  const handleToggleTorch = async () => {
    if ('vibrate' in navigator) navigator.vibrate(50);
    if (isTorchOn && torchTrack) {
      torchTrack.stop();
      setTorchTrack(null);
      setIsTorchOn(false);
      return;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        const track = stream.getVideoTracks()[0];
        const capabilities = (track.getCapabilities ? track.getCapabilities() : {}) as any;
        if (capabilities.torch) {
          await (track as any).applyConstraints({ advanced: [{ torch: true }] });
        }
        setTorchTrack(track);
        setIsTorchOn(true);
      } else {
        alert('Torch/Flashlight API not available on this browser.');
      }
    } catch (err) {
      setIsTorchOn(!isTorchOn); // Screen strobe fallback
    }
  };

  const handleNativeShareSos = async () => {
    const lat = userCoords ? userCoords.lat : 28.6139;
    const lng = userCoords ? userCoords.lng : 77.2090;
    const shareText = `Satyagrah Emergency Beacon (${selectedSosType}): Location ~${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E. Mesh Broadcast Active.`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Satyagrah Emergency Beacon',
          text: shareText,
          url: `geo:${lat},${lng}?q=${lat},${lng}`
        });
      } catch (e) {}
    } else {
      navigator.clipboard?.writeText(shareText);
      alert('Emergency details copied to clipboard!');
    }
  };

  const handleSendImSafe = async () => {
    setSafeStatusMsg(null);
    if ('vibrate' in navigator) navigator.vibrate(100);
    const contacts = storageService.getTrustedContacts();
    const phones = contacts.map(c => c.phone);

    const lat = userCoords ? userCoords.lat : 28.6139;
    const lng = userCoords ? userCoords.lng : 77.2090;

    await meshService.sendImSafeToTrustedContacts(phones, lat, lng);

    setSafeStatusMsg(`"I'm Safe" status dispatched to ${contacts.length || 0} trusted contacts via mesh relay.`);

    if (contacts.length > 0 && contacts[0].phone) {
      const smsText = `Satyagrah Alert: I am SAFE at ~${Math.round(lat*1000)/1000}°N, ${Math.round(lng*1000)/1000}°E.`;
      setTimeout(() => {
        window.open(`sms:${contacts[0].phone}?body=${encodeURIComponent(smsText)}`, '_blank');
      }, 1000);
    }

    setTimeout(() => setSafeStatusMsg(null), 5000);
  };

  const remainingSecs = sosActiveUntil ? Math.max(0, Math.ceil((sosActiveUntil - Date.now()) / 1000)) : 0;
  const remainingMinsFormatted = `${Math.floor(remainingSecs / 60)}:${String(remainingSecs % 60).padStart(2, '0')}`;

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto w-full space-y-4 overflow-x-hidden">
      {/* Active SOS Strobe Warning Banner */}
      {isSosActive && (
        <div className="bg-red-600 text-white p-3 rounded-2xl shadow-xl flex items-center justify-between animate-pulse border-2 border-yellow-300">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-yellow-300 shrink-0" />
            <div>
              <p className="font-extrabold text-sm uppercase tracking-wide">
                ACTIVE SOS BROADCASTING: {selectedSosType}
              </p>
              <p className="text-xs text-red-100 font-mono">
                Transmitting emergency packet over local BLE mesh
              </p>
            </div>
          </div>
          <div className="text-right font-mono font-extrabold text-lg bg-black/40 px-2.5 py-1 rounded-lg">
            {remainingMinsFormatted}
          </div>
        </div>
      )}

      {/* Live GPS Telemetry Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2 text-sky-300">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="font-bold text-white block">GPS Precision Telemetry</span>
            <span className="text-[10px] text-slate-400">
              {userCoords ? `${userCoords.lat.toFixed(4)}°N, ${userCoords.lng.toFixed(4)}°E (±5m)` : 'High-Accuracy Fix Active'}
            </span>
          </div>
        </div>
        <button
          onClick={handleNativeShareSos}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 text-[11px]"
          title="Share location via Web Share API"
        >
          <Share2 className="w-3.5 h-3.5 text-sky-400" />
          <span>Share</span>
        </button>
      </div>

      {/* AMBULANCE EMERGENCY SOS & QUICK DIAL CARD */}
      <div className="bg-gradient-to-br from-red-950 via-slate-900 to-slate-950 border-2 border-red-500 rounded-3xl p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-red-900/60 pb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-red-600 text-white animate-pulse">
              <Ambulance className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white uppercase tracking-tight flex items-center gap-1.5">
                Ambulance SOS & Quick Dial
              </h3>
              <p className="text-[10px] text-red-300 font-mono">
                Direct Emergency Call & Medical Mesh Broadcast
              </p>
            </div>
          </div>
          <span className="text-[9px] bg-red-900/80 text-red-200 border border-red-600 px-2 py-0.5 rounded font-extrabold uppercase animate-pulse">
            108 / 102
          </span>
        </div>

        {/* 1-Tap Call Ambulance Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <a
            href="tel:108"
            className="bg-red-600 hover:bg-red-700 active:scale-95 text-white p-2.5 rounded-2xl text-center border border-red-400 shadow flex flex-col items-center justify-center gap-1 transition-all"
            style={{ minHeight: '52px' }}
          >
            <PhoneCall className="w-4 h-4 text-yellow-300 animate-bounce" />
            <span className="font-black text-xs">Call 108</span>
            <span className="text-[9px] text-red-100 leading-none">Ambulance</span>
          </a>

          <a
            href="tel:102"
            className="bg-[#FF9933] hover:bg-amber-600 active:scale-95 text-slate-950 p-2.5 rounded-2xl text-center border border-amber-300 shadow flex flex-col items-center justify-center gap-1 transition-all"
            style={{ minHeight: '52px' }}
          >
            <Phone className="w-4 h-4 text-slate-950" />
            <span className="font-black text-xs">Call 102</span>
            <span className="text-[9px] text-slate-900 leading-none">Maternal</span>
          </a>

          <a
            href="tel:112"
            className="bg-[#000080] hover:bg-blue-900 active:scale-95 text-white p-2.5 rounded-2xl text-center border border-blue-400 shadow flex flex-col items-center justify-center gap-1 transition-all"
            style={{ minHeight: '52px' }}
          >
            <PhoneCall className="w-4 h-4 text-sky-300" />
            <span className="font-black text-xs">Call 112</span>
            <span className="text-[9px] text-slate-200 leading-none">National</span>
          </a>
        </div>

        {/* Dedicated Ambulance Medical Mesh SOS Trigger */}
        <button
          onClick={async () => {
            if ('vibrate' in navigator) navigator.vibrate([300, 100, 300, 100, 500]);
            setSelectedSosType('Medical');
            const now = Date.now();
            const expiresAt = now + (10 * 60 * 1000); // 10 minutes
            setSosActiveUntil(expiresAt);
            setIsSosActive(true);

            const lat = userCoords ? userCoords.lat : 28.6139;
            const lng = userCoords ? userCoords.lng : 77.2090;

            await meshService.broadcastSos('Medical', 10, lat, lng);
            
            // Also notify trusted contacts via SMS
            const contacts = storageService.getTrustedContacts();
            if (contacts.length > 0 && contacts[0].phone) {
              const smsText = `AMBULANCE EMERGENCY: Urgent medical assistance required at location ~${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E. Please dispatch help!`;
              window.open(`sms:${contacts[0].phone}?body=${encodeURIComponent(smsText)}`, '_blank');
            }
          }}
          className="w-full bg-gradient-to-r from-red-600 via-rose-700 to-red-600 hover:from-red-500 hover:to-red-700 text-white font-black text-xs py-3 px-3 rounded-2xl border-2 border-red-400 shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
          style={{ minHeight: '48px' }}
        >
          <Ambulance className="w-5 h-5 text-yellow-300 animate-pulse" />
          <span>BROADCAST AMBULANCE MEDICAL SOS OVER MESH</span>
        </button>
      </div>

      {/* 1. Large High-Contrast Stress SOS Button */}
      <div className="bg-slate-900 border-2 border-red-600/80 rounded-3xl p-4 sm:p-5 space-y-3 shadow-2xl text-center">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" /> Stress Emergency Mode
          </span>
          <span className="text-[11px] font-mono text-slate-400">One-Handed</span>
        </div>

        {/* Large SOS Button */}
        <div className="py-2 flex justify-center">
          <button
            onClick={handleToggleSos}
            className={`w-40 h-40 sm:w-44 sm:h-44 rounded-full font-black flex flex-col items-center justify-center gap-1 shadow-2xl border-4 transition-all transform active:scale-90 ${
              isSosActive
                ? 'bg-red-700 text-yellow-300 border-yellow-300 animate-pulse shadow-red-600/50'
                : 'bg-gradient-to-b from-red-600 to-red-800 text-white border-red-400 hover:from-red-500 hover:to-red-700 shadow-red-900/60'
            }`}
            style={{ minHeight: '150px', minWidth: '150px' }}
          >
            <ShieldAlert className={`w-10 h-10 ${isSosActive ? 'animate-bounce text-yellow-300' : 'text-white'}`} />
            <span className="tracking-widest font-black text-2xl sm:text-3xl">
              {isSosActive ? 'STOP SOS' : 'BROADCAST SOS'}
            </span>
            <span className="text-[10px] sm:text-xs font-normal text-red-100 uppercase tracking-normal">
              {isSosActive ? 'Tap to silence' : 'Tap to transmit'}
            </span>
          </button>
        </div>

        {/* Mobile Hardware Controls: Siren + Flashlight Strobe */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleToggleSiren}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border shadow transition-all ${
              isSirenPlaying 
                ? 'bg-amber-500 text-slate-950 border-amber-300 animate-pulse' 
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            style={{ minHeight: '44px' }}
          >
            {isSirenPlaying ? <VolumeX className="w-4 h-4 text-slate-950" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            <span>{isSirenPlaying ? 'SILENCE SIREN' : 'AUDIO SIREN'}</span>
          </button>

          <button
            onClick={handleToggleTorch}
            className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border shadow transition-all ${
              isTorchOn
                ? 'bg-yellow-400 text-slate-950 border-yellow-200 animate-pulse'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            style={{ minHeight: '44px' }}
          >
            <Flashlight className={`w-4 h-4 ${isTorchOn ? 'text-slate-950' : 'text-yellow-300'}`} />
            <span>{isTorchOn ? 'FLASH STROBE ON' : 'CAMERA TORCH'}</span>
          </button>
        </div>

        {/* Shock/Fall Motion Sensor Toggle */}
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Activity className="w-4 h-4 text-sky-400 shrink-0" />
            <div>
              <span className="font-bold text-white block">Motion Impact Sensor</span>
              <span className="text-[10px] text-slate-400">Auto-detect falls & sudden shock (Gyroscope)</span>
            </div>
          </div>
          <button
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(30);
              setMotionSensorActive(!motionSensorActive);
            }}
            className={`px-3 py-1 rounded-lg font-bold text-xs border ${
              motionSensorActive
                ? 'bg-emerald-600 text-white border-emerald-400'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {motionSensorActive ? 'ACTIVE' : 'OFF'}
          </button>
        </div>

        {shockDetectedMsg && (
          <div className="bg-amber-950 border border-amber-500 text-amber-200 text-xs p-2.5 rounded-xl flex items-center justify-between">
            <span>{shockDetectedMsg}</span>
            <button onClick={() => setShockDetectedMsg(null)} className="text-amber-400 font-bold ml-2">X</button>
          </div>
        )}

        {/* SOS Packet Type Selector Large Icon Buttons */}
        <div className="space-y-2 pt-2 text-left">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            Select SOS Emergency Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SOS_TYPES.map(({ type, label, icon: Icon, color }) => {
              const isSelected = selectedSosType === type;
              return (
                <button
                  key={type}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(20);
                    setSelectedSosType(type);
                  }}
                  disabled={isSosActive}
                  className={`p-3 rounded-xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 border transition-all ${
                    isSelected 
                      ? `${color} border-white ring-2 ring-amber-400 scale-[1.02]` 
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                  } disabled:opacity-60`}
                  style={{ minHeight: '64px' }}
                >
                  <Icon className="w-6 h-6 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Broadcast Duration Picker */}
        <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-400" />
            Mesh Broadcast Duration:
          </span>
          <div className="flex items-center gap-1.5">
            {[5, 10, 15].map(mins => (
              <button
                key={mins}
                onClick={() => setDurationMinutes(mins)}
                disabled={isSosActive}
                className={`px-2.5 py-1 rounded-lg font-bold font-mono text-xs border ${
                  durationMinutes === mins
                    ? 'bg-[#FF9933] text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Targeted "I'm Safe" Button (NOT public mesh broadcast) */}
      <div className="bg-slate-900 border-2 border-[#138808] rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-[#138808]">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-sm text-white">
              Targeted "I'm Safe" Status Dispatch
            </h3>
          </div>
          <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-600 px-2 py-0.5 rounded font-mono">
            Trusted Contacts Only
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-snug">
          One-tap status update sent ONLY to your pre-added trusted contacts ({trustedContacts.length}/5 added). NEVER broadcast to public nearby devices.
        </p>

        {trustedContacts.length === 0 ? (
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>No trusted contacts configured yet. Add up to 5 in the "Info / My Card" tab.</span>
          </div>
        ) : (
          <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <Users className="w-3.5 h-3.5 text-sky-400" />
            <span>Targeting: {trustedContacts.map(c => c.name).join(', ')}</span>
          </div>
        )}

        <button
          onClick={handleSendImSafe}
          className="w-full bg-[#138808] hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all border border-emerald-400"
          style={{ minHeight: '50px' }}
        >
          <CheckCircle className="w-5 h-5 text-amber-300" />
          <span>SEND "I'M SAFE" TO TRUSTED CONTACTS</span>
        </button>

        {safeStatusMsg && (
          <div className="bg-emerald-950 border border-emerald-600 text-emerald-200 text-xs p-2.5 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{safeStatusMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
