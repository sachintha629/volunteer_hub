import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'qrcode';
import { COLORS, RADIUS } from '../theme/theme';

interface VectorQRCodeProps {
  /** Exact text/JSON payload to encode as a standards-compliant QR code. */
  value: string;
  /** Target square pixel size (rounded down to an exact integer module grid for razor-sharp scanning). */
  size?: number;
  /** ISO/IEC 18004 quiet zone in modules (minimum 4 recommended for reliable camera scanning). */
  quietZone?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
}

interface DarkRun {
  startCol: number;
  length: number;
}

/**
 * Pure React Native ISO/IEC 18004 QR code renderer powered by `qrcode`.
 * Merges adjacent dark modules into contiguous horizontal bars and enforces
 * integer module sizing + a 4-module white quiet zone so phone cameras scan
 * reliably across iOS, Android, and Web without SVG dependencies.
 */
export const VectorQRCode: React.FC<VectorQRCodeProps> = ({
  value,
  size = 220,
  quietZone = 4,
  errorCorrectionLevel = 'M',
}) => {
  const matrix = useMemo(() => {
    try {
      const qr = QRCode.create(value || 'VolunteerHub', {
        errorCorrectionLevel,
      });
      const moduleCount = qr.modules.size;
      const rows: DarkRun[][] = [];

      for (let r = 0; r < moduleCount; r++) {
        const runs: DarkRun[] = [];
        let c = 0;
        while (c < moduleCount) {
          if (qr.modules.get(r, c)) {
            const startCol = c;
            while (c < moduleCount && qr.modules.get(r, c)) {
              c++;
            }
            runs.push({ startCol, length: c - startCol });
          } else {
            c++;
          }
        }
        rows.push(runs);
      }

      return { moduleCount, rows, error: false };
    } catch {
      return { moduleCount: 0, rows: [] as DarkRun[][], error: true };
    }
  }, [value, errorCorrectionLevel]);

  if (matrix.error || matrix.moduleCount === 0) {
    return (
      <View style={[styles.fallback, { width: size, height: size }]}>
        <Text style={styles.fallbackText}>QR generation failed</Text>
      </View>
    );
  }

  const totalUnits = matrix.moduleCount + quietZone * 2;
  const cellSize = Math.max(2, Math.floor(size / totalUnits));
  const actualSize = totalUnits * cellSize;
  const pad = quietZone * cellSize;

  return (
    <View
      testID="real-qr-code"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Scannable QR code: ${value}`}
      style={[
        styles.wrapper,
        {
          width: actualSize,
          height: actualSize,
          padding: pad,
        },
      ]}
    >
      {matrix.rows.map((runs, rIdx) => (
        <View
          key={rIdx}
          style={{
            position: 'relative',
            width: matrix.moduleCount * cellSize,
            height: cellSize,
          }}
        >
          {runs.map((run) => (
            <View
              key={run.startCol}
              style={{
                position: 'absolute',
                left: run.startCol * cellSize,
                top: 0,
                width: run.length * cellSize,
                height: cellSize,
                backgroundColor: '#000000',
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
