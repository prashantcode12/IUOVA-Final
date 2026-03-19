import { useState, useRef } from "react";
import Topbar from "@/components/Topbar";
import { useVendor, SupabaseVendor } from "@/hooks/useVendor";
import { toast } from "sonner";
import EditProfileModal from "@/components/EditProfileModal";
import { Globe, Mail, Phone, MapPin, Award, Camera, ShieldCheck, Factory, MoreVertical, Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";

const VendorProfile = () => {
  const { vendorProfile, loading, updateVendorProfile } = useVendor();
  const { setCurrentPage } = useApp();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = async (updates: Partial<SupabaseVendor>) => {
    try {
      await updateVendorProfile(updates);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // For now, we'll just show a success message as we'd need a storage bucket for real uploads
      // But we can simulate adding it to the list
      toast.success(`Photo "${file.name}" ready for upload (Simulated)`);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading profile...</div>;

  const establishedYear = vendorProfile?.created_at ? new Date(vendorProfile.created_at).getFullYear() : 2024;

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Topbar title="Company Profile" subtitle="Manage your IUOVA vendor profile" />
      
      <div className="p-7 max-w-7xl mx-auto space-y-7">
        {/* TOP PROFILE CARD */}
        <div className="bg-gradient-to-br from-iuova-navy to-iuova-blue rounded-2xl p-8 text-primary-foreground shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-white/10 transition-colors"></div>
          
          <div className="relative flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="w-24 h-24 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-4xl shadow-inner">
              🏭
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <h1 className="font-display text-4xl font-black tracking-tight">{vendorProfile?.name || "Company Name"}</h1>
                <div className="flex justify-center gap-2">
                  <span className="bg-iuova-green/20 backdrop-blur-md text-iuova-green text-[11px] font-bold px-3 py-1 rounded-full border border-iuova-green/30 flex items-center gap-1.5 uppercase tracking-wide">
                    <ShieldCheck size={12} /> Verified
                  </span>
                  <span className="bg-iuova-gold/20 backdrop-blur-md text-iuova-gold text-[11px] font-bold px-3 py-1 rounded-full border border-iuova-gold/30 flex items-center gap-1.5 uppercase tracking-wide">
                    🏆 Elite Partner
                  </span>
                </div>
              </div>
              
              <p className="text-primary-foreground/75 text-lg mt-2 font-medium">
                {vendorProfile?.category} · Established {establishedYear}
              </p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-5 mt-6 text-[13px] font-bold">
                {vendorProfile?.website && <a href={vendorProfile.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-white hover:text-iuova-gold transition-colors"><Globe size={16} /> Website</a>}
                {vendorProfile?.email && <div className="flex items-center gap-2 text-white/90"><Mail size={16} /> {vendorProfile.email}</div>}
                {vendorProfile?.phone && <div className="flex items-center gap-2 text-white/90"><Phone size={16} /> {vendorProfile.phone}</div>}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10 text-center min-w-[120px] shadow-xl">
              <div className="font-display text-4xl font-black text-white">{vendorProfile?.rating ? `${vendorProfile.rating}` : "5.0"}</div>
              <div className="text-iuova-gold text-sm mt-1">★★★★★</div>
              <div className="text-white/60 text-[10px] uppercase font-black tracking-widest mt-2 px-2 py-0.5 rounded-full bg-black/20">Global Rating</div>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          
          {/* LEFT COLUMN: COMPANY INFO */}
          <div className="lg:col-span-2 space-y-7">
            
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-slate-50/80">
                <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <Factory size={18} className="text-primary" /> Company Information
                </h3>
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-4 py-2 rounded-lg text-[12px] font-bold border border-border bg-white text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center gap-2 shadow-sm"
                >
                  ✏️ Edit Profile
                </button>
              </div>
              <div className="p-8 space-y-8">
                {vendorProfile?.description && (
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-3">About the Company</div>
                    <p className="text-sm leading-relaxed text-muted-foreground font-medium">{vendorProfile.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    ["Company Name", vendorProfile?.name, <Factory size={14}/>],
                    ["Category", vendorProfile?.category, <ShieldCheck size={14}/>],
                    ["Location", vendorProfile?.address || "Global HQ", <MapPin size={14}/>],
                    ["Website", vendorProfile?.website || "N/A", <Globe size={14}/>],
                  ].map(([label, val, icon]) => (
                    <div key={label.toString()} className="space-y-1.5">
                      <div className="text-[10px] font-black text-muted-foreground uppercase flex items-center gap-1.5 tracking-wider">
                        {icon} {label}
                      </div>
                      <div className="text-[14px] font-bold text-foreground bg-slate-50 border border-slate-100 p-3 rounded-lg">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* MANUFACTURING CAPABILITIES (REDESIGNED) */}
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-border bg-slate-50/80">
                <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  ⚙️ Manufacturing Capabilities
                </h3>
              </div>
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-4">Processes & Methods</div>
                    <div className="flex flex-wrap gap-2">
                      {["Injection Molding", "Over-molding", "Insert Molding", "2K Molding"].map(p => (
                        <span key={p} className="px-3 py-2 rounded-full text-[12px] font-bold bg-primary/5 text-primary border border-primary/20">{p}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-4">Available Materials</div>
                    <div className="flex flex-wrap gap-2">
                      {["ABS", "PC", "TPU", "PC+ABS"].map(m => (
                        <span key={m} className="px-3 py-2 rounded-full text-[12px] font-bold bg-slate-100 text-slate-600 border border-slate-200">{m}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {vendorProfile?.machinery && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-6">
                    <div className="text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                      🏭 Machinery & Capacity
                    </div>
                    <p className="text-xs font-medium text-slate-500 whitespace-pre-line leading-relaxed">{vendorProfile.machinery}</p>
                  </div>
                )}
              </div>
            </section>

            {/* FACTORY PHOTOS */}
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-slate-50/80">
                <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <Camera size={18} className="text-primary" /> Factory Photos
                </h3>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-black text-primary hover:underline uppercase tracking-wide"
                >
                  Upload More
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="aspect-video bg-slate-100 rounded-xl border border-border shadow-sm group relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                      <img src={`https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&auto=format&fit=crop`} alt="Factory" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ))}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-video bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all"
                  >
                    <Plus size={20} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Add Photo</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: CERTS & STATUS */}
          <div className="space-y-7 relative lg:h-fit lg:sticky lg:top-7 z-10">
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mb-7">
              <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-slate-50/80">
                <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <Award size={18} className="text-iuova-gold" /> Certifications
                </h3>
                <button 
                  onClick={() => setCurrentPage("certifications")}
                  className="text-[10px] font-black text-primary uppercase tracking-wide"
                >
                  View All
                </button>
              </div>
              <div className="p-6 space-y-4">
                {(vendorProfile?.certifications || [
                  { name: "ISO 9001:2015", status: "Active", issued: "2023" },
                  { name: "IATF 16949", status: "Critical", issued: "2022" },
                  { name: "ISO 14001", status: "Active", issued: "2024" }
                ]).map((c, i) => (
                  <div key={i} className="bg-accent/40 border border-border p-4 rounded-xl flex items-center justify-between group hover:border-primary/30 transition-all">
                    <div>
                      <div className="text-[13px] font-bold text-foreground">{c.name}</div>
                      <div className="text-[10px] text-muted-foreground font-bold mt-1 uppercase tracking-tight">
                        Issued: {c.issued} · Status: <span className={c.status === 'Active' ? 'text-iuova-green' : 'text-iuova-red'}>{c.status}</span>
                      </div>
                    </div>
                    <ShieldCheck size={18} className={c.status === 'Active' ? 'text-iuova-green/40' : 'text-slate-300'} />
                  </div>
                ))}
              </div>
              <div className="p-6 pt-0">
                <button className="w-full py-3 rounded-xl bg-slate-50 border border-slate-100 text-[12px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all">
                  Request UI Verification
                </button>
              </div>
            </section>

            {/* QUICK STATS */}
            <section className="bg-iuova-navy rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
               <div className="absolute bottom-0 right-0 opacity-10 transform translate-x-4 translate-y-4">
                  <Award size={120} />
               </div>
               <h4 className="text-[11px] font-black uppercase tracking-[.2em] text-white/40 mb-4">Partner Status</h4>
               <div className="space-y-4">
                 <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-white/60">Response Time</span>
                    <span className="text-lg font-black text-iuova-gold">~4 Hours</span>
                 </div>
                 <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-white/60">Success Rate</span>
                    <span className="text-lg font-black text-iuova-green">98.5%</span>
                 </div>
                 <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-white/60">QC Grade</span>
                    <span className="text-lg font-black text-white">A+</span>
                 </div>
               </div>
            </section>
          </div>

        </div>
      </div>

      {isEditModalOpen && (
        <EditProfileModal 
          profile={vendorProfile!} 
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleSaveProfile}
        />
      )}
    </div>
  );
};

export default VendorProfile;
