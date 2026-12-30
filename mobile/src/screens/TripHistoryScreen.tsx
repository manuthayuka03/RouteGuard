import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  History,
  Search,
  CalendarDays,
  Clock,
  Truck,
  MapPin,
  CircleCheck,
  ChevronDown,
  ChevronUp,
  Bell,
  X,
} from 'lucide-react-native';

import { useTrip } from '../context/TripContext';
import { TRIPS } from '../data/trips';
import BottomNavigation from '../components/BottomNavigation';

// Theme colors

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  background: '#F6F8FC',
  muted: '#64748B',
  border: '#E2E8F0',
  green: '#15803D',
  lightGreen: '#E7F5EC',
  lightBlue: '#EAF0FF',
};

type Props = {
  navigation: any;
};

// Format completion date

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(
    'en-GB',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );
}

// Format trip time

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString(
    'en-US',
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }
  );
}

// Format trip duration

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes} min`;
  }

  return `${seconds} sec`;
}

export default function TripHistoryScreen({
  navigation,
}: Props) {
  const insets = useSafeAreaInsets();

  const { completedTrips } = useTrip();

  const [search, setSearch] = useState('');

  const [expandedTrip, setExpandedTrip] =
    useState<string | null>(null);

  // Combine completed records with assigned trip data

  const history = completedTrips
    .map((record) => ({
      ...record,
      trip: TRIPS.find(
        (item) => item.id === record.tripId
      ),
    }))
    .sort(
      (a, b) => b.completedAt - a.completedAt
    );

  const totalDuration = completedTrips.reduce(
    (total, trip) =>
      total + trip.durationSeconds,
    0
  );

  // Filter history using the search input

  const filteredHistory = history.filter((record) => {
    const query = search.trim().toLowerCase();

    const searchableText = [
      record.tripId,
      record.trip?.title,
      record.trip?.pickup,
      record.trip?.destination,
      record.trip?.vehicle,
      formatDate(record.completedAt),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableText.includes(query);
  });

  const toggleDetails = (tripId: string) => {
    setExpandedTrip((previous) =>
      previous === tripId ? null : tripId
    );
  };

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
              Trip History
            </Text>

            <View style={styles.headerIcon}>
              <History
                size={23}
                color="#C9DBF2"
                strokeWidth={1.8}
              />
            </View>
          </View>

          <Text style={styles.headerDescription}>
            View your completed journeys
          </Text>

          {/* Trip summary */}

          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <CircleCheck
                size={21}
                color="#8DDBA9"
              />

              <Text style={styles.summaryValue}>
                {completedTrips.length}
              </Text>

              <Text style={styles.summaryLabel}>
                Completed trips
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Clock
                size={21}
                color="#B8D4FF"
              />

              <Text style={styles.summaryValue}>
                {formatDuration(totalDuration)}
              </Text>

              <Text style={styles.summaryLabel}>
                Total trip time
              </Text>
            </View>
          </View>
        </View>

        {/* Search bar */}

        <View style={styles.searchSection}>
          <View style={styles.searchBox}>
            <Search
              size={20}
              color={COLORS.muted}
              strokeWidth={1.8}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search trip history"
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Search trip history"
            />

            {search.length > 0 && (
              <Pressable
                onPress={() => setSearch('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
              >
                <X
                  size={19}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>
        </View>

        {/* Completed trip list */}

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {filteredHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                {search.trim() ? (
                  <Search
                    size={36}
                    color={COLORS.blue}
                    strokeWidth={1.6}
                  />
                ) : (
                  <History
                    size={36}
                    color={COLORS.blue}
                    strokeWidth={1.6}
                  />
                )}
              </View>

              <Text style={styles.emptyTitle}>
                {search.trim()
                  ? 'No matching trips'
                  : 'No completed trips yet'}
              </Text>

              <Text style={styles.emptyDescription}>
                {search.trim()
                  ? 'Try searching with a different trip ID, destination or date.'
                  : 'Your completed journeys will appear here once you finish an assigned trip.'}
              </Text>

              {search.trim() ? (
                <Pressable
                  onPress={() => setSearch('')}
                  style={styles.emptyButton}
                >
                  <Text style={styles.emptyButtonText}>
                    Clear search
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => {
                    navigation.reset({
                      index: 1,
                      routes: [
                        { name: 'Home' },
                        {
                          name: 'AssignedTrips',
                          params: { filter: 'all' },
                        },
                      ],
                    });
                  }}
                  style={styles.emptyButton}
                >
                  <Text style={styles.emptyButtonText}>
                    View Assigned Trips
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Recent trips
                </Text>

                <Text style={styles.resultCount}>
                  {filteredHistory.length}{' '}
                  {filteredHistory.length === 1
                    ? 'trip'
                    : 'trips'}
                </Text>
              </View>

              {filteredHistory.map((record) => {
                const trip = record.trip;

                const isExpanded =
                  expandedTrip === record.tripId;

                return (
                  <View
                    key={record.tripId}
                    style={styles.tripCard}
                  >
                    <View style={styles.cardTop}>
                      <Text style={styles.tripId}>
                        {record.tripId}
                      </Text>

                      <View style={styles.statusBadge}>
                        <CircleCheck
                          size={13}
                          color={COLORS.green}
                        />

                        <Text style={styles.statusText}>
                          Completed
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.tripTitle}>
                      {trip?.title ?? record.tripId}
                    </Text>

                    {trip?.vehicle && (
                      <View style={styles.vehicleRow}>
                        <Truck
                          size={16}
                          color={COLORS.muted}
                        />

                        <Text style={styles.vehicleText}>
                          {trip.vehicle}
                        </Text>
                      </View>
                    )}

                    <View style={styles.infoRow}>
                      <View style={styles.infoItem}>
                        <CalendarDays
                          size={17}
                          color={COLORS.muted}
                        />

                        <Text style={styles.infoText}>
                          {formatDate(
                            record.completedAt
                          )}
                        </Text>
                      </View>

                      <View style={styles.infoItem}>
                        <Clock
                          size={17}
                          color={COLORS.muted}
                        />

                        <Text style={styles.infoText}>
                          {formatDuration(
                            record.durationSeconds
                          )}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Expandable journey details */}

                    {isExpanded && (
                      <View style={styles.details}>
                        {trip && (
                          <View style={styles.routeContainer}>
                            <View style={styles.routeRow}>
                              <View
                                style={styles.pickupDot}
                              />

                              <View style={styles.routeTextBox}>
                                <Text style={styles.detailLabel}>
                                  Pickup location
                                </Text>

                                <Text style={styles.detailValue}>
                                  {trip.pickup}
                                </Text>
                              </View>
                            </View>

                            <View
                              style={styles.routeLine}
                            />

                            <View style={styles.routeRow}>
                              <MapPin
                                size={19}
                                color={COLORS.navy}
                              />

                              <View style={styles.routeTextBox}>
                                <Text style={styles.detailLabel}>
                                  Destination
                                </Text>

                                <Text style={styles.detailValue}>
                                  {trip.destination}
                                </Text>
                              </View>
                            </View>
                          </View>
                        )}

                        <DetailRow
                          label="Started at"
                          value={
                            `${formatDate(record.startedAt)} · ${formatTime(record.startedAt)}`
                          }
                        />

                        <DetailRow
                          label="Completed at"
                          value={
                            `${formatDate(record.completedAt)} · ${formatTime(record.completedAt)}`
                          }
                        />

                        <DetailRow
                          label="Total duration"
                          value={formatDuration(
                            record.durationSeconds
                          )}
                        />

                        {/* Recorded trip alerts */}

                        <View style={styles.alertBox}>
                          <Bell
                            size={18}
                            color={COLORS.blue}
                          />

                          <View style={styles.alertContent}>
                            <Text style={styles.alertTitle}>
                              Trip alerts
                            </Text>

                            <Text style={styles.alertDescription}>
                              {record.alerts.length === 0
                                ? 'No alerts recorded during this trip.'
                                : `${record.alerts.length} ${
                                    record.alerts.length === 1
                                      ? 'event'
                                      : 'events'
                                  } recorded during this trip.`}
                            </Text>

                            {record.alerts.map((alert) => (
                              <View
                                key={alert.id}
                                style={styles.alertItem}
                              >
                                <Text style={styles.alertItemTitle}>
                                  {alert.title}
                                </Text>

                                <Text style={styles.alertDescription}>
                                  {alert.description}
                                </Text>

                                <Text style={styles.alertTime}>
                                  {alert.time}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>

                        <View style={styles.divider} />
                      </View>
                    )}

                    <Pressable
                      onPress={() =>
                        toggleDetails(record.tripId)
                      }
                      accessibilityRole="button"
                      accessibilityState={{
                        expanded: isExpanded,
                      }}
                      style={({ pressed }) => [
                        styles.detailsButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.detailsButtonText}>
                        {isExpanded
                          ? 'Hide Details'
                          : 'View Details'}
                      </Text>

                      {isExpanded ? (
                        <ChevronUp
                          size={19}
                          color={COLORS.blue}
                        />
                      ) : (
                        <ChevronDown
                          size={19}
                          color={COLORS.blue}
                        />
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </>
          )}

        </ScrollView>

        {/* Shared bottom navigation */}

        <BottomNavigation
          navigation={navigation}
          activeTab="TripHistory"
        />

      </View>
    </View>
  );
}

// Trip information row

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text style={styles.detailRowValue}>
        {value}
      </Text>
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

  headerIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 35,
    height: 40,
  },

  headerDescription: {
    color: '#B8C9DE',
    fontSize: 13,
    marginTop: 15,
    marginBottom: 18,
  },

  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#233D5C',
    borderRadius: 14,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: '#36516F',
    alignItems: 'center',
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 7,
  },

  summaryValue: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },

  summaryLabel: {
    color: '#B8C9DE',
    fontSize: 11,
    textAlign: 'center',
  },

  summaryDivider: {
    backgroundColor: '#49617D',
    width: 1,
    height: 60,
  },

  searchSection: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 5,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    minHeight: 48,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.navy,
    fontSize: 13,
    paddingVertical: 12,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 17,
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
    fontSize: 12,
    color: COLORS.muted,
  },

  tripCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 12,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  tripId: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGreen,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },

  statusText: {
    color: COLORS.green,
    fontWeight: '700',
    fontSize: 10,
  },

  tripTitle: {
    color: COLORS.navy,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  vehicleText: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
  },

  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
    marginTop: 3,
    marginBottom: 3,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  infoText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
  },

  detailsButtonText: {
    fontSize: 13,
    color: COLORS.blue,
    fontWeight: '700',
  },

  details: {
    gap: 13,
  },

  routeContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 13,
    marginBottom: 3,
  },

  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.blue,
    marginHorizontal: 3.5,
  },

  routeLine: {
    width: 1,
    height: 23,
    backgroundColor: '#A5B8D3',
    marginLeft: 9,
    marginVertical: 4,
  },

  routeTextBox: {
    flex: 1,
    gap: 4,
  },

  detailRow: {
    gap: 5,
  },

  detailLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  detailValue: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },

  detailRowValue: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },

  alertBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.lightBlue,
    borderRadius: 10,
    padding: 12,
    gap: 10,
    alignItems: 'flex-start',
  },

  alertContent: {
    flex: 1,
    gap: 5,
  },

  alertTitle: {
    fontSize: 12,
    color: COLORS.navy,
    fontWeight: '700',
  },

  alertDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },

  alertItem: {
    paddingTop: 10,
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#CCD9F3',
    gap: 4,
  },

  alertItemTitle: {
    fontSize: 12,
    color: COLORS.navy,
    fontWeight: '600',
  },

  alertTime: {
    fontSize: 10,
    color: COLORS.muted,
  },

  emptyState: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 35,
    gap: 13,
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },

  emptyTitle: {
    color: COLORS.navy,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 270,
  },

  emptyButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 12,
    backgroundColor: COLORS.blue,
    borderRadius: 10,
    marginTop: 9,
  },

  emptyButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.8,
  },
});