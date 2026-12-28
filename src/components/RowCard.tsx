import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface RowCardProps {
  initials: string;
  title: string;
  time: string;
  subtitle: string;
  onPress: () => void;
  unread?: boolean;
  avatarBg?: string;
  avatarTextColor?: string;
  showChevron?: boolean;
  testID?: string;
}

export const RowCard: React.FC<RowCardProps> = ({
  initials,
  title,
  time,
  subtitle,
  onPress,
  unread = false,
  avatarBg = COLORS.brandTint,
  avatarTextColor = COLORS.brand,
  showChevron = false,
  testID,
}) => {
  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, unread && styles.cardUnread]}
    >
      <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
        <Text style={[styles.avatarText, { color: avatarTextColor }]}>
          {initials}
        </Text>
        {unread ? <View style={styles.unreadDot} /> : null}
      </View>

      <View style={styles.contentCol}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>

      {showChevron ? (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={COLORS.textSecondary}
          style={styles.chevron}
        />
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 14,
    marginBottom: 11,
    ...SHADOWS.card,
  },
  cardUnread: {
    borderColor: COLORS.brandTint,
    backgroundColor: '#FBFFFE',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  unreadDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.brand,
    borderWidth: 1.5,
    borderColor: COLORS.bgSurface,
  },
  contentCol: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  time: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  chevron: {
    marginLeft: 6,
  },
});
