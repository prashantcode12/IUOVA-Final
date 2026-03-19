import { useState } from "react";
import Topbar from "@/components/Topbar";
import { useApp } from "@/context/AppContext";
import { useClient } from "@/hooks/useClient";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

const ClientNewRequest = () => {
  const { setCurrentPage } = useApp();
  const { dbUserId } = useClient();
  const [form, setForm] = useState({
    part: "", process: "", material: "", volume: "", location: "",
    timeline: "", price: "", quality: "", details: "", notes: ""
  });
  const [file, setFile] = useState<File | null>(null);

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const submit = async () => {
    if (!form.part || !form.process) {
      toast.warning("Please fill in Part Name and Process");
      return;
    }

    if (!dbUserId) {
      toast.error("Connecting to server... Please try again in a moment.");
      return;
    }
    
    try {
      const { error } = await supabase
        .from('rfq')
        .insert({
          user_id: dbUserId,
          title: form.part,
          description: form.details,
          category: form.process,
          material: form.material,
          quantity: form.volume,
          timeline: form.timeline,
          target_price: form.price,
          attachment_url: file ? file.name : null,
          status: 'pending'
        });

      if (error) throw error;

      toast.success("🚀 Request submitted! IUOVA will respond within 24–48 hrs.");
      setCurrentPage("requests");
    } catch (err: any) {
      console.error("Error creating RFQ:", err);
      toast.error("Failed to submit request: " + err.message);
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-sm border-[1.5px] border-border text-[13.5px] bg-accent outline-none focus:border-primary focus:bg-card transition-colors text-foreground";

  return (
    <div>
      <Topbar title="Post a Sourcing Request" subtitle="IUOVA will match you with the right vendor" />
      <div className="p-7">
        <div className="bg-card rounded-lg border border-border shadow-card p-6 mb-5">
          <h3 className="text-[15px] font-semibold mb-1.5">🎯 Describe Your Requirements</h3>
          <p className="text-[13px] text-muted-foreground mb-5">Our team will review your request and match you with the best verified vendor within 24–48 hours.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Part / Component Name *</label>
              <input value={form.part} onChange={e => update("part", e.target.value)} className={inputClass} placeholder="e.g. Plastic housing for fan motor" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Manufacturing Process *</label>
              <select value={form.process} onChange={e => update("process", e.target.value)} className={inputClass}>
                <option value="">Select process…</option>
                {["Injection Molding", "Sheet Metal Fabrication", "Die Casting", "CNC Machining", "PCB Assembly", "Plastic Extrusion", "Surface Finishing", "Assembly & Packaging"].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Material</label>
              <input value={form.material} onChange={e => update("material", e.target.value)} className={inputClass} placeholder="e.g. ABS, PP, Aluminium" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Annual Volume *</label>
              <select value={form.volume} onChange={e => update("volume", e.target.value)} className={inputClass}>
                <option value="">Select volume…</option>
                {["< 1,000 pcs/year", "1,000–10,000 pcs/year", "10,000–50,000 pcs/year", "50,000–2,00,000 pcs/year", "2,00,000+ pcs/year"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Timeline *</label>
              <select value={form.timeline} onChange={e => update("timeline", e.target.value)} className={inputClass}>
                <option value="">Select urgency…</option>
                {["Immediate (within 2 weeks)", "Short-term (1–3 months)", "Medium-term (3–6 months)", "Long-term planning"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Target Unit Price (₹)</label>
              <input value={form.price} onChange={e => update("price", e.target.value)} className={inputClass} placeholder="e.g. ₹45–60 per piece" />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Detailed Requirements</label>
              <textarea value={form.details} onChange={e => update("details", e.target.value)} className={`${inputClass} min-h-[100px] resize-y`} placeholder="Describe your part specifications, tolerances, surface finish requirements…" />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5 mt-2">
              <label className="text-[11.5px] font-semibold text-muted-foreground uppercase tracking-[.04em]">Attach Drawings / 3D CAD (.pdf, .step, .zip)</label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center bg-accent/30 hover:bg-accent transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files?.[0] || null)} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.step,.stp,.zip,.rar"
                />
                <div className="text-3xl mb-2 text-muted-foreground">📎</div>
                {file ? (
                  <div className="text-[13px] font-bold text-primary">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</div>
                ) : (
                  <>
                    <div className="text-[13px] font-semibold text-foreground">Click to upload or drag and drop</div>
                    <div className="text-[11.5px] text-muted-foreground mt-1">Maximum file size: 50MB</div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-6 flex gap-3 items-center">
            <button onClick={submit} className="px-5 py-2.5 rounded-sm bg-primary text-primary-foreground text-[13px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all hover:-translate-y-px hover:shadow-elevated">
              🚀 Submit Request to IUOVA
            </button>
            <button onClick={() => setCurrentPage("home")} className="px-4 py-2 rounded-sm bg-transparent text-muted-foreground text-[13px] font-semibold border border-border cursor-pointer hover:border-primary hover:text-primary hover:bg-[#EEF2FF] transition-all">
              Cancel
            </button>
            <span className="text-[12px] text-muted-foreground ml-auto flex items-center gap-1.5">⏱ IUOVA responds within 24–48 hrs</span>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-gradient-to-br from-iuova-navy to-primary rounded-lg p-6 text-primary-foreground">
          <h3 className="font-semibold text-[15px] mb-1.5">🤝 How IUOVA Sourcing Works</h3>
          <p className="text-primary-foreground/60 text-[13px] mb-5">Our team personally reviews every request and handpicks vendors from our verified network.</p>
          <div className="grid grid-cols-4 gap-5">
            {[
              { icon: "📝", title: "1. Post Request", sub: "Describe your needs in detail" },
              { icon: "🔍", title: "2. IUOVA Reviews", sub: "Expert team analyzes requirements" },
              { icon: "🎯", title: "3. Vendor Match", sub: "2–3 curated vendors selected" },
              { icon: "🤝", title: "4. Connect", sub: "Introductions made by IUOVA" },
            ].map(step => (
              <div key={step.title} className="text-center">
                <div className="text-3xl mb-2">{step.icon}</div>
                <div className="text-[13.5px] font-semibold">{step.title}</div>
                <div className="text-[12px] text-primary-foreground/65 mt-1">{step.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientNewRequest;
