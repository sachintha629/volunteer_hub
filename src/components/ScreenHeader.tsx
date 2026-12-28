import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  rightActionLabel?: string;
  onRightAction?: () => void;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  backLabel = 'Back',
  onBack,
  rightActionLabel,
  onRightAction,
}) => {
  return (
    <View style={styles.wrapper}>
      {onBack || rightActionLabel ? (
        <View style={styles.topBar}>
          {onBack ? (
            <TouchableOpacity
              onPress={onBack}
              activeOpacity={0.75}
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.brand} />
              <Text style={styles.backText}>{backLabel}</Text>
            </TouchableOpacity>
          ) : (
            <View />
          )}

          {rightActionLabel && onRightAction ? (
            <TouchableOpacity onPress={onRightAction} activeOpacity={0.75}>
              <Text style={styles.rightText}>{rightActionLabel}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 10,
    marginLeft: -4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.brand,
  },
  rightText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.iosBlue,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
});
