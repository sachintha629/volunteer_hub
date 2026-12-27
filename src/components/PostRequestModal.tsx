import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormInputField } from './FormInputField';
import { AppButton } from './AppButton';
import { VolunteerOpportunity } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface PostRequestModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmitRequest: (newOpportunity: VolunteerOpportunity) => void;
}

export const PostRequestModal: React.FC<PostRequestModalProps> = ({
  visible,
  onClose,
  onSubmitRequest,
}) => {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Colombo 07, Sri Lanka');
  const [slots, setSlots] = useState('8');
  const [isUrgent, setIsUrgent] = useState(true);
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!title.trim()) {
      setError('Please enter a help request or volunteer event title.');
      return;
    }
    const created: VolunteerOpportunity = {
      id: `opp-${Date.now()}`,
      title: title.trim(),
      organizer: 'Community Support Desk',
      category: isUrgent ? 'Disaster Relief' : 'Healthcare',
      dateLabel: 'Tomorrow • 9:00 AM',
      location: location.trim() || 'Colombo District',
      joinedCount: 1,
      totalSlots: Math.max(2, parseInt(slots, 10) || 8),
      creditHours: 3,
      isUrgent,
      isJoined: true,
      description:
        'Community-submitted volunteer support request created through VolunteerHub mobile app.',
    };
    setTitle('');
    setError('');
    onSubmitRequest(created);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Post Community Help Request</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close modal">
              <Ionicons name="close-circle" size={26} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <FormInputField
            label="Request / Initiative Title"
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              if (error) setError('');
            }}
            placeholder="e.g., Flood Ration Distribution Volunteers"
            iconName="megaphone-outline"
            autoCapitalize="words"
            error={error}
          />

          <FormInputField
            label="Location / District"
            value={location}
            onChangeText={setLocation}
            placeholder="Colombo District"
            iconName="location-outline"
            autoCapitalize="words"
          />

          <FormInputField
            label="Volunteers Needed"
            value={slots}
            onChangeText={setSlots}
            placeholder="8"
            keyboardType="numeric"
            iconName="people-outline"
          />

          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchTitle}>Mark as Urgent Community SOS</Text>
              <Text style={styles.switchSub}>
                Sends priority push alert to nearby volunteers
              </Text>
            </View>
            <Switch
              value={isUrgent}
              onValueChange={setIsUrgent}
              trackColor={{ false: COLORS.borderDefault, true: COLORS.urgent }}
              thumbColor={COLORS.bgSurface}
            />
          </View>

          <AppButton
            title="Publish Community Request"
            onPress={handleCreate}
            iconName="paper-plane-outline"
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bgSurface,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: 22,
    ...SHADOWS.floating,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.urgentSoft,
    padding: 14,
    borderRadius: RADIUS.sm,
    marginBottom: 18,
  },
  switchCopy: {
    flex: 1,
    marginRight: 12,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.urgent,
  },
  switchSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
