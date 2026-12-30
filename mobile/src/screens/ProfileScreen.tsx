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
  User,
  IdCard,
  Phone,
  Mail,
  Truck,
  CreditCard,
  ShieldCheck,
  LockKeyhole,
  Headphones,
  ChevronRight,
  LogOut,
} from 'lucide-react-native';

import ConfirmationModal from '../components/ConfirmationModal';
import { useTrip } from '../context/TripContext';
import { TRIPS } from '../data/trips';

type Props = {
  navigation: any;
};

type DialogType =
  | 'logout'
  | 'support'
  | 'activeTrip'
  | null;

// Theme colors

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  background: '#F6F8FC',
  border: '#E2E8F0',
  muted: '#64748B',
  lightText: '#B8C9DE',
  lightBlue: '#EAF0FF',
  green: '#15803D',
  red: '#DC2626',
};

// Temporary driver information

const DRIVER = {
  id: 'DRV-001',
  name: 'Kamal Perera',
  initials: 'KP',
  phone: 'Not provided',
  email: 'Not provided',
  licence: 'Not provided',
};

export default function ProfileScreen({
  navigation,
}: Props) {
  const insets = useSafeAreaInsets();

  const {
    activeTrip,
    completedTrips,
    resetTripState,
  } = useTrip();

  const [dialog, setDialog] =
    useState<DialogType>(null);

  // Find the current assigned vehicle

  const assignedTrip =
    TRIPS.find(
      (trip) => trip.id === activeTrip?.tripId
    ) ??
    TRIPS.find(
      (trip) =>
        !completedTrips.some(
          (completed) => completed.tripId === trip.id
        )
    );

  const closeDialog = () => {
    setDialog(null);
  };

  // Prevent sign out during an active journey

  const handleSignOut = () => {
    if (activeTrip) {
      setDialog('activeTrip');
      return;
    }

    setDialog('logout');
  };

  // Return to login and clear demo session

  const confirmSignOut = () => {
    if (activeTrip) {
      setDialog('activeTrip');
      return;
    }

    closeDialog();
    resetTripState();

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.container}>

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
              My Profile
            </Text>

            <ShieldCheck
              size={23}
              color="#B8C9DE"
              strokeWidth={1.8}
            />
          </View>

          <View style={styles.profileSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {DRIVER.initials}
              </Text>
            </View>

            <Text style={styles.driverName}>
              {DRIVER.name}
            </Text>

            <Text style={styles.driverRole}>
              Driver · {DRIVER.id}
            </Text>

            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />

              <Text style={styles.statusText}>
                {activeTrip ? 'On trip' : 'Available'}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                Math.max(insets.bottom, 20) + 14,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >

          <Text style={styles.sectionTitle}>
            Personal information
          </Text>

          <View style={styles.card}>
            <InformationRow
              icon={User}
              label="Full name"
              value={DRIVER.name}
            />

            <View style={styles.separator} />

            <InformationRow
              icon={IdCard}
              label="Driver ID"
              value={DRIVER.id}
            />

            <View style={styles.separator} />

            <InformationRow
              icon={Phone}
              label="Contact number"
              value={DRIVER.phone}
            />

            <View style={styles.separator} />

            <InformationRow
              icon={Mail}
              label="Email address"
              value={DRIVER.email}
            />
          </View>

          <Text style={styles.sectionTitle}>
            Driving information
          </Text>

          <View style={styles.card}>
            <InformationRow
              icon={CreditCard}
              label="Driving licence"
              value={DRIVER.licence}
            />

            <View style={styles.separator} />

            <InformationRow
              icon={Truck}
              label="Assigned vehicle"
              value={
                assignedTrip?.vehicle ??
                'No current assignment'
              }
            />
          </View>

          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <LockKeyhole
                size={20}
                color={COLORS.blue}
                strokeWidth={1.8}
              />
            </View>

            <View style={styles.noticeContent}>
              <Text style={styles.noticeTitle}>
                Administrator-managed profile
              </Text>

              <Text style={styles.noticeDescription}>
                Contact your transport administrator
                to update personal or driving
                information.
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>
            Account
          </Text>

          <Pressable
            onPress={() => setDialog('support')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.supportCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.supportIcon}>
              <Headphones
                size={22}
                color={COLORS.blue}
                strokeWidth={1.8}
              />
            </View>

            <View style={styles.supportContent}>
              <Text style={styles.supportTitle}>
                Contact administrator
              </Text>

              <Text style={styles.supportDescription}>
                Account and driver assistance
              </Text>
            </View>

            <ChevronRight
              size={20}
              color={COLORS.muted}
            />
          </Pressable>

          <Pressable
            onPress={handleSignOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.pressed,
            ]}
          >
            <LogOut
              size={20}
              color={COLORS.red}
              strokeWidth={2}
            />

            <Text style={styles.signOutText}>
              Sign Out
            </Text>
          </Pressable>

        </ScrollView>

        <ConfirmationModal
          visible={dialog === 'logout'}
          title="Sign out?"
          message="Are you sure you want to sign out of RouteGuard?"
          description="Your temporary trip session and history will be cleared."
          variant="danger"
          confirmText="Sign Out"
          cancelText="Stay Signed In"
          onConfirm={confirmSignOut}
          onCancel={closeDialog}
        />

        <ConfirmationModal
          visible={dialog === 'activeTrip'}
          title="Trip in progress"
          message="You have an active journey. Please complete your trip before signing out."
          variant="warning"
          confirmText="Understood"
          showCancel={false}
          onConfirm={closeDialog}
          onCancel={closeDialog}
        />

        <ConfirmationModal
          visible={dialog === 'support'}
          title="Contact administrator"
          message="Please contact your transport administrator for assistance with your account or driving information."
          variant="info"
          confirmText="Close"
          showCancel={false}
          onConfirm={closeDialog}
          onCancel={closeDialog}
        />

      </View>
    </View>
  );
}

// Read-only information row

function InformationRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.informationRow}>
      <View style={styles.informationIcon}>
        <Icon
          size={20}
          color={COLORS.muted}
          strokeWidth={1.8}
        />
      </View>

      <View style={styles.informationContent}>
        <Text style={styles.informationLabel}>
          {label}
        </Text>

        <Text style={styles.informationValue}>
          {value}
        </Text>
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
    paddingBottom: 25,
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

  profileSection: {
    alignItems: 'center',
    marginTop: 22,
  },

  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#2C4667',
    borderWidth: 2,
    borderColor: '#526D8E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  avatarText: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: '800',
  },

  driverName: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  driverRole: {
    color: COLORS.lightText,
    fontSize: 13,
    marginTop: 6,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#244B48',
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 7,
    marginTop: 12,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#91E1B0',
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#91E1B0',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 18,
    gap: 13,
  },

  sectionTitle: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
    marginBottom: 1,
  },

  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 15,
  },

  informationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    minHeight: 65,
    paddingVertical: 12,
  },

  informationIcon: {
    width: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },

  informationContent: {
    flex: 1,
    gap: 5,
  },

  informationLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  informationValue: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.lightBlue,
    padding: 14,
    borderRadius: 11,
    gap: 10,
    marginTop: 3,
  },

  noticeIcon: {
    width: 24,
    alignItems: 'center',
    paddingTop: 2,
  },

  noticeContent: {
    flex: 1,
    gap: 6,
  },

  noticeTitle: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '700',
  },

  noticeDescription: {
    color: '#4F6483',
    fontSize: 11,
    lineHeight: 18,
  },

  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 14,
    gap: 12,
  },

  supportIcon: {
    width: 43,
    height: 43,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  supportContent: {
    flex: 1,
    gap: 5,
  },

  supportTitle: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '700',
  },

  supportDescription: {
    color: COLORS.muted,
    fontSize: 11,
  },

  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#F4B4B4',
    borderRadius: 11,
    gap: 10,
    marginTop: 8,
  },

  signOutText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
  },
});