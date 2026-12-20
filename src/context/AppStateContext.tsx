import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  Announcement,
  AppNotification,
  FeeBillRecord,
  GatepassRecord,
  GatepassType,
  HousekeepingTask,
  InstitutionalRules,
  InventoryItem,
  LaundryTask,
  MaintenanceSubCategory,
  MealCheckInRecord,
  MealCheckInSource,
  MealSessionKey,
  MealSessionRecord,
  MedicalIncident,
  MenuSuggestion,
  ParentMessage,
  PaymentMethod,
  PurchaseOrder,
  PurchaseStage,
  RoomRecord,
  StudentHealthProfile,
  StudentRecord,
  TaskStatus,
  TicketCategory,
  TicketPriority,
  TicketRecord,
  TicketStatus,
  UserRole,
  VisitorRecord,
} from '../types';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_FEE_BILLS,
  INITIAL_GATEPASSES,
  INITIAL_HEALTH_PROFILES,
  INITIAL_HOUSEKEEPING,
  INITIAL_INVENTORY,
  INITIAL_LAUNDRY,
  INITIAL_MEAL_CHECKINS,
  INITIAL_MEAL_SESSIONS,
  INITIAL_MEDICAL_INCIDENTS,
  INITIAL_MENU_SUGGESTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARENT_MESSAGES,
  INITIAL_PURCHASES,
  INITIAL_ROOMS,
  INITIAL_RULES,
  INITIAL_STUDENTS,
  INITIAL_TICKETS,
  INITIAL_VISITORS,
} from '../data/seedData';
import { MESS_SCHEDULE, PURCHASE_STAGES, ROLES } from '../constants';
import { generateId, nowStamp, todayLabel, formatCurrentTime } from '../utils/formatters';

interface AppStateContextValue {
  // Session / Role
  activeRole: UserRole | null;
  setActiveRole: (role: UserRole | null) => void;
  currentUserName: string;
  currentUserId: string;
  linkedStudent: StudentRecord;

  // Domain Data
  rules: InstitutionalRules;
  students: StudentRecord[];
  rooms: RoomRecord[];
  gatepasses: GatepassRecord[];
  mealSessions: MealSessionRecord[];
  menuSuggestions: MenuSuggestion[];
  visitors: VisitorRecord[];
  tickets: TicketRecord[];
  housekeepingTasks: HousekeepingTask[];
  laundryTasks: LaundryTask[];
  inventory: InventoryItem[];
  purchases: PurchaseOrder[];
  healthProfiles: StudentHealthProfile[];
  medicalIncidents: MedicalIncident[];
  announcements: Announcement[];
  parentMessages: ParentMessage[];
  notifications: AppNotification[];
  feeBills: FeeBillRecord[];
  mealCheckIns: MealCheckInRecord[];

  // Rules Actions
  updateRules: (patch: Partial<InstitutionalRules>) => void;

  // Room Actions
  allocateBed: (roomId: string, studentId: string, bedNumber: string) => { ok: boolean; message: string };
  removeOccupant: (roomId: string, studentId: string) => void;

  // Gatepass Actions
  createGatepass: (payload: {
    studentId: string;
    type: GatepassType;
    destination: string;
    reason: string;
    fromDate: string;
    toDate: string;
  }) => { ok: boolean; message: string };
  reviewGatepass: (id: string, approve: boolean, note?: string) => void;
  recordGateExit: (id: string) => void;
  recordGateReturn: (id: string) => void;

  // Mess Actions
  updateMealSession: (
    key: MealSessionKey,
    patch: Partial<Pick<MealSessionRecord, 'attendanceCount' | 'foodPreparedKg' | 'foodServedKg' | 'foodLeftoversKg' | 'foodWasteKg' | 'status' | 'notes'>>
  ) => void;
  addMenuSuggestion: (session: MealSessionKey, suggestion: string) => void;
  upvoteSuggestion: (id: string) => void;

  // Visitor Actions
  addVisitor: (payload: Omit<VisitorRecord, 'id' | 'status'>) => void;
  updateVisitorStatus: (id: string, status: VisitorRecord['status'], guestRoom?: string) => void;

  // Unified Ticketing Actions
  createTicket: (payload: {
    title: string;
    description: string;
    category: TicketCategory;
    subCategory?: MaintenanceSubCategory;
    location: string;
    priority: TicketPriority;
  }) => TicketRecord;
  assignTicket: (id: string, assigneeName: string, assigneeRole: UserRole) => void;
  updateTicketStatus: (id: string, status: TicketStatus, resolutionDetails?: string) => void;
  addTicketUpdate: (id: string, message: string) => void;

  // Housekeeping & Laundry
  updateHousekeepingStatus: (id: string, status: TaskStatus) => void;
  updateLaundryStatus: (id: string, status: TaskStatus) => void;
  createLaundryRequest: (itemCount: number, serviceType: LaundryTask['serviceType']) => void;

  // Inventory & Purchases
  recordStockMovement: (itemId: string, type: 'Received' | 'Issued', qty: number, reference: string) => void;
  createPurchaseRequest: (payload: {
    itemId: string;
    itemName: string;
    category: string;
    quantity: number;
    unit: string;
    estimatedCost: number;
    vendor: string;
    notes?: string;
  }) => void;
  advancePurchaseStage: (id: string, nextStage?: PurchaseStage, billNumber?: string) => void;

  // Health (Restricted)
  addHealthAssistanceRequest: (studentId: string, studentName: string, room: string, summary: string) => void;
  addMedicalIncident: (payload: {
    studentId: string;
    studentName: string;
    room: string;
    type: MedicalIncident['type'];
    summary: string;
    confidentialNotes: string;
    followUpDate?: string;
  }) => void;
  updateMedicalIncidentStatus: (id: string, status: MedicalIncident['status']) => void;

  // Parent / Announcements / Notifications
  sendParentMessage: (subject: string, body: string, sender: 'Parent' | 'Hostel Office') => void;
  addAnnouncement: (payload: Omit<Announcement, 'id' | 'date' | 'publishedBy'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Student Fees & Billing
  payFeeBill: (billId: string, method: PaymentMethod) => FeeBillRecord | null;

  // Meal Attendance Check-In (Manual "I'm In" / Biometric-Ready)
  recordMealCheckIn: (
    studentId: string,
    session: MealSessionKey,
    source?: MealCheckInSource
  ) => MealCheckInRecord;
  markMealMissed: (studentId: string, session: MealSessionKey) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [rules, setRules] = useState<InstitutionalRules>(INITIAL_RULES);
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [rooms, setRooms] = useState<RoomRecord[]>(INITIAL_ROOMS);
  const [gatepasses, setGatepasses] = useState<GatepassRecord[]>(INITIAL_GATEPASSES);
  const [mealSessions, setMealSessions] = useState<MealSessionRecord[]>(INITIAL_MEAL_SESSIONS);
  const [menuSuggestions, setMenuSuggestions] = useState<MenuSuggestion[]>(INITIAL_MENU_SUGGESTIONS);
  const [visitors, setVisitors] = useState<VisitorRecord[]>(INITIAL_VISITORS);
  const [tickets, setTickets] = useState<TicketRecord[]>(INITIAL_TICKETS);
  const [housekeepingTasks, setHousekeepingTasks] = useState<HousekeepingTask[]>(INITIAL_HOUSEKEEPING);
  const [laundryTasks, setLaundryTasks] = useState<LaundryTask[]>(INITIAL_LAUNDRY);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(INITIAL_PURCHASES);
  const [healthProfiles] = useState<StudentHealthProfile[]>(INITIAL_HEALTH_PROFILES);
  const [medicalIncidents, setMedicalIncidents] = useState<MedicalIncident[]>(INITIAL_MEDICAL_INCIDENTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [parentMessages, setParentMessages] = useState<ParentMessage[]>(INITIAL_PARENT_MESSAGES);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [feeBills, setFeeBills] = useState<FeeBillRecord[]>(INITIAL_FEE_BILLS);
  const [mealCheckIns, setMealCheckIns] = useState<MealCheckInRecord[]>(INITIAL_MEAL_CHECKINS);

  const currentRoleDef = activeRole ? ROLES[activeRole] : ROLES.student;
  const currentUserName = currentRoleDef.demoUserName;
  const currentUserId = currentRoleDef.demoUserId;
  const linkedStudent = students[0]; // Ananya Sundaram (demo student / parent link)

  const pushNotification = (
    title: string,
    message: string,
    category: AppNotification['category'],
    targetRoles: UserRole[] | 'all'
  ) => {
    setNotifications((prev) => [
      {
        id: generateId('notif'),
        title,
        message,
        timestamp: formatCurrentTime(),
        category,
        read: false,
        targetRoles,
      },
      ...prev,
    ]);
  };

  const updateRules = (patch: Partial<InstitutionalRules>) => {
    setRules((prev) => ({ ...prev, ...patch }));
  };

  const allocateBed = (roomId: string, studentId: string, bedNumber: string) => {
    const student = students.find((s) => s.studentId === studentId);
    const targetRoom = rooms.find((r) => r.id === roomId);
    if (!student || !targetRoom) {
      return { ok: false, message: 'Student or room not found.' };
    }
    if (targetRoom.status === 'Maintenance') {
      return { ok: false, message: 'Cannot allocate a room currently under maintenance.' };
    }
    if (targetRoom.occupants.length >= targetRoom.capacity) {
      return { ok: false, message: 'Selected room is already at full capacity.' };
    }

    // Remove student from any previous room
    setRooms((prev) =>
      prev.map((rm) => {
        const hadStudent = rm.occupants.some((o) => o.studentId === student.studentId);
        let updatedOccupants = rm.occupants.filter((o) => o.studentId !== student.studentId);
        let updatedHistory = rm.allocationHistory;

        if (rm.id === roomId) {
          updatedOccupants = [
            ...updatedOccupants,
            {
              studentId: student.studentId,
              name: student.name,
              bedNumber,
              yearOfStudy: student.yearOfStudy,
            },
          ];
          updatedHistory = [
            {
              id: generateId('ah'),
              studentName: student.name,
              studentId: student.studentId,
              bedNumber,
              fromDate: todayLabel(),
              note: `Allocated by ${currentUserName}`,
            },
            ...rm.allocationHistory,
          ];
        } else if (hadStudent) {
          updatedHistory = rm.allocationHistory.map((h) =>
            h.studentId === student.studentId && !h.toDate ? { ...h, toDate: todayLabel() } : h
          );
        }

        const nextStatus: RoomRecord['status'] = rm.isGuestRoom
          ? rm.status
          : rm.status === 'Maintenance'
          ? 'Maintenance'
          : updatedOccupants.length >= rm.capacity
          ? 'Full'
          : 'Available';

        return {
          ...rm,
          occupants: updatedOccupants,
          allocationHistory: updatedHistory,
          status: nextStatus,
        };
      })
    );

    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === student.studentId
          ? {
              ...s,
              hostelName: targetRoom.hostelName,
              block: targetRoom.block,
              roomNumber: targetRoom.roomNumber,
              bedNumber,
            }
          : s
      )
    );

    pushNotification(
      'Room Allocation Updated',
      `${student.name} assigned to ${targetRoom.roomNumber} (${bedNumber}).`,
      'Announcement',
      ['student', 'hostel_manager', 'warden', 'hostel_admin']
    );
    return { ok: true, message: `${student.name} allocated to ${targetRoom.roomNumber} (${bedNumber}).` };
  };

  const removeOccupant = (roomId: string, studentId: string) => {
    setRooms((prev) =>
      prev.map((rm) => {
        if (rm.id !== roomId) return rm;
        const nextOcc = rm.occupants.filter((o) => o.studentId !== studentId);
        return {
          ...rm,
          occupants: nextOcc,
          status: rm.isGuestRoom ? 'Available' : rm.status === 'Maintenance' ? 'Maintenance' : 'Available',
          allocationHistory: rm.allocationHistory.map((h) =>
            h.studentId === studentId && !h.toDate ? { ...h, toDate: todayLabel() } : h
          ),
        };
      })
    );
  };

  const createGatepass: AppStateContextValue['createGatepass'] = ({
    studentId,
    type,
    destination,
    reason,
    fromDate,
    toDate,
  }) => {
    const stu = students.find((s) => s.studentId === studentId);
    if (!stu) return { ok: false, message: 'Student record not found.' };

    // Confirmed PMIST institutional rule check
    if (type === 'Daily Outing' && stu.yearOfStudy === 1 && !rules.firstYearDailyOutingAllowed) {
      return {
        ok: false,
        message:
          'First-year students are not eligible to submit Daily Outing requests under current PMIST hostel rules. Please apply for a Home Outpass if required.',
      };
    }

    const newPass: GatepassRecord = {
      id: generateId('gp'),
      passCode: `GP-2026-${Math.floor(420 + Math.random() * 500)}`,
      studentId: stu.studentId,
      studentName: stu.name,
      yearOfStudy: stu.yearOfStudy,
      blockRoom: `${stu.block} · ${stu.roomNumber}`,
      type,
      destination,
      reason,
      requestedAt: nowStamp(),
      fromDate,
      toDate,
      status: 'Pending',
    };

    setGatepasses((prev) => [newPass, ...prev]);
    pushNotification(
      'New Gatepass Request',
      `${stu.name} submitted a ${type} request (${newPass.passCode}).`,
      'Gatepass',
      ['warden', 'hostel_manager', 'hostel_admin']
    );
    return { ok: true, message: `Request ${newPass.passCode} submitted for review.` };
  };

  const reviewGatepass = (id: string, approve: boolean, note?: string) => {
    let targetCode = '';
    let stuName = '';
    setGatepasses((prev) =>
      prev.map((gp) => {
        if (gp.id !== id) return gp;
        targetCode = gp.passCode;
        stuName = gp.studentName;
        return {
          ...gp,
          status: approve ? 'Approved' : 'Rejected',
          reviewedBy: `${currentUserName} (${currentRoleDef.shortLabel})`,
          reviewedAt: nowStamp(),
          reviewNote: note || (approve ? 'Approved for scheduled window.' : 'Declined by hostel office.'),
        };
      })
    );
    pushNotification(
      approve ? 'Outpass Approved' : 'Outpass Rejected',
      `${targetCode} for ${stuName} was ${approve ? 'approved' : 'rejected'} by ${currentUserName}.`,
      'Gatepass',
      ['student', 'parent', 'security', 'warden']
    );
  };

  const recordGateExit = (id: string) => {
    setGatepasses((prev) =>
      prev.map((gp) =>
        gp.id === id
          ? {
              ...gp,
              status: 'Checked Out',
              exitTime: nowStamp(),
              exitRecordedBy: `${currentUserName} (Security)`,
            }
          : gp
      )
    );
    pushNotification(
      'Student Exit Recorded',
      `Main gate exit logged by ${currentUserName}.`,
      'Gatepass',
      ['warden', 'hostel_manager', 'parent']
    );
  };

  const recordGateReturn = (id: string) => {
    setGatepasses((prev) =>
      prev.map((gp) =>
        gp.id === id
          ? {
              ...gp,
              status: 'Returned',
              returnTime: nowStamp(),
              returnRecordedBy: `${currentUserName} (Security)`,
            }
          : gp
      )
    );
    pushNotification(
      'Student Return Recorded',
      `Student return logged at main gate by ${currentUserName}.`,
      'Gatepass',
      ['warden', 'hostel_manager', 'parent']
    );
  };

  const updateMealSession: AppStateContextValue['updateMealSession'] = (key, patch) => {
    setMealSessions((prev) => prev.map((m) => (m.session === key ? { ...m, ...patch } : m)));
  };

  const addMenuSuggestion = (session: MealSessionKey, suggestion: string) => {
    setMenuSuggestions((prev) => [
      {
        id: generateId('ms'),
        submittedBy: `${currentUserName}`,
        session,
        suggestion,
        date: todayLabel(),
        status: 'Under Review',
        votes: 1,
      },
      ...prev,
    ]);
  };

  const upvoteSuggestion = (id: string) => {
    setMenuSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, votes: s.votes + 1 } : s))
    );
  };

  const addVisitor = (payload: Omit<VisitorRecord, 'id' | 'status'>) => {
    const record: VisitorRecord = {
      ...payload,
      id: generateId('vis'),
      status: 'Pre-Registered',
    };
    setVisitors((prev) => [record, ...prev]);
    pushNotification(
      'Visitor Information Received',
      `${payload.name} (${payload.visitorType}) referred by ${payload.referredBy}.`,
      'Visitor',
      ['hostel_manager', 'security', 'guest_coordinator', 'warden']
    );
  };

  const updateVisitorStatus = (id: string, status: VisitorRecord['status'], guestRoom?: string) => {
    setVisitors((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        return {
          ...v,
          status,
          allocatedGuestRoom: guestRoom ?? v.allocatedGuestRoom,
          checkInTime: status === 'Checked In' && !v.checkInTime ? nowStamp() : v.checkInTime,
          checkOutTime: status === 'Checked Out' ? nowStamp() : v.checkOutTime,
        };
      })
    );
  };

  const createTicket: AppStateContextValue['createTicket'] = ({
    title,
    description,
    category,
    subCategory,
    location,
    priority,
  }) => {
    const newTicket: TicketRecord = {
      id: generateId('tkt'),
      ticketCode: `TKT-${Math.floor(1050 + Math.random() * 890)}`,
      title,
      description,
      category,
      subCategory,
      location,
      raisedBy: currentUserName,
      raisedByRole: activeRole ?? 'student',
      createdAt: nowStamp(),
      priority,
      status: 'New',
      updates: [
        {
          id: generateId('upd'),
          author: currentUserName,
          role: currentRoleDef.label,
          message: 'Ticket submitted.',
          timestamp: nowStamp(),
        },
      ],
    };
    setTickets((prev) => [newTicket, ...prev]);

    const targets: UserRole[] =
      category === 'Health Assistance'
        ? ['medical_staff']
        : category === 'Cleaning'
        ? ['hostel_manager', 'housekeeping_staff']
        : category === 'Laundry'
        ? ['hostel_manager', 'laundry_staff']
        : ['hostel_manager', 'maintenance_staff', 'warden'];

    pushNotification(
      `New Ticket: ${newTicket.ticketCode}`,
      `${title} (${location})`,
      category === 'Health Assistance' ? 'Health' : 'Ticket',
      targets
    );
    return newTicket;
  };

  const assignTicket = (id: string, assigneeName: string, assigneeRole: UserRole) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          assignedTo: assigneeName,
          assignedRole: assigneeRole,
          status: t.status === 'New' || t.status === 'Pending' ? 'Assigned' : t.status,
          updates: [
            ...t.updates,
            {
              id: generateId('upd'),
              author: currentUserName,
              role: currentRoleDef.label,
              message: `Assigned to ${assigneeName}.`,
              timestamp: nowStamp(),
            },
          ],
        };
      })
    );
    pushNotification(
      'Ticket Assigned',
      `Ticket assigned to ${assigneeName} by ${currentUserName}.`,
      'Ticket',
      [assigneeRole, 'hostel_manager']
    );
  };

  const updateTicketStatus = (id: string, status: TicketStatus, resolutionDetails?: string) => {
    let code = '';
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        code = t.ticketCode;
        return {
          ...t,
          status,
          resolutionDetails: resolutionDetails ?? t.resolutionDetails,
          updates: [
            ...t.updates,
            {
              id: generateId('upd'),
              author: currentUserName,
              role: currentRoleDef.label,
              message: `Status changed to ${status}.${resolutionDetails ? ` Note: ${resolutionDetails}` : ''}`,
              timestamp: nowStamp(),
            },
          ],
        };
      })
    );
    if (status === 'Resolved' || status === 'Closed') {
      pushNotification(
        `Ticket ${status}: ${code}`,
        `Updated by ${currentUserName}.`,
        'Ticket',
        ['student', 'hostel_manager', 'warden']
      );
    }
  };

  const addTicketUpdate = (id: string, message: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              updates: [
                ...t.updates,
                {
                  id: generateId('upd'),
                  author: currentUserName,
                  role: currentRoleDef.label,
                  message,
                  timestamp: nowStamp(),
                },
              ],
            }
          : t
      )
    );
  };

  const updateHousekeepingStatus = (id: string, status: TaskStatus) => {
    setHousekeepingTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const updateLaundryStatus = (id: string, status: TaskStatus) => {
    setLaundryTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const createLaundryRequest = (itemCount: number, serviceType: LaundryTask['serviceType']) => {
    const req: LaundryTask = {
      id: generateId('ld'),
      studentName: linkedStudent.name,
      studentId: linkedStudent.studentId,
      room: linkedStudent.roomNumber,
      itemCount,
      serviceType,
      requestedDate: todayLabel(),
      assignedStaff: 'S. Ganesh',
      status: 'Pending',
      pickupCode: `LD-${Math.floor(400 + Math.random() * 500)}`,
    };
    setLaundryTasks((prev) => [req, ...prev]);
    pushNotification(
      'New Laundry Request',
      `${req.pickupCode}: ${itemCount} items (${serviceType}) from ${req.room}.`,
      'Ticket',
      ['laundry_staff', 'hostel_manager']
    );
  };

  const recordStockMovement = (
    itemId: string,
    type: 'Received' | 'Issued',
    qty: number,
    reference: string
  ) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextQty =
          type === 'Received' ? item.availableQty + qty : Math.max(0, item.availableQty - qty);
        if (nextQty <= item.reorderLevel && rules.lowStockAutoAlertEnabled) {
          pushNotification(
            'Low Inventory Alert',
            `${item.name} is down to ${nextQty} ${item.unit} (reorder at ${item.reorderLevel} ${item.unit}).`,
            'Inventory',
            ['storekeeper', 'purchase_accounts', 'hostel_manager']
          );
        }
        return {
          ...item,
          availableQty: nextQty,
          lastUpdated: todayLabel(),
          movements: [
            {
              id: generateId('mv'),
              type,
              quantity: qty,
              date: todayLabel(),
              by: currentUserName,
              reference,
            },
            ...item.movements,
          ],
        };
      })
    );
  };

  const createPurchaseRequest: AppStateContextValue['createPurchaseRequest'] = (payload) => {
    const po: PurchaseOrder = {
      ...payload,
      id: generateId('po'),
      poNumber: `PO-2026-${Math.floor(100 + Math.random() * 890)}`,
      requestedBy: `${currentUserName} (${currentRoleDef.shortLabel})`,
      requestedDate: todayLabel(),
      stage: 'Requested',
      paymentStatus: 'Unpaid',
    };
    setPurchases((prev) => [po, ...prev]);
    pushNotification(
      `Purchase Request: ${po.poNumber}`,
      `${po.quantity} ${po.unit} of ${po.itemName} submitted.`,
      'Inventory',
      ['purchase_accounts', 'hostel_admin', 'institutional_management']
    );
  };

  const advancePurchaseStage = (id: string, nextStage?: PurchaseStage, billNumber?: string) => {
    const targetPo = purchases.find((p) => p.id === id);
    if (!targetPo) return;
    const currentIdx = PURCHASE_STAGES.indexOf(targetPo.stage);
    const resolvedStage = nextStage ?? PURCHASE_STAGES[Math.min(PURCHASE_STAGES.length - 1, currentIdx + 1)];

    setPurchases((prev) =>
      prev.map((po) => {
        if (po.id !== id) return po;
        return {
          ...po,
          stage: resolvedStage,
          billNumber: billNumber ?? po.billNumber ?? (resolvedStage === 'Bill Recorded' ? `BILL-${Math.floor(1000 + Math.random() * 9000)}` : undefined),
          paymentStatus:
            resolvedStage === 'Payment Completed'
              ? 'Paid'
              : resolvedStage === 'Bill Recorded' || resolvedStage === 'Goods Received'
              ? 'Pending'
              : po.paymentStatus,
        };
      })
    );

    // Sync stock automatically when reaching Inventory Updated stage
    if (resolvedStage === 'Inventory Updated' && targetPo.stage !== 'Inventory Updated') {
      recordStockMovement(targetPo.itemId, 'Received', targetPo.quantity, targetPo.poNumber);
    }
    pushNotification(
      `PO Updated: ${targetPo.poNumber}`,
      `Stage moved to "${resolvedStage}".`,
      'Inventory',
      ['storekeeper', 'purchase_accounts', 'institutional_management']
    );
  };

  const addHealthAssistanceRequest = (
    studentId: string,
    studentName: string,
    room: string,
    summary: string
  ) => {
    const inc: MedicalIncident = {
      id: generateId('med'),
      studentId,
      studentName,
      room,
      date: nowStamp(),
      type: 'Health Assistance Request',
      summary,
      confidentialNotes: 'Awaiting medical staff assessment.',
      attendedBy: 'Pending Medical Review',
      status: 'Open',
    };
    setMedicalIncidents((prev) => [inc, ...prev]);
    pushNotification(
      'Health Assistance Request Received',
      `Assistance requested for Room ${room}. Confidential details restricted to medical staff.`,
      'Health',
      ['medical_staff']
    );
  };

  const addMedicalIncident: AppStateContextValue['addMedicalIncident'] = (payload) => {
    const inc: MedicalIncident = {
      ...payload,
      id: generateId('med'),
      date: nowStamp(),
      attendedBy: currentUserName,
      status: 'Under Care',
    };
    setMedicalIncidents((prev) => [inc, ...prev]);
  };

  const updateMedicalIncidentStatus = (id: string, status: MedicalIncident['status']) => {
    setMedicalIncidents((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  const sendParentMessage = (subject: string, body: string, sender: 'Parent' | 'Hostel Office') => {
    setParentMessages((prev) => [
      {
        id: generateId('pm'),
        parentName: linkedStudent.parentName,
        studentName: linkedStudent.name,
        sender,
        subject,
        body,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const addAnnouncement = (payload: Omit<Announcement, 'id' | 'date' | 'publishedBy'>) => {
    setAnnouncements((prev) => [
      {
        ...payload,
        id: generateId('ann'),
        date: todayLabel(),
        publishedBy: currentUserName,
      },
      ...prev,
    ]);
    pushNotification(payload.title, payload.body, 'Announcement', 'all');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const payFeeBill = (billId: string, method: PaymentMethod): FeeBillRecord | null => {
    const target = feeBills.find((b) => b.id === billId);
    if (!target || target.status === 'Paid') return null;

    const updated: FeeBillRecord = {
      ...target,
      status: 'Paid',
      paidAt: nowStamp(),
      paymentMethod: method,
      receiptRef: `RCPT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
    };
    setFeeBills((prev) => prev.map((b) => (b.id === billId ? updated : b)));
    pushNotification(
      `Fee Paid: ${target.title}`,
      `${target.studentName} paid ${target.billNumber} via ${method} (Ref: ${updated.receiptRef}).`,
      'Fees',
      ['student', 'parent', 'hostel_manager']
    );
    return updated;
  };

  const recordMealCheckIn = (
    studentId: string,
    session: MealSessionKey,
    source: MealCheckInSource = 'manual_checkin'
  ): MealCheckInRecord => {
    const student = students.find((s) => s.studentId === studentId) ?? linkedStudent;
    const sched = MESS_SCHEDULE.find((s) => s.key === session);
    const label = sched?.label ?? session;
    const timeStr = formatCurrentTime();
    const record: MealCheckInRecord = {
      id: generateId('mc'),
      studentId: student.studentId,
      studentName: student.name,
      date: todayLabel(),
      session,
      status: 'Checked In',
      checkedInAt: timeStr,
      source,
    };

    setMealCheckIns((prev) => {
      const idx = prev.findIndex(
        (m) => m.studentId === student.studentId && m.session === session
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], status: 'Checked In', checkedInAt: timeStr, source };
        return next;
      }
      return [record, ...prev];
    });

    pushNotification(
      `Meal Check-In: ${label}`,
      `${student.name} checked in for ${label} at ${timeStr} (${
        source === 'biometric_device' ? 'Biometric' : "Student I'm In"
      }).`,
      'Mess',
      ['parent', 'hostel_manager']
    );
    return record;
  };

  const markMealMissed = (studentId: string, session: MealSessionKey) => {
    const student = students.find((s) => s.studentId === studentId) ?? linkedStudent;
    const sched = MESS_SCHEDULE.find((s) => s.key === session);
    const label = sched?.label ?? session;

    setMealCheckIns((prev) =>
      prev.map((m) =>
        m.studentId === student.studentId && m.session === session
          ? { ...m, status: 'Missed', checkedInAt: undefined, source: undefined }
          : m
      )
    );
    pushNotification(
      `Meal Not Recorded: ${label}`,
      `${label} check-in was not recorded for ${student.name}.`,
      'Mess',
      ['parent', 'hostel_manager']
    );
  };

  const value = useMemo(
    () => ({
      activeRole,
      setActiveRole,
      currentUserName,
      currentUserId,
      linkedStudent,
      rules,
      students,
      rooms,
      gatepasses,
      mealSessions,
      menuSuggestions,
      visitors,
      tickets,
      housekeepingTasks,
      laundryTasks,
      inventory,
      purchases,
      healthProfiles,
      medicalIncidents,
      announcements,
      parentMessages,
      notifications,
      feeBills,
      mealCheckIns,
      updateRules,
      allocateBed,
      removeOccupant,
      createGatepass,
      reviewGatepass,
      recordGateExit,
      recordGateReturn,
      updateMealSession,
      addMenuSuggestion,
      upvoteSuggestion,
      addVisitor,
      updateVisitorStatus,
      createTicket,
      assignTicket,
      updateTicketStatus,
      addTicketUpdate,
      updateHousekeepingStatus,
      updateLaundryStatus,
      createLaundryRequest,
      recordStockMovement,
      createPurchaseRequest,
      advancePurchaseStage,
      addHealthAssistanceRequest,
      addMedicalIncident,
      updateMedicalIncidentStatus,
      sendParentMessage,
      addAnnouncement,
      markNotificationRead,
      markAllNotificationsRead,
      payFeeBill,
      recordMealCheckIn,
      markMealMissed,
    }),
    [
      activeRole,
      currentUserName,
      currentUserId,
      linkedStudent,
      rules,
      students,
      rooms,
      gatepasses,
      mealSessions,
      menuSuggestions,
      visitors,
      tickets,
      housekeepingTasks,
      laundryTasks,
      inventory,
      purchases,
      healthProfiles,
      medicalIncidents,
      announcements,
      parentMessages,
      notifications,
      feeBills,
      mealCheckIns,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
