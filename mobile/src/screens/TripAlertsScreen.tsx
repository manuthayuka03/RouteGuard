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
  ArrowLeft,
  Bell,
  ShieldCheck,
  TriangleAlert,
  Clock,
  Gauge,
  SatelliteDish,
  Siren,
  Route,
} from 'lucide-react-native';

type TripAlert = {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
};

type Props = {
  navigation: any;
  route: {
    params?: {
      trip?: {
        id: string;
        title: string;
      };
      alerts?: TripAlert[];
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
  red: '#DC2626',
  orange: '#D97706',
  green: '#15803D',
};

// Select the icon and colours according to the alert type
function getAlertAppearance(type: string) {
  switch (type) {
    case 'deviation':
      return {
        icon: Route,
        color: COLORS.red,
        background: '#FEE2E2',
      };

    case 'stop':
      return {
        icon: TriangleAlert,
        color: COLORS.orange,
        background: '#FFF4E5',
      };

    case 'gps':
      return {
        icon: SatelliteDish,
        color: COLORS.muted,
        background: '#E2E8F0',
      };

    case 'delay':
      return {
        icon: Clock,
        color: COLORS.orange,
        background: '#FFF4E5',
      };

    case 'speed':
      return {
        icon: Gauge,
        color: COLORS.red,
        background: '#FEE2E2',
      };

    case 'emergency':
      return {
        icon: Siren,
        color: COLORS.red,
        background: '#FEE2E2',
      };

    default:
      return {
        icon: Bell,
        color: COLORS.blue,
        background: '#E8EFFF',
      };
  }
}

export default function TripAlertsScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  // Receive trip information and alerts from the live trip
  const trip = route?.params?.trip;
  const alerts = route?.params?.alerts ?? [];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            { paddingTop: insets.top + 15 },
          ]}
        >
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <ArrowLeft
              size={23}
              color={COLORS.white}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            Trip Alerts
          </Text>
        </View>

        <View style={styles.tripHeader}>
          <Text style={styles.tripId}>
            {trip?.id ?? 'Current trip'}
          </Text>

          <Text style={styles.tripTitle}>
            {trip?.title ?? 'Assigned journey'}
          </Text>

          <Text style={styles.alertSummary}>
            {alerts.length}{' '}
            {alerts.length === 1 ? 'event' : 'events'} recorded
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {alerts.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <ShieldCheck
                  size={36}
                  color={COLORS.green}
                  strokeWidth={1.7}
                />
              </View>

              <Text style={styles.emptyTitle}>
                No trip alerts
              </Text>

              <Text style={styles.emptyDescription}>
                Detected route deviations,
                unexpected stops and other journey
                events will appear here.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>
                Recent events
              </Text>

              {/* Display recorded trip alerts */}
              {alerts.map((alert) => {
                const appearance =
                  getAlertAppearance(alert.type);

                const Icon = appearance.icon;

                return (
                  <View
                    key={alert.id}
                    style={styles.alertCard}
                  >
                    <View
                      style={[
                        styles.alertIcon,
                        {
                          backgroundColor:
                            appearance.background,
                        },
                      ]}
                    >
                      <Icon
                        size={23}
                        color={appearance.color}
                        strokeWidth={1.8}
                      />
                    </View>

                    <View style={styles.alertContent}>
                      <Text style={styles.alertTitle}>
                        {alert.title}
                      </Text>

                      <Text style={styles.alertDescription}>
                        {alert.description}
                      </Text>

                      <View style={styles.timeRow}>
                        <Clock
                          size={13}
                          color={COLORS.muted}
                        />

                        <Text style={styles.alertTime}>
                          {alert.time}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              paddingBottom:
                Math.max(insets.bottom, 14) + 4,
            },
          ]}
        >
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.returnButton}
          >
            <Text style={styles.returnText}>
              Return to Live Trip
            </Text>
          </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    paddingHorizontal: 20,
    paddingBottom: 17,
    gap: 12,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#2C4667',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '800',
  },

  tripHeader: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 7,
  },

  tripId: {
    color: COLORS.muted,
    fontSize: 11,
  },

  tripTitle: {
    color: COLORS.navy,
    fontSize: 21,
    fontWeight: '800',
  },

  alertSummary: {
    color: COLORS.muted,
    fontSize: 12,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    padding: 18,
    gap: 12,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },

  alertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },

  alertIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  alertContent: {
    flex: 1,
    gap: 7,
  },

  alertTitle: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '700',
  },

  alertDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },

  alertTime: {
    color: COLORS.muted,
    fontSize: 11,
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    gap: 15,
  },

  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#E7F5EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    color: COLORS.navy,
    fontSize: 20,
    fontWeight: '800',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 18,
    paddingTop: 13,
  },

  returnButton: {
    height: 48,
    backgroundColor: COLORS.blue,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  returnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});