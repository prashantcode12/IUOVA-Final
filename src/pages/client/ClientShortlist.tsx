import Topbar from "@/components/Topbar";
import VendorCard from "@/components/VendorCard";
import { useApp } from "@/context/AppContext";
import { useClient } from "@/hooks/useClient";

const ClientShortlist = () => {
  const { shortlisted } = useApp();
  const { allVendors, loading } = useClient();
  
  const list = allVendors.filter(v => shortlisted.has(v.id));

  return (
    <div>
      <Topbar title="Shortlisted Vendors" subtitle="Your saved vendor partners" />
      <div className="p-7">
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading vendors...</div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-3 gap-5">
            {list.map(v => <VendorCard key={v.id} vendor={v} />)}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-3.5">⭐</div>
            <h3 className="text-[15px] font-semibold text-foreground mb-1.5">No vendors shortlisted</h3>
            <p className="text-[13px]">Browse vendors and click the star icon to shortlist them.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientShortlist;
