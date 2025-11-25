import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Referrer, Sale, ReferralLink } from '../types';
import { Wallet, CheckCircle2, ChevronRight, SlidersHorizontal, AlertCircle } from 'lucide-react';

interface PayoutGroup {
  referrer: Referrer;
  sales: Sale[];
  totalBounty: number;
}

const Payouts: React.FC = () => {
  const [payoutGroups, setPayoutGroups] = useState<PayoutGroup[]>([]);
  const [totalOwed, setTotalOwed] = useState(0);

  useEffect(() => {
    loadUnpaidSales();
  }, []);

  const loadUnpaidSales = () => {
    const sales = storageService.getAllSales().filter(s => s.status !== 'paid');
    const referrers = storageService.getReferrers();
    const links = storageService.getLinks();

    const groups: PayoutGroup[] = referrers.map(ref => {
      // Find all links for this referrer
      const refLinkIds = links.filter(l => l.referrerId === ref.id).map(l => l.id);
      // Find all unpaid sales for these links
      const refSales = sales.filter(s => refLinkIds.includes(s.referralLinkId));
      const total = refSales.reduce((sum, s) => sum + s.commission, 0);

      return {
        referrer: ref,
        sales: refSales,
        totalBounty: total
      };
    }).filter(g => g.totalBounty > 0);

    setPayoutGroups(groups);
    setTotalOwed(groups.reduce((sum, g) => sum + g.totalBounty, 0));
  };

  const handleMarkPaid = (group: PayoutGroup) => {
    if (confirm(`Confirm payment of CHF ${group.totalBounty} to ${group.referrer.name}?`)) {
      const saleIds = group.sales.map(s => s.id);
      storageService.markSalesPaid(saleIds);
      loadUnpaidSales();
    }
  };

  const handlePayAll = () => {
     if (confirm(`Mark ALL as paid (Total CHF ${totalOwed})?`)) {
       const allSaleIds = payoutGroups.flatMap(g => g.sales.map(s => s.id));
       storageService.markSalesPaid(allSaleIds);
       loadUnpaidSales();
     }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">PAYOUT MANAGEMENT</h1>
          <p className="text-slate-400">Process commissions and generate banking files.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Outstanding</p>
          <p className="text-4xl font-black text-[#FF4500]">CHF {totalOwed.toLocaleString()}</p>
        </div>
      </div>

      {payoutGroups.length > 0 && (
        <div className="bg-[#FF4500] rounded-xl p-6 mb-8 flex items-center justify-between shadow-lg shadow-orange-500/20">
          <div className="flex items-center gap-4 text-white">
            <div className="p-3 bg-white/20 rounded-lg"><Wallet size={24} /></div>
            <div>
              <h3 className="font-bold text-lg">Batch Payout Ready</h3>
              <p className="text-white/80 text-sm">Download ISO 20022 XML for Swiss Banking</p>
            </div>
          </div>
          <button 
            onClick={handlePayAll}
            className="bg-white text-[#FF4500] px-6 py-3 rounded-lg font-bold uppercase tracking-wide hover:bg-slate-100 transition-colors shadow-xl text-xs"
          >
            Process All Payments
          </button>
        </div>
      )}

      <div className="space-y-4">
        {payoutGroups.map(group => (
          <div key={group.referrer.id} className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[#00AEEF]/30 transition-all">
            <div className="flex items-center gap-4 w-full md:w-auto">
               <div className="w-12 h-12 bg-[#0B1C2E] rounded-full flex items-center justify-center font-bold text-white text-lg">
                 {group.referrer.name.charAt(0)}
               </div>
               <div>
                 <h3 className="font-bold text-white text-lg">{group.referrer.name}</h3>
                 <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                    <span className="px-2 py-0.5 bg-[#0B1C2E] rounded text-[10px] font-bold uppercase tracking-wider">{group.referrer.payoutMethod || 'IBAN'}</span>
                    <span className="text-xs">{group.sales.length} pending records</span>
                 </div>
               </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
               <div className="text-right">
                 <p className="text-2xl font-black text-white">CHF {group.totalBounty.toFixed(2)}</p>
                 <p className="text-[10px] text-slate-500 font-mono uppercase">{group.referrer.iban || 'No IBAN set'}</p>
               </div>
               
               <button 
                 onClick={() => handleMarkPaid(group)}
                 className="p-3 rounded-full bg-[#1e3a5f] text-[#00AEEF] hover:bg-[#00AEEF] hover:text-white transition-all"
                 title="Mark as Paid"
               >
                 <CheckCircle2 size={24} />
               </button>
            </div>
          </div>
        ))}

        {payoutGroups.length === 0 && (
          <div className="py-20 text-center">
            <div className="w-16 h-16 bg-[#152a3d] rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
               <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">All Cleared</h3>
            <p className="text-slate-400">No outstanding commissions.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payouts;