import { useState } from "react";
import Topbar from "@/components/Topbar";
import StatusPill from "@/components/StatusPill";
import RequestDetailModal from "@/components/RequestDetailModal";
import { useApp } from "@/context/AppContext";
import { useClient } from "@/hooks/useClient";
import { SupabaseRFQ } from "@/hooks/useVendor";

const ClientRequests = () => {
  const { setCurrentPage } = useApp();
  const { clientRFQs, clientOrders, loading } = useClient();
  const [selectedRFQ, setSelectedRFQ] = useState<SupabaseRFQ | null>(null);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading requests...</div>;

  return (
    <div>
      <Topbar
        title="My Requests"
        subtitle="Track all your sourcing requests"
        actions={
          <button onClick={() => setCurrentPage("new-request")} className="px-4 py-2 rounded-sm bg-primary text-primary-foreground text-[13px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all">
            + New Request
          </button>
        }
      />
      <div className="p-7">
        <div className="flex flex-col gap-3">
          {clientRFQs.map(r => (
            <div key={r.id} className="bg-card rounded-lg border border-border p-4 flex items-center gap-3.5 shadow-card hover:shadow-elevated transition-shadow group">
              <div className="w-11 h-11 rounded-[10px] bg-[#EEF2FF] flex items-center justify-center text-xl flex-shrink-0">📋</div>
              <div className="flex-1">
                <div className="text-[13.5px] font-semibold text-foreground mb-1">{r.title}</div>
                <div className="text-[12.5px] text-muted-foreground">
                  {r.material || "General"} · {r.category || "Manufacturing"} · {new Date(r.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={r.status} />
                <button 
                  onClick={() => setSelectedRFQ(r)}
                  className="px-3 py-1 rounded text-[11px] font-bold border border-border hover:bg-accent transition-colors opacity-0 group-hover:opacity-100"
                >
                  View
                </button>
              </div>
            </div>
          ))}
          {clientRFQs.length === 0 && (
            <div className="text-center py-12 bg-card rounded-lg border border-dashed border-border">
              <div className="text-3xl mb-2">📋</div>
              <p className="text-muted-foreground">You haven't posted any sourcing requests yet.</p>
              <button onClick={() => setCurrentPage("new-request")} className="mt-4 text-primary font-semibold hover:underline"> Post your first request →</button>
            </div>
          )}
        </div>
      </div>

      {selectedRFQ && (
        <RequestDetailModal 
          rfq={clientRFQs.find(r => r.id === selectedRFQ.id) || selectedRFQ} 
          orders={clientOrders.filter(o => o.rfq_id === selectedRFQ.id)}
          onClose={() => setSelectedRFQ(null)} 
        />
      )}
    </div>
  );
};

export default ClientRequests;
