import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  PanResponder,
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
  G,
  LinearGradient as SvgLinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';
import { playSuccessChimeSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Scratch Card Dimensions (matching uploaded screenshot ratio)
const CARD_WIDTH = Math.min(SCREEN_WIDTH * 0.84, 330);
const CARD_HEIGHT = Math.min(SCREEN_HEIGHT * 0.66, 490);

// Virtual probe grid to track scratch percentage (8 cols x 12 rows = 96 sample points)
const PROBE_COLS = 8;
const PROBE_ROWS = 12;
const TOTAL_PROBES = PROBE_COLS * PROBE_ROWS;

interface ScratchCardPageProps {
  onBack?: () => void;
  onNext?: () => void;
  onAutoAdvance?: () => void;
}

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
}

export const ScratchCardPage: React.FC<ScratchCardPageProps> = ({
  onBack,
  onNext,
  onAutoAdvance,
}) => {
  // Scratch stroke paths: array of completed SVG path 'd' strings
  const [paths, setPaths] = useState<string[]>([]);
  // Active stroke being drawn right now
  const [currentPath, setCurrentPath] = useState<string>('');
  // Individual touch points for taps without drag
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);

  // Probe map to accurately compute scratch progress
  const [, setProbesScratched] = useState<boolean[]>(() =>
    new Array(TOTAL_PROBES).fill(false)
  );
  const [scratchPercent, setScratchPercent] = useState(0);
  const [isFullyRevealed, setIsFullyRevealed] = useState(false);

  // Automatically advance to Games page 5 seconds after the scratch card is fully revealed!
  useEffect(() => {
    if (isFullyRevealed && onAutoAdvance) {
      const timer = setTimeout(() => {
        onAutoAdvance();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isFullyRevealed, onAutoAdvance]);

  // Sparkles around current finger position (GPay style scratch dust)
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);
  const [activeFingerPos, setActiveFingerPos] = useState<{ x: number; y: number } | null>(null);

  // Animations
  const [cardScale] = useState(() => new Animated.Value(0.96));
  const [revealAllAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.spring(cardScale, {
      toValue: 1,
      friction: 6,
      tension: 70,
      useNativeDriver: true,
    }).start();
  }, [cardScale]);

  // Check which probes are uncovered by touch (radius = 32px)
  const updateProbeProgress = useCallback(
    (touchX: number, touchY: number) => {
      if (isFullyRevealed) return;

      const cellW = CARD_WIDTH / PROBE_COLS;
      const cellH = CARD_HEIGHT / PROBE_ROWS;
      const hitRadius = 32;

      setProbesScratched((prev) => {
        let changed = false;
        const next = [...prev];

        for (let r = 0; r < PROBE_ROWS; r++) {
          for (let c = 0; c < PROBE_COLS; c++) {
            const probeX = c * cellW + cellW / 2;
            const probeY = r * cellH + cellH / 2;
            const dist = Math.hypot(touchX - probeX, touchY - probeY);

            const idx = r * PROBE_COLS + c;
            if (dist <= hitRadius && !next[idx]) {
              next[idx] = true;
              changed = true;
            }
          }
        }

        if (changed) {
          const scratchedCount = next.filter(Boolean).length;
          const pct = Math.round((scratchedCount / TOTAL_PROBES) * 100);
          setScratchPercent(pct);

          // Google Pay threshold: once ~35% scratched, smoothly pop the rest with celebration!
          if (pct >= 35 && !isFullyRevealed) {
            setIsFullyRevealed(true);
            playSuccessChimeSound();
            if (Platform.OS !== 'web') {
              try {
                Vibration.vibrate([0, 30, 20, 30]);
              } catch {
                // Ignore
              }
            }
            Animated.parallel([
              Animated.timing(revealAllAnim, {
                toValue: 0,
                duration: 500,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.spring(cardScale, {
                toValue: 1.02,
                friction: 5,
                useNativeDriver: true,
              }),
            ]).start(() => {
              Animated.spring(cardScale, {
                toValue: 1,
                friction: 6,
                useNativeDriver: true,
              }).start();
            });
          }
        }

        return changed ? next : prev;
      });
    },
    [cardScale, isFullyRevealed, revealAllAnim]
  );

  // Generate GPay-like scratch particles/dust at finger touch
  const spawnSparklesAt = useCallback((x: number, y: number) => {
    const newSparkles: SparkleParticle[] = Array.from({ length: 4 }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
      size: Math.random() * 8 + 6,
      opacity: 0.9,
    }));
    setSparkles(newSparkles);
  }, []);

  // Gesture Handlers (Pure state driven, 0 refs)
  const handleTouchStart = useCallback(
    (x: number, y: number) => {
      if (isFullyRevealed) return;
      setCurrentPath(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
      setActiveFingerPos({ x, y });
      setPoints((prev) => [...prev.slice(-30), { x, y }]);
      updateProbeProgress(x, y);
      spawnSparklesAt(x, y);

      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate(8);
        } catch {
          // Ignore
        }
      }
    },
    [isFullyRevealed, spawnSparklesAt, updateProbeProgress]
  );

  const handleTouchMove = useCallback(
    (x: number, y: number) => {
      if (isFullyRevealed) return;

      setCurrentPath((prev) => `${prev} L ${x.toFixed(1)} ${y.toFixed(1)}`);
      setActiveFingerPos({ x, y });
      updateProbeProgress(x, y);
      spawnSparklesAt(x, y);

      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate(6);
        } catch {
          // Ignore
        }
      }
    },
    [isFullyRevealed, spawnSparklesAt, updateProbeProgress]
  );

  const handleTouchEnd = useCallback(() => {
    setActiveFingerPos(null);
    setSparkles([]);
    setCurrentPath((prev) => {
      if (prev) {
        setPaths((p) => [...p, prev]);
      }
      return '';
    });
  }, []);

  // PanResponder to track continuous finger dragging
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          handleTouchStart(locationX, locationY);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          handleTouchMove(locationX, locationY);
        },
        onPanResponderRelease: handleTouchEnd,
        onPanResponderTerminate: handleTouchEnd,
      }),
    [handleTouchStart, handleTouchMove, handleTouchEnd]
  );

  // Center call-to-action on foil fades as scratching begins
  const hintOpacity = Math.max(0, 1 - scratchPercent / 12);

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      <ConfettiShower />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          {onBack ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBack}
              style={styles.backButton}>
              <Feather name="arrow-left" size={24} color="#261C18" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}

          <Text style={styles.headerTitle}>Scratch & Win Card</Text>

          {onNext ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onNext}
              style={styles.backButton}>
              <Feather name="arrow-right" size={24} color="#261C18" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        {/* Main Stage with Scratch Card */}
        <View style={styles.cardStageArea}>
          <Animated.View
            style={[
              styles.cardOuterFrame,
              {
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                transform: [{ scale: cardScale }],
              },
            ]}>
            {/* 1. UNDERNEATH: THE HEARTFELT LETTER FOR LITTLE SISTER */}
            <View style={styles.letterContentWrapper}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.letterScrollView}>
                {/* Decorative Header */}
                <View style={styles.letterHeaderIconRow}>
                  <Text style={styles.letterHeaderSparkle}>✨</Text>
                  <Text style={styles.letterHeaderHeart}>💌</Text>
                  <Text style={styles.letterHeaderSparkle}>✨</Text>
                </View>

                {/* Letter Salutation */}
                <Text style={styles.letterSalutation}>
                  To My Dearest Little Sister,
                </Text>

                {/* Golden Divider */}
                <View style={styles.letterDivider} />

                {/* Letter Body Paragraphs */}
                <Text style={styles.letterBodyText}>
                  
                  Happy Birthday, my sweet little sunshine! 🌸
                </Text>

                <Text style={styles.letterBodyText}>
                  From the day you came into my world, you filled our home with
                  endless giggles, adorable mischief, and unconditional warmth.
                </Text>

                <Text style={styles.letterBodyText}>
                  Watching you grow into such an inspiring, kind-hearted, and
                  beautiful girl is one of the greatest blessings of my life.
                </Text>

                <Text style={styles.letterBodyText}>
                  No matter how tall you grow or where your dreams take you,
                  remember that your sister will always have your back,
                  cheering you on through every milestone.
                </Text>

                <View style={styles.letterHighlightBox}>
                  <Text style={styles.letterHighlightText}>
                    Keep shining bright, keep smiling your sweetest smile, and never
                    ever lose your precious spark! ⭐
                  </Text>
                </View>

                {/* Signature Block */}
                <View style={styles.signatureBlock}>
                  <Text style={styles.signatureClosing}>Forever & always,</Text>
                  <Text style={styles.signatureName}>With All My Love ❤️</Text>
                  <Text style={styles.signatureSub}>
                    Your Biggest Cheerleader 🧸
                  </Text>
                </View>
              </ScrollView>
            </View>

            {/* 2. OVERLAY: METALLIC ROSE-GOLD FOIL WITH GPAY FLUID SCRATCH MASK */}
            {!isFullyRevealed && (
              <Animated.View
                style={[
                  styles.scratchOverlayContainer,
                  { opacity: revealAllAnim },
                ]}
                {...panResponder.panHandlers}>
                <Svg
                  width={CARD_WIDTH}
                  height={CARD_HEIGHT}
                  pointerEvents="none"
                  style={StyleSheet.absoluteFill}>
                  <Defs>
                    {/* Scratch Mask: White = foil visible, Black = erased to show letter! */}
                    <Mask id="gpayScratchMask">
                      {/* Base full card in solid white (visible foil) */}
                      <Rect
                        x="0"
                        y="0"
                        width={CARD_WIDTH}
                        height={CARD_HEIGHT}
                        fill="#FFFFFF"
                      />

                      {/* Continuous fluid curved brush strokes drawn in black */}
                      {paths.map(
                        (d, idx) =>
                          d ? (
                            <Path
                              key={`p-${idx}`}
                              d={d}
                              stroke="#000000"
                              strokeWidth={48}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              fill="none"
                            />
                          ) : null
                      )}

                      {/* Active stroke being drawn */}
                      {currentPath ? (
                        <Path
                          d={currentPath}
                          stroke="#000000"
                          strokeWidth={48}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      ) : null}

                      {/* Tap points drawn as black circles */}
                      {points.map((pt, idx) => (
                        <Circle
                          key={`pt-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={24}
                          fill="#000000"
                        />
                      ))}
                    </Mask>

                    {/* Rose Gold Metallic Foil Gradient */}
                    <SvgLinearGradient
                      id="roseGoldFoilGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%">
                      <Stop offset="0%" stopColor="#E5AA9C" />
                      <Stop offset="25%" stopColor="#D89182" />
                      <Stop offset="50%" stopColor="#EBB0A2" />
                      <Stop offset="75%" stopColor="#C47565" />
                      <Stop offset="100%" stopColor="#DB9385" />
                    </SvgLinearGradient>

                    {/* Soft Metallic Diagonal Light Sheen */}
                    <SvgLinearGradient
                      id="roseGoldSheen"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="50%">
                      <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
                      <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.05" />
                      <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.28" />
                    </SvgLinearGradient>
                  </Defs>

                  {/* Masked Rose Gold Layer: scratches cut right through it! */}
                  <G mask="url(#gpayScratchMask)">
                    {/* Metallic Rose Gold Base */}
                    <Rect
                      width={CARD_WIDTH}
                      height={CARD_HEIGHT}
                      fill="url(#roseGoldFoilGrad)"
                    />
                    {/* Diagonal Light Sheen */}
                    <Rect
                      width={CARD_WIDTH}
                      height={CARD_HEIGHT}
                      fill="url(#roseGoldSheen)"
                    />

                    {/* Delicate Stardust Sprinkles on Metallic Foil */}
                    <Circle cx={42} cy={50} r={2.5} fill="#FFFFFF" opacity={0.65} />
                    <Circle cx={CARD_WIDTH - 42} cy={75} r={3} fill="#FFFFFF" opacity={0.7} />
                    <Circle cx={70} cy={CARD_HEIGHT - 65} r={2} fill="#FFFFFF" opacity={0.65} />
                    <Circle
                      cx={CARD_WIDTH - 60}
                      cy={CARD_HEIGHT - 100}
                      r={2.5}
                      fill="#FFFFFF"
                      opacity={0.7}
                    />
                  </G>
                </Svg>

                {/* Center Call-to-action on foil (gently fades as scratching starts) */}
                {hintOpacity > 0 && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.scratchHintCenter,
                      { opacity: hintOpacity },
                    ]}>
                    <Text style={styles.scratchCoinIcon}>🪙</Text>
                    <Text style={styles.scratchHintTitle}>
                      Scratch with Finger!
                    </Text>
                    <Text style={styles.scratchHintSub}>
                      Rub here to reveal your secret letter ✨
                    </Text>
                  </View>
                )}

                {/* GPay style scratch dust / sparkle flakes around active finger */}
                {activeFingerPos && (
                  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                    {/* Active finger glowing point */}
                    <View
                      style={[
                        styles.touchSparklePoint,
                        {
                          left: activeFingerPos.x - 18,
                          top: activeFingerPos.y - 18,
                        },
                      ]}>
                      <Text style={styles.sparkleEmoji}>✨</Text>
                    </View>

                    {/* Fluttering gold/white scratch dust */}
                    {sparkles.map((sp) => (
                      <View
                        key={sp.id}
                        style={[
                          styles.scratchDustParticle,
                          {
                            left: sp.x,
                            top: sp.y,
                            width: sp.size,
                            height: sp.size,
                            borderRadius: sp.size / 2,
                            opacity: sp.opacity,
                          },
                        ]}
                      />
                    ))}
                  </View>
                )}
              </Animated.View>
            )}
          </Animated.View>

          {/* Quick Progress Badge or Auto-reveal Button */}
          <View style={styles.footerControls}>
            {!isFullyRevealed ? (
              <View style={styles.progressRow}>
                {/* GPay style slim progress bar */}
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${Math.min(100, scratchPercent * 2.8)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressPercentText}>
                  {scratchPercent}% Scratched
                </Text>
              </View>
            ) : (
              <View style={styles.revealedSection}>
                <View style={styles.revealedBanner}>
                  <Text style={styles.revealedBannerText}>
                    🎉 Secret Sister Letter Unlocked! ❤️
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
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
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 4,
  },
  backButton: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerSpacer: {
    width: 38,
  },
  headerTitle: {
    fontSize: 18.5,
    fontWeight: '800',
    color: '#261C18',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  cardStageArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  cardOuterFrame: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#3E241E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
    borderWidth: 1.5,
    borderColor: '#EFE2D4',
    position: 'relative',
  },
  letterContentWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFDF9',
  },
  letterScrollView: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 26,
    alignItems: 'center',
  },
  letterHeaderIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  letterHeaderSparkle: {
    fontSize: 16,
  },
  letterHeaderHeart: {
    fontSize: 28,
  },
  letterSalutation: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 18.5,
    fontWeight: '700',
    color: '#7B1F34',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  letterDivider: {
    width: 44,
    height: 2,
    backgroundColor: '#E8A598',
    borderRadius: 1,
    marginVertical: 12,
  },
  letterBodyText: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 13.5,
    lineHeight: 20,
    color: '#3B241E',
    textAlign: 'center',
    marginBottom: 10,
  },
  letterHighlightBox: {
    backgroundColor: '#FFF2EE',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#F5CEBE',
  },
  letterHighlightText: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 20,
    color: '#8D1B3D',
    textAlign: 'center',
  },
  signatureBlock: {
    marginTop: 12,
    alignItems: 'center',
  },
  signatureClosing: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 12.5,
    fontStyle: 'italic',
    color: '#6E483B',
  },
  signatureName: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 16,
    fontWeight: '800',
    color: '#C2185B',
    marginTop: 2,
  },
  signatureSub: {
    fontSize: 12,
    color: '#8D6E63',
    fontWeight: '600',
    marginTop: 2,
  },
  scratchOverlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  scratchHintCenter: {
    position: 'absolute',
    top: '38%',
    left: 24,
    right: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  scratchCoinIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  scratchHintTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  scratchHintSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFF2EE',
    marginTop: 3,
    textAlign: 'center',
  },
  touchSparklePoint: {
    position: 'absolute',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkleEmoji: {
    fontSize: 22,
  },
  scratchDustParticle: {
    position: 'absolute',
    backgroundColor: '#FFE57F',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  footerControls: {
    marginTop: 12,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
  },
  progressBarTrack: {
    width: 80,
    height: 6,
    backgroundColor: '#EADCCE',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#B74158',
    borderRadius: 3,
  },
  progressPercentText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#8D4004',
  },
  revealedSection: {
    alignItems: 'center',
    gap: 8,
  },
  revealedBanner: {
    backgroundColor: '#FFE082',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFCA28',
  },
  revealedBannerText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6D2B00',
  },
  nextGameButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E29A8C',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  nextGameButtonText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#8D243B',
  },
  bottomPagination: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    paddingHorizontal: 20,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 320,
  },
  chevronBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderWidth: 1,
    borderColor: '#E8DCD0',
  },
  chevronSpacer: {
    width: 38,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  activeDot: {
    width: 6.5,
    height: 6.5,
    borderRadius: 3.25,
    backgroundColor: '#261C18',
  },
  inactiveDot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 2.75,
    backgroundColor: '#D6C8B8',
  },
});
