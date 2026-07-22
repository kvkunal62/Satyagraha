import React, { useState, useEffect } from 'react';
import { TabType } from './types';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { ResourcesTab } from './components/ResourcesTab';
import { AlertsTab } from './components/AlertsTab';
import { SosTab } from './components/SosTab';
import { InfoTab } from './components/InfoTab';
import { CalculatorDisguise } from './components/CalculatorDisguise';
import { MeshInspectorModal } from './components/MeshInspectorModal';
import { EmergencyWidgetModal } from './components/EmergencyWidgetModal';
import { storageService } from './services/storageService';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('sos'); // Build order priority: SOS tab first
  const [isDisguised, setIsDisguised] = useState<boolean>(false);
  const [isBatterySaver, setIsBatterySaver] = useState<boolean>(false);
  const [showMeshInspector, setShowMeshInspector] = useState<boolean>(false);
  const [showEmergencyWidget, setShowEmergencyWidget] = useState<boolean>(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [activeAlertCount, setActiveAlertCount] = useState<number>(0);

  useEffect(() => {
    // Acquire GPS location
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          // Fallback location (Connaught Place Delhi reference)
          setUserCoords({ lat: 28.6139, lng: 77.2090 });
        },
        { timeout: 6000, enableHighAccuracy: false }
      );
    }

    // Check cached alert count
    const cachedAlerts = storageService.getCachedAlerts();
    setActiveAlertCount(cachedAlerts.length);

    const alertTimer = setInterval(() => {
      const current = storageService.getCachedAlerts();
      setActiveAlertCount(current.length);
    }, 2000);

    return () => clearInterval(alertTimer);
  }, []);

  const handleQuickSos = () => {
    setActiveTab('sos');
  };

  const handleToggleBatterySaver = () => {
    setIsBatterySaver(prev => !prev);
  };

  if (isDisguised) {
    return <CalculatorDisguise onUnlock={() => setIsDisguised(false)} />;
  }

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start font-sans select-none antialiased overflow-x-hidden w-full ${
      isBatterySaver ? 'brightness-90 contrast-95' : ''
    }`}>
      {/* Mobile App Frame Wrapper */}
      <div className="w-full max-w-md min-h-screen flex flex-col bg-slate-950 relative overflow-x-hidden border-x border-slate-900 shadow-2xl">
        {/* Fixed Top Header / Status Bar */}
        <Header
          onOpenDisguise={() => setIsDisguised(true)}
          onOpenMeshInspector={() => setShowMeshInspector(true)}
          onQuickSos={handleQuickSos}
          isBatterySaver={isBatterySaver}
          onToggleBatterySaver={handleToggleBatterySaver}
        />

        {/* Main Container View Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {activeTab === 'resources' && (
            <ResourcesTab isBatterySaver={isBatterySaver} />
          )}

          {activeTab === 'alerts' && (
            <AlertsTab userCoords={userCoords} />
          )}

          {activeTab === 'sos' && (
            <SosTab userCoords={userCoords} />
          )}

          {activeTab === 'info' && (
            <InfoTab
              onOpenEmergencyWidgetModal={() => setShowEmergencyWidget(true)}
            />
          )}
        </main>

        {/* Bottom 4-Tab Navigation Bar */}
        <Navigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          activeAlertCount={activeAlertCount}
        />
      </div>

      {/* BLE Mesh Network Inspector Modal */}
      {showMeshInspector && (
        <MeshInspectorModal onClose={() => setShowMeshInspector(false)} />
      )}

      {/* Emergency Medic Widget Lock View Modal */}
      {showEmergencyWidget && (
        <EmergencyWidgetModal onClose={() => setShowEmergencyWidget(false)} />
      )}
    </div>
  );
}
