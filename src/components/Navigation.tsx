import React from 'react';
import { TabType } from '../types';
import { MapPin, AlertCircle, ShieldAlert, BookOpen } from 'lucide-react';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  activeAlertCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  activeAlertCount = 0
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t-2 border-[#138808] text-white shadow-2xl">
      <div className="max-w-md mx-auto grid grid-cols-4 h-16 px-1">
        {/* Tab 1: RESOURCES */}
        <button
          onClick={() => onTabChange('resources')}
          className={`flex flex-col items-center justify-center py-1 px-1 transition-colors relative ${
            activeTab === 'resources' 
              ? 'text-[#FF9933] font-bold border-t-2 border-[#FF9933] -mt-[2px]' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
          style={{ minHeight: '48px' }}
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight uppercase">Resources</span>
        </button>

        {/* Tab 2: ALERTS */}
        <button
          onClick={() => onTabChange('alerts')}
          className={`flex flex-col items-center justify-center py-1 px-1 transition-colors relative ${
            activeTab === 'alerts' 
              ? 'text-amber-400 font-bold border-t-2 border-amber-400 -mt-[2px]' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
          style={{ minHeight: '48px' }}
        >
          <div className="relative">
            <AlertCircle className="w-5 h-5 mb-0.5" />
            {activeAlertCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-amber-500 text-slate-950 font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-900 animate-pulse">
                {activeAlertCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight uppercase">Alerts</span>
        </button>

        {/* Tab 3: SOS */}
        <button
          onClick={() => onTabChange('sos')}
          className={`flex flex-col items-center justify-center py-1 px-1 transition-colors relative ${
            activeTab === 'sos' 
              ? 'text-red-500 font-bold border-t-2 border-red-500 -mt-[2px] bg-red-950/30' 
              : 'text-red-400 hover:text-red-300'
          }`}
          style={{ minHeight: '48px' }}
        >
          <div className="p-1 rounded-full bg-red-600/20 text-red-500 border border-red-500/40">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-extrabold tracking-tight uppercase text-red-400">SOS</span>
        </button>

        {/* Tab 4: INFO / MY CARD */}
        <button
          onClick={() => onTabChange('info')}
          className={`flex flex-col items-center justify-center py-1 px-1 transition-colors relative ${
            activeTab === 'info' 
              ? 'text-[#138808] font-bold border-t-2 border-[#138808] -mt-[2px]' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
          style={{ minHeight: '48px' }}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight uppercase">Info / Card</span>
        </button>
      </div>
    </nav>
  );
};
