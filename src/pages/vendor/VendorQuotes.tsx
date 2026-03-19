import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { useVendor, SupabaseOrder } from "@/hooks/useVendor";
import QuoteModal from "@/components/QuoteModal";
import { toast } from "sonner";

const VendorQuotes = () => {
  const { vendorProfile, fetchActiveOrders, acceptRFQ } = useVendor();
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState<any | null>(null);

  const loadQuotes = async () => {
    if (vendorProfile) {
      setLoading(true);
      const orders = await fetchActiveOrders();
      setQuotes(orders);
      setLoading(false);
    } else {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotes();
  }, [vendorProfile, fetchActiveOrders]);

  const handleUpdateQuote = async (rfqId: string, amount: number) => {
    try {
      await acceptRFQ(rfqId, amount);
      toast.success("Quote updated successfully!");
      loadQuotes();
      setSelectedQuote(null);
    } catch (e: any) {
      toast.error(e.message || "Failed to update quote");
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading quotations...</div>;

  return (
    <div>
      <Topbar title="My Quotations" subtitle="Track all quotes you've sent to clients" />
      <div className="p-7 flex flex-col gap-4">
        {quotes.length === 0 ? (
          <div className="text-center p-8 bg-card rounded-lg border border-border text-muted-foreground">You haven't submitted any quotations yet.</div>
        ) : quotes.map(q => (
          <div key={q.id} className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
            <div className="px-5 py-5 flex items-start justify-between">
              <div>
                <div className="text-[15px] font-semibold text-foreground mb-1">{q.rfq?.title || "Unknown Request"}</div>
                <div className="text-[12.5px] text-muted-foreground">
                  Client ID: {q.rfq?.user_id?.slice(0,8) || "Unknown"} · Quoted {new Date(q.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-extrabold tracking-tight">₹{q.amount}</div>
                <div className="text-[11.5px] text-muted-foreground mt-0.5">per piece · {q.rfq?.quantity?.toLocaleString() || "N/A"} pcs/yr</div>
              </div>
            </div>
            
            <div className="px-5 py-4 border-t border-border bg-accent/30 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-[14px] font-semibold text-foreground">Pending</div>
                <div className="text-[10px] font-semibold tracking-[.06em] uppercase text-muted-foreground mt-1">Lead Time</div>
              </div>
              <div>
                <div className="text-[14px] font-semibold text-foreground">{q.rfq?.quantity?.toLocaleString() || "N/A"} pcs/yr</div>
                <div className="text-[10px] font-semibold tracking-[.06em] uppercase text-muted-foreground mt-1">Volume</div>
              </div>
              <div>
                {q.status === 'pending' || q.status === 'review' ? (
                  <div className="text-[13px] font-bold text-iuova-blue uppercase tracking-wider">{q.status}</div>
                ) : q.status === 'approved' || q.status === 'awarded' ? (
                  <div className="text-[13px] font-bold text-iuova-green uppercase tracking-wider">Awarded</div>
                ) : (
                  <div className="text-[13px] font-bold text-foreground uppercase tracking-wider">{q.status}</div>
                )}
                <div className="text-[10px] font-semibold tracking-[.06em] uppercase text-muted-foreground mt-1">Status</div>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-border flex items-center justify-between">
              <div className="flex gap-2">
                {q.status === 'approved' || q.status === 'awarded' || q.status === 'in_progress' ? (
                  <div className="text-[12.5px] font-medium text-iuova-green bg-[#E8FBF5] px-3 py-1.5 rounded-sm">
                    🎉 Quote awarded! Check Active Orders for details.
                  </div>
                ) : (
                  <button 
                    onClick={() => setSelectedQuote(q)}
                    className="px-3.5 py-1.5 rounded-sm bg-transparent border border-border text-foreground text-[12px] font-semibold cursor-pointer hover:bg-accent transition-colors flex items-center gap-1.5"
                  >
                    ✏️ Edit Quote
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedQuote && (
        <QuoteModal
          rfq={{
            id: selectedQuote.rfq_id,
            title: selectedQuote.rfq?.title || "Unknown Request",
            client: `Client ID: ${selectedQuote.rfq?.user_id?.slice(0, 8) || "Unknown"}`,
            category: selectedQuote.rfq?.category || ""
          }}
          onClose={() => setSelectedQuote(null)}
          onSubmit={handleUpdateQuote}
          initialAmount={selectedQuote.amount}
        />
      )}
    </div>
  );
};

export default VendorQuotes;
