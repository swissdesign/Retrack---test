import React, { useState, useEffect } from 'react';
import { mockServer } from '../services/mockServer';
import { storageService } from '../services/storageService';
import { MockEmail } from '../types';
import { Mail, CheckCircle2, AlertCircle, Send, Globe, Server, RefreshCcw, Trash2 } from 'lucide-react';

const Integrations: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'webhook' | 'email' | 'status'>('webhook');
  
  // --- Webhook State ---
  const [webhookJson, setWebhookJson] = useState(JSON.stringify({
    booking_id: "BK-2025-9988",
    amount: 150.00,
    currency: "CHF",
    service_name: "Private Lesson",
    customer_email: "guest@example.com"
  }, null, 2));
  const [webhookResponse, setWebhookResponse] = useState<{success: boolean, message: string} | null>(null);

  // --- Inbox State ---
  const [inbox, setInbox] = useState<MockEmail[]>([]);
  const [newEmailSubject, setNewEmailSubject] = useState("Booking Confirmed #8821");
  const [newEmailBody, setNewEmailBody] = useState(`Dear Guest,\n\nTotal: CHF 200.00\nDate: 01.03.2025`);
  const [parserResult, setParserResult] = useState<{success: boolean, message: string} | null>(null);

  useEffect(() => {
    refreshInbox();
  }, []);

  const refreshInbox = () => {
    setInbox(mockServer.getInbox());
  };

  const handleSendWebhook = () => {
    setWebhookResponse(null);
    try {
      const payload = JSON.parse(webhookJson);
      const result = mockServer.receiveWebhook(payload);
      setWebhookResponse(result);
    } catch (e) {
      setWebhookResponse({ success: false, message: 'Invalid JSON format.' });
    }
  };

  const handleSimulateIncomingEmail = () => {
    mockServer.simulateIncomingEmail("bookings@snowoffice.com", newEmailSubject, newEmailBody);
    refreshInbox();
    setNewEmailSubject("Booking Confirmed #" + Math.floor(Math.random() * 9000));
  };

  const handleProcessEmail = (id: string) => {
    const result = mockServer.processEmail(id);
    setParserResult(result);
    refreshInbox();
    setTimeout(() => setParserResult(null), 5000);
  };

  const handleClearInbox = () => {
    mockServer.clearInbox();
    refreshInbox();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">INTEGRATIONS SIMULATOR</h1>
          <p className="text-slate-400">Test Zero-Touch Attribution Layers in a controlled environment.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-[#1e3a5f]">
        <button 
          onClick={() => setActiveTab('webhook')}
          className={`px-4 py-2 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'webhook' ? 'border-[#FF4500] text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <Server size={16} /> Webhook Tester
        </button>
        <button 
          onClick={() => setActiveTab('email')}
          className={`px-4 py-2 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'email' ? 'border-[#FF4500] text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <Mail size={16} /> Inbox Viewer
        </button>
        <button 
          onClick={() => setActiveTab('status')}
          className={`px-4 py-2 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'status' ? 'border-[#FF4500] text-white' : 'border-transparent text-slate-500 hover:text-white'}`}
        >
          <Globe size={16} /> System Status
        </button>
      </div>

      {/* --- WEBHOOK TAB --- */}
      {activeTab === 'webhook' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f]">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Server className="text-[#00AEEF]" size={18} /> Simulate API Payload
            </h3>
            <p className="text-xs text-slate-400 mb-4">Send a mock JSON payload as if it came from Snow Office.</p>
            <textarea 
              value={webhookJson}
              onChange={(e) => setWebhookJson(e.target.value)}
              className="w-full h-48 bg-[#0B1C2E] border border-[#1e3a5f] rounded-lg p-4 text-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#00AEEF] outline-none"
            />
            <button 
              onClick={handleSendWebhook}
              className="mt-4 w-full bg-[#FF4500] hover:bg-[#ff571a] text-white py-3 rounded-lg font-bold uppercase tracking-wide text-xs transition-colors flex items-center justify-center gap-2"
            >
              <Send size={16} /> Send Webhook
            </button>
          </div>

          <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f]">
            <h3 className="text-white font-bold mb-4">Server Response</h3>
            {webhookResponse ? (
              <div className={`p-4 rounded-lg border ${webhookResponse.success ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                <div className="flex items-center gap-2 mb-2 font-bold">
                  {webhookResponse.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  {webhookResponse.success ? 'HTTP 200 OK' : 'HTTP 400 Bad Request'}
                </div>
                <p className="text-sm">{webhookResponse.message}</p>
                {!webhookResponse.success && webhookResponse.message.includes('cookie') && (
                  <p className="text-xs mt-2 opacity-70">Tip: Visit a redirect link first to set a cookie.</p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-slate-500 border-2 border-dashed border-[#1e3a5f] rounded-lg">
                <p className="text-xs">Waiting for request...</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- EMAIL TAB --- */}
      {activeTab === 'email' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Simulator Controls */}
          <div className="lg:col-span-1 space-y-6">
             <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f]">
                <h3 className="text-white font-bold mb-4">Incoming Email Simulator</h3>
                <div className="space-y-4">
                   <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Subject</label>
                      <input 
                        value={newEmailSubject} 
                        onChange={e => setNewEmailSubject(e.target.value)}
                        className="w-full bg-[#0B1C2E] border border-[#1e3a5f] rounded p-2 text-white text-sm"
                      />
                   </div>
                   <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Body</label>
                      <textarea 
                        value={newEmailBody} 
                        onChange={e => setNewEmailBody(e.target.value)}
                        className="w-full bg-[#0B1C2E] border border-[#1e3a5f] rounded p-2 text-white text-sm h-32 font-mono"
                      />
                   </div>
                   <button 
                      onClick={handleSimulateIncomingEmail}
                      className="w-full bg-[#1e3a5f] hover:bg-[#2a4a6d] text-white py-2 rounded font-bold uppercase text-xs"
                    >
                      Receive Email
                   </button>
                </div>
             </div>
          </div>

          {/* Inbox List */}
          <div className="lg:col-span-2 space-y-6">
             {parserResult && (
               <div className={`p-4 rounded-lg border ${parserResult.success ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                  {parserResult.message}
               </div>
             )}

             <div className="bg-[#152a3d] rounded-xl border border-[#1e3a5f] overflow-hidden">
                <div className="p-4 border-b border-[#1e3a5f] bg-[#0d2136] flex justify-between items-center">
                   <h3 className="font-bold text-white flex items-center gap-2">
                     <Mail size={16} /> Inbox ({inbox.filter(e => !e.processed).length})
                   </h3>
                   <div className="flex gap-2">
                      <button onClick={refreshInbox} className="p-2 text-slate-400 hover:text-white"><RefreshCcw size={16}/></button>
                      <button onClick={handleClearInbox} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
                   </div>
                </div>
                <div className="divide-y divide-[#1e3a5f]">
                   {inbox.map(email => (
                     <div key={email.id} className={`p-4 ${email.processed ? 'opacity-50' : 'hover:bg-[#1e3a5f] transition-colors'}`}>
                        <div className="flex justify-between items-start mb-2">
                           <span className="font-bold text-white text-sm">{email.subject}</span>
                           <span className="text-xs text-slate-500 font-mono">{new Date(email.receivedAt).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono mb-3 line-clamp-2">{email.body}</p>
                        <div className="flex justify-between items-center">
                           <span className="text-[10px] uppercase font-bold text-slate-600">{email.from}</span>
                           {!email.processed ? (
                             <button 
                               onClick={() => handleProcessEmail(email.id)}
                               className="px-3 py-1 bg-[#00AEEF] hover:bg-[#0090c5] text-white text-xs font-bold rounded"
                             >
                               Process
                             </button>
                           ) : (
                             <span className="text-[10px] text-green-500 font-bold uppercase flex items-center gap-1"><CheckCircle2 size={12}/> Processed</span>
                           )}
                        </div>
                     </div>
                   ))}
                   {inbox.length === 0 && (
                     <div className="p-8 text-center text-slate-500 text-sm">Inbox empty.</div>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* --- STATUS TAB --- */}
      {activeTab === 'status' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f]">
              <div className="flex justify-between items-start mb-4">
                <Server size={24} className="text-[#00AEEF]" />
                <span className="text-[10px] font-bold uppercase bg-green-500/20 text-green-500 px-2 py-0.5 rounded border border-green-500/20">Online</span>
              </div>
              <h3 className="text-white font-bold text-lg mb-2">API Layer</h3>
              <p className="text-sm text-slate-400">Mock endpoints active.</p>
           </div>
           <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f]">
              <div className="flex justify-between items-start mb-4">
                <Mail size={24} className="text-[#FF4500]" />
                <span className="text-[10px] font-bold uppercase bg-green-500/20 text-green-500 px-2 py-0.5 rounded border border-green-500/20">Active</span>
              </div>
              <h3 className="text-white font-bold text-lg mb-2">Email Parser</h3>
              <p className="text-sm text-slate-400">Regex logic loaded.</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default Integrations;