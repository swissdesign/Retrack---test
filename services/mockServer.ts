import { storageService } from './storageService';
import { MockEmail, MockWebhookPayload, Sale, Offer } from '../types';

const MOCK_STORAGE_KEYS = {
  INBOX: 'rt_mock_inbox_v2'
};

const getInbox = (): MockEmail[] => {
  const stored = localStorage.getItem(MOCK_STORAGE_KEYS.INBOX);
  return stored ? JSON.parse(stored) : [];
};

const setInbox = (emails: MockEmail[]) => {
  localStorage.setItem(MOCK_STORAGE_KEYS.INBOX, JSON.stringify(emails));
};

// Helper to calculate commission
const calculateCommission = (offer: Offer, amount: number): number => {
  if (offer.rewardType === 'fixed') {
    return offer.rewardValue;
  }
  return amount * (offer.rewardValue / 100);
};

export const mockServer = {
  // Inbox Management
  getInbox,
  
  clearInbox: () => setInbox([]),

  // Simulate receiving an email from the outside world
  simulateIncomingEmail: (from: string, subject: string, body: string) => {
    const inbox = getInbox();
    const newEmail: MockEmail = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      from,
      subject,
      body,
      receivedAt: Date.now(),
      processed: false
    };
    setInbox([newEmail, ...inbox]);
    return newEmail;
  },

  // Process a specific email (The Parser Bot Logic)
  processEmail: (emailId: string): { success: boolean; message: string; saleId?: string } => {
    const inbox = getInbox();
    const email = inbox.find(e => e.id === emailId);
    
    if (!email) return { success: false, message: 'Email not found' };
    if (email.processed) return { success: false, message: 'Email already processed' };

    // 1. Parsing Logic (Regex)
    const amountMatch = email.body.match(/Total:\s*CHF\s*(\d+(\.\d{2})?)/i) || email.body.match(/CHF\s*(\d+(\.\d{2})?)/i);
    
    if (!amountMatch) {
      return { success: false, message: 'Parser failed: Could not find booking amount (CHF)' };
    }

    const amount = parseFloat(amountMatch[1]);

    // 2. Attribution Logic (Cookie Check)
    // In a real email parser, we might look for a "Ref Code" in the body.
    // For this zero-touch simulation, we assume the Email Bot checks the "Season Cookie" 
    // associated with the customer's email address in our database. 
    // Here, we simulate that by checking the local browser's simulated cookie.
    
    const cookieLinkId = storageService.getSeasonCookie();
    
    if (!cookieLinkId) {
      return { success: false, message: 'Attribution failed: No season cookie found for this user context.' };
    }

    const link = storageService.getLinkById(cookieLinkId);
    if (!link) return { success: false, message: 'Attribution failed: Invalid link ID in cookie.' };

    const offer = storageService.getOfferById(link.offerId);
    if (!offer) return { success: false, message: 'Service not found.' };

    // 3. Create Sale
    const commission = calculateCommission(offer, amount);
    
    const newSale: Sale = {
      id: `sale_email_${Date.now()}`,
      referralLinkId: link.id,
      amount: amount,
      quantity: 1,
      commission: commission,
      currency: 'CHF',
      note: `Parsed from email: ${email.subject}`,
      status: 'recorded',
      bookingSource: 'email',
      createdAt: Date.now()
    };

    storageService.logSale(newSale);

    // Mark email as processed
    const updatedInbox = inbox.map(e => e.id === emailId ? { ...e, processed: true } : e);
    setInbox(updatedInbox);

    return { success: true, message: 'Booking extracted and logged successfully.', saleId: newSale.id };
  },

  // Simulate API Webhook (Tier 1)
  receiveWebhook: (payload: MockWebhookPayload): { success: boolean; message: string } => {
    // 1. Validate Payload
    if (!payload.amount || !payload.currency) return { success: false, message: 'Invalid payload: Missing amount/currency.' };

    // 2. Attribution Logic
    // API integrations usually carry a cookie ID or a specific parameter passed during booking
    const cookieLinkId = storageService.getSeasonCookie();
    
    if (!cookieLinkId) {
      // In a real scenario, we might fallback to checking email match, but let's stick to cookie for consistency
      return { success: false, message: 'Webhook received, but no attribution cookie found.' };
    }

    const link = storageService.getLinkById(cookieLinkId);
    if (!link) return { success: false, message: 'Invalid link ID.' };

    const offer = storageService.getOfferById(link.offerId);
    if (!offer) return { success: false, message: 'Service configuration missing.' };

    // 3. Create Sale
    const commission = calculateCommission(offer, payload.amount);

    const newSale: Sale = {
      id: `sale_api_${Date.now()}`,
      referralLinkId: link.id,
      amount: payload.amount,
      quantity: 1,
      commission: commission,
      currency: payload.currency,
      note: `API Webhook: ${payload.booking_id}`,
      status: 'recorded',
      bookingSource: 'api',
      createdAt: Date.now()
    };

    storageService.logSale(newSale);
    return { success: true, message: 'Webhook processed successfully.' };
  },

  // Simulate Overlay Capture (Tier 3)
  // This is usually triggered when the redirect happens, but can also be a post-conversion pixel
  triggerOverlayConversion: (amount: number): { success: boolean } => {
    const cookieLinkId = storageService.getSeasonCookie();
    if (!cookieLinkId) return { success: false };

    const link = storageService.getLinkById(cookieLinkId);
    if (!link) return { success: false };
    
    const offer = storageService.getOfferById(link.offerId);
    if (!offer) return { success: false };

    const commission = calculateCommission(offer, amount);

    const newSale: Sale = {
      id: `sale_overlay_${Date.now()}`,
      referralLinkId: link.id,
      amount: amount,
      quantity: 1,
      commission: commission,
      currency: 'CHF',
      note: 'Ghost Overlay Capture',
      status: 'recorded',
      bookingSource: 'overlay',
      createdAt: Date.now()
    };
    
    storageService.logSale(newSale);
    return { success: true };
  }
};