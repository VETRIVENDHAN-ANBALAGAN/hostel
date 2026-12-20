import { UserRole } from './roles';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  roles: UserRole[]; // Supports multi-role assignment
  activeRole: UserRole;
  department: string;
  linkedStudentId?: string;
}

// ---------- Module A: Student & Hostel Information ----------
export interface StudentRecord {
  id: string;
  studentId: string;
  name: string;
  department: string;
  yearOfStudy: number; // 1 = first year (restricted from daily outing)
  semester: number;
  email: string;
  phone: string;
  hostelName: string;
  block: string;
  roomNumber: string;
  bedNumber: string;
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
  parentName: string;
  parentRelation: string;
  parentPhone: string;
  parentEmail: string;
  homeCity: string;
  admissionDate: string;
  status: 'Active' | 'On Leave' | 'Checked Out';
}

// ---------- Module B: Room & Accommodation ----------
export interface AllocationHistoryEntry {
  id: string;
  studentName: string;
  studentId: string;
  bedNumber: string;
  fromDate: string;
  toDate?: string;
  note: string;
}

export interface RoomRecord {
  id: string;
  hostelName: string;
  block: string;
  floor: number;
  roomNumber: string;
  roomType: 'Standard 4-Bed' | 'Twin Sharing' | 'Single Occupancy' | 'Guest Suite';
  capacity: number;
  occupants: { studentId: string; name: string; bedNumber: string; yearOfStudy: number }[];
  status: 'Available' | 'Occupied' | 'Full' | 'Maintenance' | 'Guest Reserved';
  isGuestRoom?: boolean;
  amenities: string[];
  allocationHistory: AllocationHistoryEntry[];
}

// ---------- Module C: Gatepass & Student Movement ----------
export type GatepassType = 'Home Outpass' | 'Daily Outing';
export type GatepassStatus = 'Pending' | 'Approved' | 'Rejected' | 'Checked Out' | 'Returned';

export interface GatepassRecord {
  id: string;
  passCode: string;
  studentId: string;
  studentName: string;
  yearOfStudy: number;
  blockRoom: string;
  type: GatepassType;
  reason: string;
  destination: string;
  requestedAt: string;
  fromDate: string;
  toDate: string;
  status: GatepassStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  exitTime?: string;
  exitRecordedBy?: string;
  returnTime?: string;
  returnRecordedBy?: string;
}

// ---------- Module D: Mess & Food Management ----------
export type MealSessionKey = 'coffee' | 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface MealSessionRecord {
  session: MealSessionKey;
  label: string;
  time: string;
  date: string;
  registeredCount: number;
  attendanceCount: number; // Strictly separate from food prepared/served/waste
  foodPreparedKg: number;
  foodServedKg: number;
  foodLeftoversKg: number;
  foodWasteKg: number;
  menuItems: string[];
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  notes?: string;
}

export interface MenuSuggestion {
  id: string;
  submittedBy: string;
  session: MealSessionKey;
  suggestion: string;
  date: string;
  status: 'Under Review' | 'Accepted' | 'Noted';
  votes: number;
}

// ---------- Module E: Visitor & Guest Management ----------
export type VisitorStatus = 'Pre-Registered' | 'Checked In' | 'Checked Out' | 'Cancelled';

export interface VisitorRecord {
  id: string;
  name: string;
  visitorType: 'Parent/Family' | 'Guest Lecturer' | 'Official Visitor' | 'Vendor/Contractor';
  organizationOrRelation: string;
  phone: string;
  referredBy: string; // Staff / professor / management representative
  purpose: string;
  expectedDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  allocatedGuestRoom?: string;
  hostStudentOrDept: string;
  status: VisitorStatus;
}

// ---------- Unified Ticketing System (Module F + Cross-Module) ----------
export type TicketCategory =
  | 'Maintenance'
  | 'Cleaning'
  | 'Laundry'
  | 'Health Assistance'
  | 'Room Issue'
  | 'Facility Issue'
  | 'Other';

export type MaintenanceSubCategory =
  | 'Plumbing'
  | 'Electrical'
  | 'Toilet Maintenance'
  | 'Washing Facilities'
  | 'Cleaning'
  | 'Room Repairs'
  | 'Other Maintenance';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type TicketStatus = 'New' | 'Pending' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';

export interface TicketUpdate {
  id: string;
  author: string;
  role: string;
  message: string;
  timestamp: string;
}

export interface TicketRecord {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  category: TicketCategory;
  subCategory?: MaintenanceSubCategory;
  location: string;
  raisedBy: string;
  raisedByRole: UserRole;
  createdAt: string;
  assignedTo?: string;
  assignedRole?: UserRole;
  priority: TicketPriority;
  status: TicketStatus;
  updates: TicketUpdate[];
  resolutionDetails?: string;
}

// ---------- Module G: Housekeeping & Laundry ----------
export type TaskStatus = 'Pending' | 'Assigned' | 'In Progress' | 'Completed';

export interface HousekeepingTask {
  id: string;
  area: string;
  taskType: 'Room Cleaning' | 'Common Area' | 'Corridor & Stairs' | 'Restroom Sanitization';
  block: string;
  scheduledTime: string;
  assignedStaff: string;
  status: TaskStatus;
  notes?: string;
}

export interface LaundryTask {
  id: string;
  studentName: string;
  studentId: string;
  room: string;
  itemCount: number;
  serviceType: 'Wash & Fold' | 'Wash & Iron' | 'Heavy Linen';
  requestedDate: string;
  assignedStaff: string;
  status: TaskStatus;
  pickupCode: string;
}

// ---------- Module H: Inventory & Purchase Management ----------
export interface StockMovement {
  id: string;
  type: 'Received' | 'Issued' | 'Adjustment';
  quantity: number;
  date: string;
  by: string;
  reference: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Groceries' | 'Cleaning Supplies' | 'Plumbing & Electrical' | 'Linen & Bedding' | 'Medical Basics';
  availableQty: number;
  reorderLevel: number;
  unit: string;
  lastUpdated: string;
  movements: StockMovement[];
}

export type PurchaseStage =
  | 'Requested'
  | 'Under Review'
  | 'Approved'
  | 'Ordered'
  | 'Goods Received'
  | 'Inventory Updated'
  | 'Bill Recorded'
  | 'Payment Completed';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  itemId: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
  vendor: string;
  requestedBy: string;
  requestedDate: string;
  stage: PurchaseStage;
  billNumber?: string;
  paymentStatus: 'Unpaid' | 'Pending' | 'Paid';
  notes?: string;
}

// ---------- Module I: Health & Student Welfare (Restricted) ----------
export interface StudentHealthProfile {
  studentId: string;
  studentName: string;
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  emergencyContact: string;
  lastCheckupDate: string;
}

export interface MedicalIncident {
  id: string;
  studentId: string;
  studentName: string;
  room: string;
  date: string;
  type: 'Health Assistance Request' | 'Clinic Visit' | 'Emergency' | 'Follow-up';
  summary: string;
  confidentialNotes: string; // Strictly visible only to medical_staff
  attendedBy: string;
  status: 'Open' | 'Under Care' | 'Follow-up Required' | 'Resolved';
  followUpDate?: string;
}

// ---------- Module J: Parent & Guardian Communication ----------
export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'General' | 'Outpass Rule' | 'Mess' | 'Emergency' | 'Maintenance' | 'Event';
  audience: 'All' | 'Students' | 'Parents' | 'Staff';
  publishedBy: string;
  date: string;
  isUrgent?: boolean;
}

export interface ParentMessage {
  id: string;
  parentName: string;
  studentName: string;
  sender: 'Parent' | 'Hostel Office';
  subject: string;
  body: string;
  timestamp: string;
}

// ---------- Notifications ----------
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  category: 'Gatepass' | 'Ticket' | 'Visitor' | 'Mess' | 'Inventory' | 'Health' | 'Announcement' | 'Fees';
  read: boolean;
  targetRoles: UserRole[] | 'all';
}

// ---------- Student Fees & Billing ----------
export type FeeCategory = 'Hostel Fee' | 'Mess Bill' | 'Utility / Other';
export type FeeStatus = 'Pending' | 'Overdue' | 'Paid';
export type PaymentMethod = 'UPI' | 'Card' | 'Net Banking';

export interface FeeBillRecord {
  id: string;
  billNumber: string;
  studentId: string;
  studentName: string;
  category: FeeCategory;
  title: string;
  billingPeriod: string;
  dueDate: string;
  amount: number;
  status: FeeStatus;
  lineItems: { label: string; amount: number }[];
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  receiptRef?: string;
}

// ---------- Meal Attendance Tracking (Biometric-Ready Schema) ----------
export type MealCheckInStatus = 'Checked In' | 'Missed' | 'Pending';
export type MealCheckInSource = 'manual_checkin' | 'biometric_device';

export interface MealCheckInRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  session: MealSessionKey;
  status: MealCheckInStatus;
  checkedInAt?: string;
  source?: MealCheckInSource;
}

// ---------- Configurable Institutional Rules ----------
export interface InstitutionalRules {
  firstYearDailyOutingAllowed: boolean;
  dailyOutingCurfewTime: string;
  homeOutpassMinNoticeHours: number;
  maxLaundryItemsPerBatch: number;
  lowStockAutoAlertEnabled: boolean;
}
