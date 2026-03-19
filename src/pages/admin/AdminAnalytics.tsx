import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { useAdmin } from "@/hooks/useAdmin";

const AdminAnalytics = () => {
  const { allRFQs, allVendors, allOrders, loading } = useAdmin();

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading analytics...</div>;

  const matchedCount = allRFQs.filter(r => r.status === 'matched').length;
  const matchRate = allRFQs.length > 0 ? Math.round((matchedCount / allRFQs.length) * 100) : 0;
  
  const totalGMV = allOrders.reduce((acc, o) => {
    const qty = parseInt(o.rfq?.quantity || "0") || 1;
    return acc + (o.amount * qty);
  }, 0);

  const avgRating = allVendors.length > 0 
    ? (allVendors.reduce((acc, v) => acc + (v.rating || 5), 0) / allVendors.length).toFixed(1)
    : "5.0";

  return (
    <div>
      <Topbar title="Platform Analytics" subtitle="Vendor sourcing performance insights" />
      <div className="p-7">
        <div className="grid grid-cols-4 gap-4 mb-7">
          <StatCard label="Match Rate" value={`${matchRate}%`} sub="Requests successfully matched" color="green" />
          <StatCard label="Active Orders" value={allOrders.length} sub="Total facilitated projects" color="blue" />
          <StatCard label="Avg Vendor Rating" value={`${avgRating}★`} sub="Across verified network" color="gold" />
          <StatCard label="Platform GMV" value={`₹${(totalGMV / 10000000).toFixed(2)}Cr`} sub="Sourcing value facilitated" color="orange" />
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Monthly chart */}
          <div className="bg-card rounded-lg border border-border shadow-card p-6">
            <h3 className="text-sm font-semibold mb-4">Platform Growth (2026)</h3>
            <div className="flex items-end gap-2.5 h-[120px]">
              {[
                { label: "Oct", h1: 60, h2: 50 },
                { label: "Nov", h1: 75, h2: 65 },
                { label: "Dec", h1: 55, h2: 48 },
                { label: "Jan", h1: 90, h2: 82 },
                { label: "Feb", h1: 100, h2: 87 },
              ].map(b => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="flex gap-0.5 items-end w-full">
                    <div className="flex-1 bg-primary rounded-t-[5px]" style={{ height: b.h1 }} />
                    <div className="flex-1 bg-iuova-green rounded-t-[5px]" style={{ height: b.h2 }} />
                  </div>
                  <div className="text-[10px] text-muted-foreground">{b.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top vendors */}
          <div className="bg-card rounded-lg border border-border shadow-card p-6">
            <h3 className="text-sm font-semibold mb-4">Top Performing Vendors</h3>
            <div className="flex flex-col gap-2.5">
              {allVendors.filter(v => v.rating && v.rating >= 4.5).slice(0, 4).map((v, i) => (
                <div key={v.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${['bg-primary', 'bg-iuova-green', 'bg-iuova-gold', 'bg-iuova-purple'][i % 4]} flex items-center justify-center text-primary-foreground text-[12px] font-bold flex-shrink-0`}>
                    {v.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold">{v.name}</div>
                    <div className="mt-1 h-1.5 bg-surface-mid rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${['bg-primary', 'bg-iuova-green', 'bg-iuova-gold', 'bg-iuova-purple'][i % 4]}`} style={{ width: `${(v.rating || 5) * 20}%` }} />
                    </div>
                  </div>
                  <div className="text-[13.5px] font-semibold">{v.rating || 5.0}★</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
