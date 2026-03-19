import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  color?: "blue" | "green" | "orange" | "gold";
  onClick?: () => void;
}

const colorMap = {
  blue: "text-primary",
  green: "text-iuova-green",
  orange: "text-iuova-orange",
  gold: "text-iuova-gold",
};

const StatCard: React.FC<StatCardProps> = ({ label, value, sub, color = "blue", onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-card rounded-lg p-6 border border-border shadow-card transition-all ${onClick ? 'cursor-pointer hover:shadow-elevated hover:border-primary/30 active:translate-y-px' : ''}`}
  >
    <div className="text-[11px] font-semibold tracking-[.1em] uppercase text-muted-foreground mb-3">{label}</div>
    <div className={`font-display text-[32px] font-extrabold tracking-tight leading-none ${colorMap[color]}`}>{value}</div>
    <div className="text-[12px] text-muted-foreground mt-2">{sub}</div>
  </div>
);

export default StatCard;
