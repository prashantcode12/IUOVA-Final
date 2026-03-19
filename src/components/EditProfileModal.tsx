import React, { useState } from "react";
import { X, Save, Plus, Trash2 } from "lucide-react";
import { SupabaseVendor } from "@/hooks/useVendor";

interface EditProfileModalProps {
  profile: SupabaseVendor;
  onClose: () => void;
  onSave: (updates: Partial<SupabaseVendor>) => Promise<void>;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ profile, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<SupabaseVendor>>({
    name: profile.name,
    category: profile.category,
    website: profile.website || "",
    email: profile.email || "",
    phone: profile.phone || "",
    address: profile.address || "",
    location: profile.location || "",
    description: profile.description || "",
    machinery: profile.machinery || "",
    qc_equipment: profile.qc_equipment || "",
    certifications: profile.certifications || [],
    photos: profile.photos || []
  });
  const [newCertName, setNewCertName] = useState("");
  const [newCertFile, setNewCertFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCertName.trim()) {
      setFormData(prev => ({
        ...prev,
        certifications: [...(prev.certifications || []), { 
          name: newCertName.trim(), 
          status: "Active", 
          issued: new Date().getFullYear().toString(),
          fileName: newCertFile?.name || null
        }]
      }));
      setNewCertName("");
      setNewCertFile(null);
    }
  };

  const handleRemoveCert = (index: number) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error("Failed to save profile", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-card w-full max-w-2xl max-h-[90vh] rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-accent/40 backdrop-blur-md">
          <div>
            <h3 className="text-xl font-black tracking-tight text-foreground">Company Settings</h3>
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-0.5">Edit Production Profile</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-accent transition-all text-muted-foreground hover:text-foreground active:scale-90"
          >
            <X size={22} />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-7 space-y-10 custom-scrollbar">
          
          {/* BASIC INFORMATION */}
          <section className="space-y-5">
            <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Basic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Company Name</label>
                <input name="name" value={formData.name} onChange={handleChange} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Primary Category</label>
                <input name="category" value={formData.category} onChange={handleChange} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Website</label>
                <input name="website" value={formData.website} onChange={handleChange} placeholder="https://..." className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Public Email</label>
                <input name="email" value={formData.email} onChange={handleChange} placeholder="contact@company.com" className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Contact Number</label>
                <input name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 ..." className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Operating Location (City, State)</label>
                <input name="location" value={formData.location} onChange={handleChange} placeholder="e.g. Pune, Maharashtra" className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Full Office Address</label>
                <input name="address" value={formData.address} onChange={handleChange} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
              </div>
            </div>
          </section>

          {/* DETAILED INFO */}
          <section className="space-y-5">
            <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Manufacturing & QC
            </h4>
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Company Description / Intro</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[13px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none transition-all" placeholder="Specialized in high-precision molding..." />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Machinery & Capacity</label>
                  <textarea name="machinery" value={formData.machinery} onChange={handleChange} rows={4} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[12px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none transition-all" placeholder="25x Injection Molding Machines (50T - 500T)..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">QC & Testing Equipment</label>
                  <textarea name="qc_equipment" value={formData.qc_equipment} onChange={handleChange} rows={4} className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-[12px] font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none transition-all" placeholder="CMM, Profile Projector, Spectrometer..." />
                </div>
              </div>
            </div>
          </section>

          {/* CERTIFICATIONS */}
          <section className="space-y-5">
            <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Quality Certifications
            </h4>
            
            {/* Inline Add Certificate */}
            <div className="flex gap-2.5 items-end bg-accent/20 p-4 rounded-2xl border border-dashed border-border mb-4">
              <div className="flex-1 space-y-1.5">
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest ml-1">Certificate Name</label>
                <input 
                  value={newCertName} 
                  onChange={(e) => setNewCertName(e.target.value)}
                  placeholder="e.g. ISO 9001:2015"
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-[12px] font-bold focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div className="w-[200px] flex flex-col justify-end">
                <div className="relative overflow-hidden w-full bg-background border border-border hover:border-primary/50 transition-colors rounded-lg flex items-center h-[38px] px-3 cursor-pointer">
                  <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => setNewCertFile(e.target.files?.[0] || null)}
                    accept=".pdf,.jpg,.png"
                  />
                  <div className="text-[11px] font-bold text-muted-foreground truncate flex items-center gap-2">
                    <span className="text-sm">📎</span> {newCertFile ? newCertFile.name : "Attach Document"}
                  </div>
                </div>
              </div>
              <button 
                type="button" 
                onClick={handleAddCert}
                className="bg-primary text-primary-foreground text-[11px] font-black px-4 py-2.5 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 whitespace-nowrap active:scale-95 shadow-lg shadow-primary/20 h-[38px]"
              >
                <Plus size={14} /> ADD CERT
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {formData.certifications?.map((c, i) => (
                <div key={i} className="flex items-center justify-between bg-accent/30 border border-border p-4 rounded-xl group hover:border-primary/30 transition-all hover:bg-accent/40">
                  <div>
                    <div className="text-[13px] font-black text-foreground flex items-center gap-2">
                       {c.name} {c.fileName && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-sm">📎 {c.fileName}</span>}
                    </div>
                    <div className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter mt-0.5">
                      Status: <span className="text-iuova-green">Active</span> · {c.issued}
                    </div>
                  </div>
                  <button type="button" onClick={() => handleRemoveCert(i)} className="p-2 text-muted-foreground hover:text-iuova-red opacity-0 group-hover:opacity-100 transition-all active:scale-90">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {formData.certifications?.length === 0 && <div className="col-span-full text-center py-8 text-[11px] font-black uppercase tracking-widest text-muted-foreground/50 border border-dashed border-border rounded-xl">Securely manage your 24/7 compliance here.</div>}
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-5 border-t border-border bg-background flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-xl border border-border bg-slate-50 text-[13px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all active:scale-95"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 py-3 rounded-xl bg-iuova-navy text-white text-[13px] font-black uppercase tracking-widest hover:opacity-95 transition-all shadow-xl shadow-iuova-navy/20 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            {isSubmitting ? "Syncing with Cloud..." : <><Save size={18} /> Push to Profile</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
