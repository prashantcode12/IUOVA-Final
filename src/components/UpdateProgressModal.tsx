import React, { useState } from "react";
import { X } from "lucide-react";

interface UpdateProgressModalProps {
  order: {
    id: string;
    title: string;
    progress: number;
    stage: string;
  };
  onClose: () => void;
  onSubmit: (orderId: string, progress: number, stage: string) => Promise<void>;
}

const STAGE_MAP: Record<string, number> = {
  "Pending": 5,
  "Design": 20,
  "Tooling": 40,
  "Production": 65,
  "Inspection": 80,
  "Shipping": 95,
  "Completed": 100
};

const STAGES = Object.keys(STAGE_MAP);

const UpdateProgressModal: React.FC<UpdateProgressModalProps> = ({ order, onClose, onSubmit }) => {
  const [progress, setProgress] = useState(order.progress || 5);
  const [stage, setStage] = useState(order.stage || "Pending");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStageClick = (s: string) => {
    setStage(s);
    setProgress(STAGE_MAP[s]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(order.id, progress, stage);
      onClose();
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 text-foreground">
      <div className="bg-card w-full max-w-md rounded-xl border border-border shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-accent/30">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Update Production Timeline</h3>
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{order.title}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-7">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase tracking-[.15em] text-muted-foreground">Production Stage</label>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-primary/20">Live Syncing</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {STAGES.map((s) => {
                const isSelected = stage === s;
                const isPast = STAGES.indexOf(s) < STAGES.indexOf(stage);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStageClick(s)}
                    className={`px-3 py-2.5 rounded-lg text-[13px] font-bold border transition-all text-left flex items-center justify-between ${
                      isSelected 
                        ? "bg-primary border-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]" 
                        : isPast
                        ? "bg-iuova-green/5 border-iuova-green/30 text-iuova-green"
                        : "bg-background border-border text-foreground hover:border-primary/50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                       {isSelected ? "📍" : isPast ? "✓" : "○"} {s}
                    </span>
                    {isSelected && <span className="text-[10px] animate-pulse">●</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-accent/20 p-5 rounded-xl border border-border/50 space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <label className="text-[10px] font-black uppercase tracking-[.15em] text-muted-foreground block mb-0.5">Current Progress</label>
                <div className="text-[13px] font-bold text-foreground">Timeline Completion</div>
              </div>
              <div className="text-right">
                <span className="text-[32px] font-black text-primary leading-none tabular-nums">{progress}%</span>
              </div>
            </div>
            
            <div className="relative pt-1">
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="1"
                value={progress}
                onChange={(e) => setProgress(parseInt(e.target.value))}
                className="w-full h-2 bg-accent rounded-full appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[9px] font-black text-muted-foreground/60 px-1 mt-2.5 uppercase tracking-widest">
                <span>Kickoff</span>
                <span>Active</span>
                <span>Delivered</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-lg border border-border bg-transparent text-[13px] font-bold text-foreground hover:bg-accent transition-colors"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground text-[13px] font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 active:scale-95"
            >
              {isSubmitting ? "Syncing..." : "Update Supabase"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProgressModal;
