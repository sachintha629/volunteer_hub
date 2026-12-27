import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VolunteerOpportunity } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface OpportunityCardProps {
  item: VolunteerOpportunity;
  onToggleJoin: (opportunity: VolunteerOpportunity) => void;
  onInspectDetails: (opportunity: VolunteerOpportunity) => void;
  isProcessing?: boolean;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  item,
  onToggleJoin,
  onInspectDetails,
  isProcessing = false,
}) => {
  const fillRatio = Math.min(1, item.joinedCount / Math.max(1, item.totalSlots));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onInspectDetails(item)}
      style={[styles.card, item.isUrgent && styles.cardUrgentBorder]}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeGroup}>
          <View
            style={[
              styles.categoryPill,
              item.isUrgent && styles.categoryPillUrgent,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                item.isUrgent && styles.categoryTextUrgent,
              ]}
            >
              {item.category}
            </Text>
          </View>
          {item.isUrgent ? (
            <View style={styles.sosTag}>
              <Ionicons name="alert-circle" size={12} color={COLORS.urgent} />
              <Text style={styles.sosTagText}>URGENT SOS</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.slotsText}>
          {item.joinedCount}/{item.totalSlots} Joined
        </Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>

      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
        <Text style={styles.metaText}>{item.dateLabel}</Text>
        <Text style={styles.dot}>•</Text>
        <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
        <Text style={styles.metaText} numberOfLines={1}>
          {item.location}
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(fillRatio * 100)}%`,
              backgroundColor: item.isUrgent ? COLORS.urgent : COLORS.brand,
            },
          ]}
        />
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.orgWrap}>
          <Ionicons
            name="shield-checkmark-outline"
            size={14}
            color={COLORS.brand}
          />
          <Text style={styles.orgText}>{item.organizer}</Text>
          <Text style={styles.hoursChip}>+{item.creditHours}h</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onToggleJoin(item)}
          disabled={isProcessing}
          style={[
            styles.actionChip,
            item.isJoined ? styles.actionChipJoined : styles.actionChipDefault,
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator
              size="small"
              color={item.isJoined ? COLORS.brand : COLORS.textInverse}
            />
          ) : (
            <Text
              style={[
                styles.actionChipText,
                item.isJoined
                  ? styles.actionChipTextJoined
                  : styles.actionChipTextDefault,
              ]}
            >
              {item.isJoined ? 'Confirmed ✓' : 'Join Shift'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  cardUrgentBorder: {
    borderColor: '#FECACA',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryPill: {
    backgroundColor: COLORS.brandSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  categoryPillUrgent: {
    backgroundColor: COLORS.urgentSoft,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brand,
  },
  categoryTextUrgent: {
    color: COLORS.urgent,
  },
  sosTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.urgentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    gap: 3,
  },
  sosTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.urgent,
  },
  slotsText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  dot: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginHorizontal: 2,
  },
  progressTrack: {
    height: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgGrouped,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orgWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  orgText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  hoursChip: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brand,
    backgroundColor: COLORS.brandSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  actionChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionChipDefault: {
    backgroundColor: COLORS.brand,
  },
  actionChipJoined: {
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  actionChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionChipTextDefault: {
    color: COLORS.textInverse,
  },
  actionChipTextJoined: {
    color: COLORS.brand,
  },
});
