import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Offer, Referrer, ReferralLink } from '../types';
import { Plus, User, Copy, QrCode, Smartphone, Share2, CreditCard } from 'lucide-react';

const Guides: React.FC = () => {
  const [referrers, setReferrers] = useState<Referrer[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [links, setLinks] = useState<ReferralLink[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRefName, setNewRefName] = useState('');
  const [newRefIban, setNewRefIban] = useState('');
  
  // States for Modals
  const [digitalCard, setDigitalCard] = useState<{slug: string, guide: string, service: string} | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setReferrers(storageService.getReferrers());
    setOffers(storageService.getOffers());
    setLinks(storageService.getLinks());
  };

  const handleAddReferrer = (e: React.FormEvent) => {
    e.preventDefault();
    const newRef: Referrer = {
      id: `ref_${Date.now()}`,
      name: newRefName,
      iban: newRefIban,
      payoutMethod: newRefIban ? 'IBAN' : 'CASH',
      createdAt: Date.now()
    };
    storageService.addReferrer(newRef);
    setNewRefName('');
    setNewRefIban('');
    setIsModalOpen(false);
    loadData();
  };

  const getLinkForPair = (offer: Offer, referrer: Referrer) => {
    const existing = links.find(l => l.offerId === offer.id && l.referrerId === referrer.id);
    if (existing) return existing;
    
    const newLink = storageService.createLink(offer.id, referrer.id, offer.name, referrer.name);
    setLinks(prev => [...prev, newLink]);
    return newLink;
  };

  const generateFullUrl = (slug: string) => {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}#/r/${slug}`;
  };

  const openDigitalCard = (slug: string, guide: string, service: string) => {
    setDigitalCard({ slug, guide, service });
  };

  const handleNfcGenerate = () => {
    alert("NFC Programming URL generated. Tap Instructor device to write.");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">GUIDES & PARTNERS</h1>
          <p className="text-slate-400">Manage instructors and external referrers.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => alert("Invite link copied.")}
            className="bg-[#152a3d] border border-[#1e3a5f] text-[#00AEEF] px-4 py-2.5 rounded-lg flex items-center gap-2 font-bold uppercase tracking-wide text-xs hover:bg-[#1e3a5f] transition-all"
          >
            <Share2 size={16} />
            Invite Link
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#FF4500] hover:bg-[#ff571a] text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-bold uppercase tracking-wide shadow-lg text-xs"
          >
            <Plus size={16} />
            Add Guide
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {referrers.map(referrer => (
          <div key={referrer.id} className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] shadow-lg overflow-hidden group hover:border-[#00AEEF]/30 transition-all">
            <div className="p-5 border-b border-[#1e3a5f] flex items-center gap-4 bg-[#0B1C2E]">
               <div className="w-12 h-12 bg-[#1e3a5f] rounded-full flex items-center justify-center text-white font-bold text-lg border-2 border-[#1e3a5f] group-hover:border-[#00AEEF] transition-colors">
                 {referrer.name.charAt(0)}
               </div>
               <div className="flex-1">
                 <h3 className="font-bold text-white text-lg">{referrer.name}</h3>
                 <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold mt-1">
                    <CreditCard size={10} />
                    <span className="font-mono uppercase">{referrer.iban ? referrer.iban.slice(0, 8) + '...' : 'NO IBAN'}</span>
                 </div>
               </div>
            </div>
            
            <div className="p-5 space-y-4">
              {offers.map(offer => {
                const link = getLinkForPair(offer, referrer);
                return (
                  <div key={offer.id} className="bg-[#0B1C2E] p-3 rounded-lg border border-[#1e3a5f] hover:border-slate-600 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-sm font-bold text-slate-200 line-clamp-1">{offer.name}</span>
                       <span className="text-[10px] font-mono text-[#00AEEF] bg-[#152a3d] px-1.5 rounded">{link.slug}</span>
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                      <button 
                        onClick={() => openDigitalCard(link.slug, referrer.name, offer.name)}
                        className="flex-1 bg-[#152a3d] hover:bg-[#1e3a5f] text-white py-2 rounded text-[10px] font-bold uppercase tracking-wide flex items-center justify-center gap-2 border border-[#1e3a5f]"
                      >
                        <Smartphone size={14} />
                        Card
                      </button>
                      <button 
                        onClick={handleNfcGenerate}
                        className="px-3 bg-[#152a3d] hover:bg-[#1e3a5f] text-slate-400 hover:text-white rounded border border-[#1e3a5f]"
                        title="Program NFC"
                      >
                        <Share2 size={14} />
                      </button>
                      <button 
                        onClick={() => navigator.clipboard.writeText(generateFullUrl(link.slug))}
                        className="px-3 bg-[#152a3d] hover:bg-[#1e3a5f] text-slate-400 hover:text-white rounded border border-[#1e3a5f]"
                        title="Copy Link"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add Partner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-[#1e3a5f]">
              <h2 className="text-lg font-bold text-white uppercase tracking-wide">Register New Guide</h2>
            </div>
            <form onSubmit={handleAddReferrer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  required
                  value={newRefName}
                  onChange={e => setNewRefName(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white focus:ring-2 focus:ring-[#00AEEF] outline-none text-sm"
                  placeholder="e.g. Lukas Meyer"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">IBAN (For Payouts)</label>
                <input 
                  value={newRefIban}
                  onChange={e => setNewRefIban(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white font-mono focus:ring-2 focus:ring-[#00AEEF] outline-none text-sm"
                  placeholder="CH93 0000..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-400 font-bold hover:text-white text-xs uppercase">CANCEL</button>
                <button type="submit" className="px-6 py-2 bg-[#FF4500] text-white font-bold rounded-lg uppercase tracking-wide text-xs">Add Guide</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Digital Business Card / Sticker Mockup */}
      {digitalCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" onClick={() => setDigitalCard(null)}>
          <div className="bg-[#0B1C2E] rounded-[2rem] shadow-2xl w-full max-w-xs overflow-hidden border-4 border-[#1e3a5f] relative" onClick={e => e.stopPropagation()}>
             {/* Notch */}
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-xl z-10"></div>
             
             {/* Screen Content */}
             <div className="p-8 flex flex-col items-center text-center h-[600px] justify-between bg-gradient-to-b from-[#152a3d] to-[#0B1C2E]">
                <div className="mt-8">
                  <div className="w-20 h-20 bg-[#FF4500] rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-orange-500/20">
                    {digitalCard.guide.charAt(0)}
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">{digitalCard.guide}</h2>
                  <p className="text-[#00AEEF] text-xs uppercase font-bold tracking-widest">Certified Instructor</p>
                </div>

                <div className="w-full bg-white p-4 rounded-xl shadow-xl transform rotate-1">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(generateFullUrl(digitalCard.slug))}`}
                    alt="QR Code"
                    className="w-full h-auto"
                  />
                  <p className="text-[10px] text-slate-500 mt-2 font-mono">{digitalCard.slug}</p>
                </div>

                <div className="w-full">
                  <p className="text-slate-400 text-[10px] mb-3 uppercase font-bold tracking-wider">Scan to book:</p>
                  <div className="bg-[#1e3a5f] p-3 rounded-lg border border-slate-700">
                     <p className="text-white font-bold text-sm">{digitalCard.service}</p>
                  </div>
                  <button className="w-full mt-4 py-3 bg-[#FF4500] rounded text-white text-xs font-bold uppercase tracking-widest shadow-lg">
                     Download Helmet Sticker PDF
                  </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Guides;