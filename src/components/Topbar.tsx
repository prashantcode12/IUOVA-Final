import React from "react";

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const Topbar: React.FC<TopbarProps> = ({ title, subtitle, actions }) => (
  <div className="bg-card border-b border-border px-8 h-16 flex items-center gap-4 sticky top-0 z-50">
    <div className="flex-1">
      <h1 className="text-lg font-semibold text-foreground tracking-tight">{title}</h1>
      {subtitle && <p className="text-[12.5px] text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
    {actions}
  </div>
);

export default Topbar;
