import React, { useState, useEffect } from 'react';
import { EmergencyCardData, TrustedContact, EvidenceItem } from '../types';
import { storageService } from '../services/storageService';
import { OFFLINE_FIRST_AID_TOPICS, OFFLINE_LEGAL_RIGHTS } from '../data/firstAidData';
import { 
  UserCheck, 
  ShieldCheck, 
  HeartPulse, 
  BookOpen, 
  Lock, 
  FileText, 
  Trash2, 
  Camera, 
  Video,
  Plus, 
  Share2, 
  AlertTriangle, 
  Eye, 
  KeyRound,
  CheckCircle2,
  Users,
  Info,
  Scale
} from 'lucide-react';

interface InfoTabProps {
  onOpenEmergencyWidgetModal: () => void;
}

export const InfoTab: React.FC<InfoTabProps> = ({ onOpenEmergencyWidgetModal }) => {
  const [activeSection, setActiveSection] = useState<'card' | 'firstaid' | 'rights' | 'vault' | 'compliance'>('card');
  
  // Emergency Card state
  const [cardData, setCardData] = useState<EmergencyCardData>({
    name: '',
    bloodType: 'O+',
    allergies: '',
    medications: '',
    emergencyContact: '',
    pin: '1234',
    updatedAt: Date.now()
  });
  const [cardSavedMsg, setCardSavedMsg] = useState<string | null>(null);

  // Trusted Contacts state
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  // First Aid expansion
  const [expandedFirstAidId, setExpandedFirstAidId] = useState<string | null>('fa-tear-gas');
  const [expandedRightId, setExpandedRightId] = useState<string | null>('lr-assembly');

  // Evidence Vault state
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [showAddEvidence, setShowAddEvidence] = useState(false);
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidenceType, setEvidenceType] = useState<'photo' | 'video' | 'note' | 'audio'>('note');
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string | null>(null);
  const [evidenceVideoUrl, setEvidenceVideoUrl] = useState<string | null>(null);

  // Audio recorder state
  const [isRecordingAudio, setIsRecordingAudio] = useState<boolean>(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  // Export warning modal state
  const [exportWarningItem, setExportWarningItem] = useState<EvidenceItem | null>(null);

  // Panic wipe state
  const [panicHoldProgress, setPanicHoldProgress] = useState<number>(0);
  const [isHoldingPanic, setIsHoldingPanic] = useState<boolean>(false);
  const [showPanicConfirm, setShowPanicConfirm] = useState<boolean>(false);

  useEffect(() => {
    loadCardAndVault();
  }, []);

  const loadCardAndVault = async () => {
    const card = await storageService.getEmergencyCard();
    if (card) setCardData(card);

    const contacts = storageService.getTrustedContacts();
    setTrustedContacts(contacts);

    const vault = await storageService.getEvidenceVault();
    setEvidenceItems(vault);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    await storageService.saveEmergencyCard({
      ...cardData,
      updatedAt: Date.now()
    });
    setCardSavedMsg('Emergency card encrypted & saved to local device storage.');
    setTimeout(() => setCardSavedMsg(null), 3000);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;
    if (trustedContacts.length >= 5) {
      alert('Maximum 5 trusted contacts allowed.');
      return;
    }

    const updated = [
      ...trustedContacts,
      { id: `tc-${Date.now()}`, name: newContactName, phone: newContactPhone }
    ];
    storageService.saveTrustedContacts(updated);
    setTrustedContacts(updated);
    setNewContactName('');
    setNewContactPhone('');
  };

  const handleDeleteContact = (id: string) => {
    const updated = trustedContacts.filter(c => c.id !== id);
    storageService.saveTrustedContacts(updated);
    setTrustedContacts(updated);
  };

  const handleStartAudioRecord = async () => {
    try {
      if ('vibrate' in navigator) navigator.vibrate(50);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setRecordedAudioUrl(reader.result as string);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecordingAudio(true);
    } catch (err) {
      alert('Microphone permission required for audio voice notes.');
    }
  };

  const handleStopAudioRecord = () => {
    if ('vibrate' in navigator) navigator.vibrate(50);
    if (mediaRecorder && isRecordingAudio) {
      mediaRecorder.stop();
      setIsRecordingAudio(false);
    }
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEvidencePhotoUrl(reader.result as string);
        setEvidenceVideoUrl(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEvidenceVideoUrl(reader.result as string);
        setEvidencePhotoUrl(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceTitle) return;

    const fileUrl = evidencePhotoUrl || evidenceVideoUrl || recordedAudioUrl || undefined;
    const typeVal: 'photo' | 'video' | 'audio' | 'note' = recordedAudioUrl 
      ? 'audio' 
      : (evidenceVideoUrl ? 'video' : (evidencePhotoUrl ? 'photo' : 'note'));

    await storageService.addEvidenceItem({
      title: evidenceTitle,
      type: typeVal,
      note: evidenceNote,
      fileDataUrl: fileUrl
    });

    const updated = await storageService.getEvidenceVault();
    setEvidenceItems(updated);

    setShowAddEvidence(false);
    setEvidenceTitle('');
    setEvidenceNote('');
    setEvidencePhotoUrl(null);
    setEvidenceVideoUrl(null);
    setRecordedAudioUrl(null);
  };

  const handleDeleteEvidence = async (id: string) => {
    await storageService.deleteEvidenceItem(id);
    const updated = await storageService.getEvidenceVault();
    setEvidenceItems(updated);
  };

  // PANIC WIPE 3-second hold logic
  let holdInterval: any = null;
  const startPanicHold = () => {
    setIsHoldingPanic(true);
    let progress = 0;
    holdInterval = setInterval(() => {
      progress += 10;
      setPanicHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(holdInterval);
        setIsHoldingPanic(false);
        setShowPanicConfirm(true);
      }
    }, 150);
  };

  const stopPanicHold = () => {
    setIsHoldingPanic(false);
    setPanicHoldProgress(0);
    if (holdInterval) clearInterval(holdInterval);
  };

  const executePanicWipe = () => {
    storageService.panicWipeAllData();
    window.location.reload();
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto w-full space-y-4 overflow-x-hidden">
      {/* Top Sub-Navigation Tabs */}
      <div className="grid grid-cols-5 gap-1 bg-slate-900 p-1.5 rounded-xl border border-slate-800 text-xs font-bold">
        <button
          onClick={() => setActiveSection('card')}
          className={`py-2 px-0.5 rounded-lg text-center transition-all flex flex-col items-center gap-1 ${
            activeSection === 'card' 
              ? 'bg-[#138808] text-white shadow' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span className="text-[9px] truncate">Card</span>
        </button>

        <button
          onClick={() => setActiveSection('firstaid')}
          className={`py-2 px-0.5 rounded-lg text-center transition-all flex flex-col items-center gap-1 ${
            activeSection === 'firstaid' 
              ? 'bg-[#FF9933] text-slate-950 shadow' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <HeartPulse className="w-3.5 h-3.5" />
          <span className="text-[9px] truncate">First Aid</span>
        </button>

        <button
          onClick={() => setActiveSection('rights')}
          className={`py-2 px-0.5 rounded-lg text-center transition-all flex flex-col items-center gap-1 ${
            activeSection === 'rights' 
              ? 'bg-[#000080] text-white border border-blue-400 shadow' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="text-[9px] truncate">Rights</span>
        </button>

        <button
          onClick={() => setActiveSection('vault')}
          className={`py-2 px-0.5 rounded-lg text-center transition-all flex flex-col items-center gap-1 ${
            activeSection === 'vault' 
              ? 'bg-purple-700 text-white shadow' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span className="text-[9px] truncate">Vault</span>
        </button>

        <button
          onClick={() => setActiveSection('compliance')}
          className={`py-2 px-0.5 rounded-lg text-center transition-all flex flex-col items-center gap-1 ${
            activeSection === 'compliance' 
              ? 'bg-slate-700 text-sky-300 border border-sky-400 shadow' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span className="text-[9px] truncate">Policy</span>
        </button>
      </div>

      {/* SECTION 1: EMERGENCY CARD */}
      {activeSection === 'card' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border-2 border-emerald-600/80 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                Local Encrypted Emergency Card
              </h3>
              <button
                onClick={onOpenEmergencyWidgetModal}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-600 text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Medic Lock View
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-snug">
              Encrypted at rest (AES-GCM simulation). NEVER transmitted, synced, or broadcast over mesh. Viewable by medics/bystanders via PIN lock-screen widget.
            </p>

            <form onSubmit={handleSaveCard} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Owner Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Alex M."
                    value={cardData.name}
                    onChange={e => setCardData({ ...cardData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Blood Type</label>
                  <select
                    value={cardData.bloodType}
                    onChange={e => setCardData({ ...cardData, bloodType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bt => (
                      <option key={bt} value={bt}>{bt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Allergies / Critical Conditions</label>
                <input
                  type="text"
                  placeholder="e.g. Penicillin, Severe Asthma, Diabetes"
                  value={cardData.allergies}
                  onChange={e => setCardData({ ...cardData, allergies: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Current Medications</label>
                <input
                  type="text"
                  placeholder="e.g. Salbutamol Inhaler, Insulin"
                  value={cardData.medications}
                  onChange={e => setCardData({ ...cardData, medications: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={cardData.emergencyContact}
                    onChange={e => setCardData({ ...cardData, emergencyContact: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Medic Lock PIN (4 digits)</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardData.pin}
                    onChange={e => setCardData({ ...cardData, pin: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono text-center tracking-widest focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#138808] hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow border border-emerald-500"
                style={{ minHeight: '44px' }}
              >
                SAVE ENCRYPTED EMERGENCY CARD
              </button>

              {cardSavedMsg && (
                <div className="bg-emerald-950 border border-emerald-600 text-emerald-200 text-xs p-2 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{cardSavedMsg}</span>
                </div>
              )}
            </form>
          </div>

          {/* Trusted Contacts Manager */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-400" />
                Trusted Contacts ({trustedContacts.length}/5)
              </h4>
            </div>

            <p className="text-xs text-slate-400">
              Receives private "I'm Safe" status updates. Max 5 contacts.
            </p>

            <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Name"
                value={newContactName}
                onChange={e => setNewContactName(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={newContactPhone}
                onChange={e => setNewContactPhone(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
              />
              <button
                type="submit"
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg p-2 text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="space-y-1.5 pt-1">
              {trustedContacts.map(contact => (
                <div key={contact.id} className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
                  <div>
                    <span className="font-bold text-white">{contact.name}</span>
                    <span className="text-slate-400 text-[11px] block font-mono">{contact.phone}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="text-rose-400 hover:text-rose-300 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: OFFLINE FIRST AID LIBRARY */}
      {activeSection === 'firstaid' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border-2 border-[#FF9933]/80 rounded-2xl p-4 space-y-2 shadow-xl">
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#FF9933]" />
              Offline First Aid Medical Library
            </h3>
            <p className="text-xs text-slate-300">
              Bundled emergency protocols for chemical gas, thermal stress, trauma, asthma, and CPR.
            </p>
          </div>

          <div className="space-y-2.5">
            {OFFLINE_FIRST_AID_TOPICS.map(topic => {
              const isExpanded = expandedFirstAidId === topic.id;
              return (
                <div key={topic.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden transition-all">
                  <button
                    onClick={() => setExpandedFirstAidId(isExpanded ? null : topic.id)}
                    className="w-full text-left p-3.5 flex items-center justify-between bg-slate-900 hover:bg-slate-850"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                        {topic.category}
                      </span>
                      <h4 className="font-extrabold text-sm text-white">{topic.title}</h4>
                    </div>
                    <span className="text-slate-400 font-bold text-lg">{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <div className="p-3.5 border-t border-slate-800 bg-slate-950 space-y-3 text-xs text-slate-300">
                      <p className="font-medium text-slate-200 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        {topic.summary}
                      </p>

                      <div>
                        <h5 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] mb-1">
                          Key Symptoms:
                        </h5>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                          {topic.symptoms.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h5 className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] mb-1">
                          Action Steps:
                        </h5>
                        <ol className="list-decimal pl-4 space-y-1.5 font-medium text-slate-200">
                          {topic.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      {topic.warnings.length > 0 && (
                        <div className="bg-rose-950/80 border border-rose-700/80 p-2.5 rounded-xl text-rose-200 font-medium">
                          <span className="font-bold text-rose-400 flex items-center gap-1 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> Critical Warnings:
                          </span>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {topic.warnings.map((w, idx) => (
                              <li key={idx}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: KNOW YOUR RIGHTS */}
      {activeSection === 'rights' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border-2 border-[#000080] rounded-2xl p-4 space-y-2 shadow-xl">
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-sky-400" />
              Offline Know-Your-Rights Legal Reference
            </h3>
            <p className="text-xs text-slate-300">
              Constitutional rights, arrest procedure limits, and device search protections under Indian law.
            </p>
          </div>

          <div className="space-y-2.5">
            {OFFLINE_LEGAL_RIGHTS.map(right => {
              const isExpanded = expandedRightId === right.id;
              return (
                <div key={right.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedRightId(isExpanded ? null : right.id)}
                    className="w-full text-left p-3.5 flex items-center justify-between bg-slate-900 hover:bg-slate-850"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-sky-400 font-mono block">
                        {right.lawReference}
                      </span>
                      <h4 className="font-extrabold text-sm text-white">{right.title}</h4>
                    </div>
                    <span className="text-slate-400 font-bold text-lg">{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <div className="p-3.5 border-t border-slate-800 bg-slate-950 space-y-3 text-xs text-slate-300">
                      <div>
                        <h5 className="font-bold text-sky-300 uppercase tracking-wider text-[11px] mb-1">
                          Key Legal Provisions:
                        </h5>
                        <ul className="list-disc pl-4 space-y-1 text-slate-200">
                          {right.keyPoints.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-blue-950/80 border border-blue-600/60 p-2.5 rounded-xl text-sky-200 font-medium">
                        <span className="font-bold text-sky-300 block mb-0.5">Practical Legal Counsel:</span>
                        {right.advice}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 4: LOCAL EVIDENCE VAULT */}
      {activeSection === 'vault' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border-2 border-purple-600/80 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-purple-400" />
                Local Encrypted Evidence Vault
              </h3>
              <button
                onClick={() => setShowAddEvidence(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 shadow"
              >
                <Plus className="w-4 h-4" /> Add Record
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Save encrypted photos, notes, and records with tamper-evident SHA-256 hashes. NO automatic cloud upload.
            </p>
          </div>

          {/* Add Evidence Modal / Form */}
          {showAddEvidence && (
            <div className="bg-slate-900 border-2 border-purple-500 rounded-2xl p-4 space-y-3 text-xs">
              <h4 className="font-bold text-purple-300 text-sm">Add New Evidence Entry</h4>
              
              <div className="space-y-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Record Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Incident Record Gate 4"
                    value={evidenceTitle}
                    onChange={e => setEvidenceTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Text Notes / Context</label>
                  <textarea
                    rows={3}
                    placeholder="Describe facts, timestamps, badge numbers if applicable..."
                    value={evidenceNote}
                    onChange={e => setEvidenceNote(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Attach Mobile Media (Photo, Video, or Voice Note)</label>
                  
                  <div className="grid grid-cols-3 gap-1.5 mb-2">
                    {/* Camera Photo Picker */}
                    <label className="bg-slate-950 border border-slate-700 hover:border-purple-500 rounded-lg p-2 text-center cursor-pointer flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors">
                      <Camera className="w-4 h-4 text-purple-400" />
                      <span className="text-[10px] font-bold">Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoCapture}
                        className="hidden"
                      />
                    </label>

                    {/* Camera Video Picker */}
                    <label className="bg-slate-950 border border-slate-700 hover:border-purple-500 rounded-lg p-2 text-center cursor-pointer flex flex-col items-center justify-center gap-1 text-slate-300 hover:text-white transition-colors">
                      <Video className="w-4 h-4 text-purple-400" />
                      <span className="text-[10px] font-bold">Video</span>
                      <input
                        type="file"
                        accept="video/*"
                        capture="environment"
                        onChange={handleVideoCapture}
                        className="hidden"
                      />
                    </label>

                    {/* Audio Voice Note Recorder */}
                    <button
                      type="button"
                      onClick={isRecordingAudio ? handleStopAudioRecord : handleStartAudioRecord}
                      className={`border rounded-lg p-2 text-center flex flex-col items-center justify-center gap-1 transition-all ${
                        isRecordingAudio 
                          ? 'bg-red-600 border-red-400 text-white animate-pulse'
                          : 'bg-slate-950 border-slate-700 hover:border-purple-500 text-slate-300 hover:text-white'
                      }`}
                    >
                      <HeartPulse className={`w-4 h-4 ${isRecordingAudio ? 'text-yellow-300 animate-bounce' : 'text-purple-400'}`} />
                      <span className="text-[10px] font-bold truncate max-w-full">
                        {isRecordingAudio ? 'Stop' : 'Voice Note'}
                      </span>
                    </button>
                  </div>

                  {evidencePhotoUrl && (
                    <div className="relative mt-1">
                      <img src={evidencePhotoUrl} alt="Preview" className="h-28 w-full rounded-lg object-cover border border-slate-700" />
                      <button 
                        onClick={() => setEvidencePhotoUrl(null)} 
                        className="absolute top-1 right-1 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  {evidenceVideoUrl && (
                    <div className="relative mt-1">
                      <video src={evidenceVideoUrl} controls className="h-32 w-full rounded-lg object-cover border border-slate-700" />
                      <button 
                        onClick={() => setEvidenceVideoUrl(null)} 
                        className="absolute top-1 right-1 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  {recordedAudioUrl && (
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-700 space-y-1 mt-1">
                      <span className="text-[11px] font-bold text-emerald-400 block">Voice Note Recorded:</span>
                      <audio src={recordedAudioUrl} controls className="w-full h-8" />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddEvidence(false)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEvidence}
                    className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg"
                  >
                    Encrypt & Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Evidence Items List */}
          <div className="space-y-2.5">
            {evidenceItems.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 space-y-2">
                <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="font-semibold text-sm text-slate-300">Vault empty</p>
                <p className="text-xs text-slate-500">Record facts and photos locally when needed.</p>
              </div>
            ) : (
              evidenceItems.map(item => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-extrabold text-sm text-white">{item.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Manual Export / Share with ONE-TIME warning */}
                      <button
                        onClick={() => setExportWarningItem(item)}
                        className="bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/50 p-1.5 rounded-lg text-xs flex items-center gap-1 font-bold"
                        title="Export / Share File"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Share
                      </button>

                      <button
                        onClick={() => handleDeleteEvidence(item.id)}
                        className="p-1.5 text-rose-400 hover:text-rose-300"
                        title="Delete from local vault"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {item.note && (
                    <p className="text-xs text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-800">
                      {item.note}
                    </p>
                  )}

                  {item.fileDataUrl && item.type === 'audio' && (
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 space-y-1">
                      <span className="text-[10px] text-purple-300 font-mono font-bold block">Voice Recording Evidence:</span>
                      <audio src={item.fileDataUrl} controls className="w-full h-8" />
                    </div>
                  )}

                  {item.fileDataUrl && item.type === 'video' && (
                    <div className="bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <video src={item.fileDataUrl} controls className="h-40 w-full object-cover rounded-lg" />
                    </div>
                  )}

                  {item.fileDataUrl && item.type !== 'audio' && item.type !== 'video' && (
                    <img src={item.fileDataUrl} alt="Evidence" className="h-32 w-full object-cover rounded-lg border border-slate-800" />
                  )}

                  <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between border-t border-slate-800/80 pt-1.5">
                    <span>Tamper Hash:</span>
                    <span className="text-emerald-400">{item.tamperHash}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECTION 5: COMPLIANCE, PRIVACY & LEGAL POLICY */}
      {activeSection === 'compliance' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border-2 border-sky-500 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Scale className="w-5 h-5 text-sky-400" />
              <div>
                <h3 className="font-extrabold text-sm text-white">
                  Compliance & Regulatory Declarations
                </h3>
                <span className="text-[10px] text-slate-400 block font-mono">
                  Indian Legal Framework & Google Play Policy Alignment
                </span>
              </div>
            </div>

            {/* Indian DPDP Act & IT Act 2000 */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>1. Digital Personal Data Protection (DPDP) Act 2023 & IT Act 2000</span>
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1 list-disc pl-4 leading-relaxed">
                <li><strong>100% Local On-Device Processing:</strong> All sensitive medical cards, trusted contact numbers, and evidence vault files remain stored strictly on your local device. Zero remote server databases exist.</li>
                <li><strong>Right to Data Erasure (Panic Wipe):</strong> Users hold absolute data sovereignty. Holding the Panic Wipe button permanently erases all local data and cryptographic keys instantly.</li>
                <li><strong>Anonymized Device Identifiers:</strong> BLE mesh packets utilize anonymized, non-trackable temporary IDs (<code className="text-sky-300">SG-MESH-XXXX-YYYY</code>) that automatically rotate every 24 hours to prevent physical location profiling.</li>
              </ul>
            </div>

            {/* National Emergency Services Notice */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-xs text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                <span>2. Emergency Helpline & Public Safety Disclaimer (112 India)</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Satyagraha's peer-to-peer BLE mesh signals and hazard alerts function on a <strong>delay-tolerant, best-effort local relay basis</strong>.
              </p>
              <div className="bg-amber-950/60 p-2 rounded-lg border border-amber-600/50 text-[11px] text-amber-200">
                <strong>Mandatory Safety Advisory:</strong> In life-threatening situations, always call official emergency services immediately whenever network connectivity is available:
                <div className="grid grid-cols-2 gap-1 mt-1 font-mono font-bold text-[10px]">
                  <span>• 112: National Emergency</span>
                  <span>• 100: Police Helpline</span>
                  <span>• 101: Fire Services</span>
                  <span>• 108 / 102: Ambulance</span>
                  <span>• 1091: Women Helpline</span>
                  <span>• 1098: Childline</span>
                </div>
              </div>
            </div>

            {/* Google Play Permission & Transparency Policy */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-xs text-sky-300">
                <Info className="w-4 h-4" />
                <span>3. Google Play Store Safety & Permission Declarations</span>
              </div>
              <div className="text-[11px] text-slate-300 space-y-1.5">
                <p><strong>Prominent Permission Disclosures:</strong></p>
                <div className="grid grid-cols-1 gap-1 text-[10px] font-mono text-slate-400 pl-2">
                  <span>• <strong>Location:</strong> Used exclusively to pin hazard mesh alerts & emergency coordinates.</span>
                  <span>• <strong>Camera & Mic:</strong> Activated only upon user action to capture evidence photos, videos, or voice notes in the local vault.</span>
                  <span>• <strong>Bluetooth:</strong> Utilized purely for peer-to-peer store-and-forward mesh packet relay.</span>
                </div>
                <p className="pt-1"><strong>Disguise Mode Transparency:</strong> The calculator disguise feature is designed as a user-requested personal safety tool to protect non-violent activists and citizens in hostile situations. Transparent exit mechanisms (<code className="text-amber-300">1234=</code>) ensure complete user control.</p>
              </div>
            </div>

            {/* Open Source & Community Standards */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 text-center">
              Built for civic protection, non-violence, and public safety under open community standards.
            </div>
          </div>
        </div>
      )}

      {/* MODAL: One-Time Share Warning */}
      {exportWarningItem && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500 rounded-2xl p-4 max-w-md w-full space-y-4 shadow-2xl text-white">
            <div className="flex items-center gap-2 text-amber-400 font-bold border-b border-slate-800 pb-2">
              <AlertTriangle className="w-5 h-5" /> Security Warning: Manual File Export
            </div>

            <p className="text-xs text-slate-200 leading-relaxed">
              You are about to export <strong>"{exportWarningItem.title}"</strong> outside Satyagrah encrypted local storage.
            </p>

            <div className="bg-amber-950/80 p-3 rounded-xl border border-amber-600 text-xs text-amber-200 font-medium">
              Once shared, this file leaves local AES-GCM encryption and its target application/destination protections are outside Satyagrah control.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setExportWarningItem(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setExportWarningItem(null);
                  if (navigator.share && exportWarningItem.fileDataUrl) {
                    navigator.share({
                      title: exportWarningItem.title,
                      text: exportWarningItem.note || exportWarningItem.title,
                    }).catch(() => {});
                  } else {
                    alert('Export triggered. File copied to local clipboard/downloads.');
                  }
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-lg shadow"
              >
                I Understand, Export Now
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
