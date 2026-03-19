import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { useVendor, SupabaseOrder } from "@/hooks/useVendor";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import UpdateProgressModal from "@/components/UpdateProgressModal";

const VendorOrders = () => {
  const { setCurrentPage } = useApp();
  const { vendorProfile, fetchActiveOrders, updateOrderProgress } = useVendor();
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderForProgress, setSelectedOrderForProgress] = useState<SupabaseOrder | null>(null);

  const loadOrders = async () => {
    if (vendorProfile) {
      setLoading(true);
      const allOrders = await fetchActiveOrders();
      const approvedOrders = allOrders.filter(
        o => o.status === 'approved' || o.status === 'awarded' || o.status === 'in_progress'
      );
      setOrders(approvedOrders);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [vendorProfile, fetchActiveOrders]);

  const handleProgressSubmit = async (orderId: string, progress: number, stage: string) => {
    try {
      await updateOrderProgress(orderId, progress, stage);
      toast.success(`Order updated to ${progress}% — status: ${stage.toLowerCase()}`);
      loadOrders();
    } catch (e: any) {
      toast.error(e.message || "Failed to update progress");
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading active orders...</div>;

  return (
    <div>
      <Topbar title="Active Orders" subtitle="Orders confirmed via IUOVA" />
      <div className="p-7 flex flex-col gap-4">
        
        <div className="bg-[#E8FBF5] border border-iuova-green/30 rounded-lg p-4 flex items-center gap-3 text-iuova-green mb-2">
          <div className="w-6 h-6 rounded bg-iuova-green text-white flex items-center justify-center text-sm font-bold flex-shrink-0">✓</div>
          <div className="text-[13.5px] font-medium">
            <strong>{orders.length} active orders</strong> in progress. Update status as milestones are completed.
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center p-8 bg-card rounded-lg border border-border text-muted-foreground">You do not have any active orders right now.</div>
        ) : orders.map(o => (
          <div key={o.id} className="bg-card rounded-lg border border-border shadow-card overflow-hidden p-5">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="text-[13px] font-semibold text-foreground mb-0.5">{o.rfq?.title || "Unknown RFQ"}</div>
                <div className="text-[11.5px] text-muted-foreground">Qty: {o.rfq?.quantity || "0"} · Total: ₹{(o.amount * (parseInt(o.rfq?.quantity || "0") || 1)).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-[12px] font-bold text-primary tracking-wider uppercase">{o.stage || (o.progress && o.progress > 80 ? "Inspection" : "Tooling")}</div>
                <div className="text-[11.5px] text-muted-foreground mt-0.5">Due: {o.due_date ? new Date(o.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Apr 15, 2026"}</div>
              </div>
            </div>
            
            <div className="mb-6">
              <div className="flex justify-between text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-[.05em]">
                <span>Progress</span>
                <span className="text-foreground">{o.progress || 25}%</span>
              </div>
              <div className="h-2 w-full bg-accent rounded-full overflow-hidden">
                <div 
                  className={`h-full ${o.progress && o.progress > 80 ? "bg-iuova-green" : "bg-primary"}`} 
                  style={{ width: `${o.progress || 25}%` }}
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedOrderForProgress(o)}
                className="px-4 py-2 rounded-sm bg-primary text-primary-foreground text-[12.5px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-colors flex items-center gap-2"
              >
                📦 Update Progress
              </button>
              <button 
                onClick={() => setCurrentPage("messages")}
                className="px-4 py-2 rounded-sm bg-transparent border border-border text-foreground text-[12.5px] font-semibold cursor-pointer hover:bg-accent transition-colors flex items-center gap-1.5 leading-none"
              >
                <span className="text-lg opacity-70">💬</span> Message IUOVA
              </button>
            </div>
          </div>
        ))}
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

export default VendorOrders;
