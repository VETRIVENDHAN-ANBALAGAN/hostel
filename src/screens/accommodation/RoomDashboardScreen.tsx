import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canManageRooms, canViewRoomInventory, ROLES } from '../../constants';
import { RoomRecord } from '../../types';
import {
  AppButton,
  Card,
  ChipSelect,
  FilterChips,
  InfoRow,
  KpiTile,
  ListRow,
  RestrictedAccessView,
  StatusBadge,
  StickyActionBar,
} from '../../components';
import { colors, floatingShadow, radius, spacing, typography } from '../../theme';

interface SelectedBed {
  room: RoomRecord;
  bedNumber: string;
  occupant?: RoomRecord['occupants'][number];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function RoomDashboardScreen() {
  const { rooms, students, allocateBed, removeOccupant, activeRole } = useAppState();
  const { showPopup, showToast } = useFeedback();
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [blockFilter, setBlockFilter] = useState('All');
  const [selectedBed, setSelectedBed] = useState<SelectedBed | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pickStudentId, setPickStudentId] = useState(students[0]?.studentId ?? '');

  const canEdit = activeRole ? canManageRooms(activeRole) : false;
  const canViewRooms = activeRole ? canViewRoomInventory(activeRole) : false;

  const stats = useMemo(() => {
    const residential = rooms.filter((r) => !r.isGuestRoom);
    const totalBeds = residential.reduce((s, r) => s + r.capacity, 0);
    const occupiedBeds = residential.reduce((s, r) => s + r.occupants.length, 0);
    const vacantBeds = residential.reduce(
      (s, r) =>
        r.status === 'Maintenance' ? s : s + Math.max(0, r.capacity - r.occupants.length),
      0
    );
    return { totalBeds, occupiedBeds, vacantBeds, roomCount: residential.length };
  }, [rooms]);

  const blocks = useMemo(
    () => ['All', ...Array.from(new Set(rooms.map((r) => r.block)))],
    [rooms]
  );

  // Strict RBAC gate: hostel-wide room counts, bed availability & 3D floor map are restricted
  if (!canViewRooms) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Room Inventory Restricted"
          message="Hostel-wide room counts, vacant bed data, occupancy status, and the 3D floor map are restricted to the Hostel Manager."
          roleLabel={activeRole ? ROLES[activeRole].label : undefined}
        />
      </ScrollView>
    );
  }

  const visibleRooms = rooms.filter((r) => blockFilter === 'All' || r.block === blockFilter);

  const handleAllocate = () => {
    if (!selectedBed) return;
    const res = allocateBed(selectedBed.room.id, pickStudentId, selectedBed.bedNumber);
    if (res.ok) {
      showPopup({
        tone: 'assigned',
        icon: 'bed',
        title: 'Bed Allocated',
        message: res.message,
        meta: `${selectedBed.room.roomNumber} · ${selectedBed.bedNumber}`,
      });
      setSheetOpen(false);
      setSelectedBed(null);
    } else {
      showPopup({ tone: 'warning', title: 'Cannot Allocate', message: res.message });
    }
  };

  const handleVacate = () => {
    if (!selectedBed?.occupant) return;
    removeOccupant(selectedBed.room.id, selectedBed.occupant.studentId);
    showToast({
      tone: 'info',
      title: 'Bed Vacated',
      subtitle: `${selectedBed.occupant.name} removed from ${selectedBed.room.roomNumber}.`,
    });
    setSheetOpen(false);
    setSelectedBed(null);
  };

  const renderBedSlots = (room: RoomRecord) => {
    const bedLabels = Array.from({ length: room.capacity }, (_, i) => `Bed ${i + 1}`);
    const isMaint = room.status === 'Maintenance';
    const isGuest = Boolean(room.isGuestRoom);

    return (
      <View style={styles.floorPlan}>
        <View style={styles.corridorBar}>
          <Ionicons name="enter-outline" size={12} color={colors.textMuted} />
          <Text style={styles.corridorText}>
            {isGuest ? 'SUITE ENTRANCE' : 'DOOR & CORRIDOR'}
          </Text>
          <Ionicons name="sunny-outline" size={12} color={colors.textMuted} />
        </View>

        <View style={[styles.bedGrid, room.capacity === 1 && { justifyContent: 'center' }]}>
          {bedLabels.map((bedLabel) => {
            const occ = room.occupants.find((o) => o.bedNumber === bedLabel);
            const isSelected =
              selectedBed?.room.id === room.id && selectedBed?.bedNumber === bedLabel;

            const bedStyle = isSelected
              ? styles.bedSelected
              : isMaint
              ? styles.bedMaint
              : occ
              ? styles.bedOccupied
              : isGuest && room.status === 'Guest Reserved'
              ? styles.bedReserved
              : styles.bedAvailable;

            const pillowStyle = isSelected
              ? styles.pillowSelected
              : isMaint
              ? styles.pillowMaint
              : occ
              ? styles.pillowOccupied
              : isGuest && room.status === 'Guest Reserved'
              ? styles.pillowReserved
              : styles.pillowAvailable;

            return (
              <TouchableOpacity
                key={bedLabel}
                activeOpacity={0.8}
                onPress={() => setSelectedBed({ room, bedNumber: bedLabel, occupant: occ })}
                style={[styles.bedBase, bedStyle, room.capacity === 1 && styles.bedSingle]}
              >
                <View style={[styles.pillow, pillowStyle]} />
                <Text
                  style={[
                    styles.bedCode,
                    isSelected && { color: colors.textInverse },
                    occ && !isSelected && { color: colors.ink },
                    isMaint && !isSelected && { color: colors.danger },
                  ]}
                >
                  {occ ? getInitials(occ.name) : bedLabel.replace('Bed ', 'B')}
                </Text>
                <Text
                  style={[
                    styles.bedState,
                    isSelected && { color: 'rgba(255,255,255,0.88)' },
                  ]}
                  numberOfLines={1}
                >
                  {isMaint
                    ? 'Hold'
                    : occ
                    ? occ.name.split(' ')[0]
                    : isGuest && room.status === 'Guest Reserved'
                    ? 'Booked'
                    : 'Open'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          selectedBed && { paddingBottom: 116 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.kpiRow}>
          <KpiTile
            label="Occupied Beds"
            value={`${stats.occupiedBeds}/${stats.totalBeds}`}
            icon="bed-outline"
            accent
          />
          <KpiTile
            label="Vacant Beds"
            value={stats.vacantBeds}
            sublabel={`${stats.roomCount} rooms`}
            icon="checkmark-circle-outline"
          />
        </View>

        {/* Airbnb pill toggle */}
        <View style={styles.segmented}>
          <TouchableOpacity
            style={[styles.segBtn, viewMode === 'map' && styles.segActive]}
            onPress={() => setViewMode('map')}
          >
            <Ionicons
              name="cube-outline"
              size={15}
              color={viewMode === 'map' ? colors.textPrimary : colors.textMuted}
            />
            <Text style={[styles.segText, viewMode === 'map' && styles.segTextActive]}>
              3D Floor Map
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, viewMode === 'list' && styles.segActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons
              name="list-outline"
              size={15}
              color={viewMode === 'list' ? colors.textPrimary : colors.textMuted}
            />
            <Text style={[styles.segText, viewMode === 'list' && styles.segTextActive]}>
              List View
            </Text>
          </TouchableOpacity>
        </View>

        <FilterChips
          options={blocks.map((b) => ({ label: b, value: b }))}
          selected={blockFilter}
          onSelect={setBlockFilter}
        />

        {viewMode === 'map' ? (
          <>
            <View style={styles.legend}>
              <LegendDot color={colors.successBg} border={colors.successBorder} label="Open" />
              <LegendDot color={colors.tintSlate} border="#CBD5E1" label="Occupied" />
              <LegendDot color={colors.dangerBg} border={colors.dangerBorder} label="Hold" />
              <LegendDot color={colors.primary} border={colors.primary} label="Selected" />
            </View>

            <View style={{ gap: spacing.xl }}>
              {visibleRooms.map((room) => {
                const openBeds = Math.max(0, room.capacity - room.occupants.length);
                const bannerBg =
                  room.status === 'Maintenance'
                    ? colors.tintSand
                    : room.isGuestRoom
                    ? colors.tintRose
                    : colors.tintSky;

                return (
                  <Card key={room.id} padded={false} style={styles.roomCard}>
                    {/* Airbnb listing-style tinted header strip */}
                    <View style={[styles.roomBanner, { backgroundColor: bannerBg }]}>
                      <View>
                        <Text style={styles.roomTitle}>
                          {room.roomNumber} · {room.roomType}
                        </Text>
                        <Text style={styles.roomSub}>
                          {room.block} · Floor {room.floor}
                        </Text>
                      </View>
                      <StatusBadge
                        label={
                          room.status === 'Maintenance'
                            ? 'Hold'
                            : openBeds === 0
                            ? 'Full'
                            : `${openBeds} open`
                        }
                        tone={
                          room.status === 'Maintenance'
                            ? 'warning'
                            : openBeds === 0
                            ? 'neutral'
                            : 'success'
                        }
                      />
                    </View>

                    <View style={styles.roomBody}>{renderBedSlots(room)}</View>
                  </Card>
                );
              })}
            </View>
          </>
        ) : (
          <View style={{ marginTop: spacing.sm }}>
            {visibleRooms.map((rm, idx) => (
              <ListRow
                key={rm.id}
                icon={rm.isGuestRoom ? 'home-outline' : 'bed-outline'}
                title={`${rm.roomNumber} · ${rm.roomType}`}
                subtitle={`${rm.block} · ${rm.occupants.length}/${rm.capacity} occupied`}
                badge={rm.status}
                onPress={() => {
                  setBlockFilter(rm.block);
                  setViewMode('map');
                }}
                last={idx === visibleRooms.length - 1}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* MakeMyTrip / Airbnb Sticky Bottom Selection Bar */}
      {selectedBed ? (
        <StickyActionBar
          title={`${selectedBed.room.roomNumber} · ${selectedBed.bedNumber}`}
          subtitle={
            selectedBed.room.status === 'Maintenance'
              ? 'Under maintenance hold'
              : selectedBed.occupant
              ? selectedBed.occupant.name
              : 'Available for allocation'
          }
          secondaryLabel="Clear"
          onSecondaryPress={() => setSelectedBed(null)}
          ctaLabel={
            selectedBed.room.status === 'Maintenance'
              ? 'View'
              : selectedBed.occupant
              ? 'Details'
              : canEdit
              ? 'Allocate'
              : 'View'
          }
          onPress={() => setSheetOpen(true)}
        />
      ) : null}

      {/* Bottom Sheet for Student Assignment / Occupant Details */}
      <Modal
        visible={sheetOpen && Boolean(selectedBed)}
        transparent
        animationType="fade"
        onRequestClose={() => setSheetOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSheetOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            {selectedBed ? (
              <>
                <View style={styles.sheetHeader}>
                  <View>
                    <Text style={styles.sheetTitle}>
                      {selectedBed.room.roomNumber} · {selectedBed.bedNumber}
                    </Text>
                    <Text style={styles.roomSub}>
                      {selectedBed.room.hostelName} · {selectedBed.room.block}
                    </Text>
                  </View>
                  <StatusBadge
                    label={
                      selectedBed.room.status === 'Maintenance'
                        ? 'Hold'
                        : selectedBed.occupant
                        ? 'Occupied'
                        : 'Available'
                    }
                  />
                </View>

                {selectedBed.room.status === 'Maintenance' ? (
                  <Text style={styles.maintNote}>
                    This room is on maintenance hold and cannot accept new allocations.
                  </Text>
                ) : selectedBed.occupant ? (
                  <View style={{ marginBottom: spacing.sm }}>
                    <InfoRow label="Occupant" value={selectedBed.occupant.name} />
                    <InfoRow label="Student ID" value={selectedBed.occupant.studentId} />
                    <InfoRow
                      label="Year of Study"
                      value={`Year ${selectedBed.occupant.yearOfStudy}`}
                      last
                    />
                    {canEdit ? (
                      <AppButton
                        title="Vacate Bed"
                        variant="danger"
                        onPress={handleVacate}
                        style={{ marginTop: spacing.lg }}
                      />
                    ) : null}
                  </View>
                ) : canEdit ? (
                  <View>
                    <ChipSelect
                      label="Select Student"
                      options={students.map((s) => ({
                        label: `${s.name} (${s.roomNumber})`,
                        value: s.studentId,
                      }))}
                      selected={pickStudentId}
                      onSelect={setPickStudentId}
                    />
                    <AppButton
                      title="Confirm Allocation"
                      onPress={handleAllocate}
                      style={{ marginTop: spacing.sm }}
                    />
                  </View>
                ) : (
                  <Text style={styles.maintNote}>This bed is currently open.</Text>
                )}
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function LegendDot({ color, border, label }: { color: string; border: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color, borderColor: border }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  kpiRow: { flexDirection: 'row', gap: spacing.md + 2, marginBottom: spacing.xl },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.sm,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  segActive: {
    backgroundColor: colors.surface,
    ...floatingShadow,
  },
  segText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  segTextActive: { color: colors.textPrimary },
  legend: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: 2,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 4, borderWidth: 1 },
  legendText: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
  roomCard: { overflow: 'hidden' },
  roomBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  roomTitle: { ...typography.h3 },
  roomSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  roomBody: { padding: spacing.md + 2 },
  floorPlan: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  corridorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#DFDFDF',
    borderStyle: 'dashed',
  },
  corridorText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.7,
  },
  bedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
    justifyContent: 'space-between',
  },
  bedBase: {
    width: '47.5%',
    minHeight: 76,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderBottomWidth: 5, // Tactile 3D extruded bed depth
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs + 2,
    paddingBottom: spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bedSingle: {
    width: '72%',
  },
  bedAvailable: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
    borderBottomColor: '#6EE7B7',
  },
  bedOccupied: {
    backgroundColor: colors.tintSlate,
    borderColor: '#CBD5E1',
    borderBottomColor: '#94A3B8',
  },
  bedReserved: {
    backgroundColor: colors.tintSand,
    borderColor: colors.warningBorder,
    borderBottomColor: '#F59E0B',
  },
  bedMaint: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.dangerBorder,
    borderBottomColor: '#F87171',
  },
  bedSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
    borderBottomColor: colors.primaryDark,
  },
  pillow: {
    width: '68%',
    height: 10,
    borderRadius: 4,
    marginBottom: 2,
  },
  pillowAvailable: { backgroundColor: '#A7F3D0' },
  pillowOccupied: { backgroundColor: '#CBD5E1' },
  pillowReserved: { backgroundColor: '#FDE68A' },
  pillowMaint: { backgroundColor: '#FECACA' },
  pillowSelected: { backgroundColor: 'rgba(255,255,255,0.35)' },
  bedCode: { fontSize: 15, fontWeight: '700', color: colors.success },
  bedState: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl + 6,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D6D6D6',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sheetTitle: { ...typography.h2 },
  maintNote: { ...typography.bodyMuted, marginBottom: spacing.md },
});
