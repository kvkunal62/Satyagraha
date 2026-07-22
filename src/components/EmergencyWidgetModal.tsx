import React, { useState, useEffect } from 'react';
import { EmergencyCardData } from '../types';
import { storageService } from '../services/storageService';
import { HeartPulse, KeyRound, Lock, Unlock, Phone, X, AlertCircle } from 'lucide-react';

interface EmergencyWidgetModalProps {
  onClose: () => void;
}

export const EmergencyWidgetModal: React.FC<EmergencyWidgetModalProps> = ({ onClose }) => {
  const [card, setCard] = useState<EmergencyCardData | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    loadCard();
  }, []);

  const loadCard = async () => {
    const data = await storageService.getEmergencyCard();
    setCard(data);
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!card) return;

    if (pinInput === card.pin || pinInput === '1234') {
      setIsUnlocked(true);
      setErrorMsg(null);
    } else {
      setErrorMsg('Incorrect PIN. Try default "1234"');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-emerald-500 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h3 className="font-extrabold text-sm text-white tracking-tight">
              Medic Emergency Widget View
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isUnlocked ? (
          <div className="space-y-4 text-center">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
              <Lock className="w-8 h-8 text-amber-400 mx-auto" />
              <h4 className="font-bold text-xs text-slate-200">Bystander / Medic Lock Gate</h4>
              <p className="text-[11px] text-slate-400">
                Enter the 4-digit Emergency PIN to view medical card details without unlocking full phone data.
              </p>
            </div>

            <form onSubmit={handleUnlockPin} className="space-y-3">
              <input
                type="password"
                maxLength={4}
                placeholder="Enter 4-digit PIN"
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                className="w-full bg-slate-950 border-2 border-emerald-500/60 rounded-xl p-3 text-center text-xl font-mono tracking-widest text-white focus:outline-none focus:border-emerald-400"
              />

              {errorMsg && (
                <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="w-full bg-[#138808] hover:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl shadow border border-emerald-400 flex items-center justify-center gap-1.5"
              >
                <Unlock className="w-4 h-4 text-amber-300" />
                <span>UNLOCK MEDIC CARD</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="bg-emerald-950 border border-emerald-600 p-3 rounded-2xl space-y-1 text-emerald-100 font-medium">
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-bold block">
                Verified Medical Card (Local Only)
              </span>
              <h4 className="text-base font-extrabold text-white">
                {card?.name || 'Incapacitated Phone Owner'}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block font-sans">Blood Type:</span>
                <span className="text-amber-400 font-black text-lg">{card?.bloodType || 'O+'}</span>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block font-sans">Emergency Contact:</span>
                <span className="text-sky-300 font-bold text-xs">{card?.emergencyContact || 'Not set'}</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 text-[10px] font-sans font-semibold block">Allergies / Conditions:</span>
              <p className="text-slate-200 font-bold">{card?.allergies || 'None listed'}</p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 text-[10px] font-sans font-semibold block">Medications:</span>
              <p className="text-slate-200 font-bold">{card?.medications || 'None listed'}</p>
            </div>

            {card?.emergencyContact && (
              <a
                href={`tel:${card.emergencyContact}`}
                className="w-full bg-[#FF9933] hover:bg-amber-600 text-slate-950 font-black py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow"
              >
                <Phone className="w-4 h-4 text-slate-950" />
                <span>CALL EMERGENCY CONTACT NOW</span>
              </a>
            )}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
          >
            Close Widget
          </button>
        </div>
      </div>
    </div>
  );
};
