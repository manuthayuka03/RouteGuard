import React, {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Svg, {
  Rect,
  Path,
  Circle,
  Text as SvgText,
} from 'react-native-svg';

import {
  ArrowLeft,
  Siren,
  ShieldCheck,
  TriangleAlert,
  Gauge,
  Route,
  Timer,
  MapPin,
  Bell,
  ChevronRight,
  Headphones,
  Flag,
  Clock,
  SatelliteDish,
} from 'lucide-react-native';

import ConfirmationModal from '../components/ConfirmationModal';
import type { ModalVariant } from '../components/ConfirmationModal';

import { useTrip } from '../context/TripContext';
import type { TripEvent } from '../context/TripContext';

import { TRIPS } from '../data/trips';

type Trip = {
  id: string;
  title: string;
  pickup: string;
  destination: string;
  departure: string;
  vehicle: string;
  status: string;
};

type EventType = TripEvent;

type ModalType =
  | 'none'
  | 'endTrip'
  | 'navigation'
  | 'support'
  | 'unavailable';

type ModalConfiguration = {
  title: string;
  message: string;
  description?: string;
  variant: ModalVariant;
  confirmText: string;
  cancelText?: string;
  showCancel: boolean;
};

type Props = {
  navigation: any;
  route: {
    params?: {
      trip?: Trip;
      tripId?: string;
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
  redSoft: '#FEE2E2',
  orange: '#B45309',
  orangeSoft: '#FFF4E5',
};

// Configure simulated trip events
const EVENTS = {
  normal: {
    title: 'On assigned route',
    description: 'No current simulated route deviation',
    color: COLORS.green,
    background: COLORS.greenSoft,
    icon: ShieldCheck,
  },

  deviation: {
    title: 'Route deviation detected',
    description: 'Return to the assigned route when safe.',
    color: COLORS.red,
    background: COLORS.redSoft,
    icon: TriangleAlert,
  },

  stop: {
    title: 'Unexpected stop detected',
    description: 'Reason unknown. Report an incident if needed.',
    color: COLORS.orange,
    background: COLORS.orangeSoft,
    icon: TriangleAlert,
  },

  gps: {
    title: 'GPS signal lost',
    description: 'Current location is temporarily unavailable.',
    color: COLORS.muted,
    background: '#E2E8F0',
    icon: SatelliteDish,
  },

  delay: {
    title: 'Unexpected delay',
    description: 'Estimated arrival time has changed.',
    color: COLORS.orange,
    background: COLORS.orangeSoft,
    icon: Clock,
  },

  speed: {
    title: 'Speed limit exceeded',
    description: 'Reduce your speed safely.',
    color: COLORS.red,
    background: COLORS.redSoft,
    icon: Gauge,
  },
};

const DEMO_LABELS: Record<EventType, string> = {
  normal: 'Normal',
  deviation: 'Deviation',
  stop: 'Unexpected stop',
  gps: 'GPS lost',
  delay: 'Delay',
  speed: 'Overspeed',
};

// Configure confirmation dialogs
const MODALS: Record<ModalType, ModalConfiguration> = {
  none: {
    title: '',
    message: '',
    variant: 'info',
    confirmText: 'OK',
    showCancel: false,
  },

  endTrip: {
    title: 'End Trip?',
    message:
      'Are you sure you want to end your current journey?',
    description:
      'Demo mode: Destination arrival will be simulated. Your journey summary will be available after completion.',
    variant: 'danger',
    confirmText: 'Confirm End Trip',
    cancelText: 'Continue Trip',
    showCancel: true,
  },

  navigation: {
    title: 'Trip in progress',
    message:
      'Your journey will remain active. You can return to the dashboard and resume your trip at any time.',
    variant: 'info',
    confirmText: 'Return to Dashboard',
    cancelText: 'Continue Trip',
    showCancel: true,
  },

  support: {
    title: 'Transport support',
    message:
      'Administrator contact details will be available after backend integration.',
    variant: 'info',
    confirmText: 'OK',
    showCancel: false,
  },

  unavailable: {
    title: 'Completion unavailable',
    message:
      'Destination verification and backend integration are required to complete this journey.',
    variant: 'warning',
    confirmText: 'OK',
    showCancel: false,
  },
};

// Convert seconds into hours and minutes
function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  return hours > 0
    ? `${hours}h ${minutes}m`
    : `${minutes}m`;
}

// Display a simulated route map
function RouteMap({
  event,
}: {
  event: EventType;
}) {
  const deviated = event === 'deviation';

  const currentX = deviated ? 235 : 170;
  const currentY = deviated ? 160 : 125;

  return (
    <View style={styles.mapContainer}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 370 240"
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect
          width={370}
          height={240}
          fill="#E9EEE7"
        />

        <Path
          d="M0 0 H95 L70 62 L0 94Z"
          fill="#D3E5CE"
        />

        <Path
          d="M255 132 L370 100 V240 H290Z"
          fill="#D3E5CE"
        />

        <Path
          d="M120 0 H240 L220 45 L160 35Z"
          fill="#D3E5CE"
        />

        {[0, 1, 2, 3, 4, 5].map((item) => (
          <React.Fragment key={item}>
            <Path
              d={`M${item * 80 - 40} 0 L${item * 80 + 25} 240`}
              stroke="#FFFFFF"
              strokeWidth={8}
            />

            <Path
              d={`M0 ${item * 54} L370 ${item * 54 - 40}`}
              stroke="#FFFFFF"
              strokeWidth={7}
            />
          </React.Fragment>
        ))}

        <Path
          d="M0 170 Q90 135 145 188 T370 150"
          stroke="#B6DCEB"
          strokeWidth={14}
          fill="none"
        />

        <Path
          d="M48 210 L96 160 L170 125 L185 70 L290 28"
          stroke="#FFFFFF"
          strokeWidth={12}
          fill="none"
          strokeLinejoin="round"
        />

        <Path
          d="M48 210 L96 160 L170 125 L185 70 L290 28"
          stroke={COLORS.blue}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <Path
          d="M48 210 L96 160 L170 125"
          stroke={COLORS.navy}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />

        {deviated && (
          <Path
            d="M170 125 L235 160"
            stroke={COLORS.red}
            strokeWidth={5}
            strokeDasharray="5 4"
            fill="none"
          />
        )}

        <Circle
          cx={48}
          cy={210}
          r={6}
          fill={COLORS.navy}
          stroke="#FFFFFF"
          strokeWidth={2}
        />

        <Circle
          cx={currentX}
          cy={currentY}
          r={23}
          fill={
            deviated
              ? COLORS.red
              : COLORS.blue
          }
          opacity={0.18}
        />

        <Circle
          cx={currentX}
          cy={currentY}
          r={12}
          fill={
            event === 'gps'
              ? '#94A3B8'
              : deviated
              ? COLORS.red
              : COLORS.blue
          }
          stroke="#FFFFFF"
          strokeWidth={3}
        />

        <Path
          d={`M${currentX} ${currentY - 8}
              L${currentX + 6} ${currentY + 7}
              L${currentX} ${currentY + 3}
              L${currentX - 6} ${currentY + 7}Z`}
          fill="#FFFFFF"
        />

        <Path
          d="M290 40 C265 12 315 12 290 40"
          fill={COLORS.navy}
        />

        <Circle
          cx={290}
          cy={22}
          r={4}
          fill="#FFFFFF"
        />

        <SvgText
          x={18}
          y={230}
          fontSize={10}
          fill={COLORS.muted}
        >
          Colombo
        </SvgText>

        <SvgText
          x={304}
          y={30}
          fontSize={10}
          fill={COLORS.muted}
        >
          Kandy
        </SvgText>

        <SvgText
          x={40}
          y={80}
          fontSize={10}
          fill={COLORS.muted}
        >
          Kadawatha
        </SvgText>

        <SvgText
          x={255}
          y={95}
          fontSize={10}
          fill={COLORS.muted}
        >
          Kegalle
        </SvgText>

        <SvgText
          x={110}
          y={190}
          fontSize={10}
          fill={COLORS.muted}
        >
          Gampaha
        </SvgText>
      </Svg>

      <View style={styles.mapLegend}>
        <View style={styles.legendLine} />

        <Text style={styles.legendText}>
          Demo route
        </Text>
      </View>
    </View>
  );
}

export default function LiveTripScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  const selectedTripId =
    route?.params?.tripId ??
    route?.params?.trip?.id;

  const trip =
    TRIPS.find(
      (item) => item.id === selectedTripId
    ) ??
    (
      route?.params?.trip?.id === selectedTripId
        ? route?.params?.trip
        : undefined
    );

  const {
    activeTrip,
    setTripEvent,
    completeTrip,
  } = useTrip();

  const session =
    activeTrip &&
    activeTrip.tripId === trip?.id
      ? activeTrip
      : null;

  const event =
    session?.currentEvent ?? 'normal';

  const alerts =
    session?.alerts ?? [];

  const startedAt =
    session?.startedAt ?? 0;

  const [elapsedSeconds, setElapsedSeconds] =
    useState(() =>
      session
        ? Math.max(
            0,
            Math.floor(
              (Date.now() - session.startedAt) / 1000
            )
          )
        : 0
    );

  const [tripCompleted, setTripCompleted] =
    useState(false);

  const [activeModal, setActiveModal] =
    useState<ModalType>('none');

  const modalConfiguration =
    MODALS[activeModal];

  const completionNavigated = useRef(false);

  // Update elapsed time using the shared start time
  useEffect(() => {
    if (!startedAt || tripCompleted) {
      return;
    }

    const updateElapsed = () => {
      setElapsedSeconds(
        Math.max(
          0,
          Math.floor(
            (Date.now() - startedAt) / 1000
          )
        )
      );
    };

    updateElapsed();

    const interval =
      setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);

  }, [startedAt, tripCompleted]);

  const closeModal = () => {
    setActiveModal('none');
  };

  // Return to the dashboard without ending the trip
  const returnToDashboard = () => {
    const homeRoute =
      navigation.getState?.()?.routes?.find(
        (item: { name: string }) =>
          item.name === 'Home'
      );

    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'Home',
          params: homeRoute?.params,
        },
      ],
    });
  };

  // Handle modal confirmation
  const handleModalConfirm = () => {
    const confirmedModal = activeModal;

    setActiveModal('none');

    if (confirmedModal === 'navigation') {
      returnToDashboard();
      return;
    }

    if (
      confirmedModal !== 'endTrip' ||
      !__DEV__ ||
      !trip ||
      !session ||
      completionNavigated.current
    ) {
      return;
    }

    completionNavigated.current = true;

    setTripCompleted(true);

    const completedAt = Date.now();

    completeTrip(
      trip.id,
      completedAt
    );

    navigation.replace('TripCompletion', {
      trip: {
        ...trip,
        status: 'Completed',
      },

      summary: {
        distance: 116,

        durationSeconds: Math.max(
          0,
          Math.floor(
            (completedAt - session.startedAt) / 1000
          )
        ),

        startedAt: session.startedAt,
        completedAt,
        alerts: session.alerts,
        simulated: true,
      },
    });
  };

  const handleBack = () => {
    if (session && !tripCompleted) {
      setActiveModal('navigation');
      return;
    }

    returnToDashboard();
  };

  const remainingSeconds = Math.max(
    0,
    (event === 'delay' ? 6300 : 4800) -
      elapsedSeconds
  );

  const estimatedArrival = new Date(
    Date.now() + remainingSeconds * 1000
  ).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const currentEvent = EVENTS[event];

  const EventIcon = currentEvent.icon;

  const speed =
    event === 'gps'
      ? '—'
      : event === 'stop'
      ? '0'
      : event === 'speed'
      ? '92'
      : '48';

  // Simulate and save an event in shared trip state
  const simulateEvent = (type: EventType) => {
    if (
      !__DEV__ ||
      !trip ||
      !session ||
      tripCompleted ||
      type === event
    ) {
      return;
    }

    const alert =
      type === 'normal'
        ? undefined
        : {
            id: `${Date.now()}-${session.alerts.length}-${type}`,
            type,
            title: EVENTS[type].title,
            description: EVENTS[type].description,

            time: new Date().toLocaleTimeString(
              'en-US',
              {
                hour: 'numeric',
                minute: '2-digit',
              }
            ),
          };

    setTripEvent(
      trip.id,
      type,
      alert
    );
  };

  const openEmergency = () => {
    navigation.navigate('EmergencyReport', {
      trip,
      detectedEvent: event,
    });
  };

  const openTripAlerts = () => {
    navigation.navigate('TripAlerts', {
      trip,
      alerts,
    });
  };

  const openSupport = () => {
    setActiveModal('support');
  };

  // Request confirmation before ending the trip
  const handleEndTrip = () => {
    if (!trip || !session || tripCompleted) {
      return;
    }

    if (!__DEV__) {
      setActiveModal('unavailable');
      return;
    }

    setActiveModal('endTrip');
  };

  // Handle unavailable trips
  if (!trip || !session || !__DEV__) {
    return (
      <View style={styles.emptyState}>
        <StatusBar barStyle="dark-content" />

        <TriangleAlert
          size={40}
          color={COLORS.orange}
        />

        <Text style={styles.sectionTitle}>
          {!__DEV__
            ? 'Trip monitoring unavailable'
            : 'No active trip available'}
        </Text>

        <Pressable
          onPress={handleBack}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.appContainer}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 14,
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Pressable
                onPress={handleBack}
                accessibilityLabel="Return to dashboard"
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed,
                ]}
              >
                <ArrowLeft
                  size={23}
                  color={COLORS.white}
                  strokeWidth={2}
                />
              </Pressable>

              <Text
                style={styles.headerTitle}
                numberOfLines={1}
              >
                Live Trip
              </Text>
            </View>

            <Pressable
              onPress={openEmergency}
              accessibilityLabel="Report emergency"
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.sosButton,
                pressed && styles.pressed,
              ]}
            >
              <Siren
                size={20}
                color={COLORS.white}
              />

              <Text style={styles.sosText}>
                SOS
              </Text>
            </Pressable>
          </View>

          <View style={styles.tripStatusRow}>
            <Text style={styles.tripId}>
              {trip.id}
            </Text>

            <View style={styles.gpsStatus}>
              <View
                style={[
                  styles.gpsDot,
                  {
                    backgroundColor:
                      event === 'gps'
                        ? '#FCD34D'
                        : '#4ADE80',
                  },
                ]}
              />

              <Text
                style={[
                  styles.gpsText,
                  {
                    color:
                      event === 'gps'
                        ? '#FCD34D'
                        : '#86EFAC',
                  },
                ]}
              >
                {event === 'gps'
                  ? 'GPS lost (demo)'
                  : 'GPS connected (demo)'}
              </Text>
            </View>
          </View>

          <Text style={styles.tripTitle}>
            {trip.title}
          </Text>

          <View style={styles.timeRow}>
            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>
                Remaining time
              </Text>

              <Text style={styles.remainingTime}>
                {event === 'gps'
                  ? '—'
                  : formatDuration(
                      remainingSeconds
                    )}
              </Text>
            </View>

            <View style={styles.timeDivider} />

            <View style={styles.timeItem}>
              <Text style={styles.timeLabel}>
                Estimated arrival
              </Text>

              <Text style={styles.etaText}>
                {event === 'gps'
                  ? '—'
                  : estimatedArrival}
              </Text>
            </View>
          </View>
        </View>

        {event !== 'normal' && (
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.alertBanner,
              {
                backgroundColor:
                  currentEvent.background,
              },
            ]}
          >
            <View style={styles.alertRow}>
              <EventIcon
                size={26}
                color={currentEvent.color}
              />

              <View style={styles.alertContent}>
                <Text
                  style={[
                    styles.alertTitle,
                    {
                      color: currentEvent.color,
                    },
                  ]}
                >
                  {currentEvent.title}
                </Text>

                <Text
                  style={[
                    styles.alertDescription,
                    {
                      color: currentEvent.color,
                    },
                  ]}
                >
                  {currentEvent.description}
                </Text>
              </View>
            </View>

            {(event === 'stop' ||
              event === 'deviation') && (
              <Pressable
                onPress={openEmergency}
                style={styles.reportButton}
              >
                <Text style={styles.reportText}>
                  Report incident
                </Text>
              </Pressable>
            )}
          </View>
        )}

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
        >
          <RouteMap event={event} />

          <View style={styles.content}>
            {event === 'normal' && (
              <View style={styles.complianceCard}>
                <View style={styles.complianceIcon}>
                  <ShieldCheck
                    size={24}
                    color={COLORS.green}
                  />
                </View>

                <View style={styles.flexContent}>
                  <Text style={styles.complianceTitle}>
                    On assigned route
                  </Text>

                  <Text style={styles.caption}>
                    No current simulated route deviation
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.statsRow}>
              {[
                {
                  label: 'Current speed',
                  value: speed,
                  unit: 'km/h',
                  icon: Gauge,
                },
                {
                  label: 'Remaining',
                  value:
                    event === 'gps'
                      ? '—'
                      : '72',
                  unit: 'km',
                  icon: Route,
                },
                {
                  label: 'Elapsed time',
                  value: String(
                    Math.floor(
                      elapsedSeconds / 60
                    )
                  ),
                  unit: 'min',
                  icon: Timer,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <View
                    key={item.label}
                    style={styles.statCard}
                  >
                    <Icon
                      size={21}
                      color={COLORS.blue}
                      strokeWidth={1.8}
                    />

                    <View style={styles.statValueRow}>
                      <Text style={styles.statValue}>
                        {item.value}
                      </Text>

                      <Text style={styles.statUnit}>
                        {item.unit}
                      </Text>
                    </View>

                    <Text style={styles.statLabel}>
                      {item.label}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <View style={styles.spaceBetween}>
                <Text style={styles.sectionTitle}>
                  Trip progress
                </Text>

                <Text style={styles.progressValue}>
                  38%
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <View style={styles.progressFill} />
              </View>

              <View style={styles.spaceBetween}>
                <Text style={styles.caption}>
                  44 km travelled
                </Text>

                <Text style={styles.caption}>
                  116 km total
                </Text>
              </View>
            </View>

            <View style={styles.destinationCard}>
              <MapPin
                size={25}
                color={COLORS.blue}
              />

              <View style={styles.flexContent}>
                <Text style={styles.caption}>
                  Destination
                </Text>

                <Text style={styles.destinationName}>
                  {trip.destination}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={openTripAlerts}
              style={({ pressed }) => [
                styles.destinationCard,
                pressed && styles.pressed,
              ]}
            >
              <Bell
                size={22}
                color={COLORS.navy}
              />

              <Text style={styles.alertLink}>
                Trip alerts
              </Text>

              {alerts.length > 0 && (
                <View style={styles.alertCount}>
                  <Text style={styles.alertCountText}>
                    {alerts.length > 99
                      ? '99+'
                      : alerts.length}
                  </Text>
                </View>
              )}

              <ChevronRight
                size={20}
                color={COLORS.muted}
              />
            </Pressable>

            {__DEV__ && (
              <View style={styles.demoCard}>
                <Text style={styles.sectionTitle}>
                  Demo controls
                </Text>

                <Text style={styles.caption}>
                  Test while stationary. Simulated events only.
                </Text>

                <View style={styles.demoButtons}>
                  {(
                    [
                      'normal',
                      'deviation',
                      'stop',
                      'gps',
                      'delay',
                      'speed',
                    ] as EventType[]
                  ).map((type) => (
                    <Pressable
                      key={type}
                      onPress={() =>
                        simulateEvent(type)
                      }
                      style={[
                        styles.demoButton,
                        event === type &&
                          styles.demoButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.demoButtonText,
                          event === type &&
                            styles.demoButtonTextActive,
                        ]}
                      >
                        {DEMO_LABELS[type]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>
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
          <View style={styles.footerButtons}>
            <Pressable
              onPress={openSupport}
              style={({ pressed }) => [
                styles.supportButton,
                pressed && styles.pressed,
              ]}
            >
              <Headphones
                size={19}
                color={COLORS.navy}
              />

              <Text style={styles.supportText}>
                Support
              </Text>
            </Pressable>

            <Pressable
              onPress={handleEndTrip}
              disabled={tripCompleted}
              style={({ pressed }) => [
                styles.endButton,
                (pressed || tripCompleted) &&
                  styles.pressed,
              ]}
            >
              <Flag
                size={19}
                color={COLORS.red}
              />

              <Text style={styles.endText}>
                {tripCompleted
                  ? 'Completing...'
                  : 'End Trip'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.footerCaption}>
            Keep your attention on the road.
          </Text>
        </View>
      </View>

      <ConfirmationModal
        visible={activeModal !== 'none'}
        title={modalConfiguration.title}
        message={modalConfiguration.message}
        description={modalConfiguration.description}
        variant={modalConfiguration.variant}
        confirmText={modalConfiguration.confirmText}
        cancelText={modalConfiguration.cancelText}
        showCancel={modalConfiguration.showCancel}
        showCloseButton={true}
        onConfirm={handleModalConfirm}
        onCancel={closeModal}
      />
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
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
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
    flexShrink: 1,
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },

  sosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.red,
    paddingHorizontal: 15,
    height: 40,
    borderRadius: 9,
    gap: 7,
  },

  sosText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  tripStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 8,
  },

  tripId: {
    color: COLORS.lightText,
    fontSize: 11,
  },

  gpsStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  gpsDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  gpsText: {
    fontSize: 10,
    fontWeight: '600',
  },

  tripTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '700',
    marginTop: 8,
  },

  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#36506F',
    marginTop: 17,
    paddingTop: 16,
    gap: 15,
  },

  timeItem: {
    flex: 1,
    gap: 6,
  },

  timeLabel: {
    fontSize: 11,
    color: COLORS.lightText,
  },

  remainingTime: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },

  etaText: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },

  timeDivider: {
    width: 1,
    height: 42,
    backgroundColor: '#36506F',
  },

  scrollView: {
    flex: 1,
  },

  mapContainer: {
    height: 235,
    backgroundColor: '#E9EEE7',
    overflow: 'hidden',
  },

  mapLegend: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 7,
    padding: 9,
    gap: 6,
  },

  legendLine: {
    width: 19,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.blue,
  },

  legendText: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.navy,
  },

  content: {
    padding: 16,
    paddingBottom: 24,
    gap: 12,
  },

  complianceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#DCE8DF',
    padding: 12,
    gap: 11,
  },

  complianceIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  complianceTitle: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: '700',
  },

  flexContent: {
    flex: 1,
    gap: 5,
  },

  caption: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    gap: 9,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 3,
  },

  statValue: {
    color: COLORS.navy,
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },

  statUnit: {
    fontSize: 10,
    color: COLORS.muted,
  },

  statLabel: {
    fontSize: 10,
    color: COLORS.muted,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },

  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '700',
  },

  progressValue: {
    color: COLORS.blue,
    fontSize: 14,
    fontWeight: '700',
  },

  progressTrack: {
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },

  progressFill: {
    width: '38%',
    height: '100%',
    backgroundColor: COLORS.blue,
    borderRadius: 5,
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

  destinationName: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },

  alertLink: {
    flex: 1,
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
  },

  alertCount: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
  },

  alertCountText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },

  alertBanner: {
    padding: 15,
    gap: 12,
  },

  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  alertContent: {
    flex: 1,
    gap: 5,
  },

  alertTitle: {
    fontSize: 14,
    fontWeight: '800',
  },

  alertDescription: {
    fontSize: 12,
    lineHeight: 17,
  },

  reportButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 8,
    padding: 11,
    alignItems: 'center',
  },

  reportText: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: '700',
  },

  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  footerButtons: {
    flexDirection: 'row',
    gap: 10,
  },

  supportButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    height: 46,
    gap: 8,
  },

  endButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 10,
    height: 46,
    gap: 8,
  },

  supportText: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
  },

  endText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '600',
  },

  footerCaption: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },

  demoCard: {
    backgroundColor: '#E8EFFF',
    borderRadius: 12,
    padding: 13,
    gap: 10,
  },

  demoButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  demoButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 7,
  },

  demoButtonActive: {
    backgroundColor: COLORS.navy,
  },

  demoButtonText: {
    color: COLORS.navy,
    fontSize: 11,
    fontWeight: '600',
  },

  demoButtonTextActive: {
    color: COLORS.white,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
    gap: 20,
  },

  primaryButton: {
    backgroundColor: COLORS.blue,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },

  primaryButtonText: {
    color: COLORS.white,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
  },
});