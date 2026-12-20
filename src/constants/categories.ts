import {
  MaintenanceSubCategory,
  PurchaseStage,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../types';
import { StatusTone } from '../theme';

export const TICKET_CATEGORIES: TicketCategory[] = [
  'Maintenance',
  'Cleaning',
  'Laundry',
  'Health Assistance',
  'Room Issue',
  'Facility Issue',
  'Other',
];

export const MAINTENANCE_SUB_CATEGORIES: MaintenanceSubCategory[] = [
  'Plumbing',
  'Electrical',
  'Toilet Maintenance',
  'Washing Facilities',
  'Cleaning',
  'Room Repairs',
  'Other Maintenance',
];

export const TICKET_PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

export const TICKET_STATUSES: TicketStatus[] = [
  'New',
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
];

export const PURCHASE_STAGES: PurchaseStage[] = [
  'Requested',
  'Under Review',
  'Approved',
  'Ordered',
  'Goods Received',
  'Inventory Updated',
  'Bill Recorded',
  'Payment Completed',
];

export const STAFF_ASSIGNEE_OPTIONS = [
  { name: 'D. Balasubramanian', role: 'maintenance_staff' as const, label: 'D. Balasubramanian (Maintenance)' },
  { name: 'Lakshmi Devi', role: 'housekeeping_staff' as const, label: 'Lakshmi Devi (Housekeeping)' },
  { name: 'S. Ganesh', role: 'laundry_staff' as const, label: 'S. Ganesh (Laundry)' },
  { name: 'Dr. Kavitha Raman', role: 'medical_staff' as const, label: 'Dr. Kavitha Raman (Medical)' },
  { name: 'P. Rajendran', role: 'mess_manager' as const, label: 'P. Rajendran (Mess Manager)' },
  { name: 'R. Karthikeyan', role: 'hostel_manager' as const, label: 'R. Karthikeyan (Hostel Manager)' },
];

export function getStatusTone(status: string): StatusTone {
  switch (status) {
    case 'Approved':
    case 'Resolved':
    case 'Completed':
    case 'Returned':
    case 'Paid':
    case 'Payment Completed':
    case 'Available':
    case 'Active':
    case 'Accepted':
    case 'Checked In':
      return 'success';
    case 'Pending':
    case 'Under Review':
    case 'Assigned':
    case 'In Progress':
    case 'Ongoing':
    case 'Ordered':
    case 'Goods Received':
    case 'Follow-up Required':
    case 'Under Care':
    case 'Pre-Registered':
    case 'Medium':
      return 'warning';
    case 'Rejected':
    case 'Urgent':
    case 'High':
    case 'Unpaid':
    case 'Cancelled':
    case 'Maintenance':
    case 'Emergency':
      return 'danger';
    case 'New':
    case 'Requested':
    case 'Inventory Updated':
    case 'Bill Recorded':
    case 'Upcoming':
    case 'Guest Reserved':
      return 'info';
    case 'Full':
    case 'Occupied':
    case 'Checked Out':
    case 'Closed':
    case 'Noted':
    default:
      return 'neutral';
  }
}
