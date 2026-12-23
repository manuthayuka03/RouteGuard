import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CircleCheck,
  Route,
  Timer,
  TriangleAlert,
  Siren,
  ShieldCheck,
  House,
  ArrowRight,
  MapPin,
} from 'lucide-react-native';

type Trip = {
  id: string;
  title: string;
  pickup: string;
  destination: string;
  departure: string;
  vehicle: string;
  status: string;
};

type TripAlert = {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
};

type TripSummary = {
  distance: number;
  durationSeconds: number;
  startedAt: number;
  completedAt: number;
  alerts: TripAlert[];
  simulated: boolean;
};

type Props = {
  navigation: any;
  route: {
    params?: {
      trip?: Trip;
      summary?: TripSummary;
    };
  };
};

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  background: '#F6F8FC',
  border: '#E2E8F0',
  muted: '#64748B',
  lightText: '#B8C9DE',
  green: '#15803D',
  greenSoft: '#E7F5EC',
  red: '#DC2626',
  orange: '#B45309',
  orangeSoft: '#FFF4E5',
};

// Convert journey duration into a readable format
function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString(
    'en-US',
    {
      hour: 'numeric',
      minute: '2-digit',
    }
  );
}

export default function TripCompletionScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  const trip = route?.params?.trip;
  const summary = route?.params?.summary;

  // Reset navigation when returning to the dashboard
  const handleDashboard = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  // Handle missing journey information
  if (!trip || !summary) {
    return (
      <View style={styles.emptyState}>
        <StatusBar barStyle="dark-content" />

        <TriangleAlert
          size={42}
          color={COLORS.orange}
        />

        <Text style={styles.sectionTitle}>
          Trip summary unavailable
        </Text>

        <Text style={styles.caption}>
          Journey information could not be loaded.
        </Text>

        <Pressable
          onPress={handleDashboard}
          style={styles.dashboardButton}
        >
          <Text style={styles.dashboardText}>
            Back to Dashboard
          </Text>
        </Pressable>
      </View>
    );
  }

  // Calculate statistics from recorded trip alerts
  const deviations = summary.alerts.filter(
    (alert) => alert.type === 'deviation'
  ).length;

  const unexpectedStops = summary.alerts.filter(
    (alert) => alert.type === 'stop'
  ).length;

  const overspeedEvents = summary.alerts.filter(
    (alert) => alert.type === 'speed'
  ).length;

  const gpsLostEvents = summary.alerts.filter(
    (alert) => alert.type === 'gps'
  ).length;

  const delayEvents = summary.alerts.filter(
    (alert) => alert.type === 'delay'
  ).length;

  const routeCompliant =
    deviations === 0 && gpsLostEvents === 0;

  const statistics = [
    {
      label: 'Total distance',
      value: `${summary.distance} km`,
      icon: Route,
      color: COLORS.blue,
    },
    {
      label: 'Journey duration',
      value: formatDuration(summary.durationSeconds),
      icon: Timer,
      color: COLORS.blue,
    },
    {
      label: 'Route deviations',
      value: String(deviations),
      icon: TriangleAlert,
      color:
        deviations > 0
          ? COLORS.orange
          : COLORS.blue,
    },
    {
      label: 'Reported incidents',
      value: '—',
      icon: Siren,
      color: COLORS.blue,
    },
  ];

  const journeyDetails = [
    {
      label: 'Departure',
      value: formatTime(summary.startedAt),
    },
    {
      label: 'Arrival',
      value: formatTime(summary.completedAt),
    },
    {
      label: 'Vehicle',
      value: trip.vehicle,
    },
    {
      label: 'Unexpected stops',
      value: String(unexpectedStops),
    },
    {
      label: 'Overspeed events',
      value: String(overspeedEvents),
    },
    {
      label: 'GPS interruptions',
      value: String(gpsLostEvents),
    },
    {
      label: 'Delay events',
      value: String(delayEvents),
    },
    {
      label: 'Status',
      value: summary.simulated
        ? 'Completed (Demo)'
        : 'Completed',
    },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            { paddingTop: insets.top + 16 },
          ]}
        >
          <Text style={styles.headerTitle}>
            Trip Summary
          </Text>

          <Text style={styles.headerSubtitle}>
            {trip.id}
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.successSection}>
            <View style={styles.successIcon}>
              <CircleCheck
                size={44}
                color={COLORS.green}
                strokeWidth={1.8}
              />
            </View>

            <Text style={styles.successTitle}>
              Trip Completed
            </Text>

            <Text style={styles.successDescription}>
              {summary.simulated
                ? 'Simulated journey completion'
                : 'Your journey has been completed.'}
            </Text>

            <Text style={styles.tripTitle}>
              {trip.title}
            </Text>

            <Text style={styles.caption}>
              {trip.id}
            </Text>
          </View>

          {/* Journey statistics */}
          <View style={styles.statsGrid}>
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <View
                  key={item.label}
                  style={styles.statCard}
                >
                  <View style={styles.statIcon}>
                    <Icon
                      size={23}
                      color={item.color}
                      strokeWidth={1.8}
                    />
                  </View>

                  <Text style={styles.statValue}>
                    {item.value}
                  </Text>

                  <Text style={styles.statLabel}>
                    {item.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Display the route compliance result */}
          <View
            style={[
              styles.complianceCard,
              {
                backgroundColor: routeCompliant
                  ? COLORS.greenSoft
                  : COLORS.orangeSoft,
              },
            ]}
          >
            {routeCompliant ? (
              <ShieldCheck
                size={30}
                color={COLORS.green}
              />
            ) : (
              <TriangleAlert
                size={30}
                color={COLORS.orange}
              />
            )}

            <View style={styles.flexContent}>
              <Text
                style={[
                  styles.complianceTitle,
                  {
                    color: routeCompliant
                      ? COLORS.green
                      : COLORS.orange,
                  },
                ]}
              >
                {routeCompliant
                  ? 'Route compliant (Demo)'
                  : 'Route review required'}
              </Text>

              <Text style={styles.caption}>
                {routeCompliant
                  ? 'No simulated deviations or GPS interruptions recorded.'
                  : 'Review recorded deviations and GPS interruptions.'}
              </Text>
            </View>
          </View>

          <View style={styles.destinationCard}>
            <View style={styles.destinationIcon}>
              <MapPin
                size={24}
                color={COLORS.blue}
              />
            </View>

            <View style={styles.flexContent}>
              <Text style={styles.caption}>
                Destination
              </Text>

              <Text style={styles.destinationName}>
                {trip.destination}
              </Text>

              <Text style={styles.arrivalText}>
                {summary.simulated
                  ? 'Arrival simulated'
                  : 'Journey completed'}
              </Text>
            </View>
          </View>

          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>
              Journey details
            </Text>

            {journeyDetails.map((item, index) => (
              <View
                key={item.label}
                style={[
                  styles.detailRow,
                  index === journeyDetails.length - 1 &&
                    styles.lastDetailRow,
                ]}
              >
                <Text style={styles.detailLabel}>
                  {item.label}
                </Text>

                <Text
                  style={[
                    styles.detailValue,
                    item.label === 'Status' &&
                      styles.completedStatus,
                  ]}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          {/* Show a notice for simulated journeys */}
          {summary.simulated && (
            <View style={styles.demoNotice}>
              <Text style={styles.demoTitle}>
                Development mode
              </Text>

              <Text style={styles.caption}>
                Distance and destination arrival are
                simulated. Emergency report totals and
                backend trip history are not connected.
              </Text>
            </View>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              paddingBottom:
                Math.max(insets.bottom, 12) + 4,
            },
          ]}
        >
          <Pressable
            onPress={handleDashboard}
            accessibilityRole="button"
            accessibilityLabel="Back to Dashboard"
            style={({ pressed }) => [
              styles.dashboardButton,
              pressed && styles.pressed,
            ]}
          >
            <House
              size={20}
              color={COLORS.white}
            />

            <Text style={styles.dashboardText}>
              Back to Dashboard
            </Text>

            <ArrowRight
              size={20}
              color={COLORS.white}
            />
          </Pressable>

          <Text style={styles.footerCaption}>
            Thank you for driving safely.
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
    backgroundColor: COLORS.navy,
  },

  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 6,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.lightText,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    padding: 16,
    paddingBottom: 24,
    gap: 14,
  },

  successSection: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },

  successIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },

  successTitle: {
    color: COLORS.green,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  successDescription: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
  },

  tripTitle: {
    color: COLORS.navy,
    fontSize: 21,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },

  caption: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  statCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 15,
    gap: 8,
  },

  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EFF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statValue: {
    color: COLORS.navy,
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },

  statLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  complianceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 15,
    gap: 12,
  },

  complianceTitle: {
    fontSize: 14,
    fontWeight: '700',
  },

  flexContent: {
    flex: 1,
    gap: 5,
  },

  destinationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },

  destinationIcon: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#EFF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  destinationName: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '700',
  },

  arrivalText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '600',
  },

  detailsCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 5,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },

  lastDetailRow: {
    borderBottomWidth: 0,
  },

  detailLabel: {
    color: COLORS.muted,
    fontSize: 12,
    flex: 1,
  },

  detailValue: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },

  completedStatus: {
    color: COLORS.green,
  },

  demoNotice: {
    backgroundColor: '#E8EFFF',
    borderRadius: 12,
    padding: 13,
    gap: 5,
  },

  demoTitle: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: '700',
  },

  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingTop: 13,
    gap: 10,
  },

  dashboardButton: {
    backgroundColor: COLORS.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    minHeight: 52,
    paddingHorizontal: 16,
    gap: 12,
  },

  dashboardText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },

  footerCaption: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.8,
  },

  emptyState: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});