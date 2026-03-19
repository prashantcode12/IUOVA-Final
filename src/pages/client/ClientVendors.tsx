import { useState } from "react";
import Topbar from "@/components/Topbar";
import VendorCard from "@/components/VendorCard";
import { categories } from "@/data/vendors";
import { useClient } from "@/hooks/useClient";

const ClientVendors = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("");
  const { allVendors, loading } = useClient();

  const filtered = allVendors.filter(v => {
    const vCat = v.category?.toLowerCase() || "";
    const selectedCat = category.toLowerCase();
    
    const matchSearch = !search || v.name.toLowerCase().includes(search.toLowerCase()) || (v.description && v.description.toLowerCase().includes(search.toLowerCase()));
    
    // Fuzzy matching for category to avoid "Sheet Metal" vs "Sheet Metal Fabrication" issues
    const matchCat = category === "All" || vCat.includes(selectedCat) || selectedCat.includes(vCat);
    
    // Check both address and location fields
    const vLoc = (v.location || v.address || "").toLowerCase();
    const matchLoc = !location || vLoc.includes(location.toLowerCase());
    
    return matchSearch && matchCat && matchLoc;
  });

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading marketplace...</div>;

  return (
    <div>
      <Topbar
        title="Vendor Marketplace"
        subtitle="42 verified manufacturing partners across India"
        actions={<span className="bg-[#EEF2FF] text-primary border border-primary/30 text-[11.5px] font-semibold px-3.5 py-1.5 rounded-full tracking-[.04em] uppercase flex items-center gap-1">✓ IUOVA Verified</span>}
      />
      <div className="p-7">
        {/* Search */}
        <div className="bg-card rounded-lg p-5 border border-border mb-6 shadow-card">
          <h3 className="text-sm font-medium text-muted-foreground mb-3.5">🔍 Find Your Manufacturing Partner</h3>
          <div className="flex gap-2.5 flex-wrap">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search vendors, processes, capabilities…"
              className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors text-foreground"
            />
            <select
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="px-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13px] bg-accent text-foreground outline-none cursor-pointer min-w-[150px] focus:border-primary"
            >
              <option value="">All Locations</option>
              {["Mumbai", "Pune", "Delhi NCR", "Bengaluru", "Ahmedabad", "Chennai", "Rajkot"].map(l => <option key={l}>{l}</option>)}
            </select>
            <button className="px-4 py-2 rounded-sm bg-primary text-primary-foreground text-[13px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all">Search</button>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full border-[1.5px] text-[12.5px] font-medium cursor-pointer transition-all
                ${category === cat ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-3 gap-5">
          {filtered.map(v => <VendorCard key={v.id} vendor={v} />)}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-3.5">🔍</div>
            <h3 className="text-[15px] font-semibold mb-1.5">No vendors found</h3>
            <p className="text-[13px]">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientVendors;
