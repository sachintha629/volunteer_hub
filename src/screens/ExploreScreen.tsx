import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  Linking,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { OpportunityCategory, RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { OPPORTUNITY_CATEGORIES } from '../data/mockVolunteerData';
import { OpportunityCard } from '../components/OpportunityCard';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { ScreenHeader } from '../components/ScreenHeader';
import { OpenStreetMapView } from '../components/OpenStreetMapView';
import {
  buildOpenStreetMapUrl,
  resolveSriLankaCoordinates,
} from '../utils/geo';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Explore'>;

export const ExploreScreen: React.FC<Props> = ({ navigation, route }) => {
  const { opportunities, toggleJoinOpportunity } = useVolunteer();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OpportunityCategory>(
    route.params?.initialCategory ?? 'All'
  );
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedPinId, setSelectedPinId] = useState<string>(
    opportunities[0]?.id ?? 'opp-1'
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((item) => {
      const catMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [opportunities, selectedCategory, searchQuery]);

  const selectedPinOpp =
    filtered.find((o) => o.id === selectedPinId) ||
    filtered[0] ||
    opportunities[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader title="Explore Causes" />

          {/* Search Pill */}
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
              placeholder="Search by skill, district, or cause"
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

          {/* List / Map Segmented Toggle */}
          <View style={styles.segmented}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setViewMode('list')}
              style={[
                styles.segmentBtn,
                viewMode === 'list' && styles.segmentBtnActive,
              ]}
            >
              <Ionicons
                name="list-outline"
                size={15}
                color={
                  viewMode === 'list'
                    ? COLORS.textPrimary
                    : COLORS.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'list' && styles.segmentTextActive,
                ]}
              >
                List View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setViewMode('map')}
              style={[
                styles.segmentBtn,
                viewMode === 'map' && styles.segmentBtnActive,
              ]}
            >
              <Ionicons
                name="map-outline"
                size={15}
                color={
                  viewMode === 'map' ? COLORS.textPrimary : COLORS.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'map' && styles.segmentTextActive,
                ]}
              >
                Interactive Map
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category Filter Chips */}
          <FlatList
            horizontal
            data={OPPORTUNITY_CATEGORIES}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            renderItem={({ item }) => {
              const active = selectedCategory === item;
              return (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedCategory(item)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          {/* Real OpenStreetMap Interactive Map */}
          <View
            style={[styles.mapCard, viewMode === 'map' && styles.mapCardTall]}
          >
            <View style={styles.mapHeader}>
              <View style={styles.mapTitleRow}>
                <Ionicons name="earth-outline" size={16} color={COLORS.brand} />
                <Text style={styles.mapTitle}>Colombo OpenStreetMap</Text>
              </View>
              <View style={styles.pinsBadge}>
                <Text style={styles.pinsBadgeText}>
                  {filtered.length} Active Pins
                </Text>
              </View>
            </View>

            <OpenStreetMapView
              opportunities={filtered}
              selectedOpportunityId={selectedPinOpp?.id}
              height={viewMode === 'map' ? 320 : 190}
              onSelectOpportunity={(id) => setSelectedPinId(id)}
              onOpenOpportunity={(id) =>
                navigation.navigate('OpportunityDetails', {
                  opportunityId: id,
                })
              }
            />

            {selectedPinOpp ? (
              <View style={styles.selectedPinFooter}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.selectedPinInfo}
                  onPress={() =>
                    navigation.navigate('OpportunityDetails', {
                      opportunityId: selectedPinOpp.id,
                    })
                  }
                >
                  <Ionicons
                    name="location"
                    size={15}
                    color={COLORS.brand}
                  />
                  <Text style={styles.selectedPinText} numberOfLines={1}>
                    {selectedPinOpp.title} •{' '}
                    {selectedPinOpp.distanceLabel || selectedPinOpp.location}
                  </Text>
                  <Text style={styles.openLink}>Open →</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.osmExtBtn}
                  onPress={() => {
                    const c =
                      selectedPinOpp.coordinates ??
                      resolveSriLankaCoordinates(selectedPinOpp.location);
                    Linking.openURL(
                      buildOpenStreetMapUrl(c.latitude, c.longitude, 15)
                    );
                  }}
                >
                  <Ionicons
                    name="open-outline"
                    size={13}
                    color={COLORS.brand}
                  />
                  <Text style={styles.osmExtText}>OSM</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {/* Filtered Opportunity Cards */}
          {filtered.map((opp) => (
            <OpportunityCard
              key={opp.id}
              item={opp}
              onInspectDetails={(item) =>
                navigation.navigate('OpportunityDetails', {
                  opportunityId: item.id,
                })
              }
              onToggleJoin={(item) => {
                const { joined } = toggleJoinOpportunity(item.id);
                Alert.alert(
                  joined ? 'Shift Confirmed' : 'Shift Cancelled',
                  `${joined ? 'Joined' : 'Removed'} "${item.title}".`
                );
              }}
            />
          ))}
        </ScrollView>

        <FloatingTabBar activeTab="Explore" />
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
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 34,
    borderRadius: 9,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.bgSurface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  filterRow: {
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  filterChipTextActive: {
    color: COLORS.textInverse,
  },
  mapCard: {
    backgroundColor: COLORS.brandSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.brand,
    padding: 14,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  mapCardTall: {
    marginBottom: 16,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  mapTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mapTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brand,
  },
  pinsBadge: {
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  pinsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  selectedPinFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  selectedPinInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selectedPinText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  openLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  osmExtBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.brand,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  osmExtText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brand,
  },
});
