import React, { useState } from "react";
import Topbar from "@/components/Topbar";
import { useVendor, SupabaseVendor } from "@/hooks/useVendor";
import { Award, ShieldCheck, Download, RefreshCw, Plus, ExternalLink, FileText, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import EditProfileModal from "@/components/EditProfileModal";

const VendorCertifications = () => {
  const { vendorProfile, loading, updateVendorProfile } = useVendor();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleSaveProfile = async (updates: Partial<SupabaseVendor>) => {
    try {
      await updateVendorProfile(updates);
      toast.success("Certifications updated successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to update certifications");
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading certifications...</div>;

  const certifications = vendorProfile?.certifications || [];

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Topbar title="Certifications" subtitle="Manage your quality certifications and compliance documents" />
      
      <div className="p-7 max-w-7xl mx-auto space-y-7">
        {/* HEADER SECTION */}
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-white">
            <h3 className="text-[14px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
              <Award size={18} className="text-iuova-gold" /> Active Certifications
            </h3>
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-primary text-white text-[12px] font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
            >
              <Plus size={16} /> Upload New
            </button>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certifications.map((cert: any, index: number) => (
                <div key={index} className="bg-accent/30 border border-border rounded-2xl p-6 transition-all hover:bg-white hover:shadow-xl hover:border-primary/20 group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Award size={80} />
                  </div>
                  
                  <div className="flex items-start gap-4 relative">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                      <Award size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-black text-foreground tracking-tight">{cert.name}</h4>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                          cert.status === 'Active' || cert.status === 'Verified' 
                          ? 'bg-iuova-green/10 border-iuova-green/20 text-iuova-green' 
                          : 'bg-iuova-gold/10 border-iuova-gold/20 text-iuova-gold'
                        }`}>
                          {cert.status || 'Active'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground font-medium mt-1">Quality Management System</p>
                      
                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-white/50 border border-border rounded-xl p-3">
                          <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Issuing Body</div>
                          <div className="text-[13px] font-bold text-foreground truncate">{cert.issuing_body || "Bureau Veritas"}</div>
                        </div>
                        <div className="bg-white/50 border border-border rounded-xl p-3">
                          <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Valid Until</div>
                          <div className="text-[13px] font-bold text-foreground">{cert.valid_until || `Dec ${cert.issued || '2026'}`}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-6">
                        <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-border rounded-lg text-[11px] font-black uppercase tracking-widest text-muted-foreground hover:bg-slate-50 hover:text-primary transition-all active:scale-95 shadow-sm">
                          <FileText size={14} /> View Certificate
                        </button>
                        <button 
                          onClick={() => {
                            toast.success("Renewal process initiated");
                          }}
                          className="flex items-center gap-2 px-4 py-2.5 bg-primary/5 border border-primary/20 rounded-lg text-[11px] font-black uppercase tracking-widest text-primary hover:bg-primary hover:text-white transition-all active:scale-95"
                        >
                          <RefreshCw size={14} /> Renew
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {certifications.length === 0 && (
                <div className="col-span-2 py-20 bg-slate-50 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-muted-foreground mb-4">
                    <Award size={32} />
                  </div>
                  <h4 className="text-lg font-bold text-foreground">No certifications found</h4>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">Upload your ISO, IATF, or other industry certifications to increase your vendor rating.</p>
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    className="mt-6 px-6 py-2.5 bg-primary text-white text-[12px] font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* GUIDANCE BOX */}
        <div className="bg-iuova-navy rounded-2xl p-8 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative flex items-center gap-8">
            <div className="hidden md:flex w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl items-center justify-center text-3xl shadow-inner border border-white/10">
              💡
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-black tracking-tight">Boost Your Visibility</h4>
              <p className="text-white/70 text-sm mt-1 max-w-2xl font-medium leading-relaxed">
                Vendors with verified ISO 9001 and industry-specific certifications receive up to 3x more RFQs from global clients. 
                Ensure your documents are up-to-date to maintain your Elite Partner status.
              </p>
            </div>
            <button className="px-6 py-3 bg-white text-iuova-navy text-[12px] font-black uppercase tracking-widest rounded-xl hover:bg-iuova-gold hover:text-white transition-all whitespace-nowrap shadow-xl">
              Compliance Guide
            </button>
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

export default VendorCertifications;
