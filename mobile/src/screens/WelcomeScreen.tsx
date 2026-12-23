import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ShieldCheck,
  Route,
  ChartNoAxesColumnIncreasing,
  ArrowRight,
} from 'lucide-react-native';

type Props = {
  navigation: any;
};

const COLORS = {
  navy: '#061B38',
  white: '#FFFFFF',
  blue: '#4275FF',
  muted: '#B8C9DE',
  iconBackground: '#0C315F',
};

export default function WelcomeScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Adjust the layout according to the screen size
  const screenWidth = Math.min(width, 480);

  const scale = Math.min(
    screenWidth / 390,
    (height - insets.bottom) / 844
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <View style={styles.screen}>

        <Image
          source={require('../../assets/welcome-background.png')}
          resizeMode="stretch"
          style={styles.backgroundImage}
          accessible={false}
        />

        <View
          style={[
            styles.content,
            {
              paddingBottom: insets.bottom + 42 * scale,
            },
          ]}
        >
          <View
            style={{
              paddingHorizontal: screenWidth * 0.09,
            }}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                styles.heading,
                {
                  fontSize: 42 * scale,
                  lineHeight: 46 * scale,
                },
              ]}
            >
              Every Journey.
            </Text>

            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                styles.headingAccent,
                {
                  fontSize: 42 * scale,
                  lineHeight: 47 * scale,
                },
              ]}
            >
              Under Control.
            </Text>

            <Text
              style={[
                styles.description,
                {
                  fontSize: 16 * scale,
                  lineHeight: 22 * scale,
                  marginTop: 12 * scale,
                },
              ]}
            >
              Plan, track and manage your trips
              {'\n'}with RouteGuard.
            </Text>
          </View>

          {/* App features */}
          <View
            style={[
              styles.features,
              {
                marginHorizontal: screenWidth * 0.06,
                marginTop: 24 * scale,
              },
            ]}
          >
            <Feature
              icon={ShieldCheck}
              title="Drive Safe"
              scale={scale}
              color="#DCEEFF"
            />

            <View
              style={[
                styles.separator,
                { height: 62 * scale },
              ]}
            />

            <Feature
              icon={Route}
              title="Track Trips"
              scale={scale}
              color="#289BFF"
            />

            <View
              style={[
                styles.separator,
                { height: 62 * scale },
              ]}
            />

            <Feature
              icon={ChartNoAxesColumnIncreasing}
              title="Stay On Time"
              scale={scale}
              color="#60B5FF"
            />
          </View>

          <View
            style={[
              styles.pagination,
              {
                marginTop: 26 * scale,
                marginBottom: 19 * scale,
              },
            ]}
          >
            <View style={styles.activeDot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>

          {/* Navigate to the login screen */}
          <View
            style={{
              paddingHorizontal: screenWidth * 0.065,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Get Started"
              onPress={() => navigation.navigate('Login')}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
            >
              <LinearGradient
                colors={['#2870F5', '#235CE7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.buttonGradient,
                  {
                    height: Math.max(48, 55 * scale),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      fontSize: 19 * scale,
                    },
                  ]}
                >
                  Get Started
                </Text>

                <ArrowRight
                  size={24 * scale}
                  color="#FFFFFF"
                  strokeWidth={2.2}
                />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

type FeatureProps = {
  icon: typeof ShieldCheck;
  title: string;
  scale: number;
  color: string;
};

// Reusable component for displaying app features
function Feature({
  icon: Icon,
  title,
  scale,
  color,
}: FeatureProps) {
  return (
    <View style={styles.feature}>
      <LinearGradient
        colors={['#103A6C', '#09284F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.featureIconBox,
          {
            width: 64 * scale,
            height: 58 * scale,
            borderRadius: 15 * scale,
          },
        ]}
      >
        <Icon
          size={32 * scale}
          color={color}
          strokeWidth={2.2}
        />
      </LinearGradient>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.featureTitle,
          {
            fontSize: 13 * scale,
            marginTop: 9 * scale,
          },
        ]}
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },

  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.navy,
    overflow: 'hidden',
  },

  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },

  content: {
    flex: 1,
    justifyContent: 'flex-end',
    zIndex: 2,
  },

  heading: {
    color: COLORS.white,
    fontWeight: '900',
    letterSpacing: -1.4,
    includeFontPadding: false,
  },

  headingAccent: {
    color: COLORS.blue,
    fontWeight: '900',
    letterSpacing: -1.4,
    includeFontPadding: false,
  },

  description: {
    color: COLORS.muted,
    fontWeight: '400',
    includeFontPadding: false,
  },

  features: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  feature: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  featureIconBox: {
    backgroundColor: COLORS.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(65,145,255,0.15)',
    overflow: 'hidden',
  },

  featureTitle: {
    color: COLORS.white,
    fontWeight: '500',
    textAlign: 'center',
    includeFontPadding: false,
  },

  separator: {
    width: 1,
    backgroundColor: 'rgba(184,201,222,0.25)',
  },

  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  activeDot: {
    width: 15,
    height: 9,
    borderRadius: 10,
    backgroundColor: '#2870F5',
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 10,
    backgroundColor: '#536B87',
  },

  button: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },

  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
    letterSpacing: 0.2,
    includeFontPadding: false,
  },
});