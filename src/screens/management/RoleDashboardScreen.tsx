import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { triggerTestMealRing } from '../../services/mealNotificationService';
import { formatCurrencyINR } from '../../utils/formatters';
import {
  HOSTEL_IMAGES,
  MESS_SCHEDULE,
  MODULE_META,
  ROLE_MODULES,
  ROLES,
} from '../../constants';
import { MealSessionKey } from '../../types';
import {
  CategoryIconRail,
  CategoryRailItem,
  FloatingSearchBar,
  KpiTile,
  ListRow,
  SectionHeader,
  StatusBadge,
  VisualHeroCard,
} from '../../components';
import { cardShadow, colors, radius, spacing, typography } from '../../theme';

export function RoleDashboardScreen() {
  const navigation = useNavigation<any>();
  const {
    activeRole,
    linkedStudent,
    students,
    rooms,
    gatepasses,
    mealSessions,
    tickets,
    visitors,
    inventory,
    medicalIncidents,
    announcements,
    menuSuggestions,
    feeBills,
    mealCheckIns,
    upvoteSuggestion,
  } = useAppState();
  const { showMealAlert, showToast } = useFeedback();

  const role = activeRole ?? 'student';
  const roleDef = ROLES[role];
  const allowedModules = ROLE_MODULES[role] ?? [];
  const [activeRail, setActiveRail] = useState('explore');
  const [studentMealKey, setStudentMealKey] = useState<MealSessionKey>('lunch');

  useFocusEffect(
    useCallback(() => {
      setActiveRail('explore');
    }, [])
  );

  const railItems: CategoryRailItem[] = useMemo(() => {
    if (role === 'student') {
      return [
        { key: 'explore', label: 'Home', icon: 'compass-outline' },
        { key: 'room', label: 'My Room', icon: 'bed-outline' },
        { key: 'pass', label: 'Outpass', icon: 'ticket-outline' },
        { key: 'mess', label: 'Menu', icon: 'restaurant-outline' },
        { key: 'fees', label: 'Fees', icon: 'card-outline' },
        { key: 'tickets', label: 'Help', icon: 'chatbubble-ellipses-outline' },
        { key: 'health', label: 'Health', icon: 'medkit-outline' },
      ];
    }
    if (role === 'parent') {
      return [
        { key: 'explore', label: 'Home', icon: 'compass-outline' },
        { key: 'updates', label: 'Updates', icon: 'chatbubbles-outline' },
        { key: 'pass', label: 'Passes', icon: 'ticket-outline' },
        { key: 'mess', label: 'Menu', icon: 'restaurant-outline' },
      ];
    }
    if (role === 'maintenance_staff') {
      // No access to hostel room inventory / 3D bed map!
      return [
        { key: 'explore', label: 'Queue', icon: 'construct-outline' },
        { key: 'tickets', label: 'All Jobs', icon: 'clipboard-outline' },
        { key: 'new_ticket', label: 'Log Issue', icon: 'add-circle-outline' },
      ];
    }
    if (role === 'medical_staff') {
      return [
        { key: 'explore', label: 'Clinic', icon: 'medkit-outline' },
        { key: 'profiles', label: 'Records', icon: 'document-text-outline' },
        { key: 'alerts', label: 'Alerts', icon: 'notifications-outline' },
      ];
    }
    return [
      { key: 'explore', label: 'Explore', icon: 'compass-outline' },
      { key: 'rooms', label: 'Rooms', icon: 'bed-outline' },
      { key: 'passes', label: 'Passes', icon: 'ticket-outline' },
      { key: 'mess', label: 'Mess', icon: 'restaurant-outline' },
      { key: 'tickets', label: 'Tickets', icon: 'construct-outline' },
      { key: 'stores', label: 'Stores', icon: 'cube-outline' },
    ];
  }, [role]);

  const handleRailSelect = (key: string) => {
    if (key === 'explore') {
      setActiveRail('explore');
      return;
    }
    setActiveRail(key);
    if (key === 'room') {
      navigation.navigate('StudentDetail', { studentId: linkedStudent.studentId });
      return;
    }
    if (key === 'new_ticket') {
      navigation.navigate('TicketCreate', { defaultCategory: 'Maintenance' });
      return;
    }
    const routeMap: Record<string, string> = {
      rooms: 'RoomDashboard',
      pass: 'GatepassList',
      passes: 'GatepassList',
      mess: 'MessDashboard',
      fees: 'StudentFees',
      tickets: role === 'maintenance_staff' ? 'MaintenanceDashboard' : 'TicketList',
      health: 'HealthDashboard',
      stores: 'InventoryDashboard',
      updates: 'ParentCommunication',
      profiles: 'HealthDashboard',
      alerts: 'Notifications',
    };
    const dest = routeMap[key];
    if (dest) navigation.navigate(dest);
  };

  const openTickets = tickets.filter((t) => !['Resolved', 'Closed'].includes(t.status));
  const pendingPasses = gatepasses.filter((g) => g.status === 'Pending');
  const checkedOutPasses = gatepasses.filter((g) => g.status === 'Checked Out');
  const lowStockCount = inventory.filter((i) => i.availableQty <= i.reorderLevel).length;
  const currentMeal = mealSessions.find((m) => m.status === 'Ongoing') ?? mealSessions[0];
  const studentMeal = mealSessions.find((m) => m.session === studentMealKey) ?? currentMeal;
  const myPass = gatepasses.find((g) => g.studentId === linkedStudent.studentId);
  const myTickets = tickets.filter((t) => t.raisedBy === linkedStudent.name);
  const myPendingFees = feeBills
    .filter((b) => b.studentId === linkedStudent.studentId && b.status !== 'Paid')
    .reduce((s, b) => s + b.amount, 0);
  const wardCheckedInMeals = mealCheckIns.filter(
    (m) => m.studentId === linkedStudent.studentId && m.status === 'Checked In'
  ).length;
  const studentMealCheckIn = mealCheckIns.find(
    (m) => m.studentId === linkedStudent.studentId && m.session === studentMealKey
  );

  const residential = rooms.filter((r) => !r.isGuestRoom);
  const totalCap = residential.reduce((s, r) => s + r.capacity, 0);
  const totalOcc = residential.reduce((s, r) => s + r.occupants.length, 0);
  const occPct = totalCap ? Math.round((totalOcc / totalCap) * 100) : 0;
  const insideCount = Math.max(0, students.length - checkedOutPasses.length);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Floating Search Pill */}
        <View style={styles.searchWrap}>
          <FloatingSearchBar
            placeholder={
              role === 'hostel_manager'
                ? 'Search rooms, passes, tickets…'
                : role === 'student'
                ? 'Find outpass, menu, help…'
                : `PMIST ${roleDef.shortLabel}`
            }
            subPlaceholder={`${roleDef.demoUserName} · ${roleDef.label}`}
            onPress={() =>
              navigation.navigate(
                role === 'parent'
                  ? 'ParentCommunication'
                  : role === 'medical_staff'
                  ? 'HealthDashboard'
                  : role === 'maintenance_staff'
                  ? 'MaintenanceDashboard'
                  : 'OperationsHub'
              )
            }
            rightIcon="notifications-outline"
            onRightPress={() => navigation.navigate('Notifications')}
          />
        </View>

        <CategoryIconRail
          items={railItems}
          activeKey={activeRail}
          onSelect={handleRailSelect}
        />

        {/* ============ STUDENT EXPERIENCE — Moody, Interactive, Imagery-Rich, Spacious ============ */}
        {role === 'student' ? (
          <View style={styles.studentFlow}>
            {/* Greeting */}
            <View>
              <Text style={styles.studentGreeting}>
                Hey {roleDef.demoUserName.split(' ')[0]}
              </Text>
              <Text style={styles.studentSub}>
                Everything you need for hostel life, right here.
              </Text>
            </View>

            {/* 1. Moody Editorial Room Photo Hero Card */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate('StudentDetail', { studentId: linkedStudent.studentId })
              }
              style={styles.roomHero}
            >
              <Image
                source={HOSTEL_IMAGES.room}
                style={styles.roomHeroImg}
                resizeMode="cover"
              />
              <View style={styles.roomHeroScrim} />
              <View style={styles.roomHeroTop}>
                <View style={styles.glassPill}>
                  <Ionicons name="bed-outline" size={13} color={colors.textInverse} />
                  <Text style={styles.glassPillText}>
                    {linkedStudent.block} · Year {linkedStudent.yearOfStudy}
                  </Text>
                </View>
                <View style={styles.glassPill}>
                  <Text style={styles.glassPillText}>{linkedStudent.status}</Text>
                </View>
              </View>
              <View style={styles.roomHeroBottom}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roomHeroTitle}>
                    Room {linkedStudent.roomNumber} · {linkedStudent.bedNumber}
                  </Text>
                  <Text style={styles.roomHeroMeta}>{linkedStudent.hostelName}</Text>
                </View>
                <View style={styles.whiteCtaPill}>
                  <Text style={styles.whiteCtaText}>My Room</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.ink} />
                </View>
              </View>
            </TouchableOpacity>

            {/* 2. Interactive Moody Icon Quick-Tap Grid (no reliance on nav tabs/menus!) */}
            <View style={styles.moodyGrid}>
              <MoodyIconTile
                bg={colors.moodyEspresso}
                icon="ticket-outline"
                label="Outpass"
                sub={myPass ? myPass.status : 'Apply'}
                onPress={() => navigation.navigate('GatepassCreate')}
              />
              <MoodyIconTile
                bg={colors.moodyTerracotta}
                icon="restaurant-outline"
                label="Mess Menu"
                sub={currentMeal.time}
                onPress={() => navigation.navigate('MessDashboard')}
              />
              <MoodyIconTile
                bg={colors.moodyIndigo}
                icon="construct-outline"
                label="Fix Issue"
                sub={`${myTickets.length} raised`}
                onPress={() => navigation.navigate('TicketCreate', { defaultCategory: 'Maintenance' })}
              />
              <MoodyIconTile
                bg={colors.moodyPlum}
                icon="shirt-outline"
                label="Laundry"
                sub="Wash & fold"
                onPress={() => navigation.navigate('LaundryDashboard')}
              />
              <MoodyIconTile
                bg={colors.moodyPine}
                icon="medkit-outline"
                label="Health"
                sub="Private desk"
                onPress={() => navigation.navigate('HealthDashboard')}
              />
              <MoodyIconTile
                bg={colors.moodyCrimson}
                icon="card-outline"
                label="Fees"
                sub={myPendingFees > 0 ? formatCurrencyINR(myPendingFees) : 'All paid'}
                onPress={() => navigation.navigate('StudentFees')}
              />
            </View>

            {/* 3. Live Interactive Mess Menu Explorer (NO cooking kg / waste / attendance!) */}
            <View>
              <View style={styles.inlineHeader}>
                <Text style={styles.sectionTitle}>Today's Mess Menu</Text>
                <TouchableOpacity onPress={() => navigation.navigate('MessDashboard')}>
                  <Text style={styles.seeAll}>Full Menu</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sessionPills}
              >
                {MESS_SCHEDULE.map((s) => {
                  const active = s.key === studentMealKey;
                  return (
                    <TouchableOpacity
                      key={s.key}
                      activeOpacity={0.8}
                      onPress={() => setStudentMealKey(s.key)}
                      style={[styles.sessionChip, active && styles.sessionChipActive]}
                    >
                      <Text style={[styles.sessionChipLabel, active && styles.sessionChipLabelActive]}>
                        {s.label}
                      </Text>
                      <Text style={[styles.sessionChipTime, active && styles.sessionChipTimeActive]}>
                        {s.time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.menuShowcase}>
                <View style={styles.menuImgWrap}>
                  <Image
                    source={HOSTEL_IMAGES.dining}
                    style={styles.menuImg}
                    resizeMode="cover"
                  />
                  <View style={styles.menuImgScrim} />
                  <View style={styles.menuImgCaption}>
                    <Text style={styles.menuImgTitle}>{studentMeal.label}</Text>
                    <Text style={styles.menuImgTime}>
                      {studentMeal.time} · {studentMeal.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.menuBody}>
                  <View style={styles.dishWrap}>
                    {studentMeal.menuItems.map((dish) => (
                      <View key={dish} style={styles.dishPill}>
                        <Ionicons name="checkmark-circle" size={13} color={colors.moodyTerracotta} />
                        <Text style={styles.dishText}>{dish}</Text>
                      </View>
                    ))}
                  </View>

                  {menuSuggestions[0] ? (
                    <View style={styles.voteStrip}>
                      <Text style={styles.votePrompt} numberOfLines={1}>
                        Trending: {menuSuggestions[0].suggestion}
                      </Text>
                      <TouchableOpacity
                        style={styles.voteMiniBtn}
                        onPress={() => upvoteSuggestion(menuSuggestions[0].id)}
                      >
                        <Ionicons name="thumbs-up" size={12} color={colors.textInverse} />
                        <Text style={styles.voteMiniText}>{menuSuggestions[0].votes}</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}

                  <View style={styles.mealCheckRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mealCheckLabel}>
                        {studentMealCheckIn?.status === 'Checked In'
                          ? `Checked in at ${studentMealCheckIn.checkedInAt}`
                          : 'Notify parent when you eat'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={[
                        styles.imInPill,
                        studentMealCheckIn?.status === 'Checked In' && {
                          backgroundColor: colors.moodyPine,
                        },
                      ]}
                      onPress={async () => {
                        if (studentMealCheckIn?.status === 'Checked In') {
                          showToast({
                            tone: 'success',
                            title: `${studentMeal.label} already logged`,
                            subtitle: `Parent notified at ${studentMealCheckIn.checkedInAt}`,
                          });
                          return;
                        }
                        await triggerTestMealRing(studentMealKey);
                        showMealAlert(studentMealKey);
                      }}
                    >
                      <Ionicons
                        name={
                          studentMealCheckIn?.status === 'Checked In'
                            ? 'checkmark-circle'
                            : 'notifications-outline'
                        }
                        size={14}
                        color={colors.textInverse}
                      />
                      <Text style={styles.imInText}>
                        {studentMealCheckIn?.status === 'Checked In' ? "I'm In" : "Meal Ring / I'm In"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            {/* 4. Interactive Moody Dark Outpass Card */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('GatepassList')}
              style={styles.passHero}
            >
              <Image
                source={HOSTEL_IMAGES.gate}
                style={styles.passBgImg}
                resizeMode="cover"
              />
              <View style={styles.passScrim} />
              <View style={styles.passInner}>
                <View style={styles.passTop}>
                  <View style={styles.glassPill}>
                    <Ionicons name="airplane-outline" size={12} color={colors.textInverse} />
                    <Text style={styles.glassPillText}>
                      {myPass ? myPass.passCode : 'GATEPASS'}
                    </Text>
                  </View>
                  <StatusBadge label={myPass?.status ?? 'Apply'} tone={myPass?.status === 'Approved' ? 'success' : 'primary'} />
                </View>

                {myPass ? (
                  <View style={styles.passRouteRow}>
                    <Text style={styles.passCity}>PMIST</Text>
                    <View style={styles.passDots}>
                      <View style={styles.passLine} />
                      <Ionicons name="navigate" size={14} color={colors.textInverse} />
                      <View style={styles.passLine} />
                    </View>
                    <Text style={styles.passCity} numberOfLines={1}>
                      {myPass.destination.split(' ')[0].toUpperCase()}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.passEmptyTitle}>Plan your next outing</Text>
                )}

                <Text style={styles.passMeta}>
                  {myPass
                    ? `${myPass.fromDate} → ${myPass.toDate}`
                    : 'Tap to request Home Outpass or Daily Outing'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* 5. One-Tap Interactive Issue Chips */}
            <View>
              <View style={styles.inlineHeader}>
                <Text style={styles.sectionTitle}>Quick Fix Request</Text>
                <TouchableOpacity onPress={() => navigation.navigate('TicketList')}>
                  <Text style={styles.seeAll}>My Tickets</Text>
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickFixRow}
              >
                {[
                  { label: 'Plumbing', icon: 'water-outline' as const, bg: colors.moodyIndigo, cat: 'Maintenance', sub: 'Plumbing' },
                  { label: 'Electrical', icon: 'flash-outline' as const, bg: colors.moodyMidnight, cat: 'Maintenance', sub: 'Electrical' },
                  { label: 'Cleaning', icon: 'sparkles-outline' as const, bg: colors.moodyPine, cat: 'Cleaning', sub: undefined },
                  { label: 'Room Repair', icon: 'hammer-outline' as const, bg: colors.moodyTerracotta, cat: 'Maintenance', sub: 'Room Repairs' },
                  { label: 'Laundry', icon: 'shirt-outline' as const, bg: colors.moodyPlum, cat: 'Laundry', sub: undefined },
                ].map((q) => (
                  <TouchableOpacity
                    key={q.label}
                    activeOpacity={0.82}
                    onPress={() =>
                      navigation.navigate('TicketCreate', {
                        defaultCategory: q.cat,
                        defaultSubCategory: q.sub,
                      })
                    }
                    style={styles.fixCard}
                  >
                    <View style={[styles.fixIcon, { backgroundColor: q.bg }]}>
                      <Ionicons name={q.icon} size={20} color={colors.textInverse} />
                    </View>
                    <Text style={styles.fixLabel}>{q.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* 6. Announcements */}
            <View>
              <View style={styles.inlineHeader}>
                <Text style={styles.sectionTitle}>Campus Notices</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                  <Text style={styles.seeAll}>All</Text>
                </TouchableOpacity>
              </View>
              {announcements.slice(0, 2).map((a, idx) => (
                <ListRow
                  key={a.id}
                  icon="megaphone-outline"
                  title={a.title}
                  subtitle={a.date}
                  badge={a.isUrgent ? 'Urgent' : undefined}
                  last={idx === 1}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* ============ HOSTEL MANAGER ============ */}
        {role === 'hostel_manager' ? (
          <>
            <Text style={styles.heroHeading}>Today at PMIST Hostel</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
            >
              <VisualHeroCard
                image={HOSTEL_IMAGES.gate}
                tint="rose"
                icon="people-outline"
                cornerBadge="Live Headcount"
                eyebrow="Campus Gate"
                title="Inside Hostel"
                subtitle={`${checkedOutPasses.length} currently out on pass`}
                metricValue={`${insideCount}/${students.length}`}
                metricLabel="present"
                onPress={() => navigation.navigate('GatepassList')}
              />
              <VisualHeroCard
                image={HOSTEL_IMAGES.room}
                tint="sky"
                icon="cube-outline"
                cornerBadge="3D Bed Map"
                eyebrow="Accommodation"
                title="Rooms & Beds"
                subtitle="Tap any bed to allocate"
                metricValue={`${occPct}%`}
                metricLabel="filled"
                onPress={() => navigation.navigate('RoomDashboard')}
              />
              <VisualHeroCard
                image={HOSTEL_IMAGES.dining}
                tint="sand"
                icon="restaurant-outline"
                cornerBadge={currentMeal.time}
                eyebrow="Dining Hall"
                title={currentMeal.label}
                subtitle={`${currentMeal.foodPreparedKg} kg prepared`}
                metricValue={`${currentMeal.attendanceCount}`}
                metricLabel="served"
                onPress={() => navigation.navigate('MessDashboard')}
              />
              <VisualHeroCard
                tint="mint"
                icon="receipt-outline"
                cornerBadge="PO Pipeline"
                eyebrow="Inventory"
                title="Stores & Bills"
                subtitle={`${lowStockCount} items below reorder`}
                metricValue={`${inventory.length}`}
                metricLabel="SKUs"
                onPress={() => navigation.navigate('InventoryDashboard')}
              />
            </ScrollView>

            <SectionHeader
              title="Needs Attention"
              actionLabel="See all"
              onActionPress={() => navigation.navigate('OperationsHub')}
            />
            <View style={styles.kpiRow}>
              <KpiTile
                label="Pending Passes"
                value={pendingPasses.length}
                sublabel="Approve & print slip"
                icon="ticket-outline"
                accent
                onPress={() => navigation.navigate('GatepassList')}
              />
              <KpiTile
                label="Open Tickets"
                value={openTickets.length}
                sublabel={`${visitors.filter((v) => v.status !== 'Checked Out').length} active visitors`}
                icon="construct-outline"
                onPress={() => navigation.navigate('TicketList')}
              />
            </View>

            <SectionHeader
              title="Latest Tickets"
              actionLabel="Show all"
              onActionPress={() => navigation.navigate('TicketList')}
            />
            <View>
              {openTickets.slice(0, 3).map((t, idx, arr) => (
                <ListRow
                  key={t.id}
                  icon="build-outline"
                  title={t.title}
                  subtitle={`${t.ticketCode} · ${t.category}`}
                  badge={t.status}
                  onPress={() => navigation.navigate('TicketDetail', { ticketId: t.id })}
                  last={idx === arr.length - 1}
                />
              ))}
            </View>
          </>
        ) : null}

        {/* ============ PARENT — Zero Mess kg / Zero Room Inventory ============ */}
        {role === 'parent' ? (
          <>
            <Text style={styles.heroHeading}>Your Ward</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
            >
              <VisualHeroCard
                image={HOSTEL_IMAGES.gate}
                tint="mint"
                icon="school-outline"
                cornerBadge={linkedStudent.status}
                eyebrow="Linked Student"
                title={linkedStudent.name}
                subtitle={`${linkedStudent.hostelName} · Room ${linkedStudent.roomNumber}`}
                metricValue={`Yr ${linkedStudent.yearOfStudy}`}
                onPress={() => navigation.navigate('ParentCommunication')}
              />
              <VisualHeroCard
                image={HOSTEL_IMAGES.dining}
                tint="sand"
                icon="restaurant-outline"
                cornerBadge={`${wardCheckedInMeals}/5 Meals`}
                eyebrow="Meal Attendance"
                title="Today's Meals"
                subtitle="Tap to view check-in times"
                metricValue={`${wardCheckedInMeals}/5`}
                metricLabel="had"
                onPress={() => navigation.navigate('ParentCommunication')}
              />
              <VisualHeroCard
                image={HOSTEL_IMAGES.clinic}
                tint="rose"
                icon="call-outline"
                cornerBadge="24×7 Desk"
                eyebrow="Emergency"
                title="Warden Office"
                subtitle="+91 4362 264 600"
                metricValue="Open"
                onPress={() => navigation.navigate('ParentCommunication')}
              />
            </ScrollView>

            <SectionHeader
              title="Recent Notices"
              actionLabel="Portal"
              onActionPress={() => navigation.navigate('ParentCommunication')}
            />
            <View>
              {announcements.map((a, idx, arr) => (
                <ListRow
                  key={a.id}
                  icon="notifications-outline"
                  title={a.title}
                  subtitle={a.date}
                  badge={a.isUrgent ? 'Urgent' : undefined}
                  last={idx === arr.length - 1}
                />
              ))}
            </View>
          </>
        ) : null}

        {/* ============ MAINTENANCE — Strictly Tickets Only ============ */}
        {role === 'maintenance_staff' ? (
          <>
            <Text style={styles.heroHeading}>Assigned Work</Text>
            <View style={styles.kpiRow}>
              <KpiTile
                label="Open Jobs"
                value={openTickets.filter((t) => t.category === 'Maintenance').length}
                sublabel="Maintenance queue"
                icon="construct-outline"
                accent
                onPress={() => navigation.navigate('MaintenanceDashboard')}
              />
              <KpiTile
                label="In Progress"
                value={tickets.filter((t) => t.status === 'In Progress').length}
                sublabel="Active repairs"
                icon="time-outline"
                onPress={() => navigation.navigate('MaintenanceDashboard')}
              />
            </View>

            <SectionHeader
              title="Ticket Queue"
              actionLabel="Show all"
              onActionPress={() => navigation.navigate('MaintenanceDashboard')}
            />
            <View>
              {openTickets.map((t, idx, arr) => (
                <ListRow
                  key={t.id}
                  icon="build-outline"
                  title={t.title}
                  subtitle={`${t.ticketCode} · ${t.location}`}
                  badge={t.status}
                  onPress={() => navigation.navigate('TicketDetail', { ticketId: t.id })}
                  last={idx === arr.length - 1}
                />
              ))}
            </View>
          </>
        ) : null}

        {/* ============ HEALTH / MEDICAL — Restricted Clinic View ============ */}
        {role === 'medical_staff' ? (
          <>
            <Text style={styles.heroHeading}>Health Centre</Text>
            <View style={styles.kpiRow}>
              <KpiTile
                label="Active Cases"
                value={medicalIncidents.filter((m) => m.status !== 'Resolved').length}
                sublabel="Restricted access"
                icon="medkit-outline"
                accent
                onPress={() => navigation.navigate('HealthDashboard')}
              />
              <KpiTile
                label="Follow-ups"
                value={medicalIncidents.filter((m) => m.status === 'Follow-up Required').length}
                sublabel="Scheduled"
                icon="calendar-outline"
                onPress={() => navigation.navigate('HealthDashboard')}
              />
            </View>

            <SectionHeader
              title="Recent Incidents"
              actionLabel="Records"
              onActionPress={() => navigation.navigate('HealthDashboard')}
            />
            <View>
              {medicalIncidents.map((m, idx, arr) => (
                <ListRow
                  key={m.id}
                  icon="pulse-outline"
                  title={`${m.studentName} · ${m.room}`}
                  subtitle={m.summary}
                  badge={m.status}
                  onPress={() => navigation.navigate('HealthDashboard')}
                  last={idx === arr.length - 1}
                />
              ))}
            </View>
          </>
        ) : null}

        {/* Fallback for other internal roles */}
        {!['student', 'hostel_manager', 'parent', 'maintenance_staff', 'medical_staff'].includes(
          role
        ) ? (
          <View>
            {allowedModules.map((key, idx, arr) => {
              const meta = MODULE_META[key];
              return (
                <ListRow
                  key={key}
                  icon={meta.icon as any}
                  title={meta.title}
                  subtitle={meta.subtitle}
                  onPress={() => navigation.navigate(meta.route)}
                  last={idx === arr.length - 1}
                />
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function MoodyIconTile({
  bg,
  icon,
  label,
  sub,
  onPress,
}: {
  bg: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.moodyTile, { backgroundColor: bg }]}
    >
      <View style={styles.moodyIconCircle}>
        <Ionicons name={icon} size={20} color={colors.textInverse} />
      </View>
      <View>
        <Text style={styles.moodyTileLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.moodyTileSub} numberOfLines={1}>
          {sub}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 76 },
  searchWrap: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  heroHeading: {
    ...typography.h1,
    marginBottom: spacing.md + 2,
  },
  carousel: {
    gap: spacing.lg,
    paddingBottom: spacing.md,
    paddingRight: spacing.xl,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.md + 2,
  },

  // Moody interactive Student flow styles
  studentFlow: {
    gap: spacing.xxl + 6, // Generous 30px vertical breathing space between sections!
  },
  studentGreeting: {
    ...typography.display,
  },
  studentSub: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  roomHero: {
    height: 204,
    borderRadius: radius.xl,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.lg + 2,
    backgroundColor: colors.moodyMidnight,
    ...cardShadow,
  },
  roomHeroImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  roomHeroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
  },
  roomHeroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  glassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  glassPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textInverse,
  },
  roomHeroBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  roomHeroTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: -0.3,
  },
  roomHeroMeta: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.86)',
    marginTop: 2,
  },
  whiteCtaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  whiteCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  moodyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  moodyTile: {
    width: '30.5%',
    minHeight: 112,
    borderRadius: radius.lg + 2,
    padding: spacing.md,
    justifyContent: 'space-between',
    ...cardShadow,
  },
  moodyIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodyTileLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textInverse,
  },
  moodyTileSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 1,
  },
  inlineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    textDecorationLine: 'underline',
  },
  sessionPills: {
    gap: spacing.sm + 2,
    paddingBottom: spacing.md,
  },
  sessionChip: {
    paddingHorizontal: spacing.md + 4,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  sessionChipActive: {
    backgroundColor: colors.moodyTerracotta,
  },
  sessionChipLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sessionChipLabelActive: {
    color: colors.textInverse,
  },
  sessionChipTime: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  sessionChipTimeActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  menuShowcase: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...cardShadow,
  },
  menuImgWrap: {
    height: 120,
    position: 'relative',
  },
  menuImg: {
    width: '100%',
    height: '100%',
  },
  menuImgScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(41, 37, 36, 0.45)',
  },
  menuImgCaption: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.lg,
  },
  menuImgTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textInverse,
  },
  menuImgTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.86)',
    marginTop: 1,
  },
  menuBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  dishWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dishPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.moodyTerracottaSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  dishText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.moodyTerracotta,
  },
  voteStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  votePrompt: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  voteMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.moodyMidnight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  voteMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textInverse,
  },
  mealCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  mealCheckLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  imInPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  imInText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textInverse,
  },
  passHero: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.moodyEspresso,
    minHeight: 158,
    ...cardShadow,
  },
  passBgImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  passScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(28, 25, 23, 0.72)',
  },
  passInner: {
    padding: spacing.lg + 2,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  passTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passRouteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  passCity: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textInverse,
    letterSpacing: 0.4,
  },
  passDots: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  passLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  passEmptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textInverse,
  },
  passMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.82)',
  },
  quickFixRow: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
    paddingRight: spacing.lg,
  },
  fixCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    minWidth: 96,
  },
  fixIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fixLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
