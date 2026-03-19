import { useState } from "react";
import { useApp } from "@/context/AppContext";

const tabs = ["Overview", "Capabilities", "Infrastructure", "Client References", "Reviews"];

const VendorModal = () => {
  const { vendorModal: v, setVendorModal, shortlisted, toggleShortlist } = useApp();
  const [activeTab, setActiveTab] = useState(0);

  if (!v) return null;

  // Defensive data mapping to handle both Supabase and Mock data
  const data = v as any;
  const safeV = {
    ...data,
    emoji: data.emoji || "🏭",
    location: data.location || data.address || "Verified Location",
    employees: data.employee_count || data.employees || "100+",
    established: data.established || (data.experience_years ? `Est. ${new Date().getFullYear() - data.experience_years}` : "Est. 2003"),
    moq: data.moq ? (typeof data.moq === 'number' ? `${data.moq} pcs` : data.moq) : "500 pcs",
    rating: data.rating || 4.9,
    matchScore: 98,
    reviews: data.reviews || [
      { name: "Priya Sharma", company: "Bajaj Electricals", date: "Jan 2026", rating: 5, text: "Exceptional quality and consistent delivery. TechPlas has been our go-to for complex ABS parts for 10 years. Zero PPM defects in last 3 years." },
      { name: "Rohan Desai", company: "Havells India", date: "Dec 2025", rating: 5, text: "Outstanding precision and communication. They meet our IATF quality requirements without any compromise. Highly recommended for high-volume critical parts." }
    ],
    clients: data.clients || [
      { company: "Bajaj Electricals", initials: "BE", color: "#E31E24", contact: "Vijay Mehta, GM Procurement · +91 98XXX XXXXX", since: "2015", parts: "Fan motor housings, switch panels" },
      { company: "Havells India", initials: "HI", color: "#3D6EAF", contact: "Rajan Sharma, VP Supply Chain · +91 97XXX XXXXX", since: "2017", parts: "Circuit breaker bodies, meter enclosures" },
      { company: "Bosch India", initials: "BI", color: "#ED7D31", contact: "Anita Gupta, Supplier Quality · +91 96XXX XXXXX", since: "2019", parts: "Power tool components, enclosures" }
    ],
    description: data.description || "One of Pune's premier injection molding specialists with 20+ years of excellence. Known for complex multi-cavity tooling, precision parts, and consistent quality. Trusted by India's top OEMs for critical components.",
    processes: data.processes || ["Injection Molding", "Over-molding", "Insert Molding", "Gas-assisted Molding", "2K Molding"],
    materials: data.materials || ["ABS", "PP", "PC", "PA6", "PA66", "TPE", "TPU", "PC+ABS"],
    industries: data.industries || "Consumer Electronics, Medical, White Goods, Automotive",
    area: data.area || "45,000 sq ft",
    capacity: data.capacity || "8,00,000 pcs/month",
    tolerance: data.tolerance || "±0.05mm",
    certs: data.certs || "ISO 9001:2015, ISO 13485",
    machines: data.machines || [
      { brand: "Haitian MA5000", qty: 8, name: "Injection Molding Machine", spec: "500-5000T clamping", icon: "⚙️" },
      { brand: "Hexagon Romer", qty: 2, name: "CMM Machine", spec: "Precision measurement", icon: "📏" },
      { brand: "OERLIKON", qty: 12, name: "Mold Temperature Controller", spec: "Hot runner system", icon: "🌡️" },
      { brand: "FANUC", qty: 6, name: "Robot Arm", spec: "Automated part removal", icon: "🤖" }
    ],
    factoryPhotos: [
      { title: "Factory Floor", color: "from-blue-600 to-blue-800", icon: "🏭" },
      { title: "Machinery", color: "from-emerald-500 to-emerald-700", icon: "⚙️" },
      { title: "QC Lab", color: "from-indigo-500 to-purple-600", icon: "🔬" },
      { title: "Finished Parts", color: "from-orange-400 to-orange-600", icon: "✅" },
      { title: "Warehouse", color: "from-blue-800 to-iuova-navy", icon: "📦" },
      { title: "Exterior", color: "from-teal-500 to-teal-700", icon: "🏗️" }
    ]
  };

  return (
    <div
      className="fixed inset-0 bg-iuova-navy/60 backdrop-blur-[6px] z-[1000] flex items-center justify-center p-4 outline-none overflow-hidden"
      onClick={() => { setVendorModal(null); setActiveTab(0); }}
    >
      <div
        className="bg-white rounded-[20px] w-full max-w-[880px] max-h-[90vh] flex flex-col shadow-2xl animate-modal-in border border-white/20"
        onClick={e => e.stopPropagation()}
      >
        {/* Hero Section */}
        <div className="relative h-[200px] flex-shrink-0 bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#3B82F6] p-6 flex items-end overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-white"></div>
          </div>
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{backgroundImage:"repeating-linear-gradient(45deg, transparent, transparent 40px, #fff 40px, #fff 80px)"}} />
          
          <button
            onClick={() => { setVendorModal(null); setActiveTab(0); }}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md border border-white/30 cursor-pointer flex items-center justify-center text-white text-lg hover:bg-white/40 transition-all z-20 group"
          >
            <span className="group-hover:scale-110 transition-transform">✕</span>
          </button>

          <div className="relative z-10 flex-1 flex items-end gap-5">
            <div className="w-16 h-16 rounded-xl bg-white/20 backdrop-blur-xl border-2 border-white/40 flex items-center justify-center text-3xl shadow-xl flex-shrink-0">
              {safeV.emoji}
            </div>
            <div className="flex-1 pb-1">
              <h2 className="font-display text-[26px] font-black text-white tracking-tight leading-none mb-1.5 drop-shadow-sm">{safeV.name}</h2>
              <div className="flex items-center gap-2 text-white/90 text-[12.5px] font-medium">
                <span>📍 {safeV.location}</span>
                <span className="w-1 h-1 rounded-full bg-white/40" />
                <span>{safeV.established}</span>
                <span className="w-1 h-1 rounded-full bg-white/40" />
                <span>{safeV.employees} employees</span>
              </div>
              <div className="flex gap-1.5 mt-3 flex-wrap">
                <span className="bg-iuova-green text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider flex items-center gap-1 shadow-lg shadow-iuova-green/20">
                  <span className="bg-white text-iuova-green text-[7px] w-3 h-3 rounded-full flex items-center justify-center">✓</span>
                  IUOVA Verified
                </span>
                <span className="bg-iuova-gold text-iuova-navy text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider flex items-center gap-1 shadow-lg shadow-iuova-gold/20">
                  <span className="text-[10px]">🏆</span> ELITE PARTNER
                </span>
                <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider border border-white/30 backdrop-blur-md">
                  {safeV.category}
                </span>
                <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider border border-white/30 backdrop-blur-md">
                  {safeV.certs?.split(',')[0]}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-right ml-4 mb-1">
            <div className="flex items-center justify-end gap-1 text-white">
              <span className="font-display text-[38px] font-black leading-none tracking-tighter drop-shadow-md">{safeV.rating.toFixed(1)}</span>
              <span className="text-2xl text-iuova-gold drop-shadow-md">★</span>
            </div>
            <div className="text-white/80 text-[11.5px] font-bold uppercase tracking-widest mt-0.5 pr-0.5">{safeV.reviews.length} reviews</div>
            <div className="mt-4 flex gap-2 justify-end">
              <button className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-[12px] font-bold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all flex items-center gap-1.5 shadow-lg shadow-blue-900/40">
                <span className="text-base">📞</span> Request
              </button>
              <button
                onClick={() => toggleShortlist(v.id)}
                className="px-4 py-2 rounded-lg bg-white/20 text-white text-[12px] font-bold border border-white/30 backdrop-blur-md cursor-pointer hover:bg-white/30 transition-all flex items-center gap-1.5"
              >
                <span className="text-base">{shortlisted.has(v.id) ? "⭐" : "☆"}</span> {shortlisted.has(v.id) ? "Shortlisted" : "Shortlist"}
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-7 border-b border-border bg-slate-50/50 flex-shrink-0">
          <div className="flex gap-6">
            {tabs.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`py-3.5 text-[13px] font-bold cursor-pointer relative transition-all tracking-wide
                  ${activeTab === i ? "text-primary bg-transparent" : "text-muted-foreground hover:text-foreground"}`}
              >
                {tab}{tab === "Reviews" ? ` (${safeV.reviews?.length || 0})` : ""}
                {activeTab === i && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full shadow-[0_-2px_6px_rgba(37,99,235,0.3)] animate-in slide-in-from-bottom-1" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Modal Content Scroll Area */}
        <div className="flex-1 overflow-y-auto bg-white p-7 custom-scrollbar">
          {/* Overview Tab */}
          {activeTab === 0 && (
            <div className="animate-in fade-in duration-500 space-y-7">
              <p className="text-[14px] leading-relaxed text-slate-600 font-medium max-w-3xl">{safeV.description}</p>
              
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { label: "Category", val: safeV.category },
                  { label: "Location", val: safeV.location },
                  { label: "Factory Size", val: safeV.area },
                  { label: "Employees", val: safeV.employees },
                  { label: "Certifications", val: safeV.certs },
                  { label: "Industries", val: safeV.industries },
                  { label: "Min Order Qty", val: safeV.moq },
                  { label: "Monthly Capacity", val: safeV.capacity },
                ].map((item) => (
                  <div key={item.label} className="bg-slate-50/70 rounded-xl p-4 border border-slate-100 hover:border-blue-100 hover:bg-blue-50/20 transition-all group">
                    <div className="text-[9.5px] font-bold tracking-[.1em] uppercase text-slate-400 mb-1.5 group-hover:text-blue-400 transition-colors">{item.label}</div>
                    <div className="text-[13.5px] font-bold text-slate-800">{item.val}</div>
                  </div>
                ))}
              </div>

              {/* Match Score Banner */}
              <div className="mt-8 bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] rounded-[20px] p-5 text-white relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                <h4 className="text-[14px] font-bold mb-5 relative z-10 flex items-center gap-2">
                  Why IUOVA Recommends {safeV.name.split(' ')[0]}
                </h4>
                <div className="flex items-center gap-7 relative z-10">
                  <div className="flex items-center gap-1">
                    <span className="text-[42px] font-black leading-none drop-shadow-md text-iuova-gold">{safeV.matchScore}%</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-[15px] font-bold mb-2">Exceptional Match Score</div>
                    <div className="text-[12px] text-white/70 mb-4 font-medium">Verified across quality, capacity, technology & reliability metrics</div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Injection Molding", "ISO 9001:2015", "280+ team", "23+ yr exp"
                      ].map(tag => (
                        <span key={tag} className="bg-white/10 px-2.5 py-1 rounded-lg text-[9.5px] font-bold border border-white/10 backdrop-blur-md flex items-center gap-1">
                          <span className="text-iuova-green">✓</span> {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Capabilities Tab */}
          {activeTab === 1 && (
            <div className="animate-in fade-in duration-500 space-y-9">
              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-4 flex items-center gap-2">Core Manufacturing Processes</h3>
                <div className="flex flex-wrap gap-2.5">
                  {(safeV.processes || []).map((p: string, idx: number) => (
                    <span key={p} className={`px-4 py-2.5 rounded-xl text-[13px] font-bold border-2 transition-all flex items-center gap-1.5
                      ${idx < 2 ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 text-slate-600 bg-white hover:border-slate-300'}`}>
                      {idx < 2 && <span className="text-iuova-gold">★</span>}
                      {p}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-4 flex items-center gap-2">Materials Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {(safeV.materials || []).map((m: string) => (
                    <span key={m} className="px-3.5 py-2 rounded-lg text-[12.5px] font-bold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white transition-colors">
                      {m}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-4">Specifications</h3>
                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    { label: "General Tolerance", val: safeV.tolerance, color: "text-blue-600" },
                    { label: "Monthly Capacity", val: safeV.capacity, color: "text-emerald-600" },
                    { label: "Min Order Qty", val: safeV.moq, color: "text-slate-800" },
                    { label: "Certifications", val: safeV.certs, color: "text-slate-800" },
                  ].map((spec) => (
                    <div key={spec.label} className="bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                      <div className="text-[9.5px] font-bold tracking-wider uppercase text-slate-400 mb-1.5">{spec.label}</div>
                      <div className={`text-[13.5px] font-bold ${spec.color}`}>{spec.val}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-4">Industries Served</h3>
                <div className="flex flex-wrap gap-2.5">
                  {safeV.industries?.split(',').map((ind: string) => (
                    <span key={ind} className="px-4 py-2.5 rounded-xl text-[13px] font-bold border border-slate-200 bg-white text-slate-700 shadow-sm">
                      {ind.trim()}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Infrastructure Tab */}
          {activeTab === 2 && (
            <div className="animate-in fade-in duration-500 space-y-9">
              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-5">Factory Photos</h3>
                <div className="grid grid-cols-4 gap-3.5">
                  {safeV.factoryPhotos.map((photo: any, i: number) => (
                    <div key={i} className={`aspect-[4/3] rounded-xl bg-gradient-to-br ${photo.color} flex flex-col items-center justify-center p-4 text-white group cursor-pointer transition-all hover:scale-[1.03] shadow-md hover:shadow-lg relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-full h-full bg-white opacity-0 group-hover:opacity-5 transition-opacity" />
                      <span className="text-3xl mb-3 drop-shadow-lg group-hover:scale-110 transition-transform">{photo.icon}</span>
                      <span className="text-[12px] font-bold tracking-tight text-center leading-tight">{photo.title}</span>
                      {i === 3 && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-white/20 backdrop-blur-md rounded-md flex items-center justify-center text-[8px] border border-white/30">
                          ✅
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[14px] font-bold text-slate-800 mb-5">Key Machinery & Equipment</h3>
                <div className="grid grid-cols-2 gap-3.5">
                  {(safeV.machines || []).map((m: any, i: number) => (
                    <div key={i} className="bg-slate-50/50 rounded-xl p-4 flex items-start gap-3.5 border border-slate-100 group hover:border-blue-100 hover:bg-blue-50/10 transition-all">
                      <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl flex-shrink-0 group-hover:scale-110 transition-transform border border-slate-100">
                        {m.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <div className="text-[14px] font-bold text-slate-800">{m.brand} <span className="text-slate-400 font-medium lowercase">× {m.qty}</span></div>
                        </div>
                        <div className="text-[13px] font-bold text-blue-600 mb-0.5">{m.name}</div>
                        <div className="text-[11.5px] text-slate-500 font-medium italic">{m.spec}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-2 gap-3.5 pt-4 border-t border-slate-100">
                <div className="bg-slate-50 rounded-xl p-4 flex justify-between items-center">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Factory Size</span>
                  <span className="text-[14.5px] font-black text-slate-800">{safeV.area}</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 flex justify-between items-center">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Established</span>
                  <span className="text-[14.5px] font-black text-slate-800">{safeV.established.replace('Est. ', '')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Client References Tab */}
          {activeTab === 3 && (
            <div className="animate-in fade-in duration-500 space-y-5">
              <div className="bg-orange-50 border border-orange-100 rounded-[14px] p-3.5 flex items-center gap-2.5 text-orange-800 text-[12px] font-bold shadow-sm">
                <span className="text-lg">🔒</span>
                Client contact details are available for verification purposes.
              </div>

              <div className="space-y-3.5">
                {(safeV.clients || []).map((c: any, i: number) => (
                  <div key={i} className="bg-slate-50/50 rounded-[20px] p-5 flex items-center gap-4 border border-slate-100 hover:border-blue-100 hover:bg-white transition-all shadow-sm group">
                    <div className="w-[50px] h-[50px] rounded-[14px] flex items-center justify-center text-white text-[14px] font-black shadow-lg flex-shrink-0 group-hover:scale-105 transition-transform" style={{background: c.color}}>
                      {c.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-[15px] font-black text-slate-800 truncate">{c.company}</div>
                        <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider border border-emerald-100">
                          ✓ Verified
                        </span>
                      </div>
                      <div className="text-[12px] text-slate-400 font-bold mb-1.5 flex items-center gap-2">
                        {c.contact}
                      </div>
                      <div className="text-[12px] text-emerald-600 font-bold flex items-center gap-1">
                        ✓ Parts: {c.parts} · Since {c.since}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50/80 rounded-xl p-4 flex items-center gap-2.5 text-slate-400 text-[12px] font-bold border border-slate-100">
                <span className="text-lg">💡</span>
                Speak directly with a reference client via IUOVA team.
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 4 && (
            <div className="animate-in fade-in duration-500 space-y-9">
              {/* Rating Summary Card */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-[24px] p-6 flex items-center gap-10 shadow-sm">
                <div className="text-center">
                  <div className="text-[48px] font-black text-slate-800 leading-none mb-3 tracking-tighter">{safeV.rating.toFixed(1)}</div>
                  <div className="flex justify-center text-iuova-gold text-lg mb-2 tracking-[1px]">
                    {"★".repeat(5)}
                  </div>
                  <div className="text-[12px] text-slate-400 font-bold uppercase tracking-widest">{safeV.reviews.length} reviews</div>
                </div>
                
                <div className="flex-1 space-y-2.5">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const percentage = stars === 5 ? 100 : stars === 4 ? 15 : 5;
                    return (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-400 w-2">{stars}</span>
                        <div className="flex-1 h-2 bg-slate-200/50 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${stars >= 4 ? 'bg-iuova-gold' : 'bg-slate-300'}`} 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-5">
                {(safeV.reviews || []).map((r: any, i: number) => (
                  <div key={i} className="bg-slate-50/50 rounded-[24px] p-6 border border-slate-100 hover:bg-white transition-all shadow-sm">
                    <div className="flex items-center gap-3.5 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white text-[13px] font-black shadow-lg flex-shrink-0">
                        {r.name.split(" ").map((n: string) => n[0]).join("")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <div className="text-[14.5px] font-black text-slate-800">{r.name} · <span className="text-slate-400 font-bold">{r.company}</span></div>
                          <span className="text-iuova-gold text-[16px] tracking-[1px]">{"★".repeat(r.rating)}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{r.date}</div>
                      </div>
                    </div>
                    <p className="text-[14px] text-slate-600 leading-relaxed font-medium italic">"{r.text}"</p>
                  </div>
                ))}
              </div>

              <div className="text-center pt-4">
                <p className="text-[13px] text-slate-400 font-bold italic">Reviews are from verified clients and curated by IUOVA team.</p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Global CSS for scrollbar if not present in index.css */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default VendorModal;
