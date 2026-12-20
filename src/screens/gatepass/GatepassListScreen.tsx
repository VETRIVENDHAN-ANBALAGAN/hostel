import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canApproveGatepass, canRecordGateExitReturn } from '../../constants';
import { GatepassRecord } from '../../types';
import {
  AppButton,
  Card,
  EmptyState,
  FilterChips,
  InfoRow,
  KpiTile,
  StatusBadge,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function GatepassListScreen() {
  const navigation = useNavigation<any>();
  const {
    activeRole,
    students,
    gatepasses,
    linkedStudent,
    reviewGatepass,
    recordGateExit,
    recordGateReturn,
    rules,
  } = useAppState();
  const { showPopup, showToast } = useFeedback();
  const [filter, setFilter] = useState('All');
  const [slipPass, setSlipPass] = useState<GatepassRecord | null>(null);

  const canApprove = activeRole ? canApproveGatepass(activeRole) : false;
  const canGate = activeRole ? canRecordGateExitReturn(activeRole) : false;
  const isManager = activeRole === 'hostel_manager' || activeRole === 'hostel_admin';

  const headcount = useMemo(() => {
    const total = students.length;
    const outNow = gatepasses.filter((g) => g.status === 'Checked Out').length;
    const issued = gatepasses.filter((g) =>
      ['Approved', 'Checked Out', 'Returned'].includes(g.status)
    ).length;
    return {
      total,
      inside: Math.max(0, total - outNow),
      outNow,
      issued,
    };
  }, [students, gatepasses]);

  const list = useMemo(() => {
    return gatepasses.filter((g) => {
      if (activeRole === 'student' || activeRole === 'parent') {
        if (g.studentId !== linkedStudent.studentId) return false;
      }
      if (filter !== 'All' && g.status !== filter) return false;
      return true;
    });
  }, [gatepasses, activeRole, linkedStudent, filter]);

  const handleShareSlip = async (gp: GatepassRecord) => {
    const receipt = [
      '================================',
      'PMIST HOSTEL — OUTPASS SLIP',
      '================================',
      `Pass Code   : ${gp.passCode}`,
      `Type        : ${gp.type}`,
      `Status      : ${gp.status}`,
      '--------------------------------',
      `Student     : ${gp.studentName} (${gp.studentId})`,
      `Year        : Year ${gp.yearOfStudy}`,
      `Room        : ${gp.blockRoom}`,
      `Destination : ${gp.destination}`,
      `Reason      : ${gp.reason}`,
      `Valid Window: ${gp.fromDate} → ${gp.toDate}`,
      gp.reviewedBy ? `Approved By : ${gp.reviewedBy}` : '',
      gp.exitTime ? `Gate Exit   : ${gp.exitTime}` : '',
      gp.returnTime ? `Gate Return : ${gp.returnTime}` : '',
      '--------------------------------',
      `Headcount   : Logged (Inside: ${headcount.inside}/${headcount.total})`,
      '================================',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await Share.share({
        title: `Outpass Slip ${gp.passCode}`,
        message: receipt,
      });
    } catch {
      showToast({ tone: 'danger', title: 'Share Failed', subtitle: 'Unable to open print/share sheet.' });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {isManager ? (
        <View style={styles.headcountGrid}>
          <KpiTile
            label="Inside Hostel"
            value={`${headcount.inside}/${headcount.total}`}
            sublabel="Live headcount"
            icon="people-outline"
            accent
          />
          <KpiTile
            label="Out on Pass"
            value={headcount.outNow}
            sublabel={`${headcount.issued} passes logged`}
            icon="walk-outline"
          />
        </View>
      ) : null}

      <View style={styles.toolbar}>
        <Text style={styles.policyText} numberOfLines={1}>
          Curfew {rules.dailyOutingCurfewTime} · 1st-yr:{' '}
          {rules.firstYearDailyOutingAllowed ? 'Open' : 'Restricted'}
        </Text>
        {(activeRole === 'student' || isManager) ? (
          <AppButton
            title="+ Apply"
            onPress={() => navigation.navigate('GatepassCreate')}
            style={{ paddingVertical: 9, paddingHorizontal: 16 }}
          />
        ) : null}
      </View>

      <FilterChips
        options={[
          { label: 'All', value: 'All' },
          { label: 'Pending', value: 'Pending' },
          { label: 'Approved', value: 'Approved' },
          { label: 'Checked Out', value: 'Checked Out' },
          { label: 'Returned', value: 'Returned' },
          { label: 'Rejected', value: 'Rejected' },
        ]}
        selected={filter}
        onSelect={setFilter}
      />

      <View style={{ gap: spacing.xl, marginTop: spacing.md }}>
        {list.length === 0 ? (
          <EmptyState
            icon="ticket-outline"
            title="No gatepasses"
            subtitle="Try another filter."
          />
        ) : (
          list.map((gp) => (
            <Card key={gp.id} style={styles.passCard}>
              {/* Header row */}
              <View style={styles.rowBetween}>
                <Text style={styles.code}>
                  {gp.passCode} · {gp.type}
                </Text>
                <StatusBadge label={gp.status} />
              </View>

              {/* MakeMyTrip Boarding-Pass Route Row */}
              <View style={styles.routeRow}>
                <View style={styles.routeCol}>
                  <Text style={styles.routeCode}>PMIST</Text>
                  <Text style={styles.routeSub} numberOfLines={1}>
                    {gp.blockRoom}
                  </Text>
                </View>

                <View style={styles.routeLineWrap}>
                  <View style={styles.routeDot} />
                  <View style={styles.routeDash} />
                  <Ionicons name="navigate" size={14} color={colors.primary} />
                  <View style={styles.routeDash} />
                  <View style={styles.routeDot} />
                </View>

                <View style={[styles.routeCol, { alignItems: 'flex-end' }]}>
                  <Text style={styles.routeCode} numberOfLines={1}>
                    {gp.destination.split(' ')[0].toUpperCase()}
                  </Text>
                  <Text style={styles.routeSub} numberOfLines={1}>
                    {gp.destination}
                  </Text>
                </View>
              </View>

              {/* Perforated Tear Line */}
              <View style={styles.dashed} />

              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName} numberOfLines={1}>
                    {gp.studentName} · Year {gp.yearOfStudy}
                  </Text>
                  <Text style={styles.windowText} numberOfLines={1}>
                    {gp.fromDate} → {gp.toDate}
                  </Text>
                </View>
              </View>

              {canApprove && gp.status === 'Pending' ? (
                <View style={styles.btnRow}>
                  <AppButton
                    title="Approve"
                    onPress={() => {
                      reviewGatepass(gp.id, true);
                      showPopup({
                        tone: 'success',
                        icon: 'ticket',
                        title: 'Outpass Approved',
                        message: `${gp.studentName}'s pass is recorded in the live hostel headcount and ready to print.`,
                        meta: `${gp.passCode} · ${gp.type}`,
                        primaryLabel: 'Print Slip',
                        onPrimary: () => setSlipPass({ ...gp, status: 'Approved' }),
                        secondaryLabel: 'Close',
                      });
                    }}
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Reject"
                    variant="secondary"
                    onPress={() => reviewGatepass(gp.id, false)}
                    style={{ flex: 1 }}
                  />
                </View>
              ) : null}

              {['Approved', 'Checked Out', 'Returned'].includes(gp.status) ? (
                <View style={styles.btnRow}>
                  {canGate && gp.status === 'Approved' ? (
                    <AppButton
                      title="Mark Exit"
                      variant="ink"
                      onPress={() => recordGateExit(gp.id)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {canGate && gp.status === 'Checked Out' ? (
                    <AppButton
                      title="Mark Return"
                      variant="ink"
                      onPress={() => recordGateReturn(gp.id)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {isManager ? (
                    <AppButton
                      title="Print Slip"
                      variant="outline"
                      onPress={() => setSlipPass(gp)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              ) : null}
            </Card>
          ))
        )}
      </View>

      {/* MakeMyTrip Digital Boarding-Pass Printable Outpass Slip */}
      <Modal
        visible={Boolean(slipPass)}
        transparent
        animationType="fade"
        onRequestClose={() => setSlipPass(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSlipPass(null)}>
          <Pressable style={styles.slipSheet} onPress={() => {}}>
            <View style={styles.handle} />
            {slipPass ? (
              <>
                <View style={styles.receipt}>
                  <View style={styles.receiptTop}>
                    <Text style={styles.receiptBrand}>PMIST HOSTEL</Text>
                    <Text style={styles.receiptTitle}>{slipPass.passCode}</Text>
                    <Text style={styles.receiptSub}>{slipPass.type.toUpperCase()}</Text>
                  </View>

                  <View style={styles.receiptBody}>
                    <InfoRow label="Student" value={slipPass.studentName} />
                    <InfoRow label="ID" value={slipPass.studentId} />
                    <InfoRow label="Room" value={slipPass.blockRoom} />
                    <InfoRow label="Destination" value={slipPass.destination} />
                    <InfoRow label="Window" value={`${slipPass.fromDate} → ${slipPass.toDate}`} />
                    <InfoRow label="Approved By" value={slipPass.reviewedBy ?? 'Hostel Office'} />
                    <InfoRow label="Status" value={slipPass.status} last />

                    <View style={styles.dashed} />

                    <View style={styles.headcountTag}>
                      <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                      <Text style={styles.headcountTagText}>
                        Headcount Logged · Inside: {headcount.inside}/{headcount.total}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={[styles.btnRow, { marginTop: spacing.lg }]}>
                  <AppButton
                    title="Close"
                    variant="secondary"
                    onPress={() => setSlipPass(null)}
                    style={{ flex: 0.38 }}
                  />
                  <AppButton
                    title="Print / Share Slip"
                    onPress={() => handleShareSlip(slipPass)}
                    style={{ flex: 0.62 }}
                  />
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  headcountGrid: { flexDirection: 'row', gap: spacing.md + 2, marginBottom: spacing.xl },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  policyText: { fontSize: 12, color: colors.textMuted, flex: 1 },
  passCard: { padding: spacing.lg },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  code: { fontSize: 12, fontWeight: '700', color: colors.primary },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  routeCol: { flex: 0.34 },
  routeCode: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.3 },
  routeSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  routeLineWrap: {
    flex: 0.32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  routeDash: {
    flex: 1,
    height: 1.5,
    backgroundColor: colors.border,
  },
  dashed: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderStyle: 'dashed',
    marginVertical: spacing.md,
  },
  studentName: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  windowText: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  slipSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl + 4,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D6D6D6',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  receipt: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  receiptTop: {
    backgroundColor: colors.ink,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  receiptBrand: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.72)', letterSpacing: 1.2 },
  receiptTitle: { fontSize: 22, fontWeight: '700', color: colors.textInverse, marginTop: 4 },
  receiptSub: { fontSize: 11, fontWeight: '600', color: '#FDA4AF', marginTop: 2, letterSpacing: 0.8 },
  receiptBody: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  headcountTag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.successBg,
    borderRadius: radius.pill,
    paddingVertical: 9,
  },
  headcountTagText: { fontSize: 12, fontWeight: '600', color: colors.success },
});
