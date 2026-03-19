import React from "react";

const statusStyles: Record<string, string> = {
  pending: "bg-[#FFF7E6] text-iuova-orange",
  matched: "bg-[#E8FBF5] text-iuova-green",
  review: "bg-[#EEF2FF] text-primary",
  closed: "bg-surface-mid text-muted-foreground",
  awarded: "bg-[#E8FBF5] text-iuova-green",
  active: "bg-[#E8FBF5] text-iuova-green",
  onboarding: "bg-[#FFF7E6] text-iuova-orange",
  inactive: "bg-surface-mid text-muted-foreground",
};

const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-[.05em] uppercase ${statusStyles[status] || statusStyles.closed}`}>
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

export default StatusPill;
