import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { toast } from "sonner";
import { useVendor, SupabaseRFQWithOrder } from "@/hooks/useVendor";
import QuoteModal from "@/components/QuoteModal";

type FilterType = "all" | "new" | "quoted" | "awarded" | "passed";

const filterLabel: Record<FilterType, string> = {
  all: "All RFQs",
  new: "New Only",
  quoted: "Quoted",
  awarded: "Awarded",
  passed: "Passed",
};

const VendorRFQs = () => {
  const { vendorProfile, fetchVendorRFQs, acceptRFQ, passRFQ } = useVendor();
  const [rfqs, setRfqs] = useState<SupabaseRFQWithOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRFQ, setSelectedRFQ] = useState<SupabaseRFQWithOrder | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    if (vendorProfile) {
      fetchVendorRFQs().then(data => {
        setRfqs(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [vendorProfile, fetchVendorRFQs]);

  const handleAccept = async (rfqId: string, amount: number) => {
    try {
      if (isNaN(amount) || amount <= 0) {
        toast.error("Invalid amount entered");
        return;
      }
      await acceptRFQ(rfqId, amount);
      toast.success("Quote submitted! RFQ accepted successfully.");
      setRfqs(prev => prev.map(r =>
        r.id === rfqId ? { ...r, vendorOrder: { id: 'temp', vendor_id: vendorProfile!.id, rfq_id: rfqId, status: 'pending', amount, created_at: new Date().toISOString() } } : r
      ));
      setSelectedRFQ(null);
    } catch (e: any) {
      toast.error(e.message || "Failed to submit quote");
    }
  };

  const handlePass = async (rfqId: string) => {
    try {
      await passRFQ(rfqId);
      toast("RFQ passed. IUOVA notified.");
      setRfqs(prev => prev.map(r =>
        r.id === rfqId ? { ...r, vendorOrder: { id: 'temp', vendor_id: vendorProfile!.id, rfq_id: rfqId, status: 'passed', amount: 0, created_at: new Date().toISOString() } } : r
      ));
    } catch (e: any) {
      toast.error(e.message || "Failed to pass RFQ");
    }
  };

  const filtered = rfqs.filter(r => {
    const status = r.vendorOrder?.status;
    if (filter === "all") return true;
    if (filter === "new") return !status;
    if (filter === "quoted") return status === "pending" || status === "review";
    if (filter === "awarded") return status === "approved" || status === "awarded" || status === "in_progress";
    if (filter === "passed") return status === "passed";
    return true;
  });

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading RFQs...</div>;

  return (
    <div>
      <Topbar
        title="Incoming RFQs"
        subtitle="Sourcing requests from IUOVA clients matching your capabilities"
        actions={
          <select
            value={filter}
            onChange={e => setFilter(e.target.value as FilterType)}
            className="px-3 py-1.5 text-[12.5px] font-medium border border-border rounded-md bg-background text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {(Object.keys(filterLabel) as FilterType[]).map(f => (
              <option key={f} value={f}>{filterLabel[f]}</option>
            ))}
          </select>
        }
      />

      <div className="p-7 flex flex-col gap-3">
        {/* Info Banner */}
        <div className="bg-[#FFFBEB] border border-iuova-gold/30 rounded-lg px-4 py-3 flex items-center gap-3 mb-1">
          <span className="text-lg">💡</span>
          <span className="text-[13px] text-iuova-gold/90 font-medium">
            RFQs shown here are matched to your capabilities by IUOVA. Respond within 48 hours for best placement.
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center p-10 bg-card rounded-lg border border-border text-muted-foreground text-[13px]">
            No open RFQs available right now.
          </div>
        ) : filtered.map(r => {
          const status = r.vendorOrder?.status;
          const isQuoted = status === "pending" || status === "review";
          const isAwarded = status === "approved" || status === "awarded" || status === "in_progress";
          const isPassed = status === "passed";
          const isNew = !status;

          // Status badge config
          let badgeBg = "bg-[#EEF2FF] text-primary";
          let badgeText = "PENDING";
          if (isNew) {
            badgeBg = "bg-[#FFF8E1] text-iuova-orange border border-iuova-gold/40";
            badgeText = "NEW";
          } else if (isAwarded) {
            badgeBg = "bg-[#E8FBF5] text-iuova-green border border-iuova-green/30";
            badgeText = "AWARDED";
          } else if (isPassed) {
            badgeBg = "bg-accent text-muted-foreground border border-border";
            badgeText = "PASSED";
          }

          // Left border color
          const leftBorder = isNew
            ? "border-l-iuova-gold"
            : isAwarded
            ? "border-l-iuova-green"
            : isPassed
            ? "border-l-border"
            : "border-l-primary";

          const clientDisplay = r.client_name || `Client ${r.user_id.slice(0, 6)}`;

          return (
            <div key={r.id} className={`bg-card rounded-lg border border-border border-l-[3px] ${leftBorder} shadow-card overflow-hidden`}>
              {/* Top row */}
              <div className="px-5 py-4 flex items-start gap-4">
                <div className="w-9 h-9 rounded-md bg-accent flex items-center justify-center text-base flex-shrink-0">📋</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-semibold text-foreground mb-1 truncate">{r.title}</div>
                  <div className="text-[12px] text-muted-foreground flex flex-wrap gap-x-4 gap-y-0.5">
                    <span className="flex items-center gap-1">🏢 {clientDisplay}</span>
                    <span className="flex items-center gap-1">📅 {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    {r.quantity && <span className="flex items-center gap-1">📦 {r.quantity}</span>}
                    {r.timeline && <span className="flex items-center gap-1">⏱ {r.timeline}</span>}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className={`px-2.5 py-0.5 rounded text-[10.5px] font-bold tracking-wider ${badgeBg}`}>
                    {badgeText}
                  </span>
                </div>
              </div>

              {/* Footer row */}
              <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-3 bg-accent/30">
                {/* Tags */}
                <div className="flex gap-1.5 flex-wrap">
                  {r.category && (
                    <span className="px-2.5 py-0.5 rounded-sm text-[11.5px] border border-border bg-white text-foreground font-medium">
                      {r.category}
                    </span>
                  )}
                  {r.material && (
                    <span className="px-2.5 py-0.5 rounded-sm text-[11.5px] border border-iuova-green/30 bg-[#E8FBF5] text-iuova-green font-medium flex items-center gap-1">
                      ✓ {r.material}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {isNew ? (
                    <>
                      <button
                        onClick={() => setSelectedRFQ(r)}
                        className="px-4 py-1.5 rounded-sm bg-primary text-primary-foreground text-[12px] font-semibold cursor-pointer hover:bg-primary/90 transition-all"
                      >
                        + Submit Quote
                      </button>
                      <button
                        onClick={() => handlePass(r.id)}
                        className="text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer border-none bg-transparent"
                      >
                        Pass
                      </button>
                    </>
                  ) : isQuoted ? (
                    <div className="flex items-center gap-3">
                      <span className="text-[12.5px] font-semibold text-iuova-orange">
                        Quoted · ₹{r.vendorOrder?.amount}/pc
                      </span>
                      <button
                        onClick={() => setSelectedRFQ(r)}
                        className="px-3 py-1 rounded-sm border border-border text-[12px] font-medium bg-white cursor-pointer hover:bg-accent transition-all"
                      >
                        Edit
                      </button>
                    </div>
                  ) : isAwarded ? (
                    <span className="text-[12.5px] font-semibold text-iuova-green">
                      🎉 Awarded · ₹{r.vendorOrder?.amount}/pc
                    </span>
                  ) : isPassed ? (
                    <span className="text-[12px] text-muted-foreground">Passed</span>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedRFQ && (
        <QuoteModal
          rfq={{
            id: selectedRFQ.id,
            title: selectedRFQ.title,
            client: selectedRFQ.client_name || `Client ${selectedRFQ.user_id.slice(0, 8)}`,
            category: selectedRFQ.category
          }}
          onClose={() => setSelectedRFQ(null)}
          onSubmit={handleAccept}
          initialAmount={selectedRFQ.vendorOrder?.amount}
        />
      )}
    </div>
  );
};

export default VendorRFQs;
