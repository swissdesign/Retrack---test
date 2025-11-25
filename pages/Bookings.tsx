import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Offer, Referrer, ReferralLink, Sale } from '../types';
import { FileText, Download, Plus, Globe, Mail, Radio, User } from 'lucide-react';

const Bookings: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [referrers, setReferrers] = useState<Referrer[]>([]);
  const [links, setLinks] = useState<ReferralLink[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  // Form State
  const [selectedReferrerId, setSelectedReferrerId] = useState('');
  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  
  const [estimatedCommission, setEstimatedCommission] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  // Recalculate estimated commission
  useEffect(() => {
    const offer = offers.find(o => o.id === selectedOfferId);
    if (!offer || !amount || !quantity) {
      setEstimatedCommission(0);
      return;
    }
    
    const qty = parseInt(quantity) || 1;
    const totalAmount = parseFloat(amount);
    
    if (offer.rewardType === 'fixed') {
      setEstimatedCommission(offer.rewardValue * qty);
    } else {
      setEstimatedCommission(totalAmount * (offer.rewardValue / 100));
    }
  }, [selectedOfferId, amount, quantity, offers]);

  const loadData = () => {
    setOffers(storageService.getOffers());
    setReferrers(storageService.getReferrers());
    setLinks(storageService.getLinks());
    setRecentSales(storageService.getAllSales().sort((a, b) => b.createdAt - a.createdAt).slice(0, 15));
  };

  const handleExport = () => {
    const csvContent = storageService.exportData();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `retrack_bookings_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let link = links.find(l => l.offerId === selectedOfferId && l.referrerId === selectedReferrerId);
    let linkId = link?.id;
    
    if (!linkId) {
      const off = offers.find(o => o.id === selectedOfferId);
      const ref = referrers.find(r => r.id === selectedReferrerId);
      if (off && ref) {
         const newLink = storageService.createLink(off.id, ref.id, off.name, ref.name);
         linkId = newLink.id;
         setLinks(prev => [...prev, newLink]);
      } else return;
    }

    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      referralLinkId: linkId,
      amount: parseFloat(amount),
      quantity: parseInt(quantity) || 1,
      commission: estimatedCommission,
      currency: 'CHF',
      note,
      status: 'recorded',
      bookingSource: 'manual',
      createdAt: new Date(date).getTime()
    };

    storageService.logSale(newSale);
    
    // Quick Reset
    setAmount('');
    setNote('');
    loadData();
    
    // Feedback
    alert("Transaction Recorded.");
  };

  const getDetails = (linkId: string) => {
    const link = links.find(l => l.id === linkId);
    if (!link) return { offer: 'Unknown', referrer: 'Unknown' };
    const off = offers.find(o => o.id === link.offerId);
    const ref = referrers.find(r => r.id === link.referrerId);
    return {
      offer: off?.name || 'Unknown',
      referrer: ref?.name || 'Unknown'
    };
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'api': return <Globe size={14} className="text-[#00AEEF]"/>;
      case 'email': return <Mail size={14} className="text-[#FF4500]"/>;
      case 'overlay': return <Radio size={14} className="text-yellow-500"/>;
      default: return <User size={14} className="text-slate-400"/>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">BOOKING LEDGER</h1>
          <p className="text-slate-400">Manual entry and audit log.</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-[#152a3d] border border-[#1e3a5f] rounded-lg text-slate-300 hover:text-white hover:border-[#00AEEF] transition-all text-xs font-bold uppercase tracking-wide"
        >
          <Download size={16} />
          CSV Export
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Console */}
        <div className="lg:col-span-1">
          <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f] shadow-lg sticky top-6">
            <h2 className="text-sm font-bold text-white mb-6 flex items-center gap-2 uppercase tracking-wide">
              <Plus className="text-[#FF4500]" size={16} />
              Manual Entry
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Date</label>
                <input 
                  required
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white focus:ring-2 focus:ring-[#00AEEF] outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Partner</label>
                  <select 
                    required
                    value={selectedReferrerId}
                    onChange={e => setSelectedReferrerId(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white outline-none text-sm"
                  >
                    <option value="">Select Partner...</option>
                    {referrers.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                 </div>
                 
                 <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Service</label>
                  <select 
                    required
                    value={selectedOfferId}
                    onChange={e => setSelectedOfferId(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white outline-none text-sm"
                  >
                    <option value="">Select Service...</option>
                    {offers.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Amount (CHF)</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white font-mono text-sm"
                      placeholder="0.00"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Qty</label>
                    <input 
                      required
                      type="number"
                      value={quantity}
                      onChange={e => setQuantity(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg text-white font-mono text-sm"
                    />
                 </div>
              </div>

              <div className="p-4 bg-[#0B1C2E] rounded-lg border border-[#1e3a5f] flex justify-between items-center">
                 <span className="text-[10px] text-slate-400 font-bold uppercase">Commission Calc.</span>
                 <span className="text-lg font-bold text-[#FF4500] font-mono">CHF {estimatedCommission.toFixed(2)}</span>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-[#FF4500] hover:bg-[#ff571a] text-white font-bold rounded-lg uppercase tracking-wider shadow-lg transform active:scale-[0.98] transition-all text-xs"
              >
                Record Transaction
              </button>
            </form>
          </div>
        </div>

        {/* Feed */}
        <div className="lg:col-span-2">
          <div className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] shadow-lg overflow-hidden">
            <div className="p-4 border-b border-[#1e3a5f] bg-[#0d2136]">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transaction Ledger</h3>
            </div>
            <div className="divide-y divide-[#1e3a5f]">
              {recentSales.map(sale => {
                const { offer, referrer } = getDetails(sale.referralLinkId);
                return (
                  <div key={sale.id} className="p-4 hover:bg-[#1e3a5f] transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#0B1C2E] rounded-full flex items-center justify-center text-[#00AEEF]">
                        <FileText size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                           <span className="font-bold text-white text-sm">{referrer}</span>
                           <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
                             {getSourceIcon(sale.bookingSource)} {sale.bookingSource}
                           </span>
                        </div>
                        <p className="text-xs text-slate-300">{offer} {sale.quantity > 1 && `(x${sale.quantity})`} • {new Date(sale.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="font-bold text-white text-sm font-mono">{sale.currency} {sale.amount.toFixed(2)}</p>
                       <p className="text-[10px] font-bold text-[#FF4500] uppercase font-mono">Comm: {sale.commission.toFixed(2)}</p>
                    </div>
                  </div>
                );
              })}
              {recentSales.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                   <p className="text-sm">No transactions recorded.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bookings;