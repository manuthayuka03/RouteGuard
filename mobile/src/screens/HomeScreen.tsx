import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Svg, { Path, Circle } from 'react-native-svg';

import {
  Bell,
  House,
  Route,
  History,
  ClipboardList,
  Navigation,
  CircleCheck,
  CalendarDays,
  Clock,
  Truck,
  ArrowRight,
  ChevronRight,
  Headphones,
} from 'lucide-react-native';

type Props = {
  navigation: any;
};

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  blueLight: '#2870F5',
  blueDark: '#235CE7',
  white: '#FFFFFF',
  background: '#F6F8FC',
  border: '#E2E8F0',
  text: '#132A49',
  muted: '#64748B',
  lightText: '#B8C9DE',
  green: '#15803D',
  greenLight: '#E7F5EC',
  orange: '#D97706',
  orangeLight: '#FFF4E5',
  blueSoft: '#E8EFFF',
  red: '#EF4444',
};

// Temporary data until the backend is connected
const DRIVER = {
  id: 'DRV-001',
  name: 'Kamal Perera',
  initials: 'KP',
  status: 'On duty',
};

const TRIP_STATS = {
  assigned: 3,
  active: 0,
  completed: 2,
};

const NEXT_TRIP = {
  id: 'TRIP-2026-001',
  title: 'Colombo to Kandy',
  pickup: 'Colombo Warehouse',
  destination: 'Kandy Distribution Centre',
  departure: '09:00 AM',
  vehicle: 'WP NC-4582',
  status: 'Scheduled',
};

// Display alerts on web and mobile
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

// Display the pickup and destination markers
function RouteTimeline() {
  return (
    <Svg width={25} height={82} viewBox="0 0 25 82">
      <Circle
        cx={12.5}
        cy={10}
        r={5.5}
        fill={COLORS.blue}
      />

      <Path
        d="M12.5 21 V54"
        stroke="#94A3B8"
        strokeWidth={2}
        strokeDasharray="4 4"
        strokeLinecap="round"
      />

      <Path
        d="M12.5 56 C2 56 2 67 12.5 78 C23 67 23 56 12.5 56Z"
        fill={COLORS.navy}
      />

      <Circle
        cx={12.5}
        cy={63.5}
        r={3}
        fill={COLORS.white}
      />
    </Svg>
  );
}

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const screenWidth = Math.min(width, 480);
  const compact = screenWidth < 360;
  const horizontalPadding = compact ? 16 : 22;

  const unreadAlerts = 2;

  // Generate the current date and greeting
  const today = new Date();

  const formattedDate = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const hour = today.getHours();

  const greeting =
    hour < 12
      ? 'Good morning,'
      : hour < 18
      ? 'Good afternoon,'
      : 'Good evening,';

  // Check whether the requested screen is registered
  const navigateTo = (
    screenName: string,
    params?: object
  ) => {
    let currentNavigator = navigation;

    while (currentNavigator) {
      const routeNames =
        currentNavigator.getState?.()?.routeNames ?? [];

      if (routeNames.includes(screenName)) {
        currentNavigator.navigate(screenName, params);
        return;
      }

      currentNavigator = currentNavigator.getParent?.();
    }

    showMessage(
      'Coming soon',
      'This screen will be available once navigation is connected.'
    );
  };

  const openAssignedTrips = () => {
    navigateTo('AssignedTrips');
  };

  const openTripDetails = () => {
    navigateTo('TripDetails', {
      tripId: NEXT_TRIP.id,
      trip: NEXT_TRIP,
    });
  };

  const openAlerts = () => {
    navigateTo('Alerts');
  };

  const openHistory = () => {
    navigateTo('TripHistory');
  };

  const openProfile = () => {
    navigateTo('Profile');
  };

  const openSupport = () => {
    showMessage(
      'Contact administrator',
      'Please contact your transport administrator for assistance.'
    );
  };

  const statistics = [
    {
      label: 'Assigned',
      value: TRIP_STATS.assigned,
      icon: ClipboardList,
      color: COLORS.blue,
      background: COLORS.blueSoft,
      onPress: openAssignedTrips,
    },
    {
      label: 'Active',
      value: TRIP_STATS.active,
      icon: Navigation,
      color: COLORS.orange,
      background: COLORS.orangeLight,
      onPress: () =>
        navigateTo('AssignedTrips', {
          filter: 'active',
        }),
    },
    {
      label: 'Completed',
      value: TRIP_STATS.completed,
      icon: CircleCheck,
      color: COLORS.green,
      background: COLORS.greenLight,
      onPress: openHistory,
    },
  ];

  const tabs = [
    {
      label: 'Home',
      icon: House,
      active: true,
      onPress: () => {},
    },
    {
      label: 'Trips',
      icon: Route,
      active: false,
      onPress: openAssignedTrips,
    },
    {
      label: 'Alerts',
      icon: Bell,
      active: false,
      onPress: openAlerts,
    },
    {
      label: 'History',
      icon: History,
      active: false,
      onPress: openHistory,
    },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 16,
              paddingHorizontal: horizontalPadding,
            },
          ]}
        >
          <View style={styles.headerTop}>
            <Text style={styles.dashboardTitle}>
              Dashboard
            </Text>

            <View style={styles.headerActions}>
              <Pressable
                onPress={openAlerts}
                accessibilityRole="button"
                accessibilityLabel={`${unreadAlerts} unread alerts`}
                style={({ pressed }) => [
                  styles.notificationButton,
                  pressed && styles.pressed,
                ]}
              >
                <Bell
                  size={23}
                  color={COLORS.white}
                  strokeWidth={1.8}
                />

                {unreadAlerts > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationCount}>
                      {unreadAlerts > 99 ? '99+' : unreadAlerts}
                    </Text>
                  </View>
                )}
              </Pressable>

              <Pressable
                onPress={openProfile}
                accessibilityRole="button"
                accessibilityLabel="Open driver profile"
                style={({ pressed }) => [
                  styles.avatar,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.avatarText}>
                  {DRIVER.initials}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>
              {greeting}
            </Text>

            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.driverName}
            >
              {DRIVER.name}
            </Text>

            <View style={styles.headerBottomRow}>
              <View style={styles.dateContainer}>
                <CalendarDays
                  size={14}
                  color={COLORS.lightText}
                  strokeWidth={1.8}
                />

                <Text style={styles.dateText}>
                  {formattedDate}
                </Text>
              </View>

              <View style={styles.dutyContainer}>
                <View style={styles.dutyDot} />

                <Text style={styles.dutyText}>
                  {DRIVER.status}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
            },
          ]}
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Today's overview
            </Text>

            <Text style={styles.sectionCaption}>
              Today
            </Text>
          </View>

          {/* Daily trip statistics */}
          <View style={styles.statsRow}>
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <Pressable
                  key={item.label}
                  onPress={item.onPress}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.value} ${item.label} trips`}
                  style={({ pressed }) => [
                    styles.statCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.statIcon,
                      {
                        backgroundColor: item.background,
                      },
                    ]}
                  >
                    <Icon
                      size={19}
                      color={item.color}
                      strokeWidth={1.9}
                    />
                  </View>

                  <Text style={styles.statNumber}>
                    {String(item.value).padStart(2, '0')}
                  </Text>

                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={styles.statLabel}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.sectionHeader,
              styles.nextTripSection,
            ]}
          >
            <Text style={styles.sectionTitle}>
              Next assigned trip
            </Text>

            <Pressable
              onPress={openAssignedTrips}
              accessibilityRole="button"
              style={styles.viewAllButton}
            >
              <Text style={styles.viewAllText}>
                View all
              </Text>

              <ChevronRight
                size={15}
                color={COLORS.blue}
                strokeWidth={2}
              />
            </Pressable>
          </View>

          {/* Upcoming trip details */}
          <View style={styles.tripCard}>
            <View style={styles.tripCardHeader}>
              <View style={styles.tripTitleContainer}>
                <Text style={styles.tripId}>
                  {NEXT_TRIP.id}
                </Text>

                <Text style={styles.tripTitle}>
                  {NEXT_TRIP.title}
                </Text>
              </View>

              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />

                <Text style={styles.statusText}>
                  {NEXT_TRIP.status}
                </Text>
              </View>
            </View>

            <View style={styles.routeContainer}>
              <RouteTimeline />

              <View style={styles.routeLocations}>
                <View style={styles.locationBlock}>
                  <Text style={styles.locationLabel}>
                    Pickup location
                  </Text>

                  <Text style={styles.locationName}>
                    {NEXT_TRIP.pickup}
                  </Text>
                </View>

                <View style={styles.locationBlock}>
                  <Text style={styles.locationLabel}>
                    Destination
                  </Text>

                  <Text style={styles.locationName}>
                    {NEXT_TRIP.destination}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.tripInformation}>
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Clock
                    size={19}
                    color={COLORS.muted}
                    strokeWidth={1.8}
                  />
                </View>

                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>
                    Departure
                  </Text>

                  <Text style={styles.infoValue}>
                    {NEXT_TRIP.departure}
                  </Text>
                </View>
              </View>

              <View style={styles.infoDivider} />

              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Truck
                    size={19}
                    color={COLORS.muted}
                    strokeWidth={1.8}
                  />
                </View>

                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>
                    Vehicle
                  </Text>

                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={styles.infoValue}
                  >
                    {NEXT_TRIP.vehicle}
                  </Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={openTripDetails}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.tripButton,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={[
                  COLORS.blueLight,
                  COLORS.blueDark,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.tripButtonGradient}
              >
                <Text style={styles.tripButtonText}>
                  View Trip Details
                </Text>

                <ArrowRight
                  size={19}
                  color={COLORS.white}
                  strokeWidth={2}
                />
              </LinearGradient>
            </Pressable>
          </View>

          <Pressable
            onPress={openAssignedTrips}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.assignedTripsCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.assignedTripsIcon}>
              <Route
                size={23}
                color={COLORS.blue}
                strokeWidth={1.9}
              />
            </View>

            <View style={styles.assignedTripsContent}>
              <Text style={styles.assignedTripsTitle}>
                All assigned trips
              </Text>

              <Text style={styles.assignedTripsDescription}>
                View your scheduled journeys
              </Text>
            </View>

            <ChevronRight
              size={21}
              color={COLORS.blue}
              strokeWidth={1.9}
            />
          </Pressable>

          <Pressable
            onPress={openSupport}
            accessibilityRole="button"
            style={styles.supportContainer}
          >
            <Headphones
              size={16}
              color={COLORS.muted}
              strokeWidth={1.8}
            />

            <Text style={styles.supportText}>
              Need help?
            </Text>

            <Text style={styles.supportLink}>
              Contact administrator
            </Text>
          </Pressable>
        </ScrollView>

        {/* Fixed bottom navigation */}
        <View
          style={[
            styles.bottomNavigation,
            {
              paddingBottom:
                Math.max(insets.bottom, 12) + 4,
            },
          ]}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <Pressable
                key={tab.label}
                onPress={tab.onPress}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{
                  selected: tab.active,
                }}
                style={styles.tabItem}
              >
                <View
                  style={[
                    styles.tabIconContainer,
                    tab.active &&
                      styles.activeTabIconContainer,
                  ]}
                >
                  <Icon
                    size={23}
                    color={
                      tab.active
                        ? COLORS.blue
                        : COLORS.muted
                    }
                    strokeWidth={tab.active ? 2.2 : 1.8}
                  />

                  {tab.label === 'Alerts' &&
                    unreadAlerts > 0 && (
                      <View style={styles.tabAlertDot} />
                    )}
                </View>

                <Text
                  style={[
                    styles.tabLabel,
                    tab.active && styles.activeTabLabel,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
  },

  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.navy,
    paddingBottom: 24,
    flexShrink: 0,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  dashboardTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.5,
    includeFontPadding: false,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 12,
  },

  notificationButton: {
    width: 38,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 3,
    backgroundColor: COLORS.red,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationCount: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '700',
    includeFontPadding: false,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#2C4667',
    borderWidth: 1,
    borderColor: '#45617F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },

  greetingContainer: {
    marginTop: 26,
  },

  greeting: {
    color: COLORS.lightText,
    fontSize: 14,
    fontWeight: '400',
    includeFontPadding: false,
  },

  driverName: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 6,
    includeFontPadding: false,
  },

  headerBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 8,
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },

  dateText: {
    color: COLORS.lightText,
    fontSize: 11,
    includeFontPadding: false,
  },

  dutyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  dutyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
  },

  dutyText: {
    color: '#DCE8F8',
    fontSize: 11,
    fontWeight: '500',
    includeFontPadding: false,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 22,
    paddingBottom: 24,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 13,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    includeFontPadding: false,
  },

  sectionCaption: {
    color: COLORS.muted,
    fontSize: 12,
    includeFontPadding: false,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },

  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
  },

  statNumber: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
    includeFontPadding: false,
  },

  statLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '500',
    marginTop: 5,
    includeFontPadding: false,
  },

  nextTripSection: {
    marginTop: 25,
  },

  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
  },

  viewAllText: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: '600',
    includeFontPadding: false,
  },

  tripCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 15,
  },

  tripCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 15,
  },

  tripTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  tripId: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.3,
    includeFontPadding: false,
  },

  tripTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 5,
    letterSpacing: -0.3,
    includeFontPadding: false,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
  },

  statusText: {
    color: '#B45309',
    fontSize: 10,
    fontWeight: '600',
    includeFontPadding: false,
  },

  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FC',
    borderRadius: 11,
    padding: 13,
    gap: 11,
  },

  routeLocations: {
    flex: 1,
    minHeight: 82,
    justifyContent: 'space-between',
  },

  locationBlock: {
    gap: 5,
  },

  locationLabel: {
    color: COLORS.muted,
    fontSize: 11,
    includeFontPadding: false,
  },

  locationName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
    includeFontPadding: false,
  },

  tripInformation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    gap: 10,
  },

  infoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  infoIcon: {
    width: 30,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoTextContainer: {
    flex: 1,
    gap: 5,
  },

  infoLabel: {
    color: COLORS.muted,
    fontSize: 10,
    includeFontPadding: false,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    includeFontPadding: false,
  },

  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },

  tripButton: {
    borderRadius: 11,
    overflow: 'hidden',
  },

  tripButtonGradient: {
    height: 47,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  tripButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },

  assignedTripsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 13,
    gap: 12,
    marginTop: 16,
  },

  assignedTripsIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  assignedTripsContent: {
    flex: 1,
    gap: 5,
  },

  assignedTripsTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    includeFontPadding: false,
  },

  assignedTripsDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 15,
    includeFontPadding: false,
  },

  supportContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 21,
    paddingVertical: 4,
  },

  supportText: {
    color: COLORS.muted,
    fontSize: 11,
    includeFontPadding: false,
  },

  supportLink: {
    color: COLORS.blue,
    fontSize: 11,
    fontWeight: '600',
    includeFontPadding: false,
  },

  bottomNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingHorizontal: 10,
    flexShrink: 0,
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  tabIconContainer: {
    width: 54,
    height: 32,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeTabIconContainer: {
    backgroundColor: COLORS.blueSoft,
  },

  tabLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '500',
    includeFontPadding: false,
  },

  activeTabLabel: {
    color: COLORS.blue,
    fontWeight: '700',
    includeFontPadding: false,
  },

  tabAlertDot: {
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
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});