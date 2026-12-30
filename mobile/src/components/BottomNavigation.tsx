import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  House,
  Route,
  Bell,
  History,
} from 'lucide-react-native';

import { useTrip } from '../context/TripContext';

type TabName =
  | 'Home'
  | 'AssignedTrips'
  | 'Alerts'
  | 'TripHistory';

type Props = {
  navigation: any;
  activeTab: TabName;
};

const COLORS = {
  blue: '#2463EB',
  white: '#FFFFFF',
  muted: '#64748B',
  border: '#E2E8F0',
  activeBackground: '#E8EFFF',
  red: '#EF4444',
};

const TABS = [
  {
    name: 'Home' as const,
    label: 'Home',
    icon: House,
  },
  {
    name: 'AssignedTrips' as const,
    label: 'Trips',
    icon: Route,
  },
  {
    name: 'Alerts' as const,
    label: 'Alerts',
    icon: Bell,
  },
  {
    name: 'TripHistory' as const,
    label: 'History',
    icon: History,
  },
];

export default function BottomNavigation({
  navigation,
  activeTab,
}: Props) {
  const insets = useSafeAreaInsets();

  const { activeTrip } = useTrip();

  const recordedAlerts =
    activeTrip?.alerts.length ?? 0;

  // Switch main tabs without duplicating screens

  const handleNavigation = (screen: TabName) => {
    if (screen === activeTab) {
      return;
    }

    if (screen === 'Home') {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });

      return;
    }

    navigation.reset({
      index: 1,
      routes: [
        {
          name: 'Home',
        },
        {
          name: screen,
          params:
            screen === 'AssignedTrips'
              ? { filter: 'all' }
              : undefined,
        },
      ],
    });
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom:
            Math.max(insets.bottom, 12) + 4,
        },
      ]}
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;

        const isActive =
          activeTab === tab.name;

        const hasAlerts =
          tab.name === 'Alerts' &&
          recordedAlerts > 0;

        return (
          <Pressable
            key={tab.name}
            onPress={() =>
              handleNavigation(tab.name)
            }
            accessibilityRole="tab"
            accessibilityLabel={
              hasAlerts
                ? `Alerts, ${recordedAlerts} recorded events`
                : tab.label
            }
            accessibilityState={{
              selected: isActive,
            }}
            style={({ pressed }) => [
              styles.tab,
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.iconContainer,
                isActive &&
                  styles.activeIconContainer,
              ]}
            >
              <Icon
                size={23}
                strokeWidth={isActive ? 2.2 : 1.8}
                color={
                  isActive
                    ? COLORS.blue
                    : COLORS.muted
                }
              />

              {hasAlerts && (
                <View style={styles.alertDot} />
              )}
            </View>

            <Text
              style={[
                styles.label,
                isActive && styles.activeLabel,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingHorizontal: 10,
    flexShrink: 0,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    gap: 5,
  },

  iconContainer: {
    width: 54,
    height: 32,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIconContainer: {
    backgroundColor: COLORS.activeBackground,
  },

  label: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.muted,
    textAlign: 'center',
    includeFontPadding: false,
  },

  activeLabel: {
    color: COLORS.blue,
    fontWeight: '600',
  },

  alertDot: {
    position: 'absolute',
    top: 2,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.red,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },

  pressed: {
    opacity: 0.7,
  },
});