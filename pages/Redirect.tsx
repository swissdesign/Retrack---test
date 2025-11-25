import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { mockServer } from '../services/mockServer';
import { Loader2, AlertCircle } from 'lucide-react';

const Redirect: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [error, setError] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [countdown, setCountdown] = useState(2);

  useEffect(() => {
    if (!slug) {
      // Intent Capture Fallback (Ghost Tracking)
      console.log("Ghost Overlay: Capturing generic intent without referral slug");
      setError('Invalid Link');
      return;
    }

    const link = storageService.getLinkBySlug(slug);
    
    if (!link) {
      setError('Invalid code.');
      return;
    }

    const offer = storageService.getOfferById(link.offerId);
    if (!offer) {
      setError('Service unavailable.');
      return;
    }

    // Capture Method: Overlay/Ghost Tracking Logic
    storageService.logClick(link.id);
    
    // Simulate Ghost Overlay event immediately upon redirect
    if (offer.captureMethod === 'overlay') {
       console.log("Ghost Tracking: Intent captured for overlay.");
       // Note: Actual conversion happens later via mockServer.triggerOverlayConversion
       // This just sets the attribution cookie.
    }

    setTargetUrl(offer.bookingUrl);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [slug]);

  useEffect(() => {
    if (countdown === 0 && targetUrl) {
        window.location.href = targetUrl;
    }
  }, [countdown, targetUrl]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B1C2E] p-4">
        <div className="bg-[#152a3d] p-8 rounded-xl shadow-lg max-w-md w-full text-center border border-[#1e3a5f]">
          <div className="w-12 h-12 bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Track Not Found</h2>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B1C2E] p-4 text-white">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative mx-auto w-16 h-16">
          <Loader2 className="w-16 h-16 text-[#00AEEF] animate-spin" />
        </div>
        
        <div>
          <h1 className="text-3xl font-black mb-2 tracking-tight">RETRACK</h1>
          <p className="text-slate-400">
            Securely redirecting to booking engine...
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
             <span className="w-2 h-2 bg-[#FF4500] rounded-full animate-pulse"></span>
             <span className="text-[10px] uppercase font-bold text-slate-500">Cookie Set (180 Days)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Redirect;