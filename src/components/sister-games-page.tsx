import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { Image, ImageProps } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, {
  Circle,
  G,
  Path,
  Polygon,
  Text as SvgText,
} from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';
import { playSuccessChimeSound, playTouchTapSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Responsive sizing
const WHEEL_SIZE = Math.min(SCREEN_WIDTH * 0.62, 230);
const WHEEL_RADIUS = WHEEL_SIZE / 2;

// 7 Fun Sister Perks on the Wheel
const WHEEL_SECTORS = [
  { label: 'Movie Night 🎬', color: '#D1C4E9', textColor: '#311B92' },
  { label: 'Ice Cream 🍦', color: '#FFCDD2', textColor: '#B71C1C' },
  { label: 'No Chores 🧹', color: '#C8E6C9', textColor: '#1B5E20' },
  { label: 'Shopping 🛍️', color: '#B3E5FC', textColor: '#01579B' },
  { label: 'Coffee Date ☕', color: '#FFE082', textColor: '#E65100' },
  { label: 'Big Hug 🤗', color: '#F8BBD0', textColor: '#880E4F' },
  { label: 'Secret Wish ✨', color: '#B2DFDB', textColor: '#004D40' },
];

const NUM_SECTORS = WHEEL_SECTORS.length;
const SECTOR_ANGLE = (2 * Math.PI) / NUM_SECTORS;

// 3 Memory Pairs for the 6 Cards Grid (Matching reference screenshot)
interface MemoryCardItem {
  uid: string;
  pairId: string;
  imageSource: ImageProps['source'];
}

const MEMORY_PAIRS: {
  pairId: string;
  imageSource: ImageProps['source'];
}[] = [
  {
    pairId: 'p1',
    imageSource: require('@/assets/images/chapter-1.jpg'),
  },
  {
    pairId: 'p2',
    imageSource: require('@/assets/images/chapter-2.jpg'),
  },
  {
    pairId: 'p3',
    imageSource: require('@/assets/images/chapter-3.jpg'),
  },
];

export interface WheelSpinResult {
  prize: string;
  rotationDeg: number;
}

interface SisterGamesPageProps {
  onBack?: () => void;
  onNext?: () => void;
  onAutoAdvance?: () => void;
  initialWheelResult?: WheelSpinResult | null;
  onWheelSpun?: (result: WheelSpinResult) => void;
}

export const SisterGamesPage: React.FC<SisterGamesPageProps> = ({
  onBack,
  onNext,
  onAutoAdvance,
  initialWheelResult = null,
  onWheelSpun,
}) => {
  // ==========================================
  // 1. SPIN THE SISTER WHEEL LOGIC (1 spin per session)
  // ==========================================
  const [wheelAnim] = useState(
    () => new Animated.Value(initialWheelResult?.rotationDeg ?? 0)
  );
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(!!initialWheelResult);
  const [wonPrize, setWonPrize] = useState<string | null>(
    initialWheelResult?.prize ?? null
  );

  const handleSpinWheel = () => {
    if (isSpinning || hasSpun) return;
    setHasSpun(true);
    setIsSpinning(true);
    setWonPrize(null);

    playTouchTapSound();
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(30);
      } catch {
        // Ignore
      }
    }

    // Spin between 5 and 8 full rotations + random angle
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const randomSector = Math.floor(Math.random() * NUM_SECTORS);
    const targetSectorCenter = randomSector * (360 / NUM_SECTORS) + (360 / NUM_SECTORS) / 2;
    // Pointer is at the top (270 deg / -90 deg)
    const finalAngle = extraSpins * 360 + (360 - targetSectorCenter);

    Animated.timing(wheelAnim, {
      toValue: finalAngle,
      duration: 3800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      const prize = WHEEL_SECTORS[randomSector].label;
      setIsSpinning(false);
      setWonPrize(prize);
      onWheelSpun?.({ prize, rotationDeg: finalAngle % 360 });
      playSuccessChimeSound();

      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate([0, 40, 30, 40]);
        } catch {
          // Ignore
        }
      }
    });
  };

  const wheelRotateInterpolation = wheelAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  // Pre-generate SVG wedge paths for sectors
  const sectorPaths = useMemo(() => {
    return WHEEL_SECTORS.map((sec, i) => {
      const startAngle = i * SECTOR_ANGLE - Math.PI / 2;
      const endAngle = (i + 1) * SECTOR_ANGLE - Math.PI / 2;

      const x1 = WHEEL_RADIUS + WHEEL_RADIUS * Math.cos(startAngle);
      const y1 = WHEEL_RADIUS + WHEEL_RADIUS * Math.sin(startAngle);
      const x2 = WHEEL_RADIUS + WHEEL_RADIUS * Math.cos(endAngle);
      const y2 = WHEEL_RADIUS + WHEEL_RADIUS * Math.sin(endAngle);

      const pathData = `M ${WHEEL_RADIUS} ${WHEEL_RADIUS} L ${x1.toFixed(
        2
      )} ${y1.toFixed(2)} A ${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 0 1 ${x2.toFixed(
        2
      )} ${y2.toFixed(2)} Z`;

      // Text position along middle angle
      const midAngle = (startAngle + endAngle) / 2;
      const textRadius = WHEEL_RADIUS * 0.65;
      const tx = WHEEL_RADIUS + textRadius * Math.cos(midAngle);
      const ty = WHEEL_RADIUS + textRadius * Math.sin(midAngle);
      const textRot = (midAngle * 180) / Math.PI + 90;

      return {
        ...sec,
        pathData,
        tx,
        ty,
        textRot,
      };
    });
  }, []);

  // ==========================================
  // 2. MATCH THE MEMORIES LOGIC (2x3 Grid)
  // ==========================================
  const initialCards: MemoryCardItem[] = useMemo(() => {
    const doubled = [...MEMORY_PAIRS, ...MEMORY_PAIRS].map((item, idx) => ({
      uid: `${item.pairId}-${idx}`,
      pairId: item.pairId,
      imageSource: item.imageSource,
    }));
    // Fixed deterministic shuffle for consistent delightful pairing
    const order = [0, 3, 1, 4, 2, 5];
    return order.map((i) => doubled[i]);
  }, []);

  const [cards] = useState<MemoryCardItem[]>(initialCards);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedUids, setMatchedUids] = useState<string[]>([]);
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [heartAnimTrigger, setHeartAnimTrigger] = useState(0);

  const isAllMatched = matchedUids.length === cards.length;

  // Automatically advance to Cake page 2 seconds after winning the memory game!
  useEffect(() => {
    if (isAllMatched && onAutoAdvance) {
      const timer = setTimeout(() => {
        onAutoAdvance();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isAllMatched, onAutoAdvance]);

  const handleCardPress = useCallback(
    (card: MemoryCardItem) => {
      // Ignore if already flipped or matched or 2 cards currently comparing
      if (
        flippedUids.includes(card.uid) ||
        matchedUids.includes(card.uid) ||
        selectedUids.length >= 2
      ) {
        return;
      }

      playTouchTapSound();
      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate(10);
        } catch {
          // Ignore
        }
      }

      const nextFlipped = [...flippedUids, card.uid];
      const nextSelected = [...selectedUids, card.uid];

      setFlippedUids(nextFlipped);
      setSelectedUids(nextSelected);

      if (nextSelected.length === 2) {
        const firstCard = cards.find((c) => c.uid === nextSelected[0]);
        const secondCard = card;

        if (firstCard && firstCard.pairId === secondCard.pairId) {
          // It's a MATCH!
          playSuccessChimeSound();
          if (Platform.OS !== 'web') {
            try {
              Vibration.vibrate([0, 30, 20, 30]);
            } catch {
              // Ignore
            }
          }
          setMatchedUids((prev) => [...prev, firstCard.uid, secondCard.uid]);
          setSelectedUids([]);
          setHeartAnimTrigger((prev) => prev + 1);
        } else {
          // No match, flip back after brief pause
          setTimeout(() => {
            setFlippedUids((prev) =>
              prev.filter((id) => id !== nextSelected[0] && id !== nextSelected[1])
            );
            setSelectedUids([]);
          }, 900);
        }
      }
    },
    [cards, flippedUids, matchedUids, selectedUids]
  );

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      {/* Confetti Shower active across the screen */}
      <ConfettiShower />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          {onBack ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBack}
              style={styles.backButton}>
              <Feather name="arrow-left" size={22} color="#261C18" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}

          <Text style={styles.headerTitle}>Spin the Sister Wheel</Text>

          {onNext ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onNext}
              style={styles.backButton}>
              <Feather name="arrow-right" size={22} color="#261C18" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* =========================================
              1. TOP CARD: SPIN THE SISTER WHEEL
             ========================================= */}
          <View style={styles.wheelCardContainer}>
            {/* Pointer arrow at the top pointing down */}
            <View style={styles.wheelPointerWrapper}>
              <Svg width={28} height={28} viewBox="0 0 28 28">
                <Polygon points="14,26 3,5 25,5" fill="#E29A8C" stroke="#FFFFFF" strokeWidth="1.5" />
                <Circle cx="14" cy="11" r="3" fill="#FFFFFF" />
              </Svg>
            </View>

            {/* The Rotating Wheel */}
            <View style={styles.wheelOuterBorder}>
              <Animated.View
                style={[
                  styles.wheelRotationWrapper,
                  {
                    transform: [{ rotate: wheelRotateInterpolation }],
                  },
                ]}>
                <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
                  <G>
                    {sectorPaths.map((sec, i) => (
                      <G key={i}>
                        <Path d={sec.pathData} fill={sec.color} stroke="#FFFFFF" strokeWidth="1.5" />
                        <SvgText
                          x={sec.tx}
                          y={sec.ty}
                          fill={sec.textColor}
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                          transform={`rotate(${sec.textRot}, ${sec.tx}, ${sec.ty})`}>
                          {sec.label.split(' ')[0]}
                        </SvgText>
                      </G>
                    ))}
                  </G>
                  {/* Wheel Center White Hub */}
                  <Circle cx={WHEEL_RADIUS} cy={WHEEL_RADIUS} r={16} fill="#FFFFFF" stroke="#E29A8C" strokeWidth="2" />
                  <Circle cx={WHEEL_RADIUS} cy={WHEEL_RADIUS} r={6} fill="#E29A8C" />
                </Svg>
              </Animated.View>
            </View>

            {/* Spin Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={isSpinning || hasSpun}
              onPress={handleSpinWheel}
              style={[
                styles.spinButton,
                (isSpinning || hasSpun) && styles.spinButtonDisabled,
              ]}>
              <Text style={styles.spinButtonText}>
                {isSpinning ? 'SPINNING...' : hasSpun ? 'SPUN!' : 'SPIN!'}
              </Text>
            </TouchableOpacity>

            {/* Winner Toast */}
            {wonPrize && (
              <View style={styles.wonPrizeBanner}>
                <Text style={styles.wonPrizeText}>
                  🎉 You Won: <Text style={styles.wonPrizeHighlight}>{wonPrize}</Text>! 💕
                </Text>
              </View>
            )}
          </View>

          {/* =========================================
              2. BOTTOM SECTION: MATCH THE MEMORIES
             ========================================= */}
          <View style={styles.memorySection}>
            <View style={styles.memoryTitleRow}>
              <Text style={styles.memoryTitleText}>Match the Memories!</Text>
              {isAllMatched && (
                <Text style={styles.allMatchedBadge}>✨ All Matched!</Text>
              )}
            </View>

            {/* 2 Rows x 3 Columns Polaroid Grid */}
            <View style={styles.polaroidGrid}>
              {cards.map((card) => {
                const isFlipped =
                  flippedUids.includes(card.uid) || matchedUids.includes(card.uid);
                const isMatched = matchedUids.includes(card.uid);

                return (
                  <TouchableOpacity
                    key={card.uid}
                    activeOpacity={0.85}
                    onPress={() => handleCardPress(card)}
                    style={[
                      styles.memoryCardWrapper,
                      isMatched && styles.memoryCardMatched,
                    ]}>
                    {isFlipped ? (
                      /* Face Up Polaroid */
                      <View style={styles.polaroidFaceUp}>
                        <Image
                          source={card.imageSource}
                          style={styles.polaroidThumb}
                          contentFit="cover"
                          contentPosition="top"
                          transition={200}
                        />
                      </View>
                    ) : (
                      /* Face Down Back of Card */
                      <View style={styles.polaroidFaceDown}>
                        <LinearGradient
                          colors={['#E5A99B', '#D79284', '#C97A6A']}
                          style={StyleSheet.absoluteFill}
                        />
                        <View style={styles.faceDownInnerFrame}>
                          <Text style={styles.faceDownIcon}>📸</Text>
                          <Text style={styles.faceDownTapHint}>Tap to flip</Text>
                        </View>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Floating Hearts Animation overlay on match */}
            {heartAnimTrigger > 0 && (
              <View pointerEvents="none" style={styles.floatingHeartsArea}>
                <Text style={[styles.floatingHeart, { left: '20%', bottom: 20 }]}>💕</Text>
                <Text style={[styles.floatingHeart, { left: '48%', bottom: 40 }]}>💖</Text>
                <Text style={[styles.floatingHeart, { left: '72%', bottom: 15 }]}>❤️</Text>
                <Text style={[styles.floatingHeart, { left: '35%', bottom: 55 }]}>🌸</Text>
              </View>
            )}

            {/* Final Congratulations banner */}
            {isAllMatched && (
              <View style={styles.allDoneCard}>
                <Text style={styles.allDoneTitle}>
                  🎉 All Memories Matched! 🎉
                </Text>
                <Text style={styles.allDoneSub}>
                  You unlocked all the memories! Head over to the Cake tab 🎂
                </Text>
              </View>
            )}
          </View>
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
    alignItems: 'center',
  },
  headerSpacer: {
    width: 38,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#261C18',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    alignItems: 'center',
  },
  wheelCardContainer: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#F5C6BA',
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3E241E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: '#E8B6A8',
    position: 'relative',
    marginBottom: 16,
  },
  wheelPointerWrapper: {
    position: 'absolute',
    top: 6,
    zIndex: 10,
    alignItems: 'center',
  },
  wheelOuterBorder: {
    width: WHEEL_SIZE + 12,
    height: WHEEL_SIZE + 12,
    borderRadius: (WHEEL_SIZE + 12) / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E29A8C',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 6,
  },
  wheelRotationWrapper: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinButton: {
    marginTop: 14,
    backgroundColor: '#C56D5B',
    paddingHorizontal: 28,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#F3BBB0',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  spinButtonDisabled: {
    opacity: 0.65,
  },
  spinButtonText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  wonPrizeBanner: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8A598',
  },
  wonPrizeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#4A2A20',
  },
  wonPrizeHighlight: {
    color: '#B71C1C',
    fontWeight: '800',
  },
  memorySection: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    position: 'relative',
  },
  memoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  memoryTitleText: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#261C18',
    letterSpacing: -0.2,
  },
  allMatchedBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: '#C2185B',
    backgroundColor: '#FCE4EC',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  polaroidGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  memoryCardWrapper: {
    width: (SCREEN_WIDTH > 360 ? 340 : SCREEN_WIDTH - 40) / 3 - 6,
    height: 116,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#EFE2D4',
  },
  memoryCardMatched: {
    borderColor: '#E91E63',
    borderWidth: 1.5,
  },
  polaroidFaceUp: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 4,
    paddingBottom: 12,
    alignItems: 'center',
  },
  polaroidThumb: {
    flex: 1,
    width: '100%',
    borderRadius: 6,
    backgroundColor: '#F0ECE8',
  },
  polaroidFaceDown: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  faceDownInnerFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceDownIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  faceDownTapHint: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  floatingHeartsArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  floatingHeart: {
    position: 'absolute',
    fontSize: 22,
  },
  allDoneCard: {
    marginTop: 14,
    width: '100%',
    backgroundColor: '#FFF0EA',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3BEB2',
  },
  allDoneTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#8D243B',
    marginBottom: 2,
  },
  allDoneSub: {
    fontSize: 12,
    color: '#5C382F',
    textAlign: 'center',
    marginBottom: 10,
  },
  cakeCtaButton: {
    backgroundColor: '#C56D5B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F3BBB0',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  cakeCtaButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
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
