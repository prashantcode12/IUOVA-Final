import Topbar from "@/components/Topbar";

const AdminPlaceholder: React.FC<{ title: string; subtitle: string; icon: string; description: string }> = ({ title, subtitle, icon, description }) => (
  <div>
    <Topbar title={title} subtitle={subtitle} />
    <div className="p-7">
      <div className="text-center py-16 text-muted-foreground">
        <div className="text-5xl mb-3.5">{icon}</div>
        <h3 className="text-[15px] font-semibold text-foreground mb-1.5">{title}</h3>
        <p className="text-[13px]">{description}</p>
      </div>
    </div>
  </div>
);

export default AdminPlaceholder;
