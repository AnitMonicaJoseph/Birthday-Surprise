import React, { useCallback, useMemo, useState } from 'react';
import {
  Dimensions,
  GestureResponderEvent,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import { BalloonLayoutItem, BirthdayBalloon } from '@/components/birthday-balloon';
import { BirthdayCakePage } from '@/components/birthday-cake-page';
import { BirthdayTabBar } from '@/components/birthday-tab-bar';
import { ChaptersTimeline } from '@/components/chapters-timeline';
import { ConfettiShower } from '@/components/confetti-shower';
import { CountdownPage } from '@/components/countdown-page';
import { FloatingDecorations } from '@/components/floating-decorations';
import { GiftBoxPage } from '@/components/gift-box-page';
import { ScratchCardPage } from '@/components/scratch-card-page';
import { SisterGamesPage, WheelSpinResult } from '@/components/sister-games-page';
import {
  ALL_BALLOON_WISHES,
  BALLOON_WISHES,
  SPECIAL_BALLOON_ID,
  SPECIAL_BALLOON_WISH,
  SURPRISE_UNLOCK_TIMESTAMP,
} from '@/constants/birthday-data';
import { BirthdayWish } from '@/types/birthday';
import { useBackgroundMusic } from '@/hooks/use-background-music';
import { playSuccessChimeSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type AppPage =
  | 'countdown'
  | 'balloons'
  | 'chapters'
  | 'giftbox'
  | 'scratchcard'
  | 'sistergames'
  | 'birthdaycake';

const PAGE_ORDER: AppPage[] = [
  'countdown',
  'balloons',
  'chapters',
  'giftbox',
  'scratchcard',
  'sistergames',
  'birthdaycake',
];

export default function BirthdayBalloonGameScreen() {
  // Track popped state of all 13 balloons
  const [poppedMap, setPoppedMap] = useState<Record<string, boolean>>({});
  // Current screen navigation: countdown -> balloons -> chapters -> giftbox...
  const [currentPage, setCurrentPage] = useState<AppPage>('countdown');
  // Highest unlocked page index (ensures progression order, cannot jump ahead!)
  const [maxUnlockedIndex, setMaxUnlockedIndex] = useState(0);
  // Session reset counter to cleanly unpop all balloons and reset games when playing surprise again
  const [resetCount, setResetCount] = useState(0);
  // Persist single wheel spin result across tab switches during the same surprise session
  const [wheelResult, setWheelResult] = useState<WheelSpinResult | null>(null);
  const { restartMusic } = useBackgroundMusic();

  const navigateToPage = useCallback((page: AppPage) => {
    const targetIdx = PAGE_ORDER.indexOf(page);
    if (targetIdx > 0 && Date.now() < SURPRISE_UNLOCK_TIMESTAMP) {
      return;
    }
    setMaxUnlockedIndex((prev) => Math.max(prev, targetIdx));
    setCurrentPage(page);
  }, []);

  // Handle "Play Surprise Again" from Birthday Cake page
  const handleRestartSurprise = useCallback(() => {
    // 1. Reset all popped balloons so they all stand unpopped and ready to pop again
    setPoppedMap({});
    // 2. Reset wheel spin state so the user gets 1 fresh spin on replay
    setWheelResult(null);
    // 3. Increment reset key so all components re-render in fresh initial states
    setResetCount((prev) => prev + 1);
    // 4. Reset max unlocked tab index back to 0 (countdown page)
    setMaxUnlockedIndex(0);
    // 5. Navigate back to countdown start
    setCurrentPage('countdown');
    // 6. Ensure background song restarts cleanly from the beginning
    restartMusic();
  }, [restartMusic]);

  // Content width and center point for responsive balloon arrangement
  const contentWidth = Math.min(SCREEN_WIDTH, 420);
  const centerX = contentWidth / 2;

  const totalCount = ALL_BALLOON_WISHES.length;
  const poppedCount = Object.keys(poppedMap).filter((id) => poppedMap[id]).length;

  // Responsive layouts for all 13 balloons - each has its own clear touch zone
  const balloonLayouts: BalloonLayoutItem[] = useMemo(() => {
    return [
      // Row 1: Top Tier (3 balloons)
      {
        wish: BALLOON_WISHES[0],
        x: centerX - 146,
        y: 8,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 0.1,
        zIndex: 2,
      },
      {
        wish: BALLOON_WISHES[1],
        x: centerX - 43,
        y: -6,
        width: 88,
        height: 108,
        stringLength: 60,
        floatDelay: 0.4,
        zIndex: 3,
      },
      {
        wish: BALLOON_WISHES[2],
        x: centerX + 60,
        y: 10,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 0.7,
        zIndex: 2,
      },

      // Row 2: Upper-Mid Tier (3 balloons)
      {
        wish: BALLOON_WISHES[3],
        x: centerX - 154,
        y: 102,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 1.0,
        zIndex: 4,
      },
      {
        wish: BALLOON_WISHES[4],
        x: centerX - 76,
        y: 92,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 0.3,
        zIndex: 5,
      },
      {
        wish: BALLOON_WISHES[5],
        x: centerX + 68,
        y: 100,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 1.3,
        zIndex: 4,
      },

      // Row 3: Special Center Balloon (Prominent, radiant) + Flanking Mid Sides
      {
        wish: BALLOON_WISHES[6],
        x: centerX - 156,
        y: 204,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 0.6,
        zIndex: 6,
      },
      {
        wish: SPECIAL_BALLOON_WISH,
        x: centerX - 75,
        y: 172,
        width: 150,
        height: 176,
        stringLength: 70,
        floatDelay: 0.0,
        zIndex: 10,
      },
      {
        wish: BALLOON_WISHES[7],
        x: centerX + 70,
        y: 200,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 1.2,
        zIndex: 6,
      },

      // Row 4: Lower-Mid Tier (2 balloons)
      {
        wish: BALLOON_WISHES[8],
        x: centerX - 142,
        y: 310,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 0.9,
        zIndex: 7,
      },
      {
        wish: BALLOON_WISHES[9],
        x: centerX + 56,
        y: 305,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 1.5,
        zIndex: 7,
      },

      // Row 5: Bottom Tier (2 balloons)
      {
        wish: BALLOON_WISHES[10],
        x: centerX - 72,
        y: 382,
        width: 88,
        height: 108,
        stringLength: 60,
        floatDelay: 0.5,
        zIndex: 8,
      },
      {
        wish: BALLOON_WISHES[11],
        x: centerX + 60,
        y: 392,
        width: 86,
        height: 106,
        stringLength: 60,
        floatDelay: 1.1,
        zIndex: 8,
      },
    ];
  }, [centerX]);

  // Handle balloon tap - instant response on touch
  const handlePop = useCallback(
    (wish: BirthdayWish, _e: GestureResponderEvent) => {
      setPoppedMap((prev) => {
        if (prev[wish.id]) return prev;
        const next = { ...prev, [wish.id]: true };

        const newCount = Object.keys(next).filter((id) => next[id]).length;
        if (newCount === totalCount) {
          // Play distinct celebration success sound!
          playSuccessChimeSound();

          // After popping every balloon, automatically go to the Chapters page!
          setTimeout(() => {
            navigateToPage('chapters');
          }, 1400);
        }

        return next;
      });
    },
    [navigateToPage, totalCount]
  );

  const isSpecialPopped = !!poppedMap[SPECIAL_BALLOON_ID];

  return (
    <View style={styles.appRoot}>
      <View style={styles.activePageContainer}>
        {currentPage === 'countdown' && (
          <CountdownPage
            key={`countdown-${resetCount}`}
            onOpenSurprise={() => navigateToPage('balloons')}
            onNext={() => navigateToPage('balloons')}
          />
        )}

        {currentPage === 'balloons' && (
          <LinearGradient
            colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
            locations={[0, 0.35, 0.7, 1]}
            style={styles.container}>
            {/* Gentle Celebratory Confetti Shower */}
            <ConfettiShower />

            {/* Decorative Floating Twinkling Stars, Hearts & Sparkles */}
            <FloatingDecorations />

            <SafeAreaView style={styles.safeArea}>
              {/* Top Header Section */}
              <View style={styles.headerSection}>
                <View style={styles.topBackToCountdownRow}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setCurrentPage('countdown')}
                    style={styles.backToCountdownBtn}>
                    <Feather name="clock" size={13} color="#7A4537" />
                    <Text style={styles.backToCountdownText}>Timer</Text>
                  </TouchableOpacity>

                  {/* Progress Counter */}
                  <View style={styles.progressCounterBadge}>
                    <Text style={styles.progressCounterText}>
                      🎈 {poppedCount} of {totalCount} Popped
                    </Text>
                  </View>
                </View>

                <Text style={styles.screenTitle}>
                  Balloon Pop Birthday Surprise
                </Text>
                <Text style={styles.instructionText}>
                  Pop every balloon to unlock your Surprises!
                </Text>
              </View>

              {/* Center prompt "Tap to Pop! 🎈" before special balloon is popped */}
              {!isSpecialPopped && (
                <View pointerEvents="none" style={styles.middlePromptContainer}>
                  <Text style={styles.middlePromptText}>Tap to Pop! 🎈</Text>
                </View>
              )}

              {/* Interactive Balloons Canvas Area */}
              <View style={styles.canvasWrapper} pointerEvents="box-none">
                <View
                  style={[styles.canvas, { width: contentWidth }]}
                  pointerEvents="box-none">
                  {/* Balloons: When tapped, sentence stays INSIDE each balloon with popped burst! */}
                  {balloonLayouts.map((layout) => (
                    <BirthdayBalloon
                      key={`${layout.wish.id}-${resetCount}`}
                      layout={layout}
                      isPopped={!!poppedMap[layout.wish.id]}
                      onPop={handlePop}
                    />
                  ))}
                </View>
              </View>

              {/* Bottom Section */}
              <View style={styles.bottomSection}>
                <Text style={styles.bottomHintText}>
                  {!isSpecialPopped
                    ? '⭐ Tap the special center balloon for a royal surprise!'
                    : poppedCount < totalCount
                    ? `Keep popping! ${totalCount - poppedCount} more balloon${totalCount - poppedCount > 1 ? 's' : ''} to unlock chapters! 🎈`
                    : '🎉 All balloons popped! Choose any tab below to explore! 🎉'}
                </Text>
              </View>
            </SafeAreaView>
          </LinearGradient>
        )}

        {currentPage === 'chapters' && (
          <ChaptersTimeline
            key={`chapters-${resetCount}`}
            onBack={() => setCurrentPage('balloons')}
            onAutoAdvance={() => navigateToPage('giftbox')}
          />
        )}

        {currentPage === 'giftbox' && (
          <GiftBoxPage
            key={`giftbox-${resetCount}`}
            onBack={() => setCurrentPage('chapters')}
            onAutoAdvance={() => navigateToPage('scratchcard')}
          />
        )}

        {currentPage === 'scratchcard' && (
          <ScratchCardPage
            key={`scratchcard-${resetCount}`}
            onBack={() => setCurrentPage('giftbox')}
            onAutoAdvance={() => navigateToPage('sistergames')}
          />
        )}

        {currentPage === 'sistergames' && (
          <SisterGamesPage
            key={`sistergames-${resetCount}`}
            onBack={() => setCurrentPage('scratchcard')}
            onAutoAdvance={() => navigateToPage('birthdaycake')}
            initialWheelResult={wheelResult}
            onWheelSpun={setWheelResult}
          />
        )}

        {currentPage === 'birthdaycake' && (
          <BirthdayCakePage
            key={`birthdaycake-${resetCount}`}
            onBack={() => setCurrentPage('sistergames')}
            onRestart={handleRestartSurprise}
          />
        )}
      </View>

      {/* Persistent Bottom Tab Bar with sequential lock */}
      <BirthdayTabBar
        currentPage={currentPage}
        maxUnlockedIndex={maxUnlockedIndex}
        onSelectTab={setCurrentPage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    backgroundColor: '#FFF9F2',
  },
  activePageContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 14 : 8,
    zIndex: 10,
  },
  screenTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.4,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  instructionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#6E4870',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 6,
  },
  topBackToCountdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 350,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  backToCountdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0D5CC',
    gap: 4,
  },
  backToCountdownText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A4537',
  },
  progressCounterBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F5D7C2',
  },
  progressCounterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#8D4004',
    letterSpacing: 0.2,
  },
  middlePromptContainer: {
    position: 'absolute',
    top: '32%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 22,
  },
  middlePromptText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: -0.4,
    textShadowColor: 'rgba(255, 255, 255, 0.9)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 6,
  },
  canvasWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvas: {
    height: Math.min(SCREEN_HEIGHT * 0.68, 530),
    position: 'relative',
  },
  bottomSection: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  bottomHintText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#7B1FA2',
    textAlign: 'center',
  },
});
