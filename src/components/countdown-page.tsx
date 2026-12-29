import React, { useEffect, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';
import { FloatingDecorations } from './floating-decorations';
import { playSuccessChimeSound, playTouchTapSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Target Birthday: 24/04/2027 12:00 AM Midnight
// Note: In JavaScript Date, month is 0-indexed (0 = Jan, 3 = April)
const TARGET_DATE = new Date(2027, 3, 24, 0, 0, 0).getTime();

interface CountdownPageProps {
  onOpenSurprise: () => void;
  onNext?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

function calculateTimeRemaining(): TimeRemaining {
  const now = Date.now();
  const diff = TARGET_DATE - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isComplete: false };
}

export const CountdownPage: React.FC<CountdownPageProps> = ({
  onOpenSurprise,
  onNext,
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining | null>(null);

  // Animations
  const [floatIcon] = useState(() => new Animated.Value(0));
  const [pulseBtn] = useState(() => new Animated.Value(0));
  const [secondTickAnim] = useState(() => new Animated.Value(1));

  // Ticking countdown interval - strictly runs client-side after hydration via timer callbacks
  useEffect(() => {
    const immediateTimer = setTimeout(() => {
      setTimeLeft(calculateTimeRemaining());
    }, 0);

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeRemaining());

      // Subtle pulse animation on seconds change
      secondTickAnim.setValue(1.08);
      Animated.timing(secondTickAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    }, 1000);

    return () => {
      clearTimeout(immediateTimer);
      clearInterval(timer);
    };
  }, [secondTickAnim]);

  // Gentle float for hero icon & pulse for button
  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatIcon, {
          toValue: 1,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatIcon, {
          toValue: 0,
          duration: 2400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseBtn, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseBtn, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
    };
  }, [floatIcon, pulseBtn]);

  const floatY = floatIcon.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  const btnScale = pulseBtn.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  const handleOpenSurprisePress = () => {
    playSuccessChimeSound();
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate([0, 30, 20, 30]);
      } catch {
        // Safe fallback
      }
    }
    onOpenSurprise();
  };

  const cardWidth = Math.min((SCREEN_WIDTH - 64) / 4, 76);

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      {/* Gentle celebratory confetti shower */}
      <ConfettiShower />

      {/* Floating sparkles and stars */}
      <FloatingDecorations />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerSpacer} />
          <View style={styles.headerTitlePill}>
            <Text style={styles.headerTitleText}>⏳ Birthday Countdown</Text>
          </View>
          {onNext ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                playTouchTapSound();
                onNext();
              }}
              style={styles.nextIconButton}>
              <Feather name="arrow-right" size={20} color="#261C18" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Hero Icon with Float Animation */}
          <Animated.View
            style={[
              styles.heroIconWrapper,
              { transform: [{ translateY: floatY }] },
            ]}>
            <View style={styles.heroIconBackground}>
              <Svg width={96} height={96} viewBox="0 0 96 96">
                <Defs>
                  <SvgLinearGradient id="heroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#FFF2EE" />
                    <Stop offset="50%" stopColor="#F5BEB2" />
                    <Stop offset="100%" stopColor="#D98E7F" />
                  </SvgLinearGradient>
                </Defs>
                <Circle cx="48" cy="48" r="44" fill="url(#heroGrad)" />
                <Circle cx="48" cy="48" r="40" fill="#FFFFFF" opacity={0.6} />
              </Svg>
              <Text style={styles.heroCenterEmoji}>🎂</Text>
            </View>
          </Animated.View>

          {/* Title and Badge Section */}
          <View style={styles.titleSection}>
            <View style={styles.sisterBadge}>
              <Text style={styles.sisterBadgeText}>
                {"👑 LITTLE SISTER'S BIG DAY 👑"}
              </Text>
            </View>
            <Text style={styles.mainHeading}>Until Your Birthday!</Text>
            <Text style={styles.subHeading}>
              Counting down every sweet moment until midnight! ✨
            </Text>
          </View>

          {/* Date & Time Highlight Card */}
          <View style={styles.targetDateCard}>
            <Text style={styles.calendarIcon}>📅</Text>
            <View style={styles.targetDateTexts}>
              <Text style={styles.targetDateLabel}>Target Celebration Time</Text>
              <Text style={styles.targetDateValue}>
                24 April 2027 • 12:00 AM (Midnight)
              </Text>
            </View>
          </View>

          {/* 4-Box Digital Countdown Grid */}
          <View style={styles.countdownGrid}>
            {/* 1. DAYS */}
            <View style={[styles.timerCard, { width: cardWidth }]}>
              <LinearGradient
                colors={['#FFFFFF', '#FFF5F0']}
                style={styles.timerCardGradient}>
                <Text style={styles.timerNumber}>
                  {timeLeft ? timeLeft.days : 0}
                </Text>
                <Text style={styles.timerUnit}>DAYS</Text>
              </LinearGradient>
            </View>

            {/* Separator Colon */}
            <Text style={styles.timerColon}>:</Text>

            {/* 2. HOURS */}
            <View style={[styles.timerCard, { width: cardWidth }]}>
              <LinearGradient
                colors={['#FFFFFF', '#FFF5F0']}
                style={styles.timerCardGradient}>
                <Text style={styles.timerNumber}>
                  {timeLeft ? String(timeLeft.hours).padStart(2, '0') : '00'}
                </Text>
                <Text style={styles.timerUnit}>HOURS</Text>
              </LinearGradient>
            </View>

            {/* Separator Colon */}
            <Text style={styles.timerColon}>:</Text>

            {/* 3. MINUTES */}
            <View style={[styles.timerCard, { width: cardWidth }]}>
              <LinearGradient
                colors={['#FFFFFF', '#FFF5F0']}
                style={styles.timerCardGradient}>
                <Text style={styles.timerNumber}>
                  {timeLeft ? String(timeLeft.minutes).padStart(2, '0') : '00'}
                </Text>
                <Text style={styles.timerUnit}>MINUTES</Text>
              </LinearGradient>
            </View>

            {/* Separator Colon */}
            <Text style={styles.timerColon}>:</Text>

            {/* 4. SECONDS (Animated Pulse) */}
            <Animated.View
              style={[
                styles.timerCard,
                {
                  width: cardWidth,
                  transform: [{ scale: secondTickAnim }],
                },
              ]}>
              <LinearGradient
                colors={['#FFF0EB', '#FFE5DC']}
                style={[styles.timerCardGradient, styles.secondsCardBorder]}>
                <Text style={[styles.timerNumber, styles.secondsNumber]}>
                  {timeLeft ? String(timeLeft.seconds).padStart(2, '0') : '00'}
                </Text>
                <Text style={[styles.timerUnit, styles.secondsUnit]}>SECONDS</Text>
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Heartfelt Note Box */}
          <View style={styles.heartNoteCard}>
            <Text style={styles.heartNoteEmoji}>💖</Text>
            <Text style={styles.heartNoteText}>
              {"You don't have to wait to feel special — your full birthday surprise journey with balloons, gifts, secret letters, and memories is ready right now!"}
            </Text>
          </View>

          {/* Prominent Action Button: Open Birthday Surprise */}
          <Animated.View
            style={[
              styles.actionButtonContainer,
              { transform: [{ scale: btnScale }] },
            ]}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleOpenSurprisePress}
              style={styles.actionButton}>
              <LinearGradient
                colors={['#E59E8F', '#D88474', '#C96F5E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.actionButtonGradient}>
                <Text style={styles.actionButtonEmoji}>🎈</Text>
                <Text style={styles.actionButtonText}>
                  Open Birthday Surprise Now! ✨
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 6,
    zIndex: 10,
  },
  headerSpacer: {
    width: 38,
  },
  headerTitlePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0D5CC',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#3B1E17',
    letterSpacing: 0.2,
  },
  nextIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderWidth: 1,
    borderColor: '#E8DCD0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    alignItems: 'center',
  },
  heroIconWrapper: {
    marginTop: 10,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconBackground: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroCenterEmoji: {
    fontSize: 44,
    position: 'absolute',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  sisterBadge: {
    backgroundColor: '#FFF0D4',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFD54F',
    marginBottom: 8,
  },
  sisterBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#8D4004',
    letterSpacing: 0.8,
  },
  mainHeading: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 24,
    fontWeight: '800',
    color: '#261C18',
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  subHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#704B3E',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  targetDateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EED6CC',
    marginBottom: 20,
    width: '100%',
    maxWidth: 340,
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  calendarIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  targetDateTexts: {
    flex: 1,
  },
  targetDateLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#9C6253',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  targetDateValue: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#3B1E17',
    marginTop: 1,
  },
  countdownGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  timerCard: {
    height: 82,
    borderRadius: 14,
    shadowColor: '#5C2D23',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  timerCardGradient: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8ADA1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  secondsCardBorder: {
    borderColor: '#D87A68',
  },
  timerNumber: {
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
    fontSize: 26,
    fontWeight: '800',
    color: '#261C18',
    letterSpacing: -0.5,
  },
  secondsNumber: {
    color: '#B73E28',
  },
  timerUnit: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#8A584A',
    letterSpacing: 0.6,
    marginTop: 3,
  },
  secondsUnit: {
    color: '#A8412E',
  },
  timerColon: {
    fontSize: 20,
    fontWeight: '800',
    color: '#C48172',
    marginHorizontal: 3,
    marginBottom: 14,
  },
  heartNoteCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F2D3C9',
    marginBottom: 22,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: 10,
  },
  heartNoteEmoji: {
    fontSize: 20,
  },
  heartNoteText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#63392E',
    lineHeight: 18,
  },
  actionButtonContainer: {
    width: '100%',
    maxWidth: 340,
  },
  actionButton: {
    borderRadius: 22,
    shadowColor: '#A84432',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 8,
  },
  actionButtonEmoji: {
    fontSize: 18,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});
