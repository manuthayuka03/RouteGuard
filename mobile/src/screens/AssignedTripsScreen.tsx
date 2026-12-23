import React, { useMemo, useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import {
  ArrowLeft,
  CalendarDays,
  Calendar,
  Search,
  X,
  Clock,
  Truck,
  ChevronRight,
  ArrowRight,
  House,
  Route,
  Bell,
  History,
  ClipboardList,
} from 'lucide-react-native';

type TripStatus = 'Scheduled' | 'Active';

type TripFilter = 'all' | 'scheduled' | 'active';

type Trip = {
  id: string;
  title: string;
  pickup: string;
  destination: string;
  departure: string;
  vehicle: string;
  status: TripStatus;
};

type Props = {
  navigation: any;
  route?: {
    params?: {
      filter?: TripFilter;
    };
  };
};

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  background: '#F6F8FC',
  surface: '#F1F5F9',
  border: '#E2E8F0',
  text: '#132A49',
  muted: '#64748B',
  placeholder: '#94A3B8',
  blueSoft: '#E8EFFF',
  orange: '#D97706',
  orangeDark: '#B45309',
  green: '#15803D',
  red: '#EF4444',
};

// Temporary assigned trip data
const TRIPS: Trip[] = [
  {
    id: 'TRIP-2026-001',
    title: 'Colombo to Kandy',
    pickup: 'Colombo Warehouse',
    destination: 'Kandy Distribution Centre',
    departure: '09:00 AM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
  {
    id: 'TRIP-2026-002',
    title: 'Kandy to Kurunegala',
    pickup: 'Kandy Distribution Centre',
    destination: 'Kurunegala Warehouse',
    departure: '01:30 PM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
  {
    id: 'TRIP-2026-003',
    title: 'Kurunegala to Colombo',
    pickup: 'Kurunegala Warehouse',
    destination: 'Colombo Warehouse',
    departure: '04:00 PM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
];

// Display alerts on web and mobile
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

// Display pickup and destination markers
function RouteTimeline() {
  return (
    <Svg width={22} height={68} viewBox="0 0 22 68">
      <Circle
        cx={11}
        cy={9}
        r={5}
        fill="none"
        stroke={COLORS.blue}
        strokeWidth={2}
      />

      <Path
        d="M11 18 V44"
        stroke="#CBD5E1"
        strokeWidth={1.6}
        strokeDasharray="3 4"
        strokeLinecap="round"
      />

      <Path
        d="M11 47 C0 47 2 58 11 67 C20 58 22 47 11 47Z"
        fill={COLORS.navy}
      />

      <Circle
        cx={11}
        cy={54}
        r={2.7}
        fill={COLORS.white}
      />
    </Svg>
  );
}

// Reusable card for each assigned trip
function TripCard({
  trip,
  highlighted,
  onPress,
}: {
  trip: Trip;
  highlighted: boolean;
  onPress: () => void;
}) {
  const isActive = trip.status === 'Active';

  const statusColor = isActive
    ? COLORS.green
    : COLORS.orangeDark;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View trip ${trip.title}, ${trip.status}`}
      style={({ pressed }) => [
        styles.tripCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.tripCardHeader}>
        <Text style={styles.tripId}>
          {trip.id}
        </Text>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isActive
                  ? COLORS.green
                  : COLORS.orange,
              },
            ]}
          />

          <Text
            style={[
              styles.statusText,
              { color: statusColor },
            ]}
          >
            {trip.status}
          </Text>
        </View>
      </View>

      <View style={styles.routeContainer}>
        <RouteTimeline />

        <View style={styles.routeLocations}>
          <Text style={styles.locationText}>
            {trip.pickup}
          </Text>

          <Text style={styles.locationText}>
            {trip.destination}
          </Text>
        </View>

        <ChevronRight
          size={20}
          color={COLORS.placeholder}
          strokeWidth={1.8}
        />
      </View>

      <View style={styles.divider} />

      <View style={styles.tripInformation}>
        <View style={styles.infoItem}>
          <Clock
            size={16}
            color={COLORS.muted}
            strokeWidth={1.8}
          />

          <Text style={styles.departureText}>
            {trip.departure}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Truck
            size={17}
            color={COLORS.muted}
            strokeWidth={1.8}
          />

          <Text style={styles.vehicleText}>
            {trip.vehicle}
          </Text>
        </View>
      </View>

      {/* Highlight the next scheduled trip */}
      {highlighted && (
        <View style={styles.detailsButton}>
          <Text style={styles.detailsButtonText}>
            View trip details
          </Text>

          <ArrowRight
            size={18}
            color={COLORS.white}
            strokeWidth={2}
          />
        </View>
      )}
    </Pressable>
  );
}

export default function AssignedTripsScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');

  const [selectedFilter, setSelectedFilter] =
    useState<TripFilter>(
      route?.params?.filter ?? 'all'
    );

  const unreadAlerts = 2;

  // Apply the filter selected from the home dashboard
  useEffect(() => {
    setSelectedFilter(
      route?.params?.filter ?? 'all'
    );
  }, [route?.params?.filter]);

  const scheduledCount = TRIPS.filter(
    (trip) => trip.status === 'Scheduled'
  ).length;

  const activeCount = TRIPS.filter(
    (trip) => trip.status === 'Active'
  ).length;

  const nextTripId = TRIPS.find(
    (trip) => trip.status === 'Scheduled'
  )?.id;

  const formattedDate = new Date().toLocaleDateString(
    'en-GB',
    {
      day: 'numeric',
      month: 'short',
    }
  );

  const filters: {
    key: TripFilter;
    label: string;
    count: number;
  }[] = [
    {
      key: 'all',
      label: 'All trips',
      count: TRIPS.length,
    },
    {
      key: 'scheduled',
      label: 'Scheduled',
      count: scheduledCount,
    },
    {
      key: 'active',
      label: 'Active',
      count: activeCount,
    },
  ];

  // Filter trips by status and search input
  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase();

    return TRIPS.filter((trip) => {
      const matchesFilter =
        selectedFilter === 'all' ||
        trip.status.toLowerCase() === selectedFilter;

      const matchesSearch =
        query.length === 0 ||
        [
          trip.id,
          trip.title,
          trip.pickup,
          trip.destination,
          trip.vehicle,
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      return matchesFilter && matchesSearch;
    });
  }, [search, selectedFilter]);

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

  const goBackToHome = () => {
    navigateTo('Home');
  };

  const openTripDetails = (trip: Trip) => {
    navigateTo('TripDetails', {
      tripId: trip.id,
      trip,
    });
  };

  const openCalendar = () => {
    showMessage(
      'Trip schedule',
      `${scheduledCount} upcoming ${
        scheduledCount === 1 ? 'trip' : 'trips'
      }. Calendar scheduling will be available after integration.`
    );
  };

  const tabs = [
    {
      label: 'Home',
      icon: House,
      active: false,
      onPress: goBackToHome,
    },
    {
      label: 'Trips',
      icon: Route,
      active: true,
      onPress: () => {},
    },
    {
      label: 'Alerts',
      icon: Bell,
      active: false,
      onPress: () => navigateTo('Alerts'),
    },
    {
      label: 'History',
      icon: History,
      active: false,
      onPress: () => navigateTo('TripHistory'),
    },
  ];

  const sectionTitle =
    search.trim().length > 0
      ? 'Search results'
      : selectedFilter === 'active'
      ? 'Active trips'
      : selectedFilter === 'scheduled'
      ? 'Scheduled trips'
      : 'Upcoming trips';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 18,
            },
          ]}
        >
          <View style={styles.headerTop}>
            <Pressable
              onPress={goBackToHome}
              accessibilityRole="button"
              accessibilityLabel="Back to home dashboard"
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft
                size={22}
                color={COLORS.navy}
                strokeWidth={2}
              />
            </Pressable>

            <View style={styles.headerTitleContainer}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.headerTitle}
              >
                My Trips
              </Text>

              <Text style={styles.headerSubtitle}>
                {scheduledCount} upcoming{' '}
                {scheduledCount === 1
                  ? 'journey'
                  : 'journeys'}
              </Text>
            </View>

            <Pressable
              onPress={openCalendar}
              accessibilityRole="button"
              accessibilityLabel="View trip schedule"
              style={({ pressed }) => [
                styles.calendarButton,
                pressed && styles.pressed,
              ]}
            >
              <CalendarDays
                size={23}
                color={COLORS.navy}
                strokeWidth={1.8}
              />
            </Pressable>
          </View>

          <View style={styles.searchContainer}>
            <Search
              size={20}
              color={COLORS.muted}
              strokeWidth={1.8}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search trips"
              placeholderTextColor={COLORS.placeholder}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabel="Search trips"
              style={styles.searchInput}
            />

            {search.length > 0 && (
              <Pressable
                onPress={() => setSearch('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={10}
              >
                <X
                  size={18}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>

          {/* Trip status filters */}
          <View style={styles.filtersRow}>
            {filters.map((filter) => {
              const isSelected =
                selectedFilter === filter.key;

              return (
                <Pressable
                  key={filter.key}
                  onPress={() =>
                    setSelectedFilter(filter.key)
                  }
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: isSelected,
                  }}
                  style={[
                    styles.filterButton,
                    isSelected &&
                      styles.selectedFilterButton,
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      styles.filterText,
                      isSelected &&
                        styles.selectedFilterText,
                    ]}
                  >
                    {filter.label} ({filter.count})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          overScrollMode="never"
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {sectionTitle}
            </Text>

            <View style={styles.dateContainer}>
              <Calendar
                size={14}
                color={COLORS.muted}
                strokeWidth={1.8}
              />

              <Text style={styles.dateText}>
                {formattedDate}
              </Text>
            </View>
          </View>

          {filteredTrips.length > 0 ? (
            <View style={styles.tripList}>
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  highlighted={
                    trip.id === nextTripId
                  }
                  onPress={() => openTripDetails(trip)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <ClipboardList
                  size={32}
                  color={COLORS.muted}
                  strokeWidth={1.5}
                />
              </View>

              <Text style={styles.emptyTitle}>
                {search.trim()
                  ? 'No matching trips'
                  : selectedFilter === 'active'
                  ? 'No active trips'
                  : 'No assigned trips'}
              </Text>

              <Text style={styles.emptyDescription}>
                {search.trim()
                  ? 'Try searching with a different trip ID or location.'
                  : selectedFilter === 'active'
                  ? 'Your ongoing journeys will appear here.'
                  : 'New trips assigned by your administrator will appear here.'}
              </Text>

              {search.length > 0 && (
                <Pressable
                  onPress={() => setSearch('')}
                  style={styles.clearSearchButton}
                >
                  <Text style={styles.clearSearchText}>
                    Clear search
                  </Text>
                </Pressable>
              )}
            </View>
          )}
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
                    strokeWidth={
                      tab.active ? 2.2 : 1.8
                    }
                  />

                  {tab.label === 'Alerts' &&
                    unreadAlerts > 0 && (
                      <View style={styles.tabAlertDot} />
                    )}
                </View>

                <Text
                  style={[
                    styles.tabLabel,
                    tab.active &&
                      styles.activeTabLabel,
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
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },

  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexShrink: 0,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  backButton: {
    width: 42,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  headerTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.7,
    includeFontPadding: false,
  },

  headerSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 6,
    includeFontPadding: false,
  },

  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 13,
    marginTop: 21,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
  },

  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },

  filterButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 38,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedFilterButton: {
    backgroundColor: COLORS.navy,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
    includeFontPadding: false,
  },

  selectedFilterText: {
    color: COLORS.white,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 8,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    letterSpacing: -0.3,
    includeFontPadding: false,
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  dateText: {
    color: COLORS.muted,
    fontSize: 12,
    includeFontPadding: false,
  },

  tripList: {
    gap: 12,
  },

  tripCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 15,
  },

  tripCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  tripId: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.muted,
    letterSpacing: 0.3,
    includeFontPadding: false,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
    includeFontPadding: false,
  },

  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 15,
    marginBottom: 14,
  },

  routeLocations: {
    flex: 1,
    minHeight: 68,
    justifyContent: 'space-between',
    paddingVertical: 2,
    gap: 10,
  },

  locationText: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: COLORS.navy,
    includeFontPadding: false,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  tripInformation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 13,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  departureText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.navy,
    includeFontPadding: false,
  },

  vehicleText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.muted,
    includeFontPadding: false,
  },

  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 45,
    borderRadius: 10,
    backgroundColor: COLORS.blue,
    marginTop: 15,
    gap: 9,
  },

  detailsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    includeFontPadding: false,
  },

  emptyState: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 30,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  emptyTitle: {
    color: COLORS.navy,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },

  clearSearchButton: {
    marginTop: 18,
    paddingVertical: 10,
    paddingHorizontal: 18,
    backgroundColor: COLORS.blueSoft,
    borderRadius: 9,
  },

  clearSearchText: {
    color: COLORS.blue,
    fontSize: 13,
    fontWeight: '600',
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
  },
});