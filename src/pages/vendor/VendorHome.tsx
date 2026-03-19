import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { useApp } from "@/context/AppContext";
import { useVendor, SupabaseRFQ, SupabaseOrder } from "@/hooks/useVendor";
import { toast } from "sonner";
import UpdateProgressModal from "@/components/UpdateProgressModal";

const VendorHome = () => {
  const { setCurrentPage } = useApp();
  const { vendorProfile, fetchVendorRFQs, fetchActiveOrders, updateOrderProgress } = useVendor();
  const [rfqs, setRfqs] = useState<SupabaseRFQ[]>([]);
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderForProgress, setSelectedOrderForProgress] = useState<SupabaseOrder | null>(null);

  const loadData = async () => {
    if (!vendorProfile) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [fetchedRfqs, fetchedOrders] = await Promise.all([
      fetchVendorRFQs(),
      fetchActiveOrders(),
    ]);
    setRfqs(fetchedRfqs);
    setOrders(fetchedOrders);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [vendorProfile, fetchVendorRFQs, fetchActiveOrders]);

  const handleProgressSubmit = async (orderId: string, progress: number, stage: string) => {
    try {
      await updateOrderProgress(orderId, progress, stage);
      toast.success(`Order updated to ${progress}% — status: ${stage.toLowerCase()}`);
      loadData();
    } catch (e: any) {
      toast.error(e.message || "Failed to update progress");
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading dashboard...</div>;
  }

  const quotesSent = orders.filter(o => o.status !== 'passed').length;
  const activeOrdersCount = orders.filter(o => ['awarded', 'in_progress', 'approved'].includes(o.status)).length;
  const totalRevenue = orders
    .filter(o => ['awarded', 'in_progress', 'completed', 'approved'].includes(o.status))
    .reduce((acc, o) => acc + (o.amount * (parseInt(o.rfq?.quantity || "0") || 1)), 0);

  const formatRevenue = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${val}`;
  };

  return (
    <div>
      <Topbar 
        title="Vendor Dashboard" 
        subtitle={`${vendorProfile?.name || 'Vendor'} · ${vendorProfile?.category || 'Category'}`} 
        actions={
          <div className="flex items-center gap-4">
            <span className="bg-[#E8FBF5] border border-iuova-green/30 text-iuova-green text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-[.05em] flex items-center gap-1.5">
              ✓ IUOVA Verified
            </span>
          </div>
        }
      />
      <div className="p-7">
        
        {/* Notification Banner */}
        {rfqs.length > 0 && (
          <div className="bg-[#FFF8E6] border border-iuova-gold/30 rounded-lg p-4 flex items-center justify-between mb-6 shadow-sm">
            <div className="flex items-center gap-3 text-[13.5px] text-foreground">
              <span className="text-xl">🔔</span>
              <span><strong>{rfqs.length} new RFQs</strong> from IUOVA clients match your capabilities — review and submit quotes.</span>
            </div>
            <button onClick={() => setCurrentPage("rfqs")} className="text-[12.5px] font-semibold text-primary hover:underline cursor-pointer">
              View RFQs →
            </button>
          </div>
        )}

        {/* Custom Stat Cards matching screenshot (centered number, label below) */}
        <div className="grid grid-cols-4 gap-4 mb-7">
          <div className="bg-card rounded-lg p-6 border border-border shadow-card flex flex-col items-center justify-center text-center">
            <div className="font-display text-[32px] font-extrabold tracking-tight leading-none text-primary mb-2.5">{rfqs.length}</div>
            <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground">New RFQs</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border shadow-card flex flex-col items-center justify-center text-center">
            <div className="font-display text-[32px] font-extrabold tracking-tight leading-none text-iuova-orange mb-2.5">{quotesSent}</div>
            <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground">Quotes Sent</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border shadow-card flex flex-col items-center justify-center text-center">
            <div className="font-display text-[32px] font-extrabold tracking-tight leading-none text-iuova-green mb-2.5">{activeOrdersCount}</div>
            <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground">Active Orders</div>
          </div>
          <div className="bg-card rounded-lg p-6 border border-border shadow-card flex flex-col items-center justify-center text-center">
            <div className="font-display text-[32px] font-extrabold tracking-tight leading-none text-iuova-gold mb-2.5">{formatRevenue(totalRevenue)}</div>
            <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground">Revenue (Total)</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-6">
            
            {/* Latest RFQs */}
            <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[13.5px] font-semibold flex items-center gap-2">🔥 Latest RFQs</h3>
                <button onClick={() => setCurrentPage("rfqs")} className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground hover:text-primary transition-colors cursor-pointer border-none bg-transparent">View All</button>
              </div>
              <div className="p-4 flex flex-col gap-3">
                {rfqs.length === 0 ? (
                  <div className="text-[13px] text-muted-foreground text-center py-2">No new RFQs.</div>
                ) : rfqs.slice(0, 2).map((r, i) => (
                  <div key={r.id} onClick={() => setCurrentPage("rfqs")} className={`p-4 rounded-md border-l-[3px] border-l-primary bg-card border border-border cursor-pointer hover:shadow-card transition-shadow ${i !== 0 ? 'mt-1' : ''}`}>
                    <div className="text-[14px] font-semibold mb-1 text-foreground">{r.title}</div>
                    <div className="text-[12px] text-muted-foreground mb-3 truncate">Client ID: {r.user_id.slice(0,8)} · {r.category} · {new Date(r.created_at).toLocaleDateString()}</div>
                    <div className="flex gap-2">
                      <span className="bg-[#FFF0F1] text-iuova-red px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider">🔥 NEW RFQ</span>
                      {r.quantity && <span className="bg-accent text-muted-foreground px-2 py-0.5 rounded-sm text-[11px]">{r.quantity.toLocaleString()} pcs/year</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Company Profile Summary */}
            <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[13.5px] font-semibold flex items-center gap-2">🏢 Company Profile</h3>
                <button onClick={() => setCurrentPage("profile")} className="text-[11px] px-3 py-1.5 font-semibold rounded-sm border border-border bg-transparent text-muted-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer">Edit</button>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                  <div>
                    <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground mb-1">Rating</div>
                    <div className="flex items-center gap-2 font-display text-[15px] font-bold text-iuova-gold">
                      {vendorProfile?.rating || "4.9"} <span className="text-[12px]">★★★★★</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground mb-1">Response Rate</div>
                    <div className="font-display text-[15px] font-bold text-iuova-green">94%</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground mb-1">Profile Completeness</div>
                    <div className="font-display text-[15px] font-bold text-primary">82%</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-[.1em] uppercase text-muted-foreground mb-1">Certifications</div>
                    <div className="font-display text-[15px] font-bold text-foreground">3 Active</div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-6">

            {/* Recent Quotations */}
            <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[13.5px] font-semibold flex items-center gap-2">💰 Recent Quotations</h3>
                <button onClick={() => setCurrentPage("quotes")} className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground hover:text-primary transition-colors cursor-pointer border-none bg-transparent">View All</button>
              </div>
              <div className="flex flex-col">
                {orders.length === 0 ? (
                  <div className="text-[13px] text-muted-foreground p-5 text-center">No recent quotations.</div>
                ) : orders.slice(0, 3).map((o, i) => (
                  <div key={o.id} className={`px-5 py-4 flex items-center justify-between ${i !== 0 ? 'border-t border-border' : ''}`}>
                    <div className="flex-1 pr-4">
                      <div className="text-[13.5px] font-semibold truncate mb-1">{o.rfq?.title || "Unknown Order"}</div>
                      <div className="text-[11.5px] text-muted-foreground">Client ID: {o.rfq?.user_id?.slice(0,8)} · {new Date(o.created_at).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div className="font-display text-[16px] font-extrabold">₹{o.amount}</div>
                      <div className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${o.status === 'pending' || o.status === 'review' ? 'bg-[#EEF2FF] text-primary' : 'bg-[#E8FBF5] text-iuova-green'}`}>
                        {o.status === "pending" || o.status === "review" ? "Pending" : "Awarded"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Orders */}
            <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-[13.5px] font-semibold flex items-center gap-2">📦 Active Orders</h3>
              </div>
              <div className="flex flex-col p-4 gap-4">
                {orders.filter(o => o.status === 'approved' || o.status === 'in_progress' || o.status === 'awarded').length === 0 ? (
                  <div className="text-[13px] text-muted-foreground text-center py-2">No active orders yet.</div>
                ) : orders.filter(o => o.status === 'approved' || o.status === 'in_progress' || o.status === 'awarded').map(o => (
                  <div key={o.id} className="bg-card border border-border shadow-sm rounded-md p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="text-[14px] font-semibold text-foreground mb-1">{o.rfq?.title || "Unknown Order"}</div>
                        <div className="text-[12px] text-muted-foreground">Client ID: {o.rfq?.user_id?.slice(0,8) || "Unknown"} · {o.rfq?.quantity || "0"} pcs · ₹{(o.amount * (parseInt(o.rfq?.quantity || "0") || 1)).toLocaleString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] font-bold text-primary tracking-wider uppercase mb-0.5">{o.stage || (o.progress && o.progress > 80 ? "Inspection" : "Tooling")}</div>
                        <div className="text-[11px] text-muted-foreground">Due: {o.due_date ? new Date(o.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Apr 15, 2026"}</div>
                      </div>
                    </div>
                    
                    <div className="mb-5">
                      <div className="flex justify-between text-[10px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-[.05em]">
                        <span>Progress</span>
                        <span className="text-foreground">{o.progress || 25}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-accent rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${o.progress && o.progress > 80 ? "bg-iuova-orange" : "bg-primary"}`} 
                          style={{ width: `${o.progress || 25}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setSelectedOrderForProgress(o)}
                        className="flex-1 py-2 rounded-sm bg-primary text-primary-foreground text-[12px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-colors flex items-center justify-center gap-2"
                      >
                        📦 Update Progress
                      </button>
                      <button 
                        onClick={() => setCurrentPage("messages")}
                        className="flex-1 py-2 rounded-sm bg-transparent border border-border text-foreground text-[12px] font-semibold cursor-pointer hover:bg-accent transition-colors flex items-center justify-center gap-1.5"
                      >
                        💬 Message IUOVA
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {selectedOrderForProgress && (
        <UpdateProgressModal 
          order={{
            id: selectedOrderForProgress.id,
            title: selectedOrderForProgress.rfq?.title || "Active Order",
            progress: selectedOrderForProgress.progress || 25,
            stage: selectedOrderForProgress.stage || "Tooling"
          }}
          onClose={() => setSelectedOrderForProgress(null)}
          onSubmit={handleProgressSubmit}
        />
      )}
    </div>
  );
};

export default VendorHome;
