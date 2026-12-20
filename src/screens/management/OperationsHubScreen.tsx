import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../../context/AppStateContext';
import { MODULE_META, ROLE_MODULES } from '../../constants';
import { EmptyState, FloatingSearchBar, ListRow } from '../../components';
import { colors, spacing } from '../../theme';

export function OperationsHubScreen() {
  const navigation = useNavigation<any>();
  const { activeRole, linkedStudent } = useAppState();
  const [query, setQuery] = useState('');

  const role = activeRole ?? 'student';
  const modules = useMemo(() => {
    const allowed = ROLE_MODULES[role] ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return allowed;
    return allowed.filter((key) => {
      const m = MODULE_META[key];
      return `${m.title} ${m.subtitle}`.toLowerCase().includes(q);
    });
  }, [role, query]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.searchWrap}>
        <FloatingSearchBar
          placeholder="Search services…"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {modules.length === 0 ? (
        <EmptyState icon="search-outline" title="No matching services" />
      ) : (
        <View>
          {modules.map((key, idx) => {
            const meta = MODULE_META[key];
            const isStudentOwn = role === 'student' && key === 'students';
            const isMenuOnly = (role === 'student' || role === 'parent') && key === 'mess';
            return (
              <ListRow
                key={key}
                icon={isStudentOwn ? 'bed-outline' : (meta.icon as any)}
                title={isStudentOwn ? 'My Room & Profile' : isMenuOnly ? 'Mess Menu' : meta.title}
                subtitle={
                  isStudentOwn
                    ? `${linkedStudent.block} · ${linkedStudent.roomNumber}`
                    : isMenuOnly
                    ? 'Daily 5-session menu & suggestions'
                    : meta.subtitle
                }
                onPress={() =>
                  navigation.navigate(
                    isStudentOwn ? 'StudentDetail' : meta.route,
                    isStudentOwn ? { studentId: linkedStudent.studentId } : undefined
                  )
                }
                last={idx === modules.length - 1}
              />
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 60 },
  searchWrap: { marginBottom: spacing.lg },
});
