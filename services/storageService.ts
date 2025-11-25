import { Offer, Referrer, ReferralLink, Click, Sale, AggregatedLinkData } from '../types';

// Initial Seed Data - Andermatt Professional Ecosystem
const SEED_OFFERS: Offer[] = [
  { 
    id: 'o1', 
    name: 'Private Instruction (Full Day)', 
    bookingUrl: 'https://snowoffice.example.com/book/private', 
    rewardType: 'fixed',
    rewardValue: 60,
    commissionText: 'CHF 60.00 per booking', 
    integration: 'snowoffice',
    captureMethod: 'api',
    vatIncluded: true,
    createdAt: Date.now() 
  },
  { 
    id: 'o2', 
    name: 'Kids Group (Weekly)', 
    bookingUrl: 'https://onlysky.example.com/kids-week', 
    rewardType: 'percentage',
    rewardValue: 10, // 10%
    commissionText: '10% of booking value', 
    integration: 'manual',
    captureMethod: 'emailParser',
    vatIncluded: false,
    createdAt: Date.now() 
  }
];

const SEED_REFERRERS: Referrer[] = [
  { id: 'r1', name: 'The Chedi Andermatt', email: 'concierge@thechedi.com', iban: 'CH93 0000 0000 0000 1', payoutMethod: 'IBAN', createdAt: Date.now() },
  { id: 'r2', name: 'Radisson Blu', email: 'reception@radisson.ch', iban: 'CH50 0000 0000 0000 2', payoutMethod: 'IBAN', createdAt: Date.now() },
  { id: 'r3', name: 'Sven (Lead Instructor)', email: 'sven@schneesportschule.ch', iban: 'CH12 0000 0000 0000 3', payoutMethod: 'TWINT', createdAt: Date.now() }
];

const SEED_LINKS: ReferralLink[] = [
  { id: 'l1', offerId: 'o1', referrerId: 'r1', slug: 'private_chedi' },
  { id: 'l2', offerId: 'o1', referrerId: 'r2', slug: 'private_radisson' },
  { id: 'l3', offerId: 'o2', referrerId: 'r3', slug: 'kids_sven' }
];

const STORAGE_KEYS = {
  OFFERS: 'rt_services',
  REFERRERS: 'rt_guides',
  LINKS: 'rt_links',
  CLICKS: 'rt_clicks',
  SALES: 'rt_sales',
  SEASON_COOKIE: 'rt_season_cookie',
  MOCK_INBOX: 'rt_mock_inbox'
};

// Helper to get data safely
const get = <T>(key: string, fallback: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : fallback;
};

const set = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize DB if empty
const init = () => {
  if (!localStorage.getItem(STORAGE_KEYS.OFFERS)) {
    set(STORAGE_KEYS.OFFERS, SEED_OFFERS);
    set(STORAGE_KEYS.REFERRERS, SEED_REFERRERS);
    set(STORAGE_KEYS.LINKS, SEED_LINKS);
    set(STORAGE_KEYS.CLICKS, []);
    set(STORAGE_KEYS.SALES, []);
  }
};

init();

// API Methods
export const storageService = {
  // Services (Offers)
  getOffers: (): Offer[] => get(STORAGE_KEYS.OFFERS, []),
  addOffer: (offer: Offer) => {
    const offers = get<Offer[]>(STORAGE_KEYS.OFFERS, []);
    set(STORAGE_KEYS.OFFERS, [...offers, offer]);
  },
  deleteOffer: (id: string) => {
    const offers = get<Offer[]>(STORAGE_KEYS.OFFERS, []);
    set(STORAGE_KEYS.OFFERS, offers.filter(o => o.id !== id));
  },

  // Guides (Referrers)
  getReferrers: (): Referrer[] => get(STORAGE_KEYS.REFERRERS, []),
  addReferrer: (referrer: Referrer) => {
    const refs = get<Referrer[]>(STORAGE_KEYS.REFERRERS, []);
    set(STORAGE_KEYS.REFERRERS, [...refs, referrer]);
  },
  deleteReferrer: (id: string) => {
    const refs = get<Referrer[]>(STORAGE_KEYS.REFERRERS, []);
    set(STORAGE_KEYS.REFERRERS, refs.filter(r => r.id !== id));
  },

  // Links
  getLinks: (): ReferralLink[] => get(STORAGE_KEYS.LINKS, []),
  createLink: (offerId: string, referrerId: string, offerName: string, referrerName: string): ReferralLink => {
    const links = get<ReferralLink[]>(STORAGE_KEYS.LINKS, []);
    const existing = links.find(l => l.offerId === offerId && l.referrerId === referrerId);
    if (existing) return existing;

    const cleanOffer = offerName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
    const cleanRef = referrerName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const slug = `${cleanOffer}_${cleanRef}`;

    const newLink: ReferralLink = {
      id: `${offerId}_${referrerId}`,
      offerId,
      referrerId,
      slug
    };
    set(STORAGE_KEYS.LINKS, [...links, newLink]);
    return newLink;
  },
  getLinkBySlug: (slug: string): ReferralLink | undefined => {
    const links = get<ReferralLink[]>(STORAGE_KEYS.LINKS, []);
    return links.find(l => l.slug === slug);
  },
  getOfferById: (id: string): Offer | undefined => {
    const offers = get<Offer[]>(STORAGE_KEYS.OFFERS, []);
    return offers.find(o => o.id === id);
  },
  getLinkById: (id: string): ReferralLink | undefined => {
    const links = get<ReferralLink[]>(STORAGE_KEYS.LINKS, []);
    return links.find(l => l.id === id);
  },

  // Tracking
  logClick: (linkId: string) => {
    const clicks = get<Click[]>(STORAGE_KEYS.CLICKS, []);
    const newClick: Click = {
      id: `clk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      referralLinkId: linkId,
      createdAt: Date.now(),
      userAgent: navigator.userAgent
    };
    set(STORAGE_KEYS.CLICKS, [...clicks, newClick]);
    
    // Set 180-day Season Cookie
    const seasonCookie = { linkId, expiresAt: Date.now() + (180 * 24 * 60 * 60 * 1000) };
    set(STORAGE_KEYS.SEASON_COOKIE, seasonCookie);
  },
  
  getSeasonCookie: () => {
    const cookie = get<{linkId: string, expiresAt: number} | null>(STORAGE_KEYS.SEASON_COOKIE, null);
    if (cookie && cookie.expiresAt > Date.now()) {
      return cookie.linkId;
    }
    return null;
  },

  logSale: (sale: Sale) => {
    const sales = get<Sale[]>(STORAGE_KEYS.SALES, []);
    set(STORAGE_KEYS.SALES, [...sales, sale]);
  },
  
  markSalesPaid: (saleIds: string[]) => {
    const sales = get<Sale[]>(STORAGE_KEYS.SALES, []);
    const updatedSales = sales.map(s => 
      saleIds.includes(s.id) ? { ...s, status: 'paid', paidAt: Date.now() } as Sale : s
    );
    set(STORAGE_KEYS.SALES, updatedSales);
  },

  // Reporting
  getAllClicks: (): Click[] => get(STORAGE_KEYS.CLICKS, []),
  getAllSales: (): Sale[] => get(STORAGE_KEYS.SALES, []),
  
  getAggregatedData: (): AggregatedLinkData[] => {
    const links = get<ReferralLink[]>(STORAGE_KEYS.LINKS, []);
    const offers = get<Offer[]>(STORAGE_KEYS.OFFERS, []);
    const referrers = get<Referrer[]>(STORAGE_KEYS.REFERRERS, []);
    const clicks = get<Click[]>(STORAGE_KEYS.CLICKS, []);
    const sales = get<Sale[]>(STORAGE_KEYS.SALES, []);

    return links.map(link => {
      const offer = offers.find(o => o.id === link.offerId);
      const referrer = referrers.find(r => r.id === link.referrerId);
      const linkClicks = clicks.filter(c => c.referralLinkId === link.id).length;
      const linkSales = sales.filter(s => s.referralLinkId === link.id);
      
      return {
        ...link,
        offerName: offer?.name || 'Unknown Service',
        referrerName: referrer?.name || 'Unknown Partner',
        clicks: linkClicks,
        salesCount: linkSales.length,
        salesVolume: linkSales.reduce((sum, s) => sum + s.amount, 0),
        commissionVolume: linkSales.reduce((sum, s) => sum + (s.commission || 0), 0)
      };
    });
  },

  // Export
  exportData: (): string => {
    const sales = get<Sale[]>(STORAGE_KEYS.SALES, []);
    const links = get<ReferralLink[]>(STORAGE_KEYS.LINKS, []);
    const offers = get<Offer[]>(STORAGE_KEYS.OFFERS, []);
    const referrers = get<Referrer[]>(STORAGE_KEYS.REFERRERS, []);

    const headers = ['Date', 'Service', 'Partner', 'Booking Value', 'Commission', 'Source', 'Status', 'Note'];
    const rows = sales.map(s => {
      const link = links.find(l => l.id === s.referralLinkId);
      const offer = link ? offers.find(o => o.id === link.offerId) : null;
      const referrer = link ? referrers.find(r => r.id === link.referrerId) : null;
      return [
        new Date(s.createdAt).toLocaleDateString(),
        offer?.name || 'Unknown',
        referrer?.name || 'Unknown',
        s.amount.toFixed(2),
        s.commission.toFixed(2),
        s.bookingSource,
        s.status.toUpperCase(),
        s.note || ''
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }
};