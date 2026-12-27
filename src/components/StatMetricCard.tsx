import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface StatMetricCardProps {
  value: string;
  caption: string;
  iconName: keyof typeof Ionicons.glyphMap;
}

export const StatMetricCard: React.FC<StatMetricCardProps> = ({
  value,
  caption,
  iconName,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconBadge}>
        <Ionicons name={iconName} size={15} color={COLORS.brand} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.caption} numberOfLines={1}>
        {caption}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.brand,
    letterSpacing: -0.4,
  },
  caption: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
