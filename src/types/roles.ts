/**
 * All 18 PMIST Hostel Management System User Roles.
 * Supports future multi-role assignment per user.
 */
export type UserRole =
  | 'student'
  | 'parent'
  | 'hostel_manager'
  | 'warden'
  | 'hostel_admin'
  | 'security'
  | 'mess_manager'
  | 'kitchen_staff'
  | 'housekeeping_staff'
  | 'laundry_staff'
  | 'maintenance_staff'
  | 'medical_staff'
  | 'storekeeper'
  | 'purchase_accounts'
  | 'system_admin'
  | 'institutional_management'
  | 'guest_coordinator'
  | 'faculty_rep';

export type RoleGroup =
  | 'Student & Family'
  | 'Hostel Administration'
  | 'Operations & Services'
  | 'Health & Welfare'
  | 'Management & System';

export type NavLayout = 'student' | 'parent' | 'staff' | 'management';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  shortLabel: string;
  group: RoleGroup;
  navLayout: NavLayout;
  description: string;
  icon: string; // Ionicons glyph name
  demoUserName: string;
  demoUserId: string;
  departmentOrUnit: string;
}

export type ModuleKey =
  | 'students'
  | 'accommodation'
  | 'gatepass'
  | 'mess'
  | 'visitors'
  | 'maintenance'
  | 'housekeeping'
  | 'laundry'
  | 'tickets'
  | 'inventory'
  | 'purchases'
  | 'health'
  | 'fees'
  | 'parents'
  | 'reports'
  | 'settings';
