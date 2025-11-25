import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Offer } from '../types';
import { Plus, Trash2, Link2, CheckCircle2, CloudLightning } from 'lucide-react';

const Services: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [rewardType, setRewardType] = useState<'fixed' | 'percentage'>('fixed');
  const [rewardValue, setRewardValue] = useState<string>('');
  const [vatIncluded, setVatIncluded] = useState(true);
  const [captureMethod, setCaptureMethod] = useState<'api' | 'emailParser' | 'overlay' | 'manual'>('manual');
  
  // Integration Mock State
  const [detectedSystem, setDetectedSystem] = useState<'snowoffice' | 'onlysky' | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = () => {
    setOffers(storageService.getOffers());
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this service? Links associated with it will break.')) {
      storageService.deleteOffer(id);
      loadOffers();
    }
  };

  // Mock "Slope Check" Logic
  const handleUrlBlur = () => {
    if (!bookingUrl) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      if (bookingUrl.includes('snow')) {
        setDetectedSystem('snowoffice');
        setCaptureMethod('api');
      } else if (bookingUrl.includes('only')) {
        setDetectedSystem('onlysky');
        setCaptureMethod('api');
      } else {
        setDetectedSystem(null);
        setCaptureMethod('manual');
      }
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const value = parseFloat(rewardValue);
    const commissionText = rewardType === 'fixed' 
      ? `CHF ${value.toFixed(2)} per booking` 
      : `${value}% of booking value`;

    const newOffer: Offer = {
      id: `off_${Date.now()}`,
      name,
      bookingUrl,
      rewardType,
      rewardValue: value,
      commissionText,
      vatIncluded,
      captureMethod,
      integration: detectedSystem || 'manual',
      createdAt: Date.now()
    };
    storageService.addOffer(newOffer);
    setIsModalOpen(false);
    resetForm();
    loadOffers();
  };

  const resetForm = () => {
    setName('');
    setBookingUrl('');
    setRewardType('fixed');
    setRewardValue('');
    setVatIncluded(true); // Default
    setCaptureMethod('manual');
    setDetectedSystem(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SERVICES</h1>
          <p className="text-slate-400">Manage booking URLs and commission structures.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#FF4500] hover:bg-[#ff571a] text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-bold uppercase tracking-wide transition-all shadow-lg hover:shadow-orange-500/20 text-xs"
        >
          <Plus size={16} />
          New Service
        </button>
      </div>

      {/* Integration Status Bar */}
      <div className="mb-8 p-4 bg-[#152a3d] border border-[#1e3a5f] rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
           <div className="p-2 bg-[#0B1C2E] rounded text-[#00AEEF]">
             <CloudLightning size={20} />
           </div>
           <div>
             <h3 className="text-white font-bold text-sm">Booking Engine Integration</h3>
             <p className="text-xs text-slate-400">Connected to 2 external platforms.</p>
           </div>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded text-[10px] font-bold uppercase tracking-wider">Snow Office Connected</span>
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map((offer) => (
          <div key={offer.id} className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] p-6 flex flex-col h-full hover:border-[#00AEEF]/50 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-white line-clamp-1">{offer.name}</h3>
              <button 
                onClick={() => handleDelete(offer.id)}
                className="text-slate-600 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <div className="mb-6 flex-grow space-y-4">
               <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold text-[#00AEEF] font-mono">
                    {offer.rewardType === 'fixed' ? 'CHF ' : ''}{offer.rewardValue}{offer.rewardType === 'percentage' ? '%' : ''}
                  </div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 bg-[#0B1C2E] px-2 py-1 rounded">Commission</span>
               </div>
               
               <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Link2 size={14} />
                    <span className="truncate max-w-[200px]">{offer.bookingUrl}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Method:</span>
                    <span className="text-white font-mono uppercase">{offer.captureMethod}</span>
                  </div>
                  {offer.integration !== 'manual' && (
                    <div className="flex items-center gap-2 text-xs text-green-400 font-medium">
                      <CheckCircle2 size={14} />
                      <span className="uppercase">{offer.integration} Sync Active</span>
                    </div>
                  )}
               </div>
            </div>

            <div className="pt-4 border-t border-[#1e3a5f] flex justify-between items-center">
              <span className="text-[10px] text-slate-500 font-mono uppercase">REF: {offer.id.slice(0,8)}</span>
              {offer.vatIncluded && <span className="text-[10px] uppercase font-bold text-slate-500 border border-slate-700 px-1.5 py-0.5 rounded">VAT Incl.</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b border-[#1e3a5f] flex justify-between items-center">
              <h2 className="text-lg font-bold text-white uppercase tracking-wide">Configure Service</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white"><Plus size={24} className="rotate-45" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              <div className="space-y-4">
                {/* Integration Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Booking Engine URL</label>
                  <div className="relative">
                    <input 
                      required
                      type="url"
                      value={bookingUrl}
                      onChange={e => setBookingUrl(e.target.value)}
                      onBlur={handleUrlBlur}
                      className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-[#00AEEF] outline-none text-sm"
                      placeholder="https://snowoffice.com/book/..."
                    />
                    {isScanning && <div className="absolute right-3 top-3 text-[#00AEEF] animate-pulse text-xs font-bold">VERIFYING...</div>}
                    {detectedSystem && (
                      <div className="absolute right-3 top-3 text-green-500 flex items-center gap-1 text-[10px] font-bold bg-green-900/20 px-2 py-0.5 rounded border border-green-500/20 uppercase">
                        <CheckCircle2 size={10} /> {detectedSystem} Sync
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Service Name</label>
                  <input 
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white focus:ring-2 focus:ring-[#00AEEF] outline-none text-sm"
                    placeholder="e.g. Off-Piste Clinic"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Capture Method</label>
                    <select 
                      value={captureMethod}
                      onChange={e => setCaptureMethod(e.target.value as any)}
                      className="w-full px-3 py-2 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white outline-none text-sm"
                    >
                      <option value="manual">Manual Entry</option>
                      <option value="api">API / Webhook</option>
                      <option value="emailParser">Email Parser</option>
                      <option value="overlay">Ghost Overlay</option>
                    </select>
                  </div>
                </div>
                
                <div className="bg-[#0B1C2E] p-4 rounded-lg border border-[#1e3a5f]">
                  <h3 className="text-xs font-bold text-white uppercase mb-4">Commission Structure</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Model</label>
                      <select 
                        value={rewardType}
                        onChange={e => setRewardType(e.target.value as 'fixed' | 'percentage')}
                        className="w-full px-3 py-2 bg-[#152a3d] border border-[#1e3a5f] rounded-lg text-white outline-none text-sm"
                      >
                        <option value="fixed">Fixed (CHF)</option>
                        <option value="percentage">Percentage (%)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Value</label>
                      <input 
                        required
                        type="number"
                        step="0.01"
                        value={rewardValue}
                        onChange={e => setRewardValue(e.target.value)}
                        className="w-full px-3 py-2 bg-[#152a3d] border border-[#1e3a5f] rounded-lg text-white outline-none text-sm font-mono"
                        placeholder="50"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={vatIncluded} 
                      onChange={e => setVatIncluded(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-600 bg-[#152a3d] text-[#FF4500] focus:ring-[#FF4500]"
                    />
                    <label className="text-xs text-slate-400">Commission includes VAT</label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#1e3a5f]">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-400 font-bold hover:text-white text-xs uppercase"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-[#FF4500] hover:bg-[#ff571a] text-white font-bold rounded-lg uppercase tracking-wide text-xs"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;