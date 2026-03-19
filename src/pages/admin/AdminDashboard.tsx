import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import StatusPill from "@/components/StatusPill";
import { useApp } from "@/context/AppContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useState } from "react";
import RequestDetailModal from "@/components/RequestDetailModal";

const AdminDashboard = () => {
  const { setCurrentPage, setVendorModal } = useApp();
  const { allVendors, allRFQs, allOrders, clients, loading } = useAdmin();
  const [selectedRFQ, setSelectedRFQ] = useState<any | null>(null);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading dashboard...</div>;

  const pendingRequests = allRFQs.filter(r => r.status === "pending");
  const successfulMatches = allRFQs.filter(r => r.status === "matched").length;
  const verifiedVendors = allVendors.filter(v => v.verified).length;

  return (
    <div>
      <Topbar
        title="Admin Dashboard"
        subtitle="Vendor Platform Operations"
        actions={
          <button onClick={() => setCurrentPage("onboard")} className="px-4 py-2 rounded-sm bg-iuova-gold text-iuova-navy text-[13px] font-semibold border-none cursor-pointer hover:brightness-105 transition-all">
            + Onboard Vendor
          </button>
        }
      />
      <div className="p-7">
        <div className="grid grid-cols-4 gap-4 mb-7">
          <StatCard label="Total Vendors" value={allVendors.length} sub={`${verifiedVendors} verified`} color="blue" />
          <StatCard label="Client Requests" value={allRFQs.length} sub={`${pendingRequests.length} pending`} color="orange" />
          <StatCard label="Successful Matches" value={successfulMatches} sub="All time" color="green" />
          <StatCard label="Active Clients" value={clients.length} sub="Across platforms" color="gold" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Pending Requests */}
          <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold">Pending Client Requests</h3>
              <span className="bg-iuova-orange text-primary-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {pendingRequests.length}
              </span>
            </div>
            <div className="p-3 flex flex-col gap-2">
              {pendingRequests.slice(0, 4).map(r => (
                <div 
                  key={r.id} 
                  onClick={() => setSelectedRFQ(r)}
                  className="flex items-center gap-3 p-3 rounded-sm hover:bg-accent transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#EEF2FF] flex items-center justify-center text-lg flex-shrink-0">📋</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-foreground truncate">{r.title}</div>
                    <div className="text-[12px] text-muted-foreground">{(r as any).client_name} · {new Date(r.created_at).toLocaleDateString()}</div>
                  </div>
                  <StatusPill status={r.status} />
                </div>
              ))}
              {pendingRequests.length === 0 && <div className="p-8 text-center text-muted-foreground text-xs italic">No pending requests</div>}
            </div>
          </div>

          {/* Category Chart */}
          <div className="bg-card rounded-lg border border-border shadow-card p-6">
            <h3 className="text-sm font-semibold mb-4">Vendor Category Distribution</h3>
            <div className="flex items-end gap-2.5 h-[120px]">
              {[
                { label: "Molding", h: 100, color: "bg-primary" },
                { label: "Sheet", h: 70, color: "bg-iuova-green" },
                { label: "PCB", h: 45, color: "bg-iuova-gold" },
                { label: "Casting", h: 55, color: "bg-primary" },
                { label: "CNC", h: 35, color: "bg-iuova-green" },
                { label: "Other", h: 25, color: "bg-iuova-gold" },
              ].map(b => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className={`w-full rounded-t-[5px] ${b.color}`} style={{ height: b.h }} />
                  <div className="text-[10px] text-muted-foreground text-center">{b.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Vendors */}
        <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden mt-5">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">All Vendors</h3>
            <button onClick={() => setCurrentPage("vendors")} className="text-[12px] font-medium text-primary cursor-pointer">View All →</button>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Vendor", "Category", "Location", "Rating", "Status"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold tracking-[.1em] uppercase text-muted-foreground border-b-2 border-border">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allVendors.slice(0, 5).map(v => (
                <tr key={v.id} className="hover:bg-accent transition-colors">
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-base">🏭</div>
                      <div className="font-semibold text-[13.5px]">{v.name}</div>
                      {v.elite && <span className="text-[10px] bg-[#FFF7E6] text-iuova-gold px-1.5 py-0.5 rounded">🏆 Elite</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{v.category}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{v.location}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">
                    <span className="text-iuova-gold text-[12px]">{"★".repeat(Math.floor(v.rating || 5))}</span> {v.rating || 5.0}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="flex items-center gap-2">
                      <StatusPill status={v.verified ? "matched" : "pending"} />
                      <button 
                        onClick={() => setVendorModal(v as any)}
                        className="text-[11px] text-primary hover:underline cursor-pointer ml-auto"
                      >
                        View
                      </button>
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

export default AdminDashboard;
