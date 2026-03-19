import React from "react";
import { SupabaseRFQ, SupabaseVendor, SupabaseOrder } from "@/hooks/useVendor";
import { useApp } from "@/context/AppContext";
import { useClient } from "@/hooks/useClient";
import { toast } from "sonner";

interface RequestDetailModalProps {
  rfq: SupabaseRFQ;
  orders: any[]; // Joined with vendor
  onClose: () => void;
}

const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ rfq, orders, onClose }) => {
  const { setCurrentPage } = useApp();
  const { awardOrder } = useClient();
  
  // Matched vendors are those with 'matched' status or any order linked
  const matchedVendors = orders.map(o => o.vendor).filter(Boolean);
  
  // Quotations are any linked orders (quotes) that are not 'passed'
  const quotations = orders.filter(o => o.status !== 'passed');
  const awardedOrder = orders.find(o => ['awarded', 'approved', 'in_progress', 'completed'].includes(o.status));

  // Determine timeline based on status
  const mockTimeline = [
    { label: "Request Submitted", date: new Date(rfq.created_at).toLocaleDateString(), completed: true },
    { label: "IUOVA Review", status: (rfq.status === 'matched' || awardedOrder) ? "Completed" : "In Progress", completed: (rfq.status !== 'pending' || !!awardedOrder) },
    { label: "Vendor Matched", status: matchedVendors.length > 0 ? matchedVendors.at(0)?.name : "Pending", completed: matchedVendors.length > 0 },
    { label: "Quotes Received", status: quotations.length > 0 ? `${quotations.length} quote(s) received` : "Waiting for vendors", active: matchedVendors.length > 0 && quotations.length === 0, completed: quotations.length > 0 },
    { label: "Order Placed", status: awardedOrder ? "Completed" : "Pending", active: quotations.length > 0 && !awardedOrder, completed: !!awardedOrder },
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-iuova-navy/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#F8FAFC] w-full max-w-[900px] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in duration-300">
        
        {/* Left Column (Content) */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-iuova-navy to-primary p-6 text-white relative">
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-white/20 px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider">{rfq.category}</span>
              <span className="ml-auto bg-iuova-green text-[11px] px-3 py-1 rounded-full font-bold">MATCHED</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">{rfq.title}</h2>
            <div className="flex flex-wrap gap-5 text-sm text-white/80">
              <span className="flex items-center gap-1.5">🏢 {(rfq as any).client_name || "Client"}</span>
              <span className="flex items-center gap-1.5">📅 {new Date(rfq.created_at).toLocaleDateString()}</span>
              <span className="flex items-center gap-1.5">📦 {rfq.quantity?.toLocaleString() || "10,000"} pcs/year</span>
              <span className="flex items-center gap-1.5">⏱ {rfq.timeline || "Short-term"}</span>
            </div>
          </div>

          <div className="p-6 space-y-8 flex-1 overflow-y-auto max-h-[60vh]">
            {/* Request Details Grid */}
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Request Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-border/50">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Process</div>
                  <div className="font-semibold text-foreground">{rfq.category}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-border/50">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Material</div>
                  <div className="font-semibold text-foreground">{rfq.material || "ABS"}</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-border/50">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Annual Volume</div>
                  <div className="font-semibold text-foreground">{rfq.quantity?.toLocaleString() || "10,000-50,000"} pcs/year</div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-border/50">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Timeline</div>
                  <div className="font-semibold text-foreground">{rfq.timeline || "Short-term (1-3 months)"}</div>
                </div>
              </div>
              
              {rfq.attachment_url && (
                <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg border border-primary/10 flex items-center justify-center text-xl">📄</div>
                  <div className="flex-1">
                    <div className="text-[10px] uppercase font-bold text-primary/70">Drawing Attachment</div>
                    <div className="text-[13px] font-bold text-foreground">{rfq.attachment_url}</div>
                  </div>
                  <button className="text-[11px] font-bold text-primary hover:underline">Download</button>
                </div>
              )}
            </section>

            {/* Matched Vendors */}
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Matched Vendors</h3>
              <div className="space-y-3">
                {matchedVendors.length === 0 ? (
                   <div className="text-xs text-muted-foreground italic">Searching for manufacturing partners...</div>
                ) : matchedVendors.map(v => (
                  <div key={v.id} className="bg-white p-3 rounded-xl border border-border/50 flex items-center gap-4">
                    <div className="w-10 h-10 bg-iuova-blue rounded-lg flex items-center justify-center text-lg">🏭</div>
                    <div className="flex-1">
                      <div className="text-sm font-bold">{v.name}</div>
                      <div className="text-xs text-muted-foreground">{v.location || v.address}</div>
                    </div>
                    <button 
                      onClick={() => { setCurrentPage("vendors"); onClose(); }}
                      className="px-4 py-1.5 rounded-lg border border-border text-[11px] font-bold hover:bg-accent transition-colors"
                    >
                      View Profile
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Quotations Received */}
            <section>
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Quotations Received</h3>
              <div className="space-y-4">
                {quotations.length === 0 ? (
                  <div className="text-xs text-muted-foreground italic">Waiting for initial quotations...</div>
                ) : quotations.map(q => (
                  <div key={q.id} className="bg-white p-6 rounded-2xl border border-primary/20 shadow-sm relative overflow-hidden">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-12 h-12 bg-iuova-blue rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🏭</div>
                      <div className="flex-1">
                        <div className="text-base font-bold text-foreground">{q.vendor?.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{q.vendor?.location || q.vendor?.address} · {q.vendor?.experience_years}+ yr exp</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[32px] font-black leading-none text-foreground flex items-center">
                          <span className="text-sm mr-1">₹</span>{q.amount}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">per piece · {rfq.quantity?.toLocaleString()} pcs/yr</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 border-t border-border/50 pt-5 mb-6 text-center">
                      <div>
                        <div className="text-sm font-bold">4 weeks</div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Lead Time</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold">{rfq.material}</div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Materials</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold">±0.05mm</div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Tolerance</div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button 
                        onClick={async () => {
                          if (!awardedOrder) {
                            try {
                              await awardOrder(q.id, rfq.id);
                              toast.success("Order awarded! IUOVA will now begin production.");
                            } catch (error) {
                              toast.error("Failed to award order. Please try again.");
                            }
                          }
                        }}
                        className={`flex-1 py-2.5 rounded-xl font-bold text-[13px] transition-all ${
                          q.status === 'awarded' || q.status === 'approved' || q.status === 'in_progress'
                            ? "bg-iuova-green text-white cursor-default"
                            : awardedOrder
                            ? "bg-accent text-muted-foreground cursor-not-allowed opacity-50"
                            : "bg-primary text-white hover:bg-iuova-blue-dark"
                        }`}
                      >
                        {['approved', 'in_progress', 'completed', 'awarded'].includes(q.status) ? "✓ Order Awarded" : awardedOrder ? "N/A" : "Accept Quote"}
                      </button>
                      <button 
                        onClick={() => {
                          setCurrentPage("messages");
                          onClose();
                        }}
                        className="flex-1 border border-border py-2.5 rounded-xl font-bold text-[13px] hover:bg-accent transition-all text-muted-foreground flex items-center justify-center gap-2"
                      >
                        💬 Ask Question
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="w-full md:w-[300px] bg-white border-l border-border p-6 flex flex-col gap-8">
          {/* Request Timeline */}
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-5">Request Timeline</h3>
            <div className="space-y-6 relative">
              <div className="absolute left-[13px] top-2 bottom-2 w-px bg-border z-0"></div>
              {mockTimeline.map((step, i) => (
                <div key={i} className="flex gap-4 relative z-10">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs shadow-sm
                    ${step.completed ? 'bg-iuova-green/10 text-iuova-green border border-iuova-green/20' : 
                      step.active ? 'bg-primary text-white border-4 border-primary/20' : 
                      'bg-accent text-muted-foreground border border-border'}`}>
                    {step.completed ? '✓' : step.active ? '●' : '○'}
                  </div>
                  <div>
                    <div className="text-[13px] font-bold leading-tight">{step.label}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{step.date || step.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <section className="mt-auto">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Actions</h3>
            <div className="flex flex-col gap-2.5">
              <button className="w-full bg-primary text-white py-2.5 rounded-lg font-bold text-xs hover:bg-iuova-blue-dark transition-all shadow-sm">+ Post Similar Request</button>
              <button 
                onClick={() => { setCurrentPage("vendors"); onClose(); }}
                className="w-full bg-white border border-border py-2.5 rounded-lg font-bold text-xs hover:bg-accent transition-all text-muted-foreground"
              >
                Browse More Vendors
              </button>
              <button className="w-full bg-white border border-border py-2.5 rounded-lg font-bold text-xs hover:bg-accent transition-all text-muted-foreground flex items-center justify-center gap-2">
                💬 Contact IUOVA
              </button>
              <button className="w-full bg-red-50 text-red-500 py-2 rounded-lg font-bold text-[10px] uppercase tracking-wider hover:bg-red-100 transition-all mt-4">Withdraw Request</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default RequestDetailModal;
