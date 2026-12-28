import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { RowCard } from '../components/RowCard';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Messages'>;

type ChatFilter = 'All' | 'Groups' | 'Coordinators';

export const MessagesScreen: React.FC<Props> = ({ navigation }) => {
  const { chatThreads } = useVolunteer();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ChatFilter>('All');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chatThreads.filter((thread) => {
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Groups' &&
          (thread.title.includes('Relief') ||
            thread.title.includes('Support') ||
            thread.title.includes('Org'))) ||
        (filter === 'Coordinators' &&
          (thread.title.includes('Lead') || thread.title.includes('Desk')));
      const matchesQuery =
        !q ||
        thread.title.toLowerCase().includes(q) ||
        thread.subtitle.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [chatThreads, searchQuery, filter]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader title="Messages" />

          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={18}
              color={COLORS.textSecondary}
            />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search coordinators or volunteer groups"
              placeholderTextColor={COLORS.textSecondary}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.filterRow}>
            {(
              [
                ['All', 'All Chats'],
                ['Groups', 'Event Groups'],
                ['Coordinators', 'Coordinators'],
              ] as Array<[ChatFilter, string]>
            ).map(([key, label]) => {
              const active = filter === key;
              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.8}
                  onPress={() => setFilter(key)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filtered.map((thread) => (
            <RowCard
              key={thread.id}
              testID={`chat-row-${thread.id}`}
              initials={thread.initials}
              title={thread.title}
              time={thread.time}
              subtitle={thread.subtitle}
              showChevron
              avatarBg={
                thread.isCertificateThread ? COLORS.successSoft : COLORS.brandTint
              }
              avatarTextColor={
                thread.isCertificateThread ? COLORS.success : COLORS.brand
              }
              onPress={() => {
                if (thread.isCertificateThread) {
                  navigation.navigate('VerifiedCertificate');
                } else {
                  navigation.navigate('ChatConversation', {
                    threadId: thread.id,
                  });
                }
              }}
            />
          ))}
        </ScrollView>

        <FloatingTabBar activeTab="Chat" />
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
    paddingTop: 10,
    paddingBottom: 104,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  filterTextActive: {
    color: COLORS.textInverse,
  },
});
