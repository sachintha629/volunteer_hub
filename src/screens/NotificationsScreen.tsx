import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AppNotification, RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { RowCard } from '../components/RowCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const { notifications, markAllNotificationsRead } = useVolunteer();

  const urgentItem = notifications.find((n) => n.isUrgent);
  const regularItems = notifications.filter((n) => n.id !== urgentItem?.id);

  const openNotification = (item: AppNotification) => {
    if (item.targetRoute === 'OpportunityDetails') {
      navigation.navigate('OpportunityDetails', {
        opportunityId: item.targetOpportunityId,
      });
    } else if (item.targetRoute === 'QRAttendancePass') {
      navigation.navigate('QRAttendancePass', {
        opportunityId: item.targetOpportunityId,
      });
    } else if (item.targetRoute === 'VerifiedCertificate') {
      navigation.navigate('VerifiedCertificate');
    } else {
      navigation.navigate('Profile');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title="Notifications"
            backLabel="Back"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('Home')
            }
            rightActionLabel="Mark All Read"
            onRightAction={markAllNotificationsRead}
          />

          {urgentItem ? (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => openNotification(urgentItem)}
              style={styles.sosBanner}
            >
              <View style={styles.sosTop}>
                <Ionicons name="alert-circle" size={16} color={COLORS.urgent} />
                <Text style={styles.sosEyebrow}>
                  URGENT SOS • {urgentItem.time}
                </Text>
              </View>
              <Text style={styles.sosTitle}>{urgentItem.title}</Text>
              <Text style={styles.sosSubtitle}>{urgentItem.subtitle}</Text>
            </TouchableOpacity>
          ) : null}

          {regularItems.map((item) => (
            <RowCard
              key={item.id}
              initials={item.initials}
              title={item.title}
              time={item.time}
              subtitle={item.subtitle}
              unread={!item.isRead}
              showChevron
              onPress={() => openNotification(item)}
            />
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
  },
  container: {
    flex: 1,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  sosBanner: {
    backgroundColor: COLORS.urgentSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  sosTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  sosEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.urgent,
    letterSpacing: 0.3,
  },
  sosTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  sosSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
  },
});
