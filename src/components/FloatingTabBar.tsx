import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabKey, RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface FloatingTabBarProps {
  activeTab: MainTabKey;
}

const TAB_ITEMS: Array<{
  key: MainTabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  route: keyof RootStackParamList;
}> = [
  {
    key: 'Home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
    route: 'Home',
  },
  {
    key: 'Explore',
    label: 'Explore',
    icon: 'compass-outline',
    activeIcon: 'compass',
    route: 'Explore',
  },
  {
    key: 'Activity',
    label: 'Activity',
    icon: 'calendar-outline',
    activeIcon: 'calendar',
    route: 'MyActivities',
  },
  {
    key: 'Chat',
    label: 'Chat',
    icon: 'chatbubble-outline',
    activeIcon: 'chatbubble',
    route: 'Messages',
  },
  {
    key: 'Profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
    route: 'Profile',
  },
];

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  activeTab,
}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.dockWrap}>
      <View style={styles.capsule}>
        {TAB_ITEMS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              testID={`tab-${tab.key.toLowerCase()}`}
              activeOpacity={0.8}
              onPress={() => {
                if (!isActive) {
                  navigation.navigate(tab.route as never);
                }
              }}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={19}
                color={isActive ? COLORS.brand : COLORS.textSecondary}
              />
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dockWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
  },
  capsule: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    ...SHADOWS.floating,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  tabItemActive: {
    backgroundColor: COLORS.brandSoft,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabLabelActive: {
    color: COLORS.brand,
    fontWeight: '700',
  },
});
