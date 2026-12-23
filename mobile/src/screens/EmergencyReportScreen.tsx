import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  Siren,
  TriangleAlert,
  Wrench,
  HeartPulse,
  Construction,
  CircleHelp,
  Circle,
  CircleCheck,
  MapPin,
} from 'lucide-react-native';

type Props = {
  navigation: any;
  route: {
    params?: {
      trip?: {
        id: string;
        title: string;
        vehicle: string;
      };
      detectedEvent?: string;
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
  redDark: '#991B1B',
  redSoft: '#FEECEC',
};

const INCIDENTS = [
  {
    id: 'accident',
    label: 'Accident / Safety incident',
    icon: TriangleAlert,
  },
  {
    id: 'breakdown',
    label: 'Vehicle breakdown',
    icon: Wrench,
  },
  {
    id: 'medical',
    label: 'Medical emergency',
    icon: HeartPulse,
  },
  {
    id: 'obstruction',
    label: 'Road obstruction',
    icon: Construction,
  },
  {
    id: 'unknown',
    label: 'Other / Unknown reason',
    icon: CircleHelp,
  },
];

export default function EmergencyReportScreen({
  navigation,
  route,
}: Props) {
  const insets = useSafeAreaInsets();

  const trip = route?.params?.trip;

  const detectedEvent =
    route?.params?.detectedEvent;

  const [selectedIncident, setSelectedIncident] =
    useState('');

  const [description, setDescription] =
    useState('');

  const [submitted, setSubmitted] =
    useState(false);

  // Validate and simulate emergency report submission
  const handleSubmit = () => {
    if (!selectedIncident || !trip) {
      return;
    }

    if (!__DEV__) {
      const message =
        'Emergency reporting is not connected. No alert has been sent. Contact emergency services or your administrator directly.';

      if (Platform.OS === 'web') {
        globalThis.alert(message);
      } else {
        Alert.alert(
          'Reporting unavailable',
          message
        );
      }

      return;
    }

    // Prepare temporary report data for testing
    const report = {
      tripId: trip.id,
      vehicle: trip.vehicle,
      incidentType: selectedIncident,
      description: description.trim(),
      detectedEvent: detectedEvent ?? 'manual',
      reportedAt: new Date().toISOString(),
      location: null,
      simulated: true,
    };

    console.log('DEMO EMERGENCY REPORT:', report);

    setSubmitted(true);
  };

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
            Emergency Report
          </Text>
        </View>

        {submitted ? (
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <CircleCheck
                size={42}
                color="#15803D"
              />
            </View>

            <Text style={styles.successTitle}>
              Demo report recorded
            </Text>

            <Text style={styles.successDescription}>
              Your emergency report was recorded
              for frontend testing only.
              No real alert has been sent.
            </Text>

            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.returnButton}
            >
              <Text style={styles.returnText}>
                Return to Live Trip
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.warningCard}>
                <Siren
                  size={31}
                  color={COLORS.red}
                />

                <Text style={styles.warningTitle}>
                  Need urgent assistance?
                </Text>

                <Text style={styles.warningDescription}>
                  Report an urgent safety incident
                  or vehicle breakdown.
                </Text>
              </View>

              <View style={styles.tripCard}>
                <Text style={styles.label}>
                  ACTIVE TRIP
                </Text>

                <Text style={styles.tripTitle}>
                  {trip?.title ?? 'Trip unavailable'}
                </Text>

                <Text style={styles.tripId}>
                  {trip?.id ?? '—'}
                </Text>
              </View>

              {/* Show a notice when an unexpected stop is detected */}
              {detectedEvent === 'stop' && (
                <View style={styles.detectedNotice}>
                  <TriangleAlert
                    size={20}
                    color="#B45309"
                  />

                  <Text style={styles.detectedText}>
                    Unexpected stop detected.
                    The reason has not been confirmed.
                  </Text>
                </View>
              )}

              <Text style={styles.label}>
                SELECT INCIDENT TYPE
              </Text>

              {/* Incident selection */}
              {INCIDENTS.map((incident) => {
                const Icon = incident.icon;

                const selected =
                  selectedIncident === incident.id;

                return (
                  <Pressable
                    key={incident.id}
                    onPress={() =>
                      setSelectedIncident(incident.id)
                    }
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: selected,
                    }}
                    style={[
                      styles.incidentCard,
                      selected &&
                        styles.incidentSelected,
                    ]}
                  >
                    <Icon
                      size={23}
                      color={
                        selected
                          ? COLORS.red
                          : COLORS.navy
                      }
                      strokeWidth={1.8}
                    />

                    <Text style={styles.incidentText}>
                      {incident.label}
                    </Text>

                    {selected ? (
                      <CircleCheck
                        size={21}
                        color={COLORS.red}
                      />
                    ) : (
                      <Circle
                        size={21}
                        color="#CBD5E1"
                      />
                    )}
                  </Pressable>
                );
              })}

              <Text style={styles.label}>
                ADDITIONAL DETAILS (OPTIONAL)
              </Text>

              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Briefly describe what happened..."
                placeholderTextColor="#94A3B8"
                multiline
                maxLength={500}
                style={styles.descriptionInput}
              />

              <View style={styles.locationNotice}>
                <MapPin
                  size={21}
                  color={COLORS.blue}
                />

                <Text style={styles.locationText}>
                  GPS location will be attached
                  when location services are connected.
                </Text>
              </View>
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
                onPress={handleSubmit}
                disabled={!selectedIncident || !trip}
                style={[
                  styles.sendButton,
                  (!selectedIncident || !trip) &&
                    styles.disabledButton,
                ]}
              >
                <Siren
                  size={21}
                  color={COLORS.white}
                />

                <Text style={styles.sendText}>
                  {__DEV__
                    ? 'Send Emergency Alert (Demo)'
                    : 'Send Emergency Alert'}
                </Text>
              </Pressable>

              <Text style={styles.footerText}>
                Use only when safe. Contact emergency
                services for immediate danger.
              </Text>
            </View>
          </>
        )}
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
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
  },

  scrollView: {
    flex: 1,
  },

  content: {
    padding: 18,
    gap: 12,
    paddingBottom: 24,
  },

  warningCard: {
    backgroundColor: COLORS.redSoft,
    borderRadius: 15,
    padding: 17,
    gap: 9,
  },

  warningTitle: {
    color: COLORS.redDark,
    fontSize: 19,
    fontWeight: '800',
  },

  warningDescription: {
    color: COLORS.redDark,
    fontSize: 13,
    lineHeight: 19,
  },

  tripCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 6,
  },

  label: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 3,
  },

  tripTitle: {
    color: COLORS.navy,
    fontSize: 17,
    fontWeight: '700',
  },

  tripId: {
    color: COLORS.muted,
    fontSize: 11,
  },

  incidentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 55,
    padding: 13,
    gap: 12,
  },

  incidentSelected: {
    backgroundColor: COLORS.redSoft,
    borderColor: COLORS.red,
  },

  incidentText: {
    flex: 1,
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '600',
  },

  descriptionInput: {
    minHeight: 90,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    color: COLORS.navy,
    fontSize: 13,
    textAlignVertical: 'top',
  },

  locationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 5,
  },

  locationText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
  },

  detectedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E5',
    borderRadius: 10,
    padding: 12,
    gap: 9,
  },

  detectedText: {
    flex: 1,
    color: '#B45309',
    fontSize: 12,
    lineHeight: 18,
  },

  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 18,
    paddingTop: 13,
  },

  sendButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.red,
    borderRadius: 11,
    paddingHorizontal: 12,
    gap: 9,
  },

  sendText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.45,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 10,
  },

  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    gap: 16,
  },

  successIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#E7F5EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  successTitle: {
    color: COLORS.navy,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },

  successDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },

  returnButton: {
    backgroundColor: COLORS.blue,
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 10,
  },

  returnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});