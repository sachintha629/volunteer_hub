import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../theme/theme';

interface VectorQRCodeProps {
  size?: number;
}

/**
 * Pure React Native QR-code matrix graphic that renders identically
 * on iOS, Android, and Web without requiring native SVG dependencies.
 */
const MATRIX: string[] = [
  '1111111010201111111',
  '1000001001001000001',
  '1022201022101011101',
  '1022201010101011101',
  '1022201001001011101',
  '1000001020201000001',
  '1111111010101111111',
  '0000000011010000000',
  '1011011102201101010',
  '0100100022220010110',
  '1101111022221011001',
  '0000000010101001011',
  '1111111011011010220',
  '1000001000110110220',
  '1011101010010101001',
  '1011101011001011101',
  '1011101001100100110',
  '1000001010011010011',
  '1111111011010111101',
];

export const VectorQRCode: React.FC<VectorQRCodeProps> = ({ size = 168 }) => {
  const count = MATRIX.length;
  const padding = 12;
  const cellSize = (size - padding * 2) / count;

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          padding,
        },
      ]}
      accessibilityLabel="QR Attendance Pass Code"
    >
      {MATRIX.map((row, rIdx) => (
        <View key={rIdx} style={styles.row}>
          {row.split('').map((cell, cIdx) => {
            const bg =
              cell === '2'
                ? COLORS.brand
                : cell === '1'
                ? COLORS.textPrimary
                : 'transparent';
            return (
              <View
                key={`${rIdx}-${cIdx}`}
                style={{
                  width: cellSize,
                  height: cellSize,
                  backgroundColor: bg,
                  borderRadius: cell === '0' ? 0 : 1.5,
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
