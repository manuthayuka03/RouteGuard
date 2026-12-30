import React, { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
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

import { useTrip } from '../context/TripContext';
import { TRIPS } from '../data/trips';
import BottomNavigation from '../components/BottomNavigation';

type Props = {
  navigation: any;
};

type Filter = 'all' | 'active' | 'completed';

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  background: '#F6F8FC',
  border: '#E2E8F0',
  muted: '#64748B',
  lightText: '#B8C9DE',
  red: '#DC2626',
  orange: '#D97706',
  green: '#15803D',
};

// Alert colors and icons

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

function getTripTitle(tripId: string) {
  return (
    TRIPS.find((trip) => trip.id === tripId)?.title ??
    tripId
  );
}

export default function AlertsScreen({
  navigation,
}: Props) {
  const insets = useSafeAreaInsets();

  const {
    activeTrip,
    completedTrips,
  } = useTrip();

  const [filter, setFilter] =
    useState<Filter>('all');

  // Collect alerts from the active journey

  const activeAlerts = activeTrip
    ? activeTrip.alerts.map((alert) => ({
        ...alert,
        tripId: activeTrip.tripId,
        tripTitle: getTripTitle(activeTrip.tripId),
        tripStatus: 'active' as const,
      }))
    : [];

  // Collect alerts from completed journeys

  const completedAlerts = [...completedTrips]
    .sort(
      (a, b) => b.completedAt - a.completedAt
    )
    .flatMap((trip) =>
      trip.alerts.map((alert) => ({
        ...alert,
        tripId: trip.tripId,
        tripTitle: getTripTitle(trip.tripId),
        tripStatus: 'completed' as const,
      }))
    );

  const allAlerts = [
    ...activeAlerts,
    ...completedAlerts,
  ];

  const filteredAlerts =
    filter === 'active'
      ? activeAlerts
      : filter === 'completed'
      ? completedAlerts
      : allAlerts;

  const filters: {
    label: string;
    value: Filter;
  }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.container}>

        {/* Header */}

        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 15,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeft
                size={23}
                color={COLORS.white}
              />
            </Pressable>

            <Text style={styles.headerTitle}>
              Alerts
            </Text>

            <Bell
              size={23}
              color={COLORS.lightText}
              strokeWidth={1.8}
            />
          </View>

          <Text style={styles.headerDescription}>
            Monitor recorded journey events
          </Text>

          {/* Alert summary */}

          <View style={styles.summaryCard}>

            <View style={styles.summaryItem}>
              <Bell
                size={21}
                color="#B8D4FF"
              />

              <Text style={styles.summaryValue}>
                {allAlerts.length}
              </Text>

              <Text style={styles.summaryLabel}>
                Total alerts
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <TriangleAlert
                size={21}
                color="#FBBF24"
              />

              <Text style={styles.summaryValue}>
                {activeAlerts.length}
              </Text>

              <Text style={styles.summaryLabel}>
                Current trip
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <ShieldCheck
                size={21}
                color="#8DDBA9"
              />

              <Text style={styles.summaryValue}>
                {completedAlerts.length}
              </Text>

              <Text style={styles.summaryLabel}>
                Past trips
              </Text>
            </View>

          </View>
        </View>

        {/* Alert filters */}

        <View style={styles.filters}>
          {filters.map((item) => {
            const selected = filter === item.value;

            return (
              <Pressable
                key={item.value}
                onPress={() => setFilter(item.value)}
                accessibilityRole="button"
                accessibilityState={{
                  selected,
                }}
                style={[
                  styles.filterButton,
                  selected && styles.selectedFilter,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected &&
                      styles.selectedFilterText,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Alert list */}

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >

          {filteredAlerts.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <ShieldCheck
                  size={38}
                  color={COLORS.green}
                  strokeWidth={1.7}
                />
              </View>

              <Text style={styles.emptyTitle}>
                No alerts recorded
              </Text>

              <Text style={styles.emptyDescription}>
                {filter === 'active'
                  ? 'No alerts have been recorded for your current journey.'
                  : filter === 'completed'
                  ? 'No alerts have been recorded for completed journeys.'
                  : 'Recorded route deviations, delays and other journey events will appear here.'}
              </Text>

              {filter !== 'all' && (
                <Pressable
                  onPress={() => setFilter('all')}
                  style={styles.emptyButton}
                >
                  <Text style={styles.emptyButtonText}>
                    View all alerts
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Recorded alerts
                </Text>

                <Text style={styles.resultCount}>
                  {filteredAlerts.length}{' '}
                  {filteredAlerts.length === 1
                    ? 'event'
                    : 'events'}
                </Text>
              </View>

              {filteredAlerts.map((alert) => {
                const appearance =
                  getAlertAppearance(alert.type);

                const Icon = appearance.icon;

                const isActive =
                  alert.tripStatus === 'active';

                return (
                  <View
                    key={`${alert.tripId}-${alert.id}`}
                    style={styles.alertCard}
                  >
                    <View style={styles.alertMain}>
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
                      </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.tripInformation}>
                      <View style={styles.tripRow}>
                        <Route
                          size={15}
                          color={COLORS.muted}
                        />

                        <Text style={styles.tripTitle}>
                          {alert.tripTitle}
                        </Text>
                      </View>

                      <Text style={styles.tripId}>
                        {alert.tripId}
                      </Text>

                      <View style={styles.cardFooter}>
                        <View style={styles.timeRow}>
                          <Clock
                            size={14}
                            color={COLORS.muted}
                          />

                          <Text style={styles.alertTime}>
                            {alert.time}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.statusBadge,
                            {
                              backgroundColor:
                                isActive
                                  ? '#FFF4E5'
                                  : '#E7F5EC',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusText,
                              {
                                color: isActive
                                  ? COLORS.orange
                                  : COLORS.green,
                              },
                            ]}
                          >
                            {isActive
                              ? 'Active trip'
                              : 'Completed trip'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </>
          )}

        </ScrollView>

        {/* Shared bottom navigation */}

        <BottomNavigation
          navigation={navigation}
          activeTab="Alerts"
        />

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

  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 20,
    paddingBottom: 22,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    flex: 1,
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  headerDescription: {
    fontSize: 13,
    color: COLORS.lightText,
    marginTop: 15,
    marginBottom: 18,
  },

  summaryCard: {
    backgroundColor: '#233D5C',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#36516F',
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 7,
  },

  summaryValue: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: '800',
  },

  summaryLabel: {
    color: COLORS.lightText,
    fontSize: 10,
    textAlign: 'center',
  },

  summaryDivider: {
    width: 1,
    height: 48,
    backgroundColor: '#49617D',
  },

  filters: {
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 18,
    paddingTop: 19,
    paddingBottom: 5,
  },

  filterButton: {
    flex: 1,
    minHeight: 41,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  selectedFilter: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },

  selectedFilterText: {
    color: COLORS.white,
    fontWeight: '700',
  },

  scrollView: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 13,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },

  alertCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    gap: 13,
  },

  alertMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  alertIcon: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  alertContent: {
    flex: 1,
    gap: 6,
  },

  alertTitle: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: '700',
  },

  alertDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  tripInformation: {
    gap: 8,
  },

  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  tripTitle: {
    flex: 1,
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },

  tripId: {
    fontSize: 10,
    color: COLORS.muted,
    marginLeft: 22,
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 3,
  },

  timeRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  alertTime: {
    color: COLORS.muted,
    fontSize: 11,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },

  emptyState: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 15,
  },

  emptyIcon: {
    width: 82,
    height: 82,
    backgroundColor: '#E7F5EC',
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },

  emptyTitle: {
    color: COLORS.navy,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  emptyButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },

  emptyButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
  },
});