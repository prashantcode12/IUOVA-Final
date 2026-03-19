import Topbar from "@/components/Topbar";
import { toast } from "sonner";

const ClientContact = () => (
  <div>
    <Topbar title="Contact IUOVA Team" subtitle="Your dedicated sourcing partners" />
    <div className="p-7">
      <div className="bg-card rounded-lg border border-border shadow-card p-6">
        <h3 className="text-[15px] font-semibold mb-1.5">📞 Your IUOVA Account Team</h3>
        <p className="text-[13px] text-muted-foreground mb-5">Direct contacts for your sourcing needs at Havells India.</p>
        <div className="grid grid-cols-3 gap-5 mb-5">
          {[
            { icon: "👨‍💼", name: "Vatsal Kothari", role: "Founder & Lead", email: "vatsal@iuova.com" },
            { icon: "👩‍🔬", name: "Vallari Sharma", role: "Senior Designer", email: "vallari@iuova.com" },
            { icon: "👨‍🔧", name: "Anirudha Patil", role: "Vendor Relations", email: "anirudha@iuova.com" },
          ].map(person => (
            <div key={person.name} className="bg-accent rounded-sm p-6 text-center">
              <div className="text-4xl mb-2">{person.icon}</div>
              <div className="font-semibold">{person.name}</div>
              <div className="text-[13px] text-muted-foreground mt-1">{person.role}</div>
              <div className="text-[12px] text-primary font-semibold mt-2">{person.email}</div>
            </div>
          ))}
        </div>
        <div className="bg-gradient-to-r from-[#EEF2FF] to-accent rounded-sm p-4 flex items-center gap-3 mb-5">
          <span className="text-2xl">⚡</span>
          <div>
            <div className="font-semibold text-sm">Response Time: Within 4 Business Hours</div>
            <div className="text-[12px] text-muted-foreground">Mon–Sat, 9am–7pm IST</div>
          </div>
        </div>
        <button onClick={() => toast.success("✉️ Message sent! IUOVA team will respond within 4 hours.")} className="px-5 py-2.5 rounded-sm bg-primary text-primary-foreground text-[13px] font-semibold border-none cursor-pointer hover:bg-iuova-blue-dark transition-all">
          Send Message to Team
        </button>
      </div>
    </div>
  </div>
);

export default ClientContact;
