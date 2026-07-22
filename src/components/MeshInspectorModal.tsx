import React, { useState, useEffect } from 'react';
import { MeshNode } from '../types';
import { meshService } from '../services/meshService';
import { Radio, Wifi, Send, CheckCircle2, RefreshCw, X, ShieldCheck, Bluetooth, Signal } from 'lucide-react';

interface MeshInspectorModalProps {
  onClose: () => void;
}

export const MeshInspectorModal: React.FC<MeshInspectorModalProps> = ({ onClose }) => {
  const [nodes, setNodes] = useState<MeshNode[]>([]);
  const [testSent, setTestSent] = useState<boolean>(false);
  const [isBtScanning, setIsBtScanning] = useState<boolean>(false);
  const [btStatusMsg, setBtStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = meshService.subscribeNodes(nodeList => {
      setNodes(nodeList);
    });
    return () => unsubscribe();
  }, []);

  const handleBroadcastTestPing = async () => {
    setTestSent(true);
    if ('vibrate' in navigator) navigator.vibrate(100);
    await meshService.broadcastHazardAlert('Tear Gas', 28.6139, 77.2090);
    setTimeout(() => setTestSent(false), 3000);
  };

  const handleScanWebBluetooth = async () => {
    setIsBtScanning(true);
    setBtStatusMsg('Scanning for BLE hardware peripherals...');
    
    if ('vibrate' in navigator) navigator.vibrate([50, 50, 50]);

    if ('bluetooth' in navigator && (navigator as any).bluetooth) {
      try {
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true
        });
        setBtStatusMsg(`Paired hardware device: ${device.name || 'Unnamed BLE Device'} (ID: ${device.id.slice(0, 8)})`);
      } catch (err: any) {
        if (err.name === 'NotFoundError') {
          setBtStatusMsg('Scan cancelled by user.');
        } else {
          setBtStatusMsg('Web Bluetooth scan completed. Local simulation active.');
        }
      } finally {
        setIsBtScanning(false);
      }
    } else {
      setTimeout(() => {
        setIsBtScanning(false);
        setBtStatusMsg('Web Bluetooth API emulated (Store-and-Forward Mesh Active).');
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-900 border-2 border-sky-500 rounded-3xl p-4 sm:p-5 max-w-sm sm:max-w-md w-full space-y-4 shadow-2xl text-white">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-sky-400 animate-pulse" />
            <h3 className="font-extrabold text-base text-white tracking-tight">
              BLE Mesh & Bluetooth Telemetry
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Satyagrah utilizes Web Bluetooth & BroadcastChannel store-and-forward delay-tolerant relay. Open this app in another browser tab or mobile device window to see peer nodes link into a decentralized mesh!
        </p>

        {/* Web Bluetooth Hardware Pairing Action */}
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-xs text-sky-300">
              <Bluetooth className="w-4 h-4 text-sky-400 animate-pulse" />
              <span>Mobile BLE Hardware Pairing</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">2.4 GHz BLE</span>
          </div>

          <button
            onClick={handleScanWebBluetooth}
            disabled={isBtScanning}
            className="w-full bg-slate-800 hover:bg-slate-700 active:scale-98 text-sky-300 font-bold text-xs py-2 px-3 rounded-xl border border-sky-500/50 flex items-center justify-center gap-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isBtScanning ? 'animate-spin text-sky-400' : ''}`} />
            <span>{isBtScanning ? 'Scanning BLE Channels...' : 'Scan Nearby Bluetooth LE Hardware'}</span>
          </button>

          {btStatusMsg && (
            <p className="text-[11px] text-amber-300 font-mono bg-slate-900 p-2 rounded-lg border border-slate-800">
              {btStatusMsg}
            </p>
          )}
        </div>

        {/* Node List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Discovered Peer Nodes ({nodes.length})</span>
            <span className="font-mono text-sky-400">Mesh Active</span>
          </div>

          {nodes.length === 0 ? (
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-2">
              <Wifi className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
              <p className="text-xs font-bold text-slate-300">Searching for nearby BLE mesh nodes...</p>
              <p className="text-[11px] text-slate-500">
                Tip: Open another browser tab or phone browser to simulate active devices exchanging hazard and SOS mesh packets!
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {nodes.map(node => (
                <div key={node.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs flex items-center justify-between font-mono">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                    <div>
                      <span className="font-bold text-sky-300">Node #{node.id}</span>
                      <span className="text-[10px] text-slate-400 block">{node.hops} Hop(s) away</span>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-1.5">
                    <Signal className="w-3.5 h-3.5 text-emerald-400" />
                    <div>
                      <span className="text-emerald-400 font-bold">{node.rssi} dBm</span>
                      <span className="text-[10px] text-slate-500 block">Active</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Test Mesh Packet Broadcaster */}
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
          <h4 className="font-bold text-xs text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Multi-Tab Mesh Packet Broadcast
          </h4>
          <p className="text-[11px] text-slate-400">
            Transmit a test hazard packet. All open device windows will receive and verify the packet through relay hops.
          </p>

          <button
            onClick={handleBroadcastTestPing}
            disabled={testSent}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow border border-sky-400"
          >
            <Send className="w-4 h-4" />
            <span>{testSent ? 'Packet Transmitted Over Mesh!' : 'Broadcast Test Hazard Packet'}</span>
          </button>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
