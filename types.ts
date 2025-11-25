export interface Offer {
  id: string;
  name: string; // Service Name
  bookingUrl: string;
  rewardType: 'fixed' | 'percentage';
  rewardValue: number;
  commissionText: string;
  integration?: 'manual' | 'snowoffice' | 'onlysky';
  captureMethod: 'api' | 'emailParser' | 'overlay' | 'manual';
  vatIncluded: boolean;
  createdAt: number;
}

export interface Referrer {
  id: string;
  name: string; // Guide Name
  email?: string;
  iban?: string; // For payouts
  payoutMethod?: 'IBAN' | 'TWINT' | 'CASH';
  totalBounty?: number; // Cached total
  createdAt: number;
}

export interface ReferralLink {
  id: string;
  offerId: string;
  referrerId: string;
  slug: string;
}

export interface Click {
  id: string;
  referralLinkId: string;
  createdAt: number;
  userAgent: string;
}

export interface Sale {
  id: string;
  referralLinkId: string;
  createdAt: number;
  amount: number; // Total Booking Value
  quantity: number; 
  commission: number;
  currency: string;
  note?: string;
  status: 'recorded' | 'paid';
  paidAt?: number;
  bookingSource: 'api' | 'email' | 'overlay' | 'manual';
}

export interface AggregatedLinkData extends ReferralLink {
  clicks: number;
  salesCount: number;
  salesVolume: number;
  commissionVolume: number;
  offerName: string;
  referrerName: string;
}

// Mock Server Types
export interface MockEmail {
  id: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: number;
  processed: boolean;
}

export interface MockWebhookPayload {
  booking_id: string;
  amount: number;
  currency: string;
  service_name: string;
  customer_email?: string;
  meta?: any;
}