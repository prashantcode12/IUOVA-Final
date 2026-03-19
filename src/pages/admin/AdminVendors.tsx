import Topbar from "@/components/Topbar";
import StatusPill from "@/components/StatusPill";
import { useApp } from "@/context/AppContext";
import { useAdmin } from "@/hooks/useAdmin";

const AdminVendors = () => {
  const { setVendorModal } = useApp();
  const { allVendors, loading, verifyVendor } = useAdmin();

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading vendors...</div>;

  return (
    <div>
      <Topbar title="All Vendors" subtitle="Manage vendor profiles and verification" />
      <div className="p-7">
        <div className="bg-card rounded-lg border border-border shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">Vendor Directory ({allVendors.length})</h3>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Vendor", "Category", "Location", "Rating", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold tracking-[.1em] uppercase text-muted-foreground border-b-2 border-border">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allVendors.map(v => (
                <tr key={v.id} className="hover:bg-accent transition-colors">
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-base">🏭</div>
                      <div>
                        <div className="font-semibold text-[13.5px]">{v.name}</div>
                        {v.elite && <span className="text-[10px] bg-[#FFF7E6] text-iuova-gold px-1.5 py-0.5 rounded">🏆 Elite</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{v.category}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">{v.location}</td>
                  <td className="px-4 py-3.5 border-b border-border text-[13.5px]">
                    <span className="text-iuova-gold text-[12px]">{"★".repeat(Math.floor(v.rating || 5))}</span> {v.rating || 5.0}
                  </td>
                  <td className="px-4 py-3.5 border-b border-border"><StatusPill status={v.verified ? "matched" : "pending"} /></td>
                  <td className="px-4 py-3.5 border-b border-border">
                    <div className="flex gap-1.5">
                      <button onClick={() => setVendorModal(v as any)} className="px-3 py-1 rounded-sm text-[12px] font-semibold border border-border bg-transparent text-muted-foreground cursor-pointer hover:border-primary hover:text-primary hover:bg-[#EEF2FF] transition-all">View</button>
                      <button 
                        onClick={() => verifyVendor(v.id, !v.verified)}
                        className="px-3 py-1 rounded-sm text-[12px] font-semibold border border-border bg-transparent text-muted-foreground cursor-pointer hover:border-primary hover:text-primary hover:bg-[#EEF2FF] transition-all"
                      >
                        {v.verified ? "Unverify" : "Verify"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminVendors;
