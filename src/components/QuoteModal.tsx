import { useState, useRef } from "react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";

export interface QuoteModalProps {
  rfq: {
    id: string;
    title: string;
    client: string;
    category: string;
  };
  onClose: () => void;
  onSubmit: (rfqId: string, amount: number) => Promise<void>;
  initialAmount?: number;
}

const QuoteModal = ({ rfq, onClose, onSubmit, initialAmount }: QuoteModalProps) => {
  const [unitPrice, setUnitPrice] = useState(initialAmount ? String(initialAmount) : "");
  const [leadTime, setLeadTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Volume is now editable
  const [volume, setVolume] = useState("1,000–10,000 pcs/year");
  const [validUntil] = useState("Mar 30, 2026");
  const [notes, setNotes] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileUploaded(true);
      setFileName(file.name);
      toast.success(`File "${file.name}" attached successfully.`);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async () => {
    if (!unitPrice || isNaN(parseFloat(unitPrice))) {
      toast.error("Please enter a valid unit price");
      return;
    }
    
    if (!leadTime) {
      toast.error("Please select a lead time");
      return;
    }
    
    setSubmitting(true);
    try {
      // In a real implementation you would submit all these fields to a quotes table
      // Here we just submit the number amount to the existing acceptRFQ hook
      await onSubmit(rfq.id, parseFloat(unitPrice));
      toast.success("Quotation submitted successfully!");
      onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to submit quote");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-iuova-navy/55 backdrop-blur-[4px] z-[1000] flex items-center justify-center p-5 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-[8px] w-full max-w-[700px] overflow-hidden shadow-elevated animate-modal-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-primary p-6 pb-8 text-primary-foreground">
          <div className="text-[11px] font-semibold tracking-[.06em] uppercase text-primary-foreground/70 mb-2">Submit Quotation</div>
          <h2 className="text-[20px] font-semibold mb-1">{rfq.title}</h2>
          <div className="text-[13px] text-primary-foreground/80">{rfq.client} · {rfq.category}</div>
        </div>

        <div className="p-7">
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 mb-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Unit Price (₹) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-[13.5px]">₹</span>
                <input 
                  value={unitPrice} 
                  onChange={e => setUnitPrice(e.target.value)} 
                  className="w-full pl-7 pr-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors" 
                  placeholder="e.g. 52" 
                  type="number"
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Volume this price applies to *</label>
              <input 
                value={volume} 
                onChange={(e) => setVolume(e.target.value)}
                className="w-full px-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors" 
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Lead Time *</label>
              <select 
                value={leadTime} 
                onChange={e => setLeadTime(e.target.value)} 
                className="w-full px-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors"
              >
                <option value="">Select...</option>
                <option value="1-2 weeks">1-2 weeks</option>
                <option value="3-4 weeks">3-4 weeks</option>
                <option value="4-6 weeks">4-6 weeks</option>
                <option value="2 months+">2 months+</option>
              </select>
            </div>
            
            </div>

          <div className="flex flex-col gap-1.5 mb-6">
            <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Technical Notes & What's Included</label>
            <textarea 
              value={notes} 
              onChange={e => setNotes(e.target.value)} 
              className="w-full px-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors min-h-[80px] resize-y" 
              placeholder="e.g. Price includes tooling amortized over 3 yrs. Standard tolerance ±0.05mm. ABS/PP only." 
            />
          </div>
          
          <div className="flex flex-col gap-1.5 mb-8">
             <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Attach Quote Document (PDF)</label>
             <input 
               type="file" 
               ref={fileInputRef} 
               className="hidden" 
               onChange={handleFileChange}
               accept=".pdf,.xlsx,.xls,.doc,.docx"
             />
             <div 
                onClick={triggerFileUpload}
                className={`w-full p-6 border-2 border-dashed rounded flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${fileUploaded ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary hover:bg-[#EEF2FF]/50 bg-accent/30'}`}
             >
               <span className="text-xl mb-2">{fileUploaded ? '✅' : '📄'}</span>
               <div className="text-[13px] font-medium">{fileUploaded ? fileName || 'Quote_Document_v1.pdf attached' : 'Click to upload quote PDF or Excel'}</div>
             </div>
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
            <button 
              onClick={onClose} 
              className="px-4 py-2 rounded-sm bg-transparent text-foreground text-[13.5px] font-semibold border border-border cursor-pointer hover:bg-accent transition-colors"
              disabled={submitting}
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit} 
              className="px-5 py-2 rounded-sm bg-primary text-primary-foreground text-[13.5px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-colors flex items-center gap-2"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "🚀 Submit to IUOVA"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteModal;
