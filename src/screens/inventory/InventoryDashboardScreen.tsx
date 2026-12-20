import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { useFeedback } from '../../context/FeedbackContext';
import { canEditInventory } from '../../constants';
import {
  AppButton,
  Card,
  ChipSelect,
  FilterChips,
  FormField,
  InfoRow,
  KpiTile,
  StatusBadge,
} from '../../components';
import { colors, spacing, typography } from '../../theme';

export function InventoryDashboardScreen() {
  const navigation = useNavigation<any>();
  const { inventory, activeRole, recordStockMovement } = useAppState();
  const { showPopup, showToast } = useFeedback();
  const [filter, setFilter] = useState('All');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [moveType, setMoveType] = useState<'Received' | 'Issued'>('Issued');
  const [qty, setQty] = useState('');
  const [ref, setRef] = useState('');

  const lowStockItems = inventory.filter((i) => i.availableQty <= i.reorderLevel);
  const canEdit = activeRole ? canEditInventory(activeRole) : false;

  const visible = inventory.filter((i) => {
    if (filter === 'Low Stock') return i.availableQty <= i.reorderLevel;
    if (filter !== 'All') return i.category === filter;
    return true;
  });

  const handleSaveMovement = (itemId: string, unit: string) => {
    const n = Number(qty);
    if (!n || n <= 0) {
      showPopup({
        tone: 'warning',
        title: 'Invalid Quantity',
        message: `Enter a positive quantity in ${unit}.`,
      });
      return;
    }
    recordStockMovement(itemId, moveType, n, ref.trim() || 'Manual entry');
    setQty('');
    setRef('');
    setActiveItemId(null);
    showToast({
      tone: 'success',
      title: 'Stock Updated',
      subtitle: `${n} ${unit} ${moveType.toLowerCase()}.`,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Inventory & Stores</Text>
          <Text style={styles.subtitle}>Catalogue, stock movements & low-stock alerts</Text>
        </View>
        {activeRole !== 'kitchen_staff' && activeRole !== 'maintenance_staff' ? (
          <AppButton
            title="Purchases"
            variant="secondary"
            onPress={() => navigation.navigate('PurchaseList')}
            style={{ paddingVertical: 8, paddingHorizontal: 14 }}
          />
        ) : null}
      </View>

      <View style={styles.kpiGrid}>
        <KpiTile label="Total SKUs" value={inventory.length} icon="cube-outline" accent />
        <KpiTile
          label="Low Stock Alerts"
          value={lowStockItems.length}
          sublabel="At or below reorder"
          icon="alert-circle-outline"
        />
      </View>

      <View style={{ marginTop: spacing.md }}>
        <FilterChips
          options={[
            { label: 'All', value: 'All' },
            { label: 'Low Stock', value: 'Low Stock' },
            { label: 'Groceries', value: 'Groceries' },
            { label: 'Cleaning Supplies', value: 'Cleaning Supplies' },
            { label: 'Plumbing & Electrical', value: 'Plumbing & Electrical' },
          ]}
          selected={filter}
          onSelect={setFilter}
        />
      </View>

      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {visible.map((item) => {
          const isLow = item.availableQty <= item.reorderLevel;
          const expanded = activeItemId === item.id;
          return (
            <Card key={item.id}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>{item.category}</Text>
                </View>
                <StatusBadge
                  label={isLow ? 'Low Stock' : 'In Stock'}
                  tone={isLow ? 'danger' : 'success'}
                />
              </View>
              <View style={{ marginTop: spacing.sm }}>
                <InfoRow label="Available Qty" value={`${item.availableQty} ${item.unit}`} />
                <InfoRow label="Reorder Level" value={`${item.reorderLevel} ${item.unit}`} />
                <InfoRow label="Last Updated" value={item.lastUpdated} last={item.movements.length === 0} />
                {item.movements.length > 0 ? (
                  <InfoRow
                    label="Latest Movement"
                    value={`${item.movements[0].type} ${item.movements[0].quantity} ${item.unit} (${item.movements[0].reference})`}
                    last
                  />
                ) : null}
              </View>

              {canEdit ? (
                <AppButton
                  title={expanded ? 'Cancel Update' : 'Record Stock In / Out'}
                  variant="outline"
                  onPress={() => setActiveItemId(expanded ? null : item.id)}
                  style={{ marginTop: spacing.md }}
                />
              ) : null}

              {expanded ? (
                <View style={{ marginTop: spacing.md }}>
                  <ChipSelect
                    label="Movement Type"
                    options={[
                      { label: 'Issued (Out)', value: 'Issued' },
                      { label: 'Received (In)', value: 'Received' },
                    ]}
                    selected={moveType}
                    onSelect={setMoveType}
                  />
                  <FormField
                    label={`Quantity (${item.unit})`}
                    keyboardType="numeric"
                    value={qty}
                    onChangeText={setQty}
                    placeholder="e.g., 10"
                  />
                  <FormField
                    label="Reference / Unit"
                    value={ref}
                    onChangeText={setRef}
                    placeholder="e.g., Kitchen Dinner / PO-2026-092"
                  />
                  <AppButton
                    title="Save Movement"
                    onPress={() => handleSaveMovement(item.id, item.unit)}
                  />
                </View>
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
  kpiGrid: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  name: { ...typography.h3 },
  meta: { ...typography.caption, marginTop: 2 },
});
