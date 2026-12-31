import React, { useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from './AppButton';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface QRScannerModalProps {
  visible: boolean;
  expectedPassId: string;
  expectedPayload: string;
  onClose: () => void;
  onScannedValue: (rawValue: string) => { valid: boolean; message: string };
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  visible,
  expectedPassId,
  expectedPayload,
  onClose,
  onScannedValue,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const scanLockedRef = useRef(false);

  const handleClose = () => {
    setCameraActive(false);
    setFeedback(null);
    scanLockedRef.current = false;
    onClose();
  };

  const processValue = (raw: string) => {
    const result = onScannedValue(raw);
    setFeedback({ ok: result.valid, message: result.message });
    if (result.valid) {
      setCameraActive(false);
    }
  };

  const handleBarcodeScanned = (event: BarcodeScanningResult) => {
    if (scanLockedRef.current || !event.data) return;
    scanLockedRef.current = true;
    processValue(event.data);
    setTimeout(() => {
      scanLockedRef.current = false;
    }, 1500);
  };

  const handleEnableCamera = async () => {
    setFeedback(null);
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setFeedback({
          ok: false,
          message:
            'Camera permission was denied. You can still verify by Pass ID or use Simulate Gate Scan.',
        });
        return;
      }
    }
    scanLockedRef.current = false;
    setCameraActive(true);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Scan & Verify QR Pass</Text>
              <Text style={styles.subtitle}>
                Coordinator gate scanner • Live QR check-in
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              accessibilityLabel="Close scanner"
            >
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Camera Viewport */}
            {cameraActive && permission?.granted ? (
              <View style={styles.cameraWrap}>
                <CameraView
                  style={styles.camera}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={handleBarcodeScanned}
                />
                <View style={styles.reticle} pointerEvents="none" />
                <TouchableOpacity
                  style={styles.stopCamBtn}
                  onPress={() => setCameraActive(false)}
                >
                  <Text style={styles.stopCamText}>Stop Camera</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.cameraPlaceholder}>
                <Ionicons
                  name="qr-code-outline"
                  size={40}
                  color={COLORS.brand}
                />
                <Text style={styles.placeholderText}>
                  Use your device camera to scan a VolunteerHub QR pass, or
                  verify manually below.
                </Text>
                <AppButton
                  title="Open Camera Scanner"
                  iconName="camera-outline"
                  onPress={handleEnableCamera}
                  style={styles.camBtn}
                />
              </View>
            )}

            {/* Verification Feedback Banner */}
            {feedback ? (
              <View
                style={[
                  styles.feedbackBox,
                  feedback.ok ? styles.feedbackOk : styles.feedbackErr,
                ]}
              >
                <Ionicons
                  name={feedback.ok ? 'checkmark-circle' : 'alert-circle'}
                  size={18}
                  color={feedback.ok ? COLORS.success : COLORS.urgent}
                />
                <Text
                  style={[
                    styles.feedbackText,
                    { color: feedback.ok ? COLORS.success : COLORS.urgent },
                  ]}
                >
                  {feedback.message}
                </Text>
              </View>
            ) : null}

            {/* Manual Pass ID / JSON Verification */}
            <Text style={styles.inputLabel}>Verify by Pass ID or QR JSON</Text>
            <View style={styles.manualRow}>
              <TextInput
                style={styles.input}
                value={manualInput}
                onChangeText={setManualInput}
                placeholder={expectedPassId}
                placeholderTextColor={COLORS.textSecondary}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.verifyBtn}
                onPress={() => processValue(manualInput)}
              >
                <Text style={styles.verifyBtnText}>Verify</Text>
              </TouchableOpacity>
            </View>

            {/* Quick Gate Scan Demo */}
            <AppButton
              testID="simulate-qr-scan-btn"
              title="Simulate Gate Scan (This Pass)"
              variant="secondary"
              iconName="scan-outline"
              onPress={() => processValue(expectedPayload)}
              style={styles.demoBtn}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bgSurface,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    maxHeight: '90%',
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
    ...SHADOWS.floating,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgGrouped,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraWrap: {
    height: 220,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
    marginBottom: 14,
  },
  camera: {
    flex: 1,
  },
  reticle: {
    position: 'absolute',
    width: 146,
    height: 146,
    top: 37,
    alignSelf: 'center',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    borderRadius: 16,
  },
  stopCamBtn: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(15,23,42,0.75)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  stopCamText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  cameraPlaceholder: {
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 18,
    alignItems: 'center',
    marginBottom: 14,
  },
  placeholderText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 12,
    lineHeight: 17,
  },
  camBtn: {
    width: '100%',
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    marginBottom: 14,
  },
  feedbackOk: {
    backgroundColor: COLORS.successSoft,
  },
  feedbackErr: {
    backgroundColor: COLORS.urgentSoft,
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  manualRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.bgGrouped,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  verifyBtn: {
    backgroundColor: COLORS.brand,
    paddingHorizontal: 16,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtnText: {
    color: COLORS.textInverse,
    fontSize: 13,
    fontWeight: '700',
  },
  demoBtn: {
    marginBottom: 4,
  },
});
