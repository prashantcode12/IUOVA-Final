import React from "react";
import { Vendor } from "@/data/vendors";
import { SupabaseVendor } from "@/hooks/useVendor";
import { useApp } from "@/context/AppContext";

interface VendorCardProps {
  vendor: Vendor | SupabaseVendor;
}

const VendorCard: React.FC<VendorCardProps> = ({ vendor }) => {
  const { setVendorModal, setCurrentPage, shortlisted, toggleShortlist } = useApp();

  const v = vendor as any;
  const displayData = {
    emoji: v.emoji || "🏭",
    location: v.location || v.address || "Verified Location",
    tags: v.tags && v.tags.length > 0 ? v.tags : ["Verified", "Premium"],
    reviewCount: v.reviewCount || 2,
    moq: v.moq ? `${v.moq} pcs` : "500 pcs",
    employees: v.employee_count || v.employees || "100",
    experience: v.experience_years ? `${v.experience_years}yr` : "15yr"
  };

  return (
    <div
      onClick={() => {
        setCurrentPage("vendors");
        setVendorModal(vendor);
      }}
      className="bg-card rounded-lg border border-border shadow-card overflow-hidden cursor-pointer transition-all hover:-translate-y-[3px] hover:shadow-elevated hover:border-primary/30"
    >
      {/* Header */}
      <div className="h-[130px] relative overflow-hidden bg-gradient-to-br from-iuova-navy to-primary flex items-center justify-center">
        <div className="absolute inset-0 opacity-[0.12] text-[80px] flex items-center justify-center">🏭</div>
        {vendor.verified && (
          <span className="absolute top-2.5 right-2.5 bg-iuova-green text-primary-foreground text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-[.04em]">
            ✓ Verified
          </span>
        )}
        <span className="absolute top-2.5 left-2.5 bg-white/15 backdrop-blur-lg text-primary-foreground text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-[.04em]">
          {vendor.category}
        </span>
        <div className="w-[54px] h-[54px] rounded-xl bg-white/15 backdrop-blur-lg border-2 border-white/25 flex items-center justify-center text-2xl relative z-[1]">
          {displayData.emoji}
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4 relative">
        <div 
          onClick={(e) => {
            e.stopPropagation();
            toggleShortlist(v.id);
          }}
          className="absolute top-4 right-4 text-lg cursor-pointer transition-transform active:scale-125"
        >
          {shortlisted.has(v.id) ? "⭐" : "☆"}
        </div>
        <div className="text-sm font-semibold text-foreground mb-0.5">{vendor.name}</div>
        <div className="text-[12px] text-muted-foreground flex items-center gap-1 mb-3">
          📍 {displayData.location}
        </div>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {displayData.tags.slice(0, 3).map((tag: string) => (
            <span key={tag} className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-mid text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 mb-3">
          <span className="text-iuova-gold text-[13px] tracking-wider">{"★".repeat(Math.floor(vendor.rating))}</span>
          <span className="font-display text-sm font-bold text-foreground">{vendor.rating}</span>
          <span className="text-[12px] text-muted-foreground">({displayData.reviewCount} reviews)</span>
        </div>
        <div className="flex gap-3 pt-3.5 border-t border-border">
          <div className="flex-1 text-center">
            <div className="text-sm font-semibold text-foreground">{displayData.experience}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-[.06em] mt-0.5">Experience</div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-sm font-semibold text-foreground">{displayData.employees}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-[.06em] mt-0.5">Employees</div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-sm font-semibold text-foreground">{displayData.moq}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-[.06em] mt-0.5">Min Order</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorCard;
