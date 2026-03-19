export interface SourcingRequest {
  id: number;
  title: string;
  client: string;
  process: string;
  material: string;
  volume: string;
  timeline: string;
  date: string;
  status: "pending" | "matched" | "review" | "closed";
  details: string;
  matchedVendors: number[];
  files?: string[];
}

export const initialRequests: SourcingRequest[] = [
  {
    id: 0, title: "Fan Motor Housing – ABS Injection Molding",
    client: "Havells India", process: "Injection Molding", material: "ABS",
    volume: "10,000–50,000 pcs/year", timeline: "Short-term (1–3 months)",
    date: "Feb 20, 2026", status: "matched",
    details: "Need high-quality ABS injection molded fan motor housing. Surface finish: SPI-A2 polish. Color: RAL 9003 white. Tolerances: ±0.05mm on critical dimensions.",
    matchedVendors: [0, 1], files: ["Fan_Motor_Housing_Drawing_v3.pdf", "Material_Spec_ABS_HI.xlsx"]
  },
  {
    id: 1, title: "Electrical Panel Enclosure – Sheet Metal",
    client: "Siemens India", process: "Sheet Metal Fabrication", material: "CRCA 1.2mm",
    volume: "1,000–10,000 pcs/year", timeline: "Immediate (within 2 weeks)",
    date: "Feb 18, 2026", status: "pending",
    details: "Custom electrical panel enclosure in CRCA 1.2mm sheet. Powder coated RAL 7035. IP54 rated with gaskets.",
    matchedVendors: [], files: ["Panel_Assembly_DWG.pdf"]
  },
  {
    id: 2, title: "IoT Sensor Module PCB Assembly",
    client: "Bosch India", process: "PCB Assembly", material: "FR4",
    volume: "50,000–2,00,000 pcs/year", timeline: "Medium-term (3–6 months)",
    date: "Feb 15, 2026", status: "review",
    details: "6-layer PCB assembly with BGA, 0201 passives. IPC Class 2 minimum. Conformal coating required.",
    matchedVendors: [3], files: ["IoT_Sensor_BOM.xlsx", "PCB_Gerber_Files.zip"]
  },
  {
    id: 3, title: "Aluminium Heat Sink – Die Casting",
    client: "Crompton Greaves", process: "Die Casting", material: "ADC12 Aluminium",
    volume: "50,000–2,00,000 pcs/year", timeline: "Short-term (1–3 months)",
    date: "Feb 12, 2026", status: "pending",
    details: "Finned aluminium heat sink for LED driver. Weight: ~120g. Post-machined mounting surface. Anodized finish.",
    matchedVendors: []
  },
];
