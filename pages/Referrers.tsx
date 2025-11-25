import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Offer, Referrer, ReferralLink } from '../types';
import { Plus, User, Link as LinkIcon, Copy, Check, QrCode } from 'lucide-react';

const Referrers: React.FC = () => {
  const [referrers, setReferrers] = useState<Referrer[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [links, setLinks] = useState<ReferralLink[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRefName, setNewRefName] = useState('');
  const [newRefEmail, setNewRefEmail] = useState('');

  // Copy feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // QR Code State
  const [qrCodeLink, setQrCodeLink] = useState<{url: string, name: string} | null>(null);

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
      email: newRefEmail,
      createdAt: Date.now()
    };
    storageService.addReferrer(newRef);
    setNewRefName('');
    setNewRefEmail('');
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

  const copyToClipboard = (slug: string, linkId: string) => {
    const url = generateFullUrl(slug);
    navigator.clipboard.writeText(url);
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const showQr = (slug: string, name: string) => {
    const url = generateFullUrl(slug);
    setQrCodeLink({ url, name });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partners & Instructors</h1>
          <p className="text-slate-500">Add people who refer clients to you and get their unique links.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
        >
          <Plus size={18} />
          Add Partner
        </button>
      </div>

      <div className="space-y-6">
        {referrers.map(referrer => (
          <div key={referrer.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
               <div className="bg-indigo-100 p-2 rounded-full text-indigo-600">
                 <User size={20} />
               </div>
               <div>
                 <h3 className="font-bold text-slate-900">{referrer.name}</h3>
                 {referrer.email ? (
                   <p className="text-xs text-slate-500">{referrer.email}</p>
                 ) : (
                   <p className="text-xs text-slate-400 italic">No email</p>
                 )}
               </div>
            </div>
            
            <div className="p-4">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Referral Links</h4>
              <div className="space-y-3">
                {offers.map(offer => {
                  const link = getLinkForPair(offer, referrer);
                  return (
                    <div key={offer.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-slate-100 rounded-lg hover:border-indigo-100 transition-colors gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="bg-slate-100 p-1.5 rounded text-slate-500 flex-shrink-0">
                          <LinkIcon size={14} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{offer.name}</p>
                          <p className="text-xs text-slate-400 truncate font-mono bg-slate-50 px-1 rounded w-fit">{link.slug}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => showQr(link.slug, offer.name)}
                          className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                          title="Show QR Code"
                        >
                          <QrCode size={14} />
                        </button>
                        <button 
                          onClick={() => copyToClipboard(link.slug, link.id)}
                          className={`
                            px-3 py-1.5 text-xs font-medium rounded-md border transition-all flex items-center gap-1.5 flex-1 sm:flex-none justify-center
                            ${copiedId === link.id 
                              ? 'bg-green-50 border-green-200 text-green-700' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}
                          `}
                        >
                          {copiedId === link.id ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy Link</>}
                        </button>
                      </div>
                    </div>
                  );
                })}
                {offers.length === 0 && <p className="text-sm text-slate-400 italic">No services available yet.</p>}
              </div>
            </div>
          </div>
        ))}
        {referrers.length === 0 && (
           <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <p className="text-slate-500">No partners added yet.</p>
          </div>
        )}
      </div>

      {/* Add Partner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Add New Partner</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><Plus size={24} className="rotate-45" /></button>
            </div>
            <form onSubmit={handleAddReferrer} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input 
                  required
                  value={newRefName}
                  onChange={e => setNewRefName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Luca, Mountain Guide"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email (Optional)</label>
                <input 
                  type="email"
                  value={newRefEmail}
                  onChange={e => setNewRefEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="luca@example.com"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700"
                >
                  Add Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrCodeLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setQrCodeLink(null)}>
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 mb-4">QR Code for {qrCodeLink.name}</h3>
            <div className="bg-white p-4 inline-block rounded-lg border border-slate-100 shadow-inner mb-4">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeLink.url)}`}
                alt="QR Code"
                className="w-48 h-48"
              />
            </div>
            <p className="text-xs text-slate-500 break-all mb-6 bg-slate-50 p-2 rounded">{qrCodeLink.url}</p>
            <button 
              onClick={() => setQrCodeLink(null)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Referrers;