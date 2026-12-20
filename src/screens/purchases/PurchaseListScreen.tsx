import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canManagePurchases, PURCHASE_STAGES } from '../../constants';
import { formatCurrencyINR } from '../../utils/formatters';
import {
  AppButton,
  Card,
  ChipSelect,
  FormField,
  InfoRow,
  RestrictedAccessView,
  StatusBadge,
} from '../../components';
import { colors, radius, spacing, typography } from '../../theme';

export function PurchaseListScreen() {
  const { activeRole, purchases, inventory, createPurchaseRequest, advancePurchaseStage } =
    useAppState();
  const { showPopup } = useFeedback();
  const [showForm, setShowForm] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(inventory[1]?.id ?? inventory[0].id);
  const [qty, setQty] = useState('50');
  const [cost, setCost] = useState('8000');
  const [vendor, setVendor] = useState('');

  if (activeRole && !canManagePurchases(activeRole)) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RestrictedAccessView
          title="Purchases & Accounts Restricted"
          message="Only Purchase/Accounts Personnel, Storekeeper, Hostel Admin, and Institutional Management can access purchase orders, bills, and payment status."
          roleLabel={activeRole}
        />
      </ScrollView>
    );
  }

  const handleCreate = () => {
    const item = inventory.find((i) => i.id === selectedItemId);
    if (!item || !Number(qty) || !Number(cost)) {
      showPopup({
        tone: 'warning',
        title: 'Missing Details',
        message: 'Select an inventory item, quantity, and estimated cost.',
      });
      return;
    }
    createPurchaseRequest({
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      quantity: Number(qty),
      unit: item.unit,
      estimatedCost: Number(cost),
      vendor: vendor.trim() || 'Authorized Institutional Vendor',
    });
    setShowForm(false);
    setVendor('');
    showPopup({
      tone: 'success',
      icon: 'receipt',
      title: 'Purchase Requested',
      message: 'Your request has been submitted to the Purchase & Accounts pipeline.',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Purchases & Accounts</Text>
          <Text style={styles.subtitle}>
            8-stage workflow: Request → Review → Approve → Order → Received → Inventory → Bill → Paid
          </Text>
        </View>
        <AppButton
          title={showForm ? 'Close' : '+ Request'}
          variant={showForm ? 'outline' : 'primary'}
          onPress={() => setShowForm((s) => !s)}
          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
        />
      </View>

      {showForm ? (
        <Card style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
          <ChipSelect
            label="Inventory Item"
            options={inventory.map((i) => ({ label: i.name, value: i.id }))}
            selected={selectedItemId}
            onSelect={setSelectedItemId}
          />
          <FormField label="Quantity" keyboardType="numeric" value={qty} onChangeText={setQty} />
          <FormField label="Estimated Cost (INR)" keyboardType="numeric" value={cost} onChangeText={setCost} />
          <FormField label="Vendor" placeholder="e.g., Cauvery Agro Traders" value={vendor} onChangeText={setVendor} />
          <AppButton title="Submit Purchase Request" onPress={handleCreate} />
        </Card>
      ) : null}

      <View style={{ gap: spacing.md, marginTop: spacing.md }}>
        {purchases.map((po) => {
          const idx = PURCHASE_STAGES.indexOf(po.stage);
          const nextStage = PURCHASE_STAGES[idx + 1];
          const progressPct = Math.round(((idx + 1) / PURCHASE_STAGES.length) * 100);

          return (
            <Card key={po.id}>
              <View style={styles.rowBetween}>
                <Text style={styles.code}>{po.poNumber}</Text>
                <StatusBadge label={po.stage} />
              </View>
              <Text style={styles.name}>
                {po.itemName} ({po.quantity} {po.unit})
              </Text>
              <Text style={styles.meta}>
                {po.vendor} · {formatCurrencyINR(po.estimatedCost)}
              </Text>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
              </View>
              <Text style={styles.stepLabel}>
                Stage {idx + 1} of {PURCHASE_STAGES.length} ({progressPct}%)
              </Text>

              <View style={{ marginTop: spacing.sm }}>
                <InfoRow label="Requested By" value={po.requestedBy} />
                <InfoRow label="Date" value={po.requestedDate} />
                {po.billNumber ? <InfoRow label="Bill Number" value={po.billNumber} /> : null}
                <InfoRow label="Payment Status" value={po.paymentStatus} last />
              </View>

              {nextStage ? (
                <AppButton
                  title={`Advance to: ${nextStage}`}
                  variant={nextStage === 'Inventory Updated' ? 'primary' : 'secondary'}
                  onPress={() => {
                    advancePurchaseStage(po.id, nextStage);
                    showPopup({
                      tone: 'info',
                      icon: 'arrow-forward-circle',
                      title: 'Purchase Stage Updated',
                      message:
                        nextStage === 'Inventory Updated'
                          ? `${po.poNumber} posted to inventory (+${po.quantity} ${po.unit}).`
                          : `${po.poNumber} moved to "${nextStage}".`,
                      meta: `${po.poNumber} · ${nextStage}`,
                    });
                  }}
                  style={{ marginTop: spacing.md }}
                />
              ) : null}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h1 },
  subtitle: { ...typography.caption, marginTop: 2 },
  code: { fontSize: 12, fontWeight: '700', color: colors.primary },
  name: { ...typography.h3, marginTop: 6 },
  meta: { ...typography.caption, marginTop: 2 },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.neutralBg,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.pill },
  stepLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
