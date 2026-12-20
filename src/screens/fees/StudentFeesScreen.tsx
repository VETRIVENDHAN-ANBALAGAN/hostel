import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canPayFees, canViewFees, ROLES } from '../../constants';
import { FeeBillRecord, PaymentMethod } from '../../types';
import { formatCurrencyINR } from '../../utils/formatters';
import {
  AppButton,
  Card,
  EmptyState,
  FilterChips,
  InfoRow,
  RestrictedAccessView,
  SectionHeader,
  StatusBadge,
} from '../../components';
import { cardShadow, colors, radius, spacing, typography } from '../../theme';

const METHODS: { value: PaymentMethod; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'UPI', label: 'UPI (GPay / PhonePe)', icon: 'phone-portrait-outline' },
  { value: 'Card', label: 'Debit / Credit Card', icon: 'card-outline' },
  { value: 'Net Banking', label: 'Net Banking', icon: 'business-outline' },
];

export function StudentFeesScreen() {
  const { activeRole, feeBills, linkedStudent, payFeeBill } = useAppState();
  const { showPopup, showToast } = useFeedback();

  const [filter, setFilter] = useState('All');
  const [selectedBill, setSelectedBill] = useState<FeeBillRecord | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [receiptBill, setReceiptBill] = useState<FeeBillRecord | null>(null);

  const allowed = activeRole ? canViewFees(activeRole) : false;
  const allowPay = activeRole ? canPayFees(activeRole) : false;
  const isManager = activeRole === 'hostel_manager' || activeRole === 'hostel_admin';

  const scopedBills = useMemo(() => {
    const base = isManager
      ? feeBills
      : feeBills.filter((b) => b.studentId === linkedStudent.studentId);
    if (filter === 'All') return base;
    return base.filter((b) => b.status === filter);
  }, [feeBills, isManager, linkedStudent.studentId, filter]);

  const totals = useMemo(() => {
    const base = isManager
      ? feeBills
      : feeBills.filter((b) => b.studentId === linkedStudent.studentId);
    const pending = base
      .filter((b) => b.status !== 'Paid')
      .reduce((s, b) => s + b.amount, 0);
    const paid = base
      .filter((b) => b.status === 'Paid')
      .reduce((s, b) => s + b.amount, 0);
    const nextDue = base.find((b) => b.status !== 'Paid');
    return { pending, paid, nextDue };
  }, [feeBills, isManager, linkedStudent.studentId]);

  if (!allowed) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Fees & Billing Restricted"
          message="Hostel and mess fee records are restricted to Students, linked Parents, and authorized Administration."
          roleLabel={activeRole ? ROLES[activeRole].label : undefined}
        />
      </ScrollView>
    );
  }

  const handleConfirmPay = () => {
    if (!selectedBill) return;
    const paid = payFeeBill(selectedBill.id, method);
    setSelectedBill(null);
    if (!paid) return;
    showPopup({
      tone: 'success',
      icon: 'checkmark-circle',
      title: 'Payment Successful',
      message: `${paid.title} (${formatCurrencyINR(paid.amount)}) settled via ${method}. This is a prototype simulation — no real charge was made.`,
      meta: `Receipt · ${paid.receiptRef}`,
      primaryLabel: 'View Receipt',
      onPrimary: () => setReceiptBill(paid),
      secondaryLabel: 'Done',
    });
  };

  const handleShareReceipt = async (bill: FeeBillRecord) => {
    const text = [
      '================================',
      'PMIST HOSTEL — FEE RECEIPT',
      '================================',
      `Receipt Ref : ${bill.receiptRef ?? 'PENDING'}`,
      `Bill No.    : ${bill.billNumber}`,
      `Category    : ${bill.category}`,
      `Title       : ${bill.title}`,
      '--------------------------------',
      `Student     : ${bill.studentName} (${bill.studentId})`,
      `Period      : ${bill.billingPeriod}`,
      `Amount Paid : ${formatCurrencyINR(bill.amount)}`,
      `Method      : ${bill.paymentMethod ?? '—'}`,
      `Paid At     : ${bill.paidAt ?? '—'}`,
      '================================',
      'Note: Simulated prototype receipt.',
    ].join('\n');

    try {
      await Share.share({ title: `Receipt ${bill.receiptRef}`, message: text });
    } catch {
      showToast({ tone: 'danger', title: 'Unable to open share sheet' });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Moody Indigo Balance Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroEyebrow}>
              {isManager ? 'STUDENT COLLECTIONS' : 'TOTAL PENDING'}
            </Text>
            <Text style={styles.heroAmount}>{formatCurrencyINR(totals.pending)}</Text>
          </View>
          <View style={styles.heroIconWrap}>
            <Ionicons name="wallet-outline" size={24} color={colors.textInverse} />
          </View>
        </View>

        <View style={styles.heroDivider} />

        <View style={styles.heroBottom}>
          <View>
            <Text style={styles.heroStatLabel}>Paid this term</Text>
            <Text style={styles.heroStatValue}>{formatCurrencyINR(totals.paid)}</Text>
          </View>
          {allowPay && totals.nextDue ? (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.payNowPill}
              onPress={() => setSelectedBill(totals.nextDue!)}
            >
              <Text style={styles.payNowText}>Pay Next Bill</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.moodyIndigo} />
            </TouchableOpacity>
          ) : (
            <View style={styles.clearBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#6EE7B7" />
              <Text style={styles.clearBadgeText}>
                {totals.pending === 0 ? 'All Clear' : 'View Only'}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <FilterChips
          options={[
            { label: 'All Bills', value: 'All' },
            { label: 'Pending', value: 'Pending' },
            { label: 'Paid', value: 'Paid' },
          ]}
          selected={filter}
          onSelect={setFilter}
        />
      </View>

      <SectionHeader title="Allocated Hostel & Mess Bills" />

      {scopedBills.length === 0 ? (
        <EmptyState icon="receipt-outline" title="No bills in this view" />
      ) : (
        <View style={{ gap: spacing.md }}>
          {scopedBills.map((bill) => {
            const isHostel = bill.category === 'Hostel Fee';
            const isPaid = bill.status === 'Paid';
            return (
              <Card
                key={bill.id}
                onPress={() => (isPaid ? setReceiptBill(bill) : setSelectedBill(bill))}
              >
                <View style={styles.billRow}>
                  <View
                    style={[
                      styles.billIcon,
                      {
                        backgroundColor: isHostel
                          ? colors.moodyIndigoSoft
                          : colors.moodyTerracottaSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isHostel ? 'bed-outline' : 'restaurant-outline'}
                      size={20}
                      color={isHostel ? colors.moodyIndigo : colors.moodyTerracotta}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.billTitle} numberOfLines={1}>
                      {bill.title}
                    </Text>
                    <Text style={styles.billMeta} numberOfLines={1}>
                      {bill.category} · {bill.billingPeriod}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={styles.billAmount}>{formatCurrencyINR(bill.amount)}</Text>
                    <StatusBadge label={bill.status} />
                  </View>
                </View>

                <View style={styles.billFooter}>
                  <Text style={styles.billFootText}>
                    {isPaid
                      ? `Paid ${bill.paidAt} · ${bill.paymentMethod}`
                      : `Due ${bill.dueDate} · ${bill.billNumber}`}
                  </Text>
                  <Text style={styles.billAction}>
                    {isPaid ? 'Receipt →' : allowPay ? 'Pay →' : 'Details →'}
                  </Text>
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <Text style={styles.simNote}>
        Demo prototype notice: payments are simulated locally. No real bank or UPI transaction occurs.
      </Text>

      {/* Bill Detail & Simulated Checkout Sheet */}
      <Modal
        visible={Boolean(selectedBill)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedBill(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSelectedBill(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            {selectedBill ? (
              <>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sheetEyebrow}>{selectedBill.billNumber}</Text>
                    <Text style={styles.sheetTitle}>{selectedBill.title}</Text>
                    <Text style={styles.billMeta}>
                      Due {selectedBill.dueDate} · {selectedBill.billingPeriod}
                    </Text>
                  </View>
                  <StatusBadge label={selectedBill.status} />
                </View>

                <View style={styles.breakdownBox}>
                  {selectedBill.lineItems.map((li, idx) => (
                    <InfoRow
                      key={li.label}
                      label={li.label}
                      value={formatCurrencyINR(li.amount)}
                      last={idx === selectedBill.lineItems.length - 1}
                    />
                  ))}
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total Payable</Text>
                    <Text style={styles.totalValue}>
                      {formatCurrencyINR(selectedBill.amount)}
                    </Text>
                  </View>
                </View>

                {allowPay && selectedBill.status !== 'Paid' ? (
                  <>
                    <Text style={styles.methodHeading}>Payment Method (Simulated)</Text>
                    <View style={{ gap: spacing.xs + 2, marginBottom: spacing.lg }}>
                      {METHODS.map((m) => {
                        const active = m.value === method;
                        return (
                          <TouchableOpacity
                            key={m.value}
                            activeOpacity={0.8}
                            onPress={() => setMethod(m.value)}
                            style={[styles.methodRow, active && styles.methodRowActive]}
                          >
                            <Ionicons
                              name={m.icon}
                              size={18}
                              color={active ? colors.moodyIndigo : colors.textMuted}
                            />
                            <Text
                              style={[
                                styles.methodText,
                                active && { color: colors.moodyIndigo, fontWeight: '700' },
                              ]}
                            >
                              {m.label}
                            </Text>
                            <Ionicons
                              name={active ? 'radio-button-on' : 'radio-button-off'}
                              size={18}
                              color={active ? colors.moodyIndigo : colors.textMuted}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <AppButton
                      title={`Pay ${formatCurrencyINR(selectedBill.amount)}`}
                      onPress={handleConfirmPay}
                    />
                  </>
                ) : (
                  <AppButton
                    title="Close"
                    variant="secondary"
                    onPress={() => setSelectedBill(null)}
                  />
                )}
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Receipt Slip Modal */}
      <Modal
        visible={Boolean(receiptBill)}
        transparent
        animationType="fade"
        onRequestClose={() => setReceiptBill(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setReceiptBill(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            {receiptBill ? (
              <>
                <View style={styles.receipt}>
                  <View style={styles.receiptTop}>
                    <Text style={styles.receiptBrand}>PMIST HOSTEL</Text>
                    <Text style={styles.receiptRef}>{receiptBill.receiptRef}</Text>
                    <Text style={styles.receiptSub}>PAYMENT RECEIPT (SIMULATED)</Text>
                  </View>
                  <View style={styles.receiptBody}>
                    <InfoRow label="Student" value={receiptBill.studentName} />
                    <InfoRow label="Bill No." value={receiptBill.billNumber} />
                    <InfoRow label="Description" value={receiptBill.title} />
                    <InfoRow label="Method" value={receiptBill.paymentMethod} />
                    <InfoRow label="Paid At" value={receiptBill.paidAt} />
                    <InfoRow label="Amount" value={formatCurrencyINR(receiptBill.amount)} last />
                  </View>
                </View>

                <View style={styles.receiptActions}>
                  <AppButton
                    title="Close"
                    variant="secondary"
                    onPress={() => setReceiptBill(null)}
                    style={{ flex: 0.4 }}
                  />
                  <AppButton
                    title="Share / Print"
                    onPress={() => handleShareReceipt(receiptBill)}
                    style={{ flex: 0.6 }}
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
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 70 },
  heroCard: {
    backgroundColor: colors.moodyIndigo,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...cardShadow,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.72)',
    letterSpacing: 0.8,
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textInverse,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginVertical: spacing.lg,
  },
  heroBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.72)' },
  heroStatValue: { fontSize: 16, fontWeight: '700', color: colors.textInverse, marginTop: 2 },
  payNowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  payNowText: { fontSize: 13, fontWeight: '700', color: colors.moodyIndigo },
  clearBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  clearBadgeText: { fontSize: 12, fontWeight: '600', color: colors.textInverse },
  billRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  billIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  billTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  billMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  billAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  billFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  billFootText: { fontSize: 11, color: colors.textMuted },
  billAction: { fontSize: 12, fontWeight: '700', color: colors.moodyIndigo },
  simNote: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
    fontStyle: 'italic',
  },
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
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sheetEyebrow: { fontSize: 11, fontWeight: '700', color: colors.primary, letterSpacing: 0.5 },
  sheetTitle: { ...typography.h2, marginTop: 2 },
  breakdownBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm + 2,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.moodyIndigo,
    fontVariant: ['tabular-nums'],
  },
  methodHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  methodRowActive: {
    backgroundColor: colors.moodyIndigoSoft,
    borderColor: colors.moodyIndigo,
  },
  methodText: { flex: 1, fontSize: 13, fontWeight: '500', color: colors.textPrimary },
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
  receiptBrand: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.7)', letterSpacing: 1.2 },
  receiptRef: { fontSize: 20, fontWeight: '700', color: colors.textInverse, marginTop: 4 },
  receiptSub: { fontSize: 10, fontWeight: '700', color: '#6EE7B7', marginTop: 2, letterSpacing: 0.7 },
  receiptBody: { backgroundColor: colors.surface, padding: spacing.lg },
  receiptActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
});
