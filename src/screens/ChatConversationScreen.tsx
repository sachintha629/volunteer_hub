import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatConversation'>;

export const ChatConversationScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { getThreadById, sendChatMessage } = useVolunteer();
  const thread = getThreadById(route.params?.threadId);
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    if (!draft.trim()) return;
    sendChatMessage(thread.id, draft);
    setDraft('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <ScreenHeader
              title={thread.title}
              backLabel="Messages"
              onBack={() =>
                navigation.canGoBack()
                  ? navigation.goBack()
                  : navigation.navigate('Messages')
              }
            />

            {thread.linkedEventTitle ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('OpportunityDetails', {
                    opportunityId: thread.linkedOpportunityId,
                  })
                }
                style={styles.eventBanner}
              >
                <Text style={styles.eventBannerText} numberOfLines={1}>
                  Event: {thread.linkedEventTitle}
                </Text>
                <Text style={styles.eventBannerLink}>View</Text>
              </TouchableOpacity>
            ) : null}

            {thread.messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.bubbleWrap,
                  msg.isOutgoing ? styles.alignRight : styles.alignLeft,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    msg.isOutgoing ? styles.bubbleOut : styles.bubbleIn,
                  ]}
                >
                  {!msg.isOutgoing ? (
                    <Text style={styles.senderMeta}>
                      {msg.sender} • {msg.time}
                    </Text>
                  ) : null}
                  <Text
                    style={[
                      styles.bubbleText,
                      msg.isOutgoing && styles.bubbleTextOut,
                    ]}
                  >
                    {msg.text}
                  </Text>
                  {msg.isOutgoing ? (
                    <Text style={styles.timeOut}>{msg.time}</Text>
                  ) : null}
                </View>
              </View>
            ))}

            {/* Quick Reply Chips */}
            <View style={styles.quickRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('QRAttendancePass', {
                    opportunityId: thread.linkedOpportunityId,
                  })
                }
                style={styles.quickChipPrimary}
              >
                <Text style={styles.quickChipPrimaryText}>Open My QR Pass</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate('MyActivities')}
                style={styles.quickChipSecondary}
              >
                <Text style={styles.quickChipSecondaryText}>
                  View My Schedule
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Bottom Composer */}
          <View style={styles.composerWrap}>
            <View style={styles.composer}>
              <TextInput
                testID="chat-composer-input"
                style={styles.input}
                value={draft}
                onChangeText={setDraft}
                placeholder="Write a message..."
                placeholderTextColor={COLORS.textSecondary}
                onSubmitEditing={handleSend}
                returnKeyType="send"
              />
              <TouchableOpacity
                testID="chat-send-btn"
                activeOpacity={0.82}
                onPress={handleSend}
                style={styles.sendBtn}
                accessibilityLabel="Send message"
              >
                <Ionicons
                  name="arrow-up"
                  size={18}
                  color={COLORS.textInverse}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
  },
  flex: {
    flex: 1,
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
    paddingBottom: 92,
  },
  eventBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brand,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 8,
  },
  eventBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.brand,
  },
  eventBannerLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  bubbleWrap: {
    marginBottom: 11,
    flexDirection: 'row',
  },
  alignLeft: {
    justifyContent: 'flex-start',
  },
  alignRight: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '84%',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  bubbleIn: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    ...SHADOWS.card,
  },
  bubbleOut: {
    backgroundColor: COLORS.brand,
  },
  senderMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brand,
    marginBottom: 3,
  },
  bubbleText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  bubbleTextOut: {
    color: COLORS.textInverse,
  },
  timeOut: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  quickChipPrimary: {
    backgroundColor: COLORS.brandTint,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  quickChipPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  quickChipSecondary: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  quickChipSecondaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  composerWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    paddingLeft: 16,
    paddingRight: 7,
    paddingVertical: 6,
    ...SHADOWS.floating,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    paddingVertical: 6,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
