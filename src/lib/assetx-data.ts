export type AssetStatus = "Active" | "Under maintenance" | "Out of service";
export type IssueStatus = "Reported" | "In progress" | "Resolved";
export type Priority = "Low" | "Medium" | "High" | "Critical";

export interface MaintenanceRecord {
  id: string;
  title: string;
  date: string;
  technician: string;
  status: "Completed" | "Scheduled" | "In progress";
  note: string;
}

export interface AssetActivity {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: "scan" | "maintenance" | "issue" | "update";
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  serialNumber: string;
  location: string;
  building: string;
  purchaseDate: string;
  value: string;
  status: AssetStatus;
  warrantyExpiry: string;
  licenseExpiry?: string;
  licenseSeats?: number;
  licenseUsed?: number;
  lastService: string;
  nextService: string;
  assignedTo: string;
  description: string;
  maintenance: MaintenanceRecord[];
}

export interface Issue {
  id: string;
  assetId: string;
  title: string;
  category: string;
  priority: Priority;
  status: IssueStatus;
  description: string;
  reportedBy: string;
  reportedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  type: "maintenance" | "warranty" | "issue" | "system";
  read: boolean;
}

export const initialAssets: Asset[] = [
  {
    id: "AST-241",
    name: "Epson EB-X06 Projector",
    category: "AV Equipment",
    serialNumber: "EPX06-24-00981",
    location: "Room 204",
    building: "Academic Block A",
    purchaseDate: "18 Aug 2024",
    value: "₹48,500",
    status: "Active",
    warrantyExpiry: "18 Aug 2027",
    lastService: "12 Sep 2026",
    nextService: "12 Dec 2026",
    assignedTo: "Department of Computer Science",
    description: "3LCD projector used for lectures, seminars, and departmental presentations.",
    maintenance: [
      { id: "M-101", title: "Lens cleaning & lamp inspection", date: "12 Sep 2026", technician: "Campus AV Services", status: "Completed", note: "Image calibration completed. Lamp life is within normal range." },
      { id: "M-102", title: "Quarterly preventive service", date: "12 Dec 2026", technician: "Campus AV Services", status: "Scheduled", note: "Inspect filters, lens assembly, and ceiling mount." },
    ],
  },
  {
    id: "AST-187",
    name: "HP LaserJet Pro MFP",
    category: "IT Equipment",
    serialNumber: "HPM428-23-44182",
    location: "Faculty Office 3",
    building: "Administration Block",
    purchaseDate: "04 Mar 2023",
    value: "₹32,900",
    status: "Under maintenance",
    warrantyExpiry: "04 Mar 2027",
    lastService: "28 Nov 2026",
    nextService: "04 Dec 2026",
    assignedTo: "Office of the Registrar",
    description: "Network multifunction printer serving faculty and administrative staff.",
    maintenance: [
      { id: "M-201", title: "Paper feed assembly repair", date: "28 Nov 2026", technician: "PrintCare Solutions", status: "In progress", note: "Replacement rollers ordered. Device remains with the service team." },
      { id: "M-202", title: "Toner and roller replacement", date: "06 Jun 2026", technician: "PrintCare Solutions", status: "Completed", note: "Replaced toner cartridge and cleaned paper path." },
    ],
  },
  {
    id: "AST-093",
    name: "Dell Latitude 5440",
    category: "IT Equipment",
    serialNumber: "DL5440-25-73819",
    location: "Innovation Lab",
    building: "Technology Centre",
    purchaseDate: "22 Jan 2025",
    value: "₹78,450",
    status: "Active",
    warrantyExpiry: "22 Jan 2028",
    lastService: "19 Oct 2026",
    nextService: "19 Jan 2027",
    assignedTo: "Dr. Meera Nair",
    description: "Faculty laptop configured for research, development, and hybrid teaching.",
    maintenance: [
      { id: "M-301", title: "Battery health check", date: "19 Oct 2026", technician: "IT Support Cell", status: "Completed", note: "Battery health at 91%. Firmware and drivers updated." },
    ],
  },
  {
    id: "AST-316",
    name: "Daikin 1.5T Inverter AC",
    category: "Facility",
    serialNumber: "DKINV-24-61207",
    location: "Server Room",
    building: "Technology Centre",
    purchaseDate: "11 Jul 2024",
    value: "₹43,200",
    status: "Out of service",
    warrantyExpiry: "11 Jul 2029",
    lastService: "30 Nov 2026",
    nextService: "02 Dec 2026",
    assignedTo: "Infrastructure & Facilities",
    description: "Dedicated cooling unit for the department network and server equipment.",
    maintenance: [
      { id: "M-401", title: "Cooling fault diagnosis", date: "30 Nov 2026", technician: "CoolPoint Engineering", status: "In progress", note: "Compressor relay fault identified. Replacement scheduled." },
      { id: "M-402", title: "Filter and coil service", date: "14 Aug 2026", technician: "CoolPoint Engineering", status: "Completed", note: "Deep cleaned indoor coil and replaced air filter." },
    ],
  },
  {
    id: "AST-402",
    name: "MATLAB Campus License",
    category: "Software",
    serialNumber: "ML-CAMPUS-2026-118",
    location: "All Engineering Labs",
    building: "Institution-wide",
    purchaseDate: "01 Mar 2026",
    value: "₹2,85,000",
    status: "Active",
    warrantyExpiry: "28 Feb 2027",
    licenseExpiry: "28 Feb 2027",
    licenseSeats: 250,
    licenseUsed: 184,
    lastService: "15 Nov 2026",
    nextService: "01 Feb 2027",
    assignedTo: "IT License Administrator",
    description: "Campus-wide MATLAB and Simulink subscription for academic and research use.",
    maintenance: [
      { id: "M-501", title: "License usage audit", date: "15 Nov 2026", technician: "IT License Administrator", status: "Completed", note: "184 active allocations verified across 8 departments." },
    ],
  },
  {
    id: "AST-128",
    name: "Rigol DS1054Z Oscilloscope",
    category: "Lab Equipment",
    serialNumber: "RG1054-22-90214",
    location: "Electronics Lab 2",
    building: "Academic Block B",
    purchaseDate: "09 Sep 2022",
    value: "₹36,750",
    status: "Active",
    warrantyExpiry: "09 Sep 2027",
    lastService: "02 Oct 2026",
    nextService: "02 Apr 2027",
    assignedTo: "Department of Electronics",
    description: "Four-channel digital oscilloscope for circuits and embedded systems laboratories.",
    maintenance: [
      { id: "M-601", title: "Annual calibration", date: "02 Oct 2026", technician: "Precision Instruments Lab", status: "Completed", note: "All channels calibrated. Calibration certificate uploaded." },
    ],
  },
];

export const initialIssues: Issue[] = [
  { id: "CMP-1048", assetId: "AST-316", title: "Cooling not maintaining temperature", category: "Performance", priority: "Critical", status: "In progress", description: "Server room temperature rises above 27°C after 20 minutes of operation.", reportedBy: "Arjun Menon", reportedAt: "Today, 09:42" },
  { id: "CMP-1046", assetId: "AST-187", title: "Repeated paper jams", category: "Hardware", priority: "High", status: "In progress", description: "Paper jams at the rear tray after every three to four pages.", reportedBy: "Nisha Thomas", reportedAt: "Yesterday, 15:18" },
  { id: "CMP-1042", assetId: "AST-241", title: "Remote control unresponsive", category: "Accessory", priority: "Low", status: "Resolved", description: "Projector remote did not respond during a guest lecture.", reportedBy: "Rahul Das", reportedAt: "28 Nov, 11:05" },
  { id: "CMP-1039", assetId: "AST-128", title: "Channel 2 probe intermittent", category: "Calibration", priority: "Medium", status: "Reported", description: "Signal drops when the probe connector is moved slightly.", reportedBy: "Ananya Iyer", reportedAt: "27 Nov, 16:30" },
];

export const recentActivities: AssetActivity[] = [
  { id: "AC-1", title: "AST-241 scanned in Room 204", detail: "Asset details viewed by Inventory Team", time: "12 min ago", type: "scan" },
  { id: "AC-2", title: "Maintenance started on HP LaserJet", detail: "Assigned to PrintCare Solutions", time: "1 hr ago", type: "maintenance" },
  { id: "AC-3", title: "Critical issue reported", detail: "Server Room cooling unit · CMP-1048", time: "2 hrs ago", type: "issue" },
  { id: "AC-4", title: "License usage audit completed", detail: "MATLAB Campus License · 184 seats active", time: "Yesterday", type: "update" },
];

export const initialNotifications: AppNotification[] = [
  { id: "N-1", title: "Critical complaint assigned", body: "Server Room cooling issue is now with CoolPoint Engineering.", time: "8 min ago", type: "issue", read: false },
  { id: "N-2", title: "Maintenance due tomorrow", body: "Quarterly service for Epson EB-X06 in Room 204.", time: "1 hr ago", type: "maintenance", read: false },
  { id: "N-3", title: "License renewal window opens", body: "MATLAB Campus License expires on 28 Feb 2027.", time: "Today, 08:30", type: "warranty", read: false },
  { id: "N-4", title: "Repair completed", body: "Projector remote issue CMP-1042 has been resolved.", time: "28 Nov", type: "issue", read: true },
  { id: "N-5", title: "Weekly asset report ready", body: "Your institution asset summary for 24–30 Nov is available.", time: "27 Nov", type: "system", read: true },
];

export const categories = ["All", "IT Equipment", "AV Equipment", "Lab Equipment", "Facility", "Software"];

export function formatWarrantyDays(date: string) {
  const now = new Date("2026-12-02T00:00:00Z").getTime();
  const expiry = new Date(date).getTime();
  return Math.ceil((expiry - now) / 86400000);
}
