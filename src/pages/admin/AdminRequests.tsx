import { useState } from "react";
import Topbar from "@/components/Topbar";
import StatusPill from "@/components/StatusPill";
import RequestDetailModal from "@/components/RequestDetailModal";
import { useAdmin } from "@/hooks/useAdmin";
import { toast } from "sonner";

const AdminRequests = () => {
  const { allRFQs, allOrders, loading, matchVendorToRFQ } = useAdmin();
  const [selectedRFQ, setSelectedRFQ] = useState<any | null>(null);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading requests...</div>;

  const matchVendor = async (reqId: string) => {
    try {
      await matchVendorToRFQ(reqId);
      toast.success("✅ Vendor matched and client notified!");
    } catch (e) {
      toast.error("Failed to match vendor");
    }
  };

  return (
    <div>
      <Topbar title="Client Requests" subtitle="Manage and match sourcing requests" />
      <div className="p-7">
        <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">All Requests ({allRFQs.length})</h3>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Request", "Client", "Process", "Volume", "Date", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold tracking-[.1em] uppercase text-muted-foreground border-b-2 border-border">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allRFQs.map(r => (
                <tr key={r.id} className="hover:bg-accent transition-colors">
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="font-semibold text-[13.5px]">{r.title}</div>
                    {r.attachment_url && <div className="text-[11px] text-primary mt-0.5">📎 1 attachment</div>}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{(r as any).client_name}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{r.category}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px] whitespace-nowrap">{r.quantity || "—"}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px] whitespace-nowrap">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3.5 border-b border-border"><StatusPill status={r.status} /></td>
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => setSelectedRFQ(r)}
                        className="px-3 py-1 rounded-sm text-[12px] font-semibold bg-primary text-primary-foreground border-none cursor-pointer hover:bg-iuova-blue-dark transition-all"
                      >
                        View
                      </button>
                      {r.status === "pending" && (
                        <button onClick={() => matchVendor(r.id)} className="px-3 py-1 rounded-sm text-[12px] font-semibold border border-border bg-transparent text-muted-foreground cursor-pointer hover:border-primary hover:text-primary hover:bg-[#EEF2FF] transition-all">Match</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRFQ && (
        <RequestDetailModal 
          rfq={selectedRFQ}
          orders={allOrders.filter(o => o.rfq_id === selectedRFQ.id)}
          onClose={() => setSelectedRFQ(null)}
        />
      )}
    </div>
  );
};

export default AdminRequests;
