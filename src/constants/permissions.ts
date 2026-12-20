import { ModuleKey, UserRole } from '../types';

/**
 * Central RBAC permission matrix.
 * Ensures strict role scoping:
 * - Students cannot access purchase accounts or confidential health profiles
 * - Security focuses on gatepasses, movement & visitors
 * - Medical Staff has exclusive access to confidential clinical notes
 * - Maintenance / Housekeeping / Laundry see their relevant task queues
 */
export const ROLE_MODULES: Record<UserRole, ModuleKey[]> = {
  student: ['students', 'gatepass', 'mess', 'fees', 'tickets', 'laundry', 'health'],
  parent: ['parents', 'gatepass', 'mess', 'fees'],
  hostel_manager: [
    'students',
    'accommodation',
    'gatepass',
    'mess',
    'visitors',
    'maintenance',
    'housekeeping',
    'laundry',
    'tickets',
    'inventory',
    'purchases',
    'fees',
    'reports',
    'settings',
  ],
  warden: ['students', 'accommodation', 'gatepass', 'visitors', 'tickets', 'parents', 'reports'],
  hostel_admin: [
    'students',
    'accommodation',
    'gatepass',
    'mess',
    'visitors',
    'maintenance',
    'housekeeping',
    'laundry',
    'tickets',
    'inventory',
    'purchases',
    'fees',
    'parents',
    'reports',
    'settings',
  ],
  security: ['gatepass', 'visitors'],
  mess_manager: ['mess', 'inventory', 'tickets', 'reports'],
  kitchen_staff: ['mess', 'inventory'],
  housekeeping_staff: ['housekeeping', 'tickets'],
  laundry_staff: ['laundry', 'tickets'],
  maintenance_staff: ['maintenance', 'tickets', 'inventory'],
  medical_staff: ['health', 'students', 'tickets'],
  storekeeper: ['inventory', 'purchases', 'tickets', 'reports'],
  purchase_accounts: ['purchases', 'inventory', 'reports'],
  guest_coordinator: ['visitors', 'accommodation', 'tickets'],
  faculty_rep: ['visitors', 'tickets', 'accommodation'],
  system_admin: [
    'students',
    'accommodation',
    'gatepass',
    'mess',
    'visitors',
    'maintenance',
    'housekeeping',
    'laundry',
    'tickets',
    'inventory',
    'purchases',
    'parents',
    'reports',
    'settings',
  ],
  institutional_management: [
    'accommodation',
    'gatepass',
    'mess',
    'visitors',
    'maintenance',
    'housekeeping',
    'laundry',
    'tickets',
    'inventory',
    'purchases',
    'reports',
  ],
};

export function canAccessModule(role: UserRole, moduleKey: ModuleKey): boolean {
  return ROLE_MODULES[role]?.includes(moduleKey) ?? false;
}

/** Strict gate: only medical_staff can view confidential medical profiles & clinical notes. */
export function canViewConfidentialHealth(role: UserRole): boolean {
  return role === 'medical_staff';
}

export function canApproveGatepass(role: UserRole): boolean {
  return ['warden', 'hostel_manager', 'hostel_admin', 'institutional_management'].includes(role);
}

export function canRecordGateExitReturn(role: UserRole): boolean {
  return ['security', 'warden', 'hostel_manager'].includes(role);
}

export function canManageRooms(role: UserRole): boolean {
  return ['hostel_manager', 'hostel_admin', 'warden', 'guest_coordinator'].includes(role);
}

export function canAssignTickets(role: UserRole): boolean {
  return ['hostel_manager', 'warden', 'hostel_admin', 'system_admin'].includes(role);
}

export function canManagePurchases(role: UserRole): boolean {
  return ['purchase_accounts', 'storekeeper', 'hostel_manager', 'hostel_admin', 'institutional_management'].includes(role);
}

export function canEditInventory(role: UserRole): boolean {
  return ['storekeeper', 'hostel_manager', 'hostel_admin', 'mess_manager'].includes(role);
}

export function canEditMessLogs(role: UserRole): boolean {
  return ['mess_manager', 'kitchen_staff', 'hostel_admin', 'hostel_manager'].includes(role);
}

/** Operational mess metrics (headcount, prepared/served/leftover/waste kg). Never shown to Students/Parents. */
export function canViewMessOperations(role: UserRole): boolean {
  return ['hostel_manager', 'mess_manager', 'kitchen_staff', 'hostel_admin', 'institutional_management'].includes(role);
}

/** Hostel-wide room counts, bed availability, 3D floor map & occupancy data. Never shown to Students/Parents/Maintenance/Health. */
export function canViewRoomInventory(role: UserRole): boolean {
  return ['hostel_manager', 'warden', 'hostel_admin', 'guest_coordinator', 'institutional_management'].includes(role);
}

/** Browse directory of multiple students. Students only see their own record. */
export function canViewAllStudents(role: UserRole): boolean {
  return ['hostel_manager', 'warden', 'hostel_admin', 'medical_staff', 'system_admin'].includes(role);
}

export function canViewFees(role: UserRole): boolean {
  return ['student', 'parent', 'hostel_manager', 'hostel_admin', 'purchase_accounts', 'institutional_management'].includes(role);
}

export function canPayFees(role: UserRole): boolean {
  return role === 'student' || role === 'parent';
}

export const MODULE_META: Record<
  ModuleKey,
  { title: string; subtitle: string; icon: string; route: string }
> = {
  students: {
    title: 'Student Records',
    subtitle: 'Profiles, room & contacts',
    icon: 'people-outline',
    route: 'StudentList',
  },
  accommodation: {
    title: 'Rooms & Blocks',
    subtitle: 'Availability & allocation',
    icon: 'bed-outline',
    route: 'RoomDashboard',
  },
  gatepass: {
    title: 'Gatepass & Movement',
    subtitle: 'Outpass, outing & exit logs',
    icon: 'exit-outline',
    route: 'GatepassList',
  },
  mess: {
    title: 'Mess & Dining',
    subtitle: '5 sessions, prep & waste',
    icon: 'restaurant-outline',
    route: 'MessDashboard',
  },
  visitors: {
    title: 'Visitors & Guests',
    subtitle: 'Referrals & guest suites',
    icon: 'id-card-outline',
    route: 'VisitorList',
  },
  maintenance: {
    title: 'Maintenance',
    subtitle: 'Plumbing, electrical & repairs',
    icon: 'construct-outline',
    route: 'MaintenanceDashboard',
  },
  housekeeping: {
    title: 'Housekeeping',
    subtitle: 'Room & area cleaning',
    icon: 'sparkles-outline',
    route: 'HousekeepingDashboard',
  },
  laundry: {
    title: 'Laundry',
    subtitle: 'Washing tasks & pickups',
    icon: 'shirt-outline',
    route: 'LaundryDashboard',
  },
  tickets: {
    title: 'Ticketing System',
    subtitle: 'Unified service requests',
    icon: 'clipboard-outline',
    route: 'TicketList',
  },
  inventory: {
    title: 'Inventory',
    subtitle: 'Stock levels & movements',
    icon: 'cube-outline',
    route: 'InventoryDashboard',
  },
  purchases: {
    title: 'Purchases & Accounts',
    subtitle: 'PO pipeline, bills & payments',
    icon: 'receipt-outline',
    route: 'PurchaseList',
  },
  health: {
    title: 'Health & Welfare',
    subtitle: 'Restricted medical access',
    icon: 'medkit-outline',
    route: 'HealthDashboard',
  },
  fees: {
    title: 'Fees & Bills',
    subtitle: 'Hostel & mess payments',
    icon: 'card-outline',
    route: 'StudentFees',
  },
  parents: {
    title: 'Parent Portal',
    subtitle: 'Linked student & notices',
    icon: 'chatbubbles-outline',
    route: 'ParentCommunication',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Institutional KPI overview',
    icon: 'bar-chart-outline',
    route: 'ReportsOverview',
  },
  settings: {
    title: 'Rules & Settings',
    subtitle: 'Configurable hostel policies',
    icon: 'settings-outline',
    route: 'SystemSettings',
  },
};
