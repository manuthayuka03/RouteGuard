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
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Svg, { Circle, Path } from 'react-native-svg';

import {
  ArrowLeft,
  Truck,
  Clock,
  UserRound,
  ShieldCheck,
  Navigation,
  ArrowRight,
  ClipboardList,
} from 'lucide-react-native';

import { useTrip } from '../context/TripContext';
import { TRIPS } from '../data/trips';

type Trip = {
  id: string;
  title: string;
  pickup: string;
  destination: string;
  departure: string;
  vehicle: string;
  status: string;
  driverName?: string;
};

type Props = {
  navigation: any;
  route: {
    params?: {
      tripId?: string;
      trip?: Trip;
    };
  };
};

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  blueLight: '#2870F5',
  blueDark: '#235CE7',
  white: '#FFFFFF',
  background: '#F6F8FC',
  surface: '#F1F5F9',
  border: '#E2E8F0',
  muted: '#64748B',
  lightText: '#B8C9DE',
  blueSoft: '#E8EFFF',
  orange: '#FCD34D',
  green: '#4ADE80',
};

// Display messages on web and mobile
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
    <Svg width={26} height={96} viewBox="0 0 26 96">
      <Circle
        cx={13}
        cy={12}
        r={6}
        fill={COLORS.blue}
      />

      <Path
        d="M13 23 V62"
        stroke="#94A3B8"
        strokeWidth={1.8}
        strokeDasharray="4 4"
        strokeLinecap="round"
      />

      <Path
        d="M13 65 C1 65 3 79 13 91 C23 79 25 65 13 65Z"
        fill={COLORS.navy}
      />

      <Circle
        cx={13}
        cy={73}
        r={3}
        fill={COLORS.white}
      />
    </Svg>
  );
}

// Reusable component for trip information
function InformationRow({
  icon: Icon,
  label,
  value,
  last = false,
}: {
  icon: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.informationRow,
        !last && styles.informationDivider,
      ]}
    >
      <View style={styles.informationIcon}>
        <Icon
          size={20}
          color={COLORS.muted}
          strokeWidth={1.8}
        />
      </View>

      <Text style={styles.informationLabel}>
        {label}
      </Text>

      <Text style={styles.informationValue}>
        {value}
      </Text>
    </View>
  );
}

export default function TripDetailsScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  const {
    activeTrip,
    startTrip,
    isTripCompleted,
  } = useTrip();

  const selectedTripId =
    route?.params?.tripId ??
    route?.params?.trip?.id;

  const assignedTrip = TRIPS.find(
    (item) => item.id === selectedTripId
  );

  const trip: Trip | undefined = assignedTrip
    ? {
        ...assignedTrip,
        driverName:
          route?.params?.trip?.id === assignedTrip.id
            ? route?.params?.trip?.driverName
            : undefined,
      }
    : route?.params?.trip;

  // Get the current trip status from shared state
  const isActive =
    !!trip && activeTrip?.tripId === trip.id;

  const isCompleted =
    !!trip && isTripCompleted(trip.id);

  const isScheduled =
    !!trip &&
    !isActive &&
    !isCompleted &&
    ['scheduled', 'active'].includes(
      trip.status.toLowerCase()
    );

  const hasAnotherActiveTrip =
    !!activeTrip && activeTrip.tripId !== trip?.id;

  const canStart =
    !isCompleted &&
    !hasAnotherActiveTrip &&
    (isScheduled || isActive);

  const tripStatus = isCompleted
    ? 'Completed'
    : isActive
    ? 'Active'
    : isScheduled
    ? 'Scheduled'
    : trip?.status ?? 'Unavailable';

  const statusColor =
    isActive || isCompleted
      ? COLORS.green
      : isScheduled
      ? COLORS.orange
      : COLORS.lightText;

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home');
    }
  };

  // Start or resume the selected trip
  const handleStartTrip = () => {
    if (!trip) {
      return;
    }

    if (!__DEV__) {
      showMessage(
        'Trip monitoring unavailable',
        'GPS tracking and backend authorization are not connected yet.'
      );
      return;
    }

    if (isCompleted) {
      showMessage(
        'Trip completed',
        'This journey has already been completed.'
      );
      return;
    }

    if (hasAnotherActiveTrip) {
      showMessage(
        'Active trip in progress',
        'Complete your current journey before starting another trip.'
      );
      return;
    }

    if (!canStart) {
      return;
    }

    if (!isActive) {
      startTrip(trip.id);
    }

    navigation.navigate('LiveTrip', {
      tripId: trip.id,
      trip: {
        ...trip,
        status: 'Active',
      },
    });
  };

  const complianceRules = [
    'Follow the assigned route',
    'Keep GPS enabled during the trip',
    'Avoid unauthorized stops',
  ];

  // Handle missing trip information
  if (!trip) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.appContainer}>
          <View
            style={[
              styles.header,
              { paddingTop: insets.top + 16 },
            ]}
          >
            <Pressable
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backButton}
            >
              <ArrowLeft
                size={22}
                color={COLORS.navy}
              />
            </Pressable>

            <Text style={styles.headerTitle}>
              Trip Details
            </Text>
          </View>

          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <ClipboardList
                size={34}
                color={COLORS.muted}
                strokeWidth={1.5}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Trip not available
            </Text>

            <Text style={styles.emptyDescription}>
              Please return to My Trips and select
              an assigned journey.
            </Text>

            <Pressable
              onPress={goBack}
              style={styles.emptyBackButton}
            >
              <Text style={styles.emptyBackText}>
                Go back
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 16,
            },
          ]}
        >
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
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

          <Text style={styles.headerTitle}>
            Trip Details
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
        >
          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <Text style={styles.tripId}>
                {trip.id}
              </Text>

              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: statusColor,
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    {
                      color: statusColor,
                    },
                  ]}
                >
                  {tripStatus}
                </Text>
              </View>
            </View>

            <Text style={styles.tripTitle}>
              {trip.title}
            </Text>

            <View style={styles.summaryVehicle}>
              <Truck
                size={18}
                color={COLORS.lightText}
                strokeWidth={1.8}
              />

              <Text style={styles.summaryVehicleText}>
                {trip.vehicle}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            Assigned route
          </Text>

          <View style={styles.routeCard}>
            <RouteTimeline />

            <View style={styles.routeLocations}>
              <View style={styles.locationBlock}>
                <Text style={styles.locationLabel}>
                  Pickup location
                </Text>

                <Text style={styles.locationName}>
                  {trip.pickup}
                </Text>
              </View>

              <View style={styles.locationBlock}>
                <Text style={styles.locationLabel}>
                  Destination
                </Text>

                <Text style={styles.locationName}>
                  {trip.destination}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            Trip information
          </Text>

          <View style={styles.informationCard}>
            <InformationRow
              icon={Clock}
              label="Scheduled departure"
              value={trip.departure}
            />

            <InformationRow
              icon={Truck}
              label="Assigned vehicle"
              value={trip.vehicle}
            />

            <InformationRow
              icon={UserRound}
              label="Assigned driver"
              value={trip.driverName ?? 'Kamal Perera'}
              last
            />
          </View>

          <Text style={styles.sectionTitle}>
            Route compliance
          </Text>

          <View style={styles.complianceCard}>
            {complianceRules.map((rule, index) => (
              <View
                key={rule}
                style={[
                  styles.complianceRow,
                  index < complianceRules.length - 1 &&
                    styles.complianceDivider,
                ]}
              >
                <View style={styles.complianceIcon}>
                  <ShieldCheck
                    size={20}
                    color={COLORS.blue}
                    strokeWidth={1.8}
                  />
                </View>

                <Text style={styles.complianceText}>
                  {rule}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              paddingBottom:
                Math.max(insets.bottom, 16) + 4,
            },
          ]}
        >
          <Pressable
            onPress={handleStartTrip}
            disabled={!canStart}
            accessibilityRole="button"
            accessibilityState={{
              disabled: !canStart,
            }}
            style={({ pressed }) => [
              styles.startButton,
              pressed && styles.pressed,
              !canStart && styles.disabledButton,
            ]}
          >
            <LinearGradient
              colors={[
                COLORS.blueLight,
                COLORS.blueDark,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.startButtonGradient}
            >
              <Navigation
                size={20}
                color={COLORS.white}
                strokeWidth={2}
              />

              <Text style={styles.startButtonText}>
                {isCompleted
                  ? 'Trip Completed'
                  : hasAnotherActiveTrip
                  ? 'Trip in Progress'
                  : isActive
                  ? 'Resume Trip'
                  : isScheduled
                  ? 'Start Trip'
                  : 'Trip Unavailable'}
              </Text>

              <ArrowRight
                size={20}
                color={COLORS.white}
                strokeWidth={2}
              />
            </LinearGradient>
          </Pressable>

          <Text style={styles.footerText}>
            {isCompleted
              ? 'This journey has already been completed'
              : hasAnotherActiveTrip
              ? 'Complete your current trip before starting another'
              : isActive
              ? 'Continue your assigned journey'
              : isScheduled
              ? 'Start your journey when ready'
              : 'This trip cannot be started'}
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 13,
  },

  backButton: {
    width: 42,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    flex: 1,
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.5,
    includeFontPadding: false,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },

  summaryCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    padding: 19,
  },

  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  tripId: {
    color: COLORS.lightText,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    includeFontPadding: false,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
    includeFontPadding: false,
  },

  tripTitle: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 15,
    includeFontPadding: false,
  },

  summaryVehicle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 8,
  },

  summaryVehicleText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '500',
    includeFontPadding: false,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginTop: 24,
    marginBottom: 12,
    includeFontPadding: false,
  },

  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    gap: 14,
  },

  routeLocations: {
    flex: 1,
    minHeight: 96,
    justifyContent: 'space-between',
    paddingVertical: 2,
    gap: 14,
  },

  locationBlock: {
    gap: 6,
  },

  locationLabel: {
    color: COLORS.muted,
    fontSize: 11,
    includeFontPadding: false,
  },

  locationName: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    includeFontPadding: false,
  },

  informationCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  informationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingVertical: 12,
    gap: 9,
  },

  informationDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  informationIcon: {
    width: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },

  informationLabel: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
    includeFontPadding: false,
  },

  informationValue: {
    flexShrink: 1,
    maxWidth: '45%',
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
    lineHeight: 18,
    includeFontPadding: false,
  },

  complianceCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
  },

  complianceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 57,
    paddingVertical: 10,
    gap: 11,
  },

  complianceDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  complianceIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  complianceText: {
    flex: 1,
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
    includeFontPadding: false,
  },

  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 15,
  },

  startButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },

  startButtonGradient: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
  },

  startButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    includeFontPadding: false,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 11,
    includeFontPadding: false,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.navy,
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
  },

  emptyBackButton: {
    backgroundColor: COLORS.blueSoft,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 20,
  },

  emptyBackText: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: '600',
  },

  pressed: {
    opacity: 0.8,
  },

  disabledButton: {
    opacity: 0.45,
  },
});