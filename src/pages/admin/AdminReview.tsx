import Topbar from "@/components/Topbar";
import { useApp } from "@/context/AppContext";
import { useAdmin } from "@/hooks/useAdmin";
import { toast } from "sonner";

const AdminReview = () => {
  const { setVendorModal } = useApp();
  const { allVendors, verifyVendor, loading } = useAdmin();
  const unverifiedVendors = allVendors.filter(v => !v.verified);

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading review queue...</div>;

  const handleVerify = async (id: string) => {
    const { error } = await verifyVendor(id, true);
    if (!error) toast.success("✅ Vendor verified & published");
  };

  return (
    <div>
      <Topbar title="Review Queue" subtitle="Vendors awaiting verification" />
      <div className="p-7 flex flex-col gap-3">
        {unverifiedVendors.map(vendor => (
          <div key={vendor.id} className="bg-card rounded-lg border border-border p-4 flex items-center gap-3.5 shadow-card hover:shadow-elevated transition-shadow">
            <div className="w-11 h-11 rounded-[10px] bg-[#EEF2FF] flex items-center justify-center text-xl flex-shrink-0">🏭</div>
            <div className="flex-1">
              <div className="text-[13.5px] font-semibold text-foreground">{vendor.name}</div>
              <div className="text-[12.5px] text-muted-foreground">{vendor.category} · {vendor.location} · Joined {new Date(vendor.created_at).toLocaleDateString()}</div>
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => handleVerify(vendor.id)} className="px-3 py-1.5 rounded-sm text-[12px] font-semibold bg-[#E8FBF5] text-iuova-green border border-[#B3EDD9] cursor-pointer hover:brightness-95 transition-all">✓ Verify</button>
              <button onClick={() => setVendorModal(vendor as any)} className="px-3 py-1.5 rounded-sm text-[12px] font-semibold border border-border bg-transparent text-muted-foreground cursor-pointer hover:border-primary hover:text-primary transition-all">View Profile</button>
              <button className="px-3 py-1.5 rounded-sm text-[12px] font-semibold bg-[#FFF0F1] text-iuova-red border border-[#FFD6D9] cursor-pointer hover:brightness-95 transition-all">✗ Reject</button>
            </div>
          </div>
        ))}
        {unverifiedVendors.length === 0 && (
          <div className="text-center p-12 bg-accent/20 rounded-lg border border-dashed border-border border-2">
            <div className="text-3xl mb-2">✨</div>
            <p className="text-muted-foreground">Queue is empty! All vendors are currently verified.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReview;
