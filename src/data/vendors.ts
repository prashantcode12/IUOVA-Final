export interface Vendor {
  id: number;
  name: string;
  emoji: string;
  category: string;
  location: string;
  established: number;
  employees: number;
  area: string;
  rating: number;
  reviewCount: number;
  tags: string[];
  moq: string;
  capacity: string;
  tolerance: string;
  certs: string;
  industries: string;
  description: string;
  processes: string[];
  materials: string[];
  machines: { name: string; brand: string; qty: number; spec: string }[];
  clients: { company: string; initials: string; contact: string; since: string; parts: string; color: string }[];
  reviews: { name: string; company: string; rating: number; date: string; text: string }[];
  verified: boolean;
  featured: boolean;
  elite: boolean;
}

export const vendors: Vendor[] = [
  {
    id: 0, name: "TechPlas Industries", emoji: "🏭",
    category: "Injection Molding", location: "Pune, Maharashtra",
    established: 2003, employees: 280, area: "45,000 sq ft",
    rating: 4.9, reviewCount: 38,
    tags: ["High-Volume", "ISO 9001", "Medical Grade"],
    moq: "500 pcs", capacity: "8,00,000 pcs/month",
    tolerance: "±0.05mm", certs: "ISO 9001:2015, ISO 13485",
    industries: "Consumer Electronics, Medical, White Goods, Automotive",
    description: "One of Pune's premier injection molding specialists with 20+ years of excellence. Known for complex multi-cavity tooling, precision parts, and consistent quality.",
    processes: ["Injection Molding", "Over-molding", "Insert Molding", "Gas-assisted Molding", "2K Molding"],
    materials: ["ABS", "PP", "PC", "PA6", "PA66", "TPE", "TPU", "PC+ABS"],
    machines: [
      { name: "Injection Molding Machine", brand: "Haitian MA5000", qty: 8, spec: "500–5000T clamping" },
      { name: "CMM Machine", brand: "Hexagon Romer", qty: 2, spec: "Precision measurement" },
      { name: "Mold Temperature Controller", brand: "OERLIKON", qty: 12, spec: "Hot runner system" },
      { name: "Robot Arm", brand: "FANUC", qty: 6, spec: "Automated part removal" }
    ],
    clients: [
      { company: "Bajaj Electricals", initials: "BE", contact: "Vijay Mehta, GM Procurement", since: "2015", parts: "Fan motor housings, switch panels", color: "#E63946" },
      { company: "Havells India", initials: "HI", contact: "Rajan Sharma, VP Supply Chain", since: "2017", parts: "Circuit breaker bodies, meter enclosures", color: "#457B9D" },
      { company: "Bosch India", initials: "BI", contact: "Anita Gupta, Supplier Quality", since: "2019", parts: "Power tool components, enclosures", color: "#E76F51" }
    ],
    reviews: [
      { name: "Priya Sharma", company: "Bajaj Electricals", rating: 5, date: "Jan 2026", text: "Exceptional quality and consistent delivery. TechPlas has been our go-to for complex ABS parts for 10 years." },
      { name: "Rohan Desai", company: "Havells India", rating: 5, date: "Dec 2025", text: "Outstanding precision and communication. They meet our IATF quality requirements without any compromise." }
    ],
    verified: true, featured: true, elite: true
  },
  {
    id: 1, name: "PrecisionForm Ltd", emoji: "⚙️",
    category: "Injection Molding", location: "Mumbai, Maharashtra",
    established: 2008, employees: 145, area: "22,000 sq ft",
    rating: 4.8, reviewCount: 24,
    tags: ["Precision", "Quick Turnaround", "Prototyping"],
    moq: "200 pcs", capacity: "3,00,000 pcs/month",
    tolerance: "±0.03mm", certs: "ISO 9001:2015",
    industries: "Consumer Electronics, Medical Devices, Instrumentation",
    description: "Specialized in tight-tolerance precision plastic components with rapid prototyping capabilities.",
    processes: ["Injection Molding", "Insert Molding", "Micro Molding", "Rapid Prototyping"],
    materials: ["ABS", "PC", "POM", "PEEK", "Ultem", "PSU"],
    machines: [
      { name: "Precision IM Machine", brand: "ARBURG 520C", qty: 6, spec: "15–400T clamping" },
      { name: "3D Printer", brand: "Stratasys F900", qty: 2, spec: "FDM Prototyping" }
    ],
    clients: [
      { company: "Siemens India", initials: "SI", contact: "Dev Nair, Procurement Head", since: "2016", parts: "Instrument panels, sensor housings", color: "#2196F3" }
    ],
    reviews: [
      { name: "Amit Verma", company: "Siemens India", rating: 5, date: "Feb 2026", text: "PrecisionForm consistently delivers on tight tolerances. Their PEEK and Ultem parts are flawless." }
    ],
    verified: true, featured: true, elite: false
  },
  {
    id: 2, name: "SheetMetal Masters", emoji: "🔧",
    category: "Sheet Metal Fabrication", location: "Delhi NCR",
    established: 1998, employees: 320, area: "60,000 sq ft",
    rating: 4.7, reviewCount: 41,
    tags: ["Heavy Gauge", "Laser Cutting", "Powder Coating"],
    moq: "100 pcs", capacity: "50,000 assemblies/month",
    tolerance: "±0.1mm", certs: "ISO 9001:2015, CE Marked",
    industries: "Industrial Equipment, HVAC, Electrical Panels, Enclosures",
    description: "India's trusted name in sheet metal fabrication for industrial applications. End-to-end sheet metal solutions at scale.",
    processes: ["Laser Cutting", "CNC Bending", "MIG/TIG Welding", "Powder Coating", "Galvanizing", "Punching"],
    materials: ["CRCA Steel", "SS 304/316", "Aluminum", "Galvanized Steel", "MS Plate"],
    machines: [
      { name: "Fiber Laser Cutter", brand: "TRUMPF TruLaser 5020", qty: 3, spec: "6kW, 3000×1500mm" },
      { name: "CNC Press Brake", brand: "TRUMPF TruBend 7050", qty: 5, spec: "50T, 1600mm" },
      { name: "Powder Coating Booth", brand: "Nordson", qty: 2, spec: "Full automated line" }
    ],
    clients: [
      { company: "Siemens India", initials: "SI", contact: "Rajiv Anand, VP Ops", since: "2012", parts: "Electrical panel enclosures", color: "#2196F3" },
      { company: "ABB India", initials: "AB", contact: "Nilesh Shah, Supply Chain", since: "2014", parts: "Switchgear cabinets", color: "#E63946" }
    ],
    reviews: [
      { name: "Sanjay Kumar", company: "Siemens India", rating: 5, date: "Jan 2026", text: "SMM is our primary sheet metal vendor for 12 years. Exceptional quality on complex enclosures." }
    ],
    verified: true, featured: true, elite: true
  },
  {
    id: 3, name: "CircuitEdge India", emoji: "⚡",
    category: "PCB & Electronics", location: "Bengaluru, Karnataka",
    established: 2011, employees: 180, area: "15,000 sq ft",
    rating: 4.7, reviewCount: 19,
    tags: ["SMT Assembly", "IPC-610", "High-density PCB"],
    moq: "500 pcs", capacity: "2,00,000 PCBs/month",
    tolerance: "IPC Class 3", certs: "ISO 9001, UL, CE, RoHS",
    industries: "Consumer Electronics, IoT, Industrial Controls, Medical",
    description: "South India's leading electronics manufacturing services provider. High-complexity SMT assembly with full traceability.",
    processes: ["SMT Assembly", "Through-hole", "Conformal Coating", "Functional Testing", "Box-build Assembly"],
    materials: ["FR4", "Rogers 4350", "Metal Core PCB", "Flexible PCB"],
    machines: [
      { name: "SMT Placement Machine", brand: "JUKI FX-3R", qty: 4, spec: "0201 components" },
      { name: "Reflow Oven", brand: "Heller 1913 MKIII", qty: 2, spec: "Nitrogen atmosphere" },
      { name: "AOI Machine", brand: "Koh Young Zenith", qty: 2, spec: "3D SPI + AOI" }
    ],
    clients: [
      { company: "Bosch India", initials: "BI", contact: "Kiran Rao, Electronics Head", since: "2018", parts: "IoT control boards", color: "#E76F51" }
    ],
    reviews: [
      { name: "Preethi S", company: "Bosch India", rating: 5, date: "Feb 2026", text: "CircuitEdge delivers spotless IPC Class 3 assemblies consistently." }
    ],
    verified: true, featured: false, elite: false
  },
  {
    id: 4, name: "AlumaCast Precision", emoji: "🥇",
    category: "Die Casting", location: "Rajkot, Gujarat",
    established: 2000, employees: 410, area: "80,000 sq ft",
    rating: 4.6, reviewCount: 33,
    tags: ["Aluminium Die Casting", "High Pressure", "Post Machining"],
    moq: "1000 pcs", capacity: "15,00,000 pcs/month",
    tolerance: "±0.15mm", certs: "ISO 9001, IATF 16949",
    industries: "Automotive, Consumer Electronics, Power Tools, HVAC",
    description: "Gujarat's largest aluminium and zinc die casting facility with integrated post-machining capabilities.",
    processes: ["High Pressure Die Casting", "Gravity Die Casting", "Zinc Die Casting", "CNC Post-machining", "Anodizing"],
    materials: ["ADC12", "A380", "A360", "Zinc ZA-8", "ZA-27"],
    machines: [
      { name: "HPDC Machine", brand: "BÜHLER Carat 75D", qty: 12, spec: "75–800T clamping" },
      { name: "CNC Machining Center", brand: "Mazak VCN-430", qty: 8, spec: "4-axis precision" },
      { name: "Shot Blasting Machine", brand: "WHEELABRATOR", qty: 4, spec: "Automated line" }
    ],
    clients: [
      { company: "Mahindra & Mahindra", initials: "MM", contact: "Deepak Joshi, Supply Chain", since: "2013", parts: "Motor housings, bracket assemblies", color: "#E63946" }
    ],
    reviews: [
      { name: "Rahul Joshi", company: "Mahindra & Mahindra", rating: 5, date: "Jan 2026", text: "ACP is our go-to for complex aluminium castings. Their BÜHLER machines produce flawless parts." }
    ],
    verified: true, featured: false, elite: false
  },
  {
    id: 5, name: "MicroTurn Technologies", emoji: "🎯",
    category: "CNC Machining", location: "Ahmedabad, Gujarat",
    established: 2006, employees: 95, area: "18,000 sq ft",
    rating: 4.5, reviewCount: 15,
    tags: ["5-Axis CNC", "Titanium", "Aerospace Grade"],
    moq: "50 pcs", capacity: "25,000 parts/month",
    tolerance: "±0.01mm", certs: "ISO 9001, AS9100",
    industries: "Aerospace, Defence, Medical, Precision Instruments",
    description: "Precision CNC machining for high-complexity, tight-tolerance components in demanding industries.",
    processes: ["5-Axis CNC Milling", "CNC Turning", "Wire EDM", "Grinding", "Surface Treatment"],
    materials: ["Titanium", "Inconel", "SS 316L", "Aluminium 7075", "Brass"],
    machines: [
      { name: "5-Axis CNC", brand: "DMG MORI DMU 50", qty: 4, spec: "0.001mm precision" },
      { name: "CNC Lathe", brand: "Mazak QTN 250MS", qty: 6, spec: "Live tooling" }
    ],
    clients: [
      { company: "HAL", initials: "HA", contact: "Col. Rajesh Nair", since: "2019", parts: "Turbine components", color: "#2D6A4F" }
    ],
    reviews: [
      { name: "Col. Rajesh Nair", company: "HAL", rating: 5, date: "Dec 2025", text: "MicroTurn delivers exceptional quality on our most critical aerospace components." }
    ],
    verified: true, featured: false, elite: false
  },
];

export const categories = [
  "All", "Injection Molding", "Sheet Metal Fabrication", "PCB & Electronics",
  "Die Casting", "CNC Machining", "Plastic Extrusion", "Surface Finishing", "Assembly"
];
