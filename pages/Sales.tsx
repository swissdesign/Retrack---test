import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Offer, Referrer, ReferralLink, Sale } from '../types';
import { CheckCircle2, DollarSign, Calendar, Calculator, Download } from 'lucide-react';

const Sales: React.FC = () => {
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
  
  // Feedback
  const [successMsg, setSuccessMsg] = useState('');
  const [estimatedCommission, setEstimatedCommission] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  // Recalculate estimated commission when inputs change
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
      // Percentage of total amount
      setEstimatedCommission(totalAmount * (offer.rewardValue / 100));
    }
  }, [selectedOfferId, amount, quantity, offers]);

  const loadData = () => {
    setOffers(storageService.getOffers());
    setReferrers(storageService.getReferrers());
    setLinks(storageService.getLinks());
    setRecentSales(storageService.getAllSales().sort((a, b) => b.createdAt - a.createdAt).slice(0, 10));
    
    // Auto-select most recent used if available
    const sales = storageService.getAllSales();
    if (sales.length > 0) {
       const lastSale = sales[sales.length - 1];
       const lastLink = storageService.getLinks().find(l => l.id === lastSale.referralLinkId);
       if (lastLink) {
         setSelectedReferrerId(lastLink.referrerId);
         setSelectedOfferId(lastLink.offerId);
       }
    }
  };

  const handleExport = () => {
    const csvContent = storageService.exportData();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `referral_sales_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Find or Create Link
    let link = links.find(l => l.offerId === selectedOfferId && l.referrerId === selectedReferrerId);
    let linkId = link?.id;
    
    if (!linkId) {
      const off = offers.find(o => o.id === selectedOfferId);
      const ref = referrers.find(r => r.id === selectedReferrerId);
      if (off && ref) {
         const newLink = storageService.createLink(off.id, ref.id, off.name, ref.name);
         linkId = newLink.id;
         setLinks(prev => [...prev, newLink]);
      } else {
        alert("Error finding Service or Partner");
        return;
      }
    }

    const saleDate = new Date(date).getTime();
    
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
      createdAt: saleDate
    };

    storageService.logSale(newSale);
    setSuccessMsg('Sale recorded successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
    
    // Reset fields but keep Referrer/Service for batch entry convenience
    setAmount('');
    setQuantity('1');
    setNote('');
    loadData();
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

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Log Sales</h1>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
        >
          <Download size={16} />
          Export Sales
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm sticky top-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <DollarSign className="text-green-600" size={20} />
              New Transaction
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <div className="relative">
                  <input 
                    required
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Partner</label>
                <select 
                  required
                  value={selectedReferrerId}
                  onChange={e => setSelectedReferrerId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  <option value="">Select Partner...</option>
                  {referrers.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Service Sold</label>
                <select 
                  required
                  value={selectedOfferId}
                  onChange={e => setSelectedOfferId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  <option value="">Select Service...</option>
                  {offers.map(o => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Amount (CHF)</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      min="0"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      placeholder="0.00"
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Qty</label>
                    <input 
                      required
                      type="number"
                      step="1"
                      min="1"
                      value={quantity}
                      onChange={e => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                 </div>
              </div>

              {estimatedCommission > 0 && (
                <div className="flex items-center gap-2 p-3 bg-indigo-50 text-indigo-700 rounded-lg text-sm border border-indigo-100">
                  <Calculator size={14} />
                  <span>Est. Commission: <strong className="text-base">CHF {estimatedCommission.toFixed(2)}</strong></span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Note (Optional)</label>
                <textarea 
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  placeholder="Client name, Invoice ID..."
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Record Sale
              </button>
            </form>

            {successMsg && (
              <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
                <CheckCircle2 size={16} />
                {successMsg}
              </div>
            )}
          </div>
        </div>

        {/* Recent Sales List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">Recent Sales Log</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Partner / Service</th>
                    <th className="px-6 py-3 font-medium text-right">Value</th>
                    <th className="px-6 py-3 font-medium text-right">Commission</th>
                    <th className="px-6 py-3 font-medium">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentSales.map(sale => {
                    const { offer, referrer } = getDetails(sale.referralLinkId);
                    return (
                      <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                          {new Date(sale.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-900">{referrer}</p>
                          <p className="text-xs text-slate-500">{offer} {sale.quantity > 1 ? `(x${sale.quantity})` : ''}</p>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-900">
                          {sale.currency} {sale.amount.toFixed(2)}
                        </td>
                         <td className="px-6 py-4 text-right font-bold text-indigo-600">
                          {sale.currency} {sale.commission ? sale.commission.toFixed(2) : '0.00'}
                        </td>
                        <td className="px-6 py-4 text-slate-400 truncate max-w-xs">
                          {sale.note || '-'}
                        </td>
                      </tr>
                    );
                  })}
                  {recentSales.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                        No sales recorded yet. Use the form to log your first sale.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sales;