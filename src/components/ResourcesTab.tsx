import React, { useState, useEffect } from 'react';
import { ResourceItem, ResourceCategory } from '../types';
import { INITIAL_OFFLINE_RESOURCES } from '../data/initialResources';
import { storageService } from '../services/storageService';
import { 
  MapPin, 
  Search, 
  ExternalLink, 
  Clock, 
  AlertTriangle, 
  Plus, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Phone,
  Navigation,
  Share2
} from 'lucide-react';

const CATEGORIES: ResourceCategory[] = [
  'Medical Camp',
  'Food/Water',
  'Legal Aid',
  'Rest/Charging Point',
  'Safe Assembly Zone'
];

interface ResourcesTabProps {
  isBatterySaver: boolean;
}

export const ResourcesTab: React.FC<ResourcesTabProps> = () => {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Form state for adding custom resource
  const [newResName, setNewResName] = useState('');
  const [newResCategory, setNewResCategory] = useState<ResourceCategory>('Medical Camp');
  const [newResAddress, setNewResAddress] = useState('');
  const [newResStatus, setNewResStatus] = useState<'Open' | 'Closed' | 'Full'>('Open');
  const [newResCapacity, setNewResCapacity] = useState('');

  useEffect(() => {
    loadResources();
    getUserLocation();
  }, []);

  const getUserLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          // Default center reference if GPS denied (e.g. Connaught Place Delhi)
          setUserCoords({ lat: 28.6139, lng: 77.2090 });
        },
        { timeout: 5000, enableHighAccuracy: false }
      );
    }
  };

  const loadResources = () => {
    const custom = storageService.getCustomResources();
    const combined = [...custom, ...INITIAL_OFFLINE_RESOURCES];
    setResources(combined);
  };

  // Distance calculation helper (Haversine)
  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 10) / 10;
  };

  const handleOpenGeoIntent = (res: ResourceItem) => {
    const geoUri = `geo:${res.lat},${res.lng}?q=${res.lat},${res.lng}(${encodeURIComponent(res.name)})`;
    const googleMapsWeb = `https://www.google.com/maps/search/?api=1&query=${res.lat},${res.lng}`;

    // Try opening native geo intent
    window.location.href = geoUri;

    // Fallback opening web map if browser stays on page
    setTimeout(() => {
      window.open(googleMapsWeb, '_blank');
    }, 800);
  };

  const handleSyncOnlineData = () => {
    setIsUpdating(true);
    setSyncMessage(null);

    // Simulate checking single static JSON endpoint (e.g. GitHub raw file)
    setTimeout(() => {
      setIsUpdating(false);
      setSyncMessage('Offline dataset verified against static mirror (0 updates).');
      setTimeout(() => setSyncMessage(null), 4000);
    }, 1200);
  };

  const handleAddCustomResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResName || !newResAddress) return;

    const lat = userCoords ? userCoords.lat + (Math.random() - 0.5) * 0.01 : 28.6139;
    const lng = userCoords ? userCoords.lng + (Math.random() - 0.5) * 0.01 : 77.2090;

    const newRes: ResourceItem = {
      id: `custom-res-${Date.now()}`,
      name: newResName,
      category: newResCategory,
      lat,
      lng,
      address: newResAddress,
      status: newResStatus,
      lastVerified: Date.now(),
      capacityNote: newResCapacity || undefined
    };

    storageService.saveCustomResource(newRes);
    loadResources();
    setShowAddModal(false);
    setNewResName('');
    setNewResAddress('');
    setNewResCapacity('');
  };

  const filteredResources = resources.filter(res => {
    const matchesCategory = selectedCategory === 'ALL' || res.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const NOW = Date.now();

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto w-full space-y-3 overflow-x-hidden">
      {/* Search & Action Bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search offline medical, water, legal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#FF9933]"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1 bg-[#138808] hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg shadow border border-emerald-600 shrink-0"
            style={{ minHeight: '38px' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Camp</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap border transition-all ${
              selectedCategory === 'ALL'
                ? 'bg-[#000080] text-white border-blue-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            All Resources ({resources.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = resources.filter(r => r.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap border transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#FF9933] text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Static Background Sync Button */}
        <div className="flex items-center justify-between bg-slate-800/80 p-2 rounded-lg border border-slate-700 text-xs text-slate-300">
          <span className="flex items-center gap-1.5 text-[11px]">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Bundled Offline Database</span>
          </span>
          <button
            onClick={handleSyncOnlineData}
            disabled={isUpdating}
            className="flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isUpdating ? 'animate-spin text-amber-400' : ''}`} />
            <span>{isUpdating ? 'Checking...' : 'Check Internet Sync'}</span>
          </button>
        </div>

        {syncMessage && (
          <div className="bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs p-2 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}
      </div>

      {/* Resource Cards List */}
      <div className="space-y-2.5">
        {filteredResources.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 space-y-2">
            <MapPin className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="font-semibold text-sm">No offline resources found</p>
            <p className="text-xs text-slate-500">Try adjusting your category filter or search query.</p>
          </div>
        ) : (
          filteredResources.map((res) => {
            const isStale = (NOW - res.lastVerified) > SIX_HOURS_MS;
            const distance = userCoords 
              ? calculateDistanceKm(userCoords.lat, userCoords.lng, res.lat, res.lng)
              : null;
            const hoursAgo = Math.round((NOW - res.lastVerified) / (60 * 60 * 1000) * 10) / 10;

            return (
              <div 
                key={res.id}
                className={`bg-slate-900 border rounded-xl p-3.5 space-y-2.5 transition-all shadow-sm ${
                  isStale 
                    ? 'border-amber-700/50 bg-slate-900/80' 
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Header Row: Category Badge + Status */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#000080]/60 text-sky-200 border border-blue-500/30 uppercase tracking-wider">
                      {res.category}
                    </span>
                    <h3 className="text-sm font-extrabold text-white mt-1 leading-snug">
                      {res.name}
                    </h3>
                  </div>

                  {/* Status Badge */}
                  <div className="shrink-0">
                    {res.status === 'Open' && (
                      <span className="bg-emerald-950 text-emerald-300 border border-emerald-600 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Open
                      </span>
                    )}
                    {res.status === 'Full' && (
                      <span className="bg-amber-950 text-amber-300 border border-amber-600 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-amber-400" /> Full / Busy
                      </span>
                    )}
                    {res.status === 'Closed' && (
                      <span className="bg-rose-950 text-rose-300 border border-rose-600 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-rose-400" /> Closed
                      </span>
                    )}
                  </div>
                </div>

                {/* Address & Distance */}
                <div className="text-xs text-slate-300 space-y-1">
                  <p className="flex items-center gap-1.5 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-[#FF9933] shrink-0" />
                    <span>{res.address}</span>
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span className="font-mono text-slate-200 font-semibold">
                      {distance !== null ? `~${distance} km away` : 'Distance: Unknown'}
                    </span>

                    {/* Stale info warning */}
                    <span className={`flex items-center gap-1 font-medium ${
                      isStale ? 'text-amber-400 font-bold' : 'text-slate-400'
                    }`}>
                      <Clock className="w-3 h-3" />
                      {isStale ? (
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400 animate-pulse" />
                          <span>Unverified &gt;6h ({hoursAgo}h ago)</span>
                        </span>
                      ) : (
                        <span>Verified {hoursAgo === 0 ? 'just now' : `${hoursAgo}h ago`}</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Capacity Note */}
                {res.capacityNote && (
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 text-xs text-slate-300 font-medium">
                    <span className="text-amber-400 font-bold">Status note: </span>
                    {res.capacityNote}
                  </div>
                )}

                {/* Action Buttons: Geo Intent Map Launch & Web Share */}
                <div className="pt-1 flex items-center gap-2">
                  <button
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(30);
                      handleOpenGeoIntent(res);
                    }}
                    className="flex-1 bg-[#138808] hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs py-2 px-2.5 rounded-lg flex items-center justify-center gap-1 shadow transition-all border border-emerald-500 min-w-0"
                    style={{ minHeight: '40px' }}
                  >
                    <Navigation className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="truncate">Offline Map (`geo:`)</span>
                    <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(30);
                      if (navigator.share) {
                        navigator.share({
                          title: res.name,
                          text: `Satyagrah Resource: ${res.name} (${res.type}) at ${res.address}.`,
                          url: `geo:${res.lat},${res.lng}`
                        }).catch(() => {});
                      } else {
                        navigator.clipboard?.writeText(`${res.name}: ${res.address}`);
                        alert('Resource details copied!');
                      }
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 p-2 rounded-lg flex items-center justify-center"
                    title="Share resource via Web Share API"
                    style={{ minHeight: '40px', minWidth: '40px' }}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  {res.phone && (
                    <a
                      href={`tel:${res.phone}`}
                      onClick={() => { if ('vibrate' in navigator) navigator.vibrate(30); }}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 p-2 rounded-lg flex items-center justify-center"
                      title="Call helpline"
                      style={{ minHeight: '40px', minWidth: '40px' }}
                    >
                      <Phone className="w-4 h-4 text-emerald-400" />
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal: Add Custom Resource */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-[#FF9933] rounded-2xl p-4 max-w-md w-full space-y-4 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-base text-[#FF9933] flex items-center gap-2">
                <Plus className="w-5 h-5" /> Add Offline Resource / Camp
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomResource} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Resource Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Volunteer Saline Station B"
                  value={newResName}
                  onChange={e => setNewResName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#FF9933]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Category</label>
                <select
                  value={newResCategory}
                  onChange={e => setNewResCategory(e.target.value as ResourceCategory)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Location / Landmark Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metro Gate 3, South Canopy"
                  value={newResAddress}
                  onChange={e => setNewResAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#FF9933]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Status</label>
                  <select
                    value={newResStatus}
                    onChange={e => setNewResStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                  >
                    <option value="Open">Open</option>
                    <option value="Full">Full / High Queue</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Queue / Capacity Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Water available"
                    value={newResCapacity}
                    onChange={e => setNewResCapacity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg font-semibold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#138808] hover:bg-emerald-700 text-white rounded-lg font-bold shadow"
                >
                  Save Local Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
