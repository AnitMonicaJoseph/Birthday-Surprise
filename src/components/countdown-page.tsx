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
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';
import { FloatingDecorations } from './floating-decorations';
import { SURPRISE_UNLOCK_TIMESTAMP } from '@/constants/birthday-data';
import { playSuccessChimeSound, playTouchTapSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TARGET_DATE = SURPRISE_UNLOCK_TIMESTAMP;

const SURPRISE_PREVIEWS = [
  { emoji: '🎈', label: 'Wishes' },
  { emoji: '📸', label: 'Memories' },
  { emoji: '🎁', label: 'Gift' },
  { emoji: '💌', label: 'Letter' },
];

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
  const [haloAnim] = useState(() => new Animated.Value(0));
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
      secondTickAnim.setValue(1.06);
      Animated.timing(secondTickAnim, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }).start();
    }, 1000);

    return () => {
      clearTimeout(immediateTimer);
      clearInterval(timer);
    };
  }, [secondTickAnim]);

  // Ambient float, halo shimmer, and button pulse loops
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

    const haloLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(haloAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    haloLoop.start();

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
      haloLoop.stop();
      pulseLoop.stop();
    };
  }, [floatIcon, haloAnim, pulseBtn]);

  const floatY = floatIcon.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });

  const haloScale = haloAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.07],
  });

  const haloOpacity = haloAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.85],
  });

  const btnScale = pulseBtn.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.028],
  });

  const isUnlocked = timeLeft?.isComplete ?? false;

  const handleOpenSurprisePress = () => {
    if (!isUnlocked) {
      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate(25);
        } catch {
          // Safe fallback
        }
      }
      return;
    }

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

  const containerMaxWidth = Math.min(SCREEN_WIDTH - 36, 360);
  const tileWidth = Math.floor((containerMaxWidth - 62) / 4);

  const timerUnits = [
    {
      key: 'days',
      value: timeLeft ? String(timeLeft.days) : '0',
      label: 'DAYS',
      isSeconds: false,
    },
    {
      key: 'hours',
      value: timeLeft ? String(timeLeft.hours).padStart(2, '0') : '00',
      label: 'HOURS',
      isSeconds: false,
    },
    {
      key: 'minutes',
      value: timeLeft ? String(timeLeft.minutes).padStart(2, '0') : '00',
      label: 'MINS',
      isSeconds: false,
    },
    {
      key: 'seconds',
      value: timeLeft ? String(timeLeft.seconds).padStart(2, '0') : '00',
      label: 'SECS',
      isSeconds: true,
    },
  ];

  return (
    <LinearGradient
      colors={['#FFF8F1', '#FFF0E4', '#FFEBE1', '#FFFBF6']}
      locations={[0, 0.35, 0.72, 1]}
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
            <View style={styles.liveDot} />
            <Text style={styles.headerTitleText}>Birthday Countdown</Text>
          </View>
          {onNext && isUnlocked ? (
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
          {/* Hero Medallion Emblem */}
          <Animated.View
            style={[
              styles.heroIconWrapper,
              { transform: [{ translateY: floatY }] },
            ]}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.heroHaloRing,
                {
                  opacity: haloOpacity,
                  transform: [{ scale: haloScale }],
                },
              ]}
            />
            <View style={styles.heroIconBackground}>
              <Svg width={108} height={108} viewBox="0 0 108 108">
                <Defs>
                  <RadialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
                    <Stop offset="0%" stopColor="#FFF8F4" stopOpacity="1" />
                    <Stop offset="68%" stopColor="#FAD5CB" stopOpacity="0.95" />
                    <Stop offset="100%" stopColor="#DF9282" stopOpacity="0.9" />
                  </RadialGradient>
                  <SvgLinearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#FFE4B5" />
                    <Stop offset="50%" stopColor="#E39585" />
                    <Stop offset="100%" stopColor="#C86D5C" />
                  </SvgLinearGradient>
                </Defs>
                <Circle
                  cx="54"
                  cy="54"
                  r="50"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <Circle cx="54" cy="54" r="44" fill="url(#heroGlow)" />
                <Circle cx="54" cy="54" r="38" fill="#FFFFFF" opacity={0.78} />
                {/* Accent Sparkle Stars */}
                <Path
                  d="M 18 24 Q 18 28, 22 28 Q 18 28, 18 32 Q 18 28, 14 28 Q 18 28, 18 24 Z"
                  fill="#E49686"
                />
                <Path
                  d="M 90 80 Q 90 84, 94 84 Q 90 84, 90 88 Q 90 84, 86 84 Q 90 84, 90 80 Z"
                  fill="#E8B44C"
                />
              </Svg>
              <Text style={styles.heroCenterEmoji}>🎂</Text>
            </View>
          </Animated.View>

          {/* Title & Subtitle Section */}
          <View style={styles.titleSection}>
            <View style={styles.sisterBadge}>
              <Text style={styles.sisterBadgeText}>
                {"👑 LITTLE SISTER'S BIG DAY 👑"}
              </Text>
            </View>
            <Text style={styles.mainHeading}>Counting Down to You</Text>
            <Text style={styles.subHeading}>
              Every second brings your birthday magic closer ✨
            </Text>
          </View>

          {/* Elevated Keepsake Countdown Card */}
          <View style={[styles.countdownCard, { width: containerMaxWidth }]}>
            <LinearGradient
              colors={['rgba(255,255,255,0.96)', 'rgba(255,247,242,0.94)']}
              style={styles.countdownCardInner}>
              {/* Top Celebration Date Pill */}
              <View style={styles.datePill}>
                <Feather name="calendar" size={13} color="#A64B38" />
                <Text style={styles.datePillText}>
                  24 April 2027 • 12:00 AM Midnight
                </Text>
              </View>

              {/* 4-Tile Digital Countdown */}
              <View style={styles.countdownGrid}>
                {timerUnits.map((unit, idx) => {
                  const tileBody = (
                    <LinearGradient
                      colors={
                        unit.isSeconds
                          ? ['#FFEFEB', '#FFE1D7']
                          : ['#FFFFFF', '#FFF6F1']
                      }
                      style={[
                        styles.timerTileGradient,
                        unit.isSeconds && styles.secondsTileBorder,
                      ]}>
                      {/* Subtle flip-clock center hairline */}
                      <View style={styles.tileCenterCrease} />
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[
                          styles.timerNumber,
                          unit.isSeconds && styles.secondsNumber,
                        ]}>
                        {unit.value}
                      </Text>
                      <Text
                        style={[
                          styles.timerUnit,
                          unit.isSeconds && styles.secondsUnit,
                        ]}>
                        {unit.label}
                      </Text>
                    </LinearGradient>
                  );

                  return (
                    <React.Fragment key={unit.key}>
                      {unit.isSeconds ? (
                        <Animated.View
                          style={[
                            styles.timerTile,
                            {
                              width: tileWidth,
                              transform: [{ scale: secondTickAnim }],
                            },
                          ]}>
                          {tileBody}
                        </Animated.View>
                      ) : (
                        <View style={[styles.timerTile, { width: tileWidth }]}>
                          {tileBody}
                        </View>
                      )}

                      {idx < timerUnits.length - 1 && (
                        <View style={styles.colonWrapper}>
                          <View style={styles.colonDot} />
                          <View style={styles.colonDot} />
                        </View>
                      )}
                    </React.Fragment>
                  );
                })}
              </View>

              {/* Divider */}
              <View style={styles.cardDivider} />

              {/* Sneak Peek of What Awaits */}
              <Text style={styles.awaitLabel}>
                {isUnlocked
                  ? '🎉 YOUR SURPRISE IS UNLOCKED!'
                  : '✨ WAITING FOR YOU AT MIDNIGHT'}
              </Text>
              <View style={styles.previewRow}>
                {SURPRISE_PREVIEWS.map((item) => (
                  <View key={item.label} style={styles.previewChip}>
                    <Text style={styles.previewEmoji}>{item.emoji}</Text>
                    <Text style={styles.previewText}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>
          </View>

          {/* Status Message Note */}
          <Text style={styles.lockHintNote}>
            {isUnlocked
              ? 'Happy Birthday! Tap below to begin your celebration journey 💖'
              : 'Locked until 12:00 AM on 24 April 2027 — come back when the clock hits zero! ⏳'}
          </Text>

          {/* Prominent Action Button: Open Birthday Surprise (Locked until midnight) */}
          <Animated.View
            style={[
              styles.actionButtonContainer,
              {
                width: containerMaxWidth,
                transform: [{ scale: isUnlocked ? btnScale : 1 }],
              },
            ]}>
            <TouchableOpacity
              activeOpacity={isUnlocked ? 0.88 : 1}
              disabled={!isUnlocked}
              onPress={handleOpenSurprisePress}
              style={[
                styles.actionButton,
                !isUnlocked && styles.actionButtonLocked,
              ]}>
              <LinearGradient
                colors={
                  isUnlocked
                    ? ['#E59E8F', '#D88474', '#C96F5E']
                    : ['#EDE1DC', '#E1CFC8', '#D7C0B8']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.actionButtonGradient}>
                {isUnlocked ? (
                  <Text style={styles.actionButtonEmoji}>🎈</Text>
                ) : (
                  <Feather name="lock" size={16} color="#6D463D" />
                )}
                <Text
                  style={[
                    styles.actionButtonText,
                    !isUnlocked && styles.actionButtonTextLocked,
                  ]}>
                  {isUnlocked
                    ? 'Open Birthday Surprise Now! ✨'
                    : 'Unlocks 24 April • 12:00 AM'}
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
    paddingBottom: 4,
    zIndex: 10,
  },
  headerSpacer: {
    width: 38,
  },
  headerTitlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.84)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0D5CC',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    gap: 7,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#D87A68',
  },
  headerTitleText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#3B1E17',
    letterSpacing: 0.2,
  },
  nextIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderWidth: 1,
    borderColor: '#E8DCD0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    alignItems: 'center',
  },
  heroIconWrapper: {
    marginTop: 4,
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroHaloRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#FAD4C8',
  },
  heroIconBackground: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroCenterEmoji: {
    fontSize: 42,
    position: 'absolute',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 14,
  },
  sisterBadge: {
    backgroundColor: '#FFF0D4',
    paddingHorizontal: 13,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFD54F',
    marginBottom: 7,
  },
  sisterBadgeText: {
    fontSize: 10,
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
    fontSize: 25,
    fontWeight: '800',
    color: '#261C18',
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  subHeading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#734C3F',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  countdownCard: {
    borderRadius: 24,
    shadowColor: '#5C2D23',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 14,
  },
  countdownCardInner: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#F0D3C8',
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF2EC',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0CFC3',
    marginBottom: 14,
    gap: 6,
  },
  datePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6E3226',
    letterSpacing: 0.2,
  },
  countdownGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerTile: {
    height: 82,
    borderRadius: 15,
    shadowColor: '#5C2D23',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.11,
    shadowRadius: 6,
    elevation: 3,
  },
  timerTileGradient: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 1.2,
    borderColor: '#EBC0B5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  secondsTileBorder: {
    borderColor: '#DA7F6D',
    borderWidth: 1.5,
  },
  tileCenterCrease: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: 'rgba(205, 145, 132, 0.16)',
  },
  timerNumber: {
    fontFamily: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
    fontSize: 25,
    fontWeight: '800',
    color: '#261C18',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  secondsNumber: {
    color: '#B73E28',
  },
  timerUnit: {
    fontSize: 9,
    fontWeight: '800',
    color: '#8D5B4D',
    letterSpacing: 0.7,
    marginTop: 4,
  },
  secondsUnit: {
    color: '#A8412E',
  },
  colonWrapper: {
    width: 10,
    height: 24,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: 12,
  },
  colonDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CE8E80',
  },
  cardDivider: {
    width: '88%',
    height: 1,
    backgroundColor: '#F2DFD7',
    marginTop: 16,
    marginBottom: 12,
  },
  awaitLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9B5F50',
    letterSpacing: 0.9,
    marginBottom: 9,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 6,
  },
  previewChip: {
    flex: 1,
    backgroundColor: '#FFF9F5',
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3DFD7',
  },
  previewEmoji: {
    fontSize: 15,
    marginBottom: 2,
  },
  previewText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5E392F',
  },
  lockHintNote: {
    fontSize: 12,
    fontWeight: '600',
    color: '#764F43',
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 14,
    marginBottom: 14,
    maxWidth: 340,
  },
  actionButtonContainer: {
    alignSelf: 'center',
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
  actionButtonLocked: {
    shadowColor: '#5C443E',
    shadowOpacity: 0.12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#CFB9B0',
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
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.25,
  },
  actionButtonTextLocked: {
    color: '#5F3D35',
  },
});
