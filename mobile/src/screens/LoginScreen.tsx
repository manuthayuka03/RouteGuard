import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useWindowDimensions,
  Keyboard,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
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
  background: '#F2F7FA',
  border: '#DCE4EF',
  text: '#132A49',
  muted: '#64748B',
  lightText: '#B8C9DE',
  placeholder: '#94A3B8',
  iconBackground: '#E3EDFF',
};

// Show an alert on web or mobile
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function LoginScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [driverId, setDriverId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [driverFocused, setDriverFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [layoutHeight, setLayoutHeight] = useState(height);

  // Adjust the layout according to the available screen space
  const screenWidth = Math.min(width, 480);

  const availableHeight = Math.max(
    1,
    layoutHeight - insets.top - insets.bottom
  );

  const scale = Math.min(
    screenWidth / 390,
    availableHeight / (keyboardVisible ? 460 : 880),
    1.1
  );

  const s = (value: number) => value * scale;

  // Track keyboard visibility
  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      'keyboardDidShow',
      () => setKeyboardVisible(true)
    );

    const hideSubscription = Keyboard.addListener(
      'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSupport = () => {
    showMessage(
      'Need assistance?',
      'Please contact your transport administrator for login assistance.'
    );
  };

  const handleForgotPassword = () => {
    showMessage(
      'Password assistance',
      'Please contact your transport administrator to reset your password.'
    );
  };

  // Temporary login navigation for development
  const handleLogin = () => {
    console.log('Sign In button pressed');

    if (!__DEV__) {
      showMessage(
        'Authentication unavailable',
        'Backend authentication is not connected yet.'
      );
      return;
    }

    console.log(
      'Registered routes:',
      navigation.getState().routeNames
    );

    Keyboard.dismiss();

    console.log('Navigating to Home');

    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={styles.screen}
          onLayout={(event) =>
            setLayoutHeight(event.nativeEvent.layout.height)
          }
        >
          <View
            style={[
              styles.header,
              {
                paddingTop: insets.top + s(12),
                paddingHorizontal: s(26),
                paddingBottom: keyboardVisible ? s(16) : s(22),
              },
            ]}
          >
            <View style={styles.topBar}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={({ pressed }) => [
                  styles.backButton,
                  {
                    width: s(42),
                    height: s(42),
                    borderRadius: s(12),
                  },
                  pressed && styles.pressed,
                ]}
              >
                <ArrowLeft
                  size={s(22)}
                  color={COLORS.white}
                  strokeWidth={2}
                />
              </Pressable>

              <Pressable
                onPress={handleSupport}
                accessibilityRole="button"
                accessibilityLabel="Help"
                style={({ pressed }) => [
                  styles.helpButton,
                  {
                    gap: s(7),
                    paddingHorizontal: s(5),
                    minHeight: s(42),
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Headphones
                  size={s(17)}
                  color={COLORS.lightText}
                  strokeWidth={1.8}
                />

                <Text
                  style={[
                    styles.helpText,
                    { fontSize: s(13) },
                  ]}
                >
                  Help
                </Text>
              </Pressable>
            </View>

            {/* Hide the logo while the keyboard is open */}
            {!keyboardVisible && (
              <View
                style={[
                  styles.brandContainer,
                  {
                    marginTop: s(20),
                    marginBottom: s(10),
                  },
                ]}
              >
                <Image
                  source={require('../../assets/routeguard-logo.png')}
                  resizeMode="contain"
                  style={[
                    styles.brandLogo,
                    {
                      width: Math.min(
                        screenWidth - s(52),
                        s(320)
                      ),
                      height: s(82),
                      transform: [{ translateX: -s(10) }],
                    },
                  ]}
                  accessible={true}
                  accessibilityLabel="RouteGuard. Smart Logistics, Safer Journeys."
                />
              </View>
            )}
          </View>

          <View
            style={[
              styles.loginPanel,
              {
                borderTopLeftRadius: s(28),
                borderTopRightRadius: s(28),
                paddingHorizontal: s(26),
                paddingTop: s(24),
                paddingBottom: insets.bottom + s(26),
              },
            ]}
          >
            <View
              style={[
                styles.welcomeContainer,
                { marginBottom: s(20) },
              ]}
            >
              <Text
                style={[
                  styles.portalLabel,
                  {
                    fontSize: s(11),
                    marginBottom: s(8),
                  },
                ]}
              >
                DRIVER PORTAL
              </Text>

              <Text
                style={[
                  styles.heading,
                  {
                    fontSize: s(30),
                    lineHeight: s(37),
                  },
                ]}
              >
                Welcome back
              </Text>

              <Text
                style={[
                  styles.description,
                  {
                    fontSize: s(14),
                    lineHeight: s(21),
                    marginTop: s(5),
                  },
                ]}
              >
                Sign in with your assigned credentials.
              </Text>
            </View>

            <View
              style={[
                styles.fieldContainer,
                { marginBottom: s(16) },
              ]}
            >
              <Text
                style={[
                  styles.inputLabel,
                  {
                    fontSize: s(14),
                    marginBottom: s(8),
                  },
                ]}
              >
                Driver ID
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    height: s(54),
                    borderRadius: s(12),
                    paddingHorizontal: s(15),
                    gap: s(12),
                  },
                  driverFocused && styles.inputFocused,
                ]}
              >
                <UserRound
                  size={s(20)}
                  color={
                    driverFocused
                      ? COLORS.blue
                      : COLORS.muted
                  }
                  strokeWidth={1.8}
                />

                <TextInput
                  style={[
                    styles.input,
                    { fontSize: s(15) },
                  ]}
                  placeholder="Enter your driver ID"
                  placeholderTextColor={COLORS.placeholder}
                  value={driverId}
                  onChangeText={setDriverId}
                  onFocus={() => setDriverFocused(true)}
                  onBlur={() => setDriverFocused(false)}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  accessibilityLabel="Driver ID"
                />
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text
                style={[
                  styles.inputLabel,
                  {
                    fontSize: s(14),
                    marginBottom: s(8),
                  },
                ]}
              >
                Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    height: s(54),
                    borderRadius: s(12),
                    paddingHorizontal: s(15),
                    gap: s(12),
                  },
                  passwordFocused && styles.inputFocused,
                ]}
              >
                <LockKeyhole
                  size={s(20)}
                  color={
                    passwordFocused
                      ? COLORS.blue
                      : COLORS.muted
                  }
                  strokeWidth={1.8}
                />

                <TextInput
                  style={[
                    styles.input,
                    { fontSize: s(15) },
                  ]}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
                  accessibilityLabel="Password"
                />

                {/* Toggle password visibility */}
                <Pressable
                  onPress={() =>
                    setShowPassword((previous) => !previous)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  hitSlop={10}
                  style={styles.passwordToggle}
                >
                  {showPassword ? (
                    <Eye
                      size={s(20)}
                      color={COLORS.muted}
                      strokeWidth={1.8}
                    />
                  ) : (
                    <EyeOff
                      size={s(20)}
                      color={COLORS.muted}
                      strokeWidth={1.8}
                    />
                  )}
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleForgotPassword}
              accessibilityRole="button"
              style={[
                styles.forgotButton,
                {
                  marginTop: s(10),
                  marginBottom: s(16),
                  paddingVertical: s(3),
                },
              ]}
            >
              <Text
                style={[
                  styles.forgotText,
                  { fontSize: s(13) },
                ]}
              >
                Forgot password?
              </Text>
            </Pressable>

            <Pressable
              onPress={handleLogin}
              accessibilityRole="button"
              accessibilityLabel="Sign In"
              style={({ pressed }) => [
                styles.signInButton,
                { borderRadius: s(12) },
                pressed && styles.buttonPressed,
              ]}
            >
              <LinearGradient
                colors={[
                  COLORS.blueLight,
                  COLORS.blueDark,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.buttonGradient,
                  {
                    height: s(54),
                    gap: s(12),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.signInText,
                    { fontSize: s(17) },
                  ]}
                >
                  Sign In
                </Text>

                <ArrowRight
                  size={s(21)}
                  color={COLORS.white}
                  strokeWidth={2}
                />
              </LinearGradient>
            </Pressable>

            {!keyboardVisible && (
              <>
                <View
                  style={[
                    styles.accessCard,
                    {
                      marginTop: s(18),
                      padding: s(12),
                      borderRadius: s(12),
                      gap: s(12),
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.accessIcon,
                      {
                        width: s(42),
                        height: s(42),
                        borderRadius: s(11),
                      },
                    ]}
                  >
                    <ShieldCheck
                      size={s(24)}
                      color={COLORS.blue}
                      strokeWidth={1.9}
                    />
                  </View>

                  <View style={styles.accessContent}>
                    <Text
                      style={[
                        styles.accessTitle,
                        {
                          fontSize: s(13),
                          marginBottom: s(4),
                        },
                      ]}
                    >
                      Authorized driver access
                    </Text>

                    <Text
                      style={[
                        styles.accessDescription,
                        {
                          fontSize: s(12),
                          lineHeight: s(17),
                        },
                      ]}
                    >
                      Accounts are managed by your
                      transport administrator.
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.supportContainer,
                    {
                      marginTop: s(16),
                      gap: s(5),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.supportDescription,
                      { fontSize: s(12) },
                    ]}
                  >
                    Need assistance?
                  </Text>

                  <Pressable
                    onPress={handleSupport}
                    accessibilityRole="button"
                    style={{ paddingVertical: s(3) }}
                  >
                    <Text
                      style={[
                        styles.supportLink,
                        { fontSize: s(13) },
                      ]}
                    >
                      Contact administrator
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.footerSpacer} />

                <View
                  style={[
                    styles.footer,
                    {
                      paddingTop: s(12),
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.divider,
                      { marginBottom: s(12) },
                    ]}
                  />

                  <View
                    style={[
                      styles.footerRow,
                      { gap: s(6) },
                    ]}
                  >
                    <ShieldCheck
                      size={s(14)}
                      color={COLORS.muted}
                      strokeWidth={1.7}
                    />

                    <Text
                      style={[
                        styles.footerText,
                        {
                          fontSize: s(11),
                          lineHeight: s(15),
                        },
                      ]}
                    >
                      Authorized driver portal
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.version,
                      {
                        fontSize: s(11),
                        lineHeight: s(15),
                        marginTop: s(7),
                      },
                    ]}
                  >
                    RouteGuard · Version 1.0.0
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
  },

  keyboardView: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
  },

  screen: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.navy,
  },

  header: {
    backgroundColor: COLORS.navy,
    flexShrink: 0,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  helpText: {
    color: COLORS.lightText,
    fontWeight: '600',
    includeFontPadding: false,
  },

  brandContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandLogo: {
    alignSelf: 'center',
  },

  loginPanel: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.white,
  },

  welcomeContainer: {
    width: '100%',
  },

  portalLabel: {
    color: COLORS.blue,
    fontWeight: '700',
    letterSpacing: 1.8,
    includeFontPadding: false,
  },

  heading: {
    color: COLORS.text,
    fontWeight: '800',
    letterSpacing: -0.8,
    includeFontPadding: false,
  },

  description: {
    color: COLORS.muted,
    fontWeight: '400',
    includeFontPadding: false,
  },

  fieldContainer: {
    width: '100%',
  },

  inputLabel: {
    color: COLORS.text,
    fontWeight: '600',
    includeFontPadding: false,
  },

  inputContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  inputFocused: {
    borderColor: COLORS.blue,
    backgroundColor: '#F5F8FF',
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    color: COLORS.text,
    paddingVertical: 0,
    fontWeight: '400',
  },

  passwordToggle: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  forgotButton: {
    alignSelf: 'flex-end',
  },

  forgotText: {
    color: COLORS.blue,
    fontWeight: '600',
    includeFontPadding: false,
  },

  signInButton: {
    width: '100%',
    overflow: 'hidden',
    flexShrink: 0,
  },

  buttonGradient: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  signInText: {
    color: COLORS.white,
    fontWeight: '700',
    letterSpacing: 0.1,
    includeFontPadding: false,
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  pressed: {
    opacity: 0.7,
  },

  accessCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: '#E6EDF5',
  },

  accessIcon: {
    flexShrink: 0,
    backgroundColor: COLORS.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  accessContent: {
    flex: 1,
    minWidth: 0,
  },

  accessTitle: {
    color: COLORS.text,
    fontWeight: '700',
    includeFontPadding: false,
  },

  accessDescription: {
    color: COLORS.muted,
    fontWeight: '400',
    includeFontPadding: false,
  },

  supportContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  supportDescription: {
    color: COLORS.muted,
    includeFontPadding: false,
  },

  supportLink: {
    color: COLORS.blue,
    fontWeight: '600',
    includeFontPadding: false,
  },

  footerSpacer: {
    flex: 1,
    minHeight: 0,
  },

  footer: {
    width: '100%',
    alignItems: 'center',
    flexShrink: 0,
  },

  divider: {
    width: '100%',
    height: 1,
    backgroundColor: COLORS.border,
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  footerText: {
    color: COLORS.muted,
    fontWeight: '400',
    includeFontPadding: false,
  },

  version: {
    color: COLORS.placeholder,
    fontWeight: '400',
    includeFontPadding: false,
  },
});