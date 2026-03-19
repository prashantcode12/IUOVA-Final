import { useState } from "react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import VendorCard from "@/components/VendorCard";
import StatusPill from "@/components/StatusPill";
import RequestDetailModal from "@/components/RequestDetailModal";
import { useApp } from "@/context/AppContext";
import { useClient } from "@/hooks/useClient";
import { SupabaseRFQ } from "@/hooks/useVendor";

const ClientHome = () => {
  const { setCurrentPage, user } = useApp();
  const { clientRFQs, clientOrders, stats, featuredVendors, loading } = useClient();
  const [selectedRFQ, setSelectedRFQ] = useState<SupabaseRFQ | null>(null);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading dashboard...</div>;

  return (
    <div>
      <Topbar
        title={`Welcome back, ${user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Client"} 👋`}
        subtitle="IUOVA Vendor Sourcing Platform · Enterprise Solutions"
        actions={
          <button onClick={() => setCurrentPage("new-request")} className="px-4 py-2 rounded-sm bg-primary text-primary-foreground text-[13px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all hover:-translate-y-px hover:shadow-elevated">
            + New Request
          </button>
        }
      />
      <div className="p-7">
        <div className="grid grid-cols-4 gap-4 mb-7">
          <StatCard label="Active Requests" value={stats.activeRequests} sub="Matched by IUOVA" color="blue" onClick={() => setCurrentPage("requests")} />
          <StatCard label="Verified Vendors" value={stats.verifiedVendors} sub="Across 8 categories" color="green" onClick={() => setCurrentPage("vendors")} />
          <StatCard label="Shortlisted" value={stats.shortlisted} sub="Saved vendors" color="gold" onClick={() => setCurrentPage("shortlist")} />
          <StatCard label="Projects Placed" value={stats.projectsPlaced} sub="Via IUOVA network" color="orange" />
        </div>

        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold">🏆 IUOVA Recommended Vendors</h2>
            <p className="text-[13px] text-muted-foreground mt-1">Curated and verified by IUOVA's expert team</p>
          </div>
          <button onClick={() => setCurrentPage("vendors")} className="px-3 py-1.5 rounded-sm text-[12px] font-semibold border border-border bg-transparent text-muted-foreground cursor-pointer hover:border-primary hover:text-primary hover:bg-[#EEF2FF] transition-all">
            View All →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-5 mb-7">
          {featuredVendors.map(v => <VendorCard key={v.id} vendor={v} />)}
          {featuredVendors.length === 0 && (
            <div className="col-span-3 text-center py-8 text-muted-foreground bg-accent/50 rounded-lg">No recommended vendors found in your network.</div>
          )}
        </div>

        <h2 className="text-base font-semibold mb-4">📋 Recent Requests</h2>
        <div className="flex flex-col gap-3">
          {clientRFQs.slice(0, 3).map(r => (
            <div key={r.id} className="bg-card rounded-lg border border-border p-4 flex items-center gap-3.5 shadow-card hover:shadow-elevated transition-shadow group">
              <div className="w-11 h-11 rounded-[10px] bg-[#EEF2FF] flex items-center justify-center text-xl flex-shrink-0">📋</div>
              <div className="flex-1">
                <div className="text-[13.5px] font-semibold text-foreground mb-1">{r.title}</div>
                <div className="text-[12.5px] text-muted-foreground">
                  <span className="text-primary/70 font-medium">Havells India</span> · {r.category || "Manufacturing"} · {new Date(r.created_at).toLocaleDateString()}
                  {r.status === 'matched' && <span className="ml-2 text-iuova-green font-medium italic">✓ Matched with TechPlas, PrecisionForm</span>}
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
            <div className="text-center py-8 text-muted-foreground bg-accent/50 rounded-lg">You haven't posted any requests yet.</div>
          )}
        </div>
      </div>

      {selectedRFQ && (
        <RequestDetailModal 
          rfq={selectedRFQ} 
          orders={clientOrders.filter(o => o.rfq_id === selectedRFQ.id)}
          onClose={() => setSelectedRFQ(null)} 
        />
      )}
    </div>
  );
};

export default ClientHome;
