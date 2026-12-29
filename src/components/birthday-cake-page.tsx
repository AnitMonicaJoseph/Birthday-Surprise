import React, { useState } from 'react';
import {
  Dimensions,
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

import { BirthdayCake } from './birthday-cake';
import { ConfettiShower } from './confetti-shower';
import { playSuccessChimeSound, playTouchTapSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface BirthdayCakePageProps {
  onBack?: () => void;
  onRestart?: () => void;
}

export const BirthdayCakePage: React.FC<BirthdayCakePageProps> = ({
  onBack,
  onRestart,
}) => {
  const [candlesBlown, setCandlesBlown] = useState(false);

  const handleBlowCandles = () => {
    playSuccessChimeSound();
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate([0, 40, 30, 40, 30, 50]);
      } catch {
        // Ignore
      }
    }
    setCandlesBlown(true);
  };

  const handleRelight = () => {
    playTouchTapSound();
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(20);
      } catch {
        // Ignore
      }
    }
    setCandlesBlown(false);
  };

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      {/* Celebratory Confetti Shower */}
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

          <Text style={styles.headerTitle}></Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Main Title & Invitation to make a wish */}
          <View style={styles.titleSection}>
            <Text style={styles.bigHeadline}>
              Happy Birthday! 🎉
            </Text>
            <Text style={styles.subHeadline}>
              {!candlesBlown
                ? 'Make a wish in your heart and tap the cake to blow out your candles! ✨'
                : '✨ Your birthday wish has been made! ✨'}
            </Text>
          </View>

          {/* Interactive Birthday Cake */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={candlesBlown ? handleRelight : handleBlowCandles}
            style={styles.cakeWrapper}>
            <BirthdayCake size={Math.min(SCREEN_WIDTH * 0.72, 260)} />

            {/* Tap indicator badge */}
            <View style={styles.blowActionPill}>
              <Text style={styles.blowActionText}>
                {!candlesBlown
                  ? '🎂 Tap Cake to Blow Candles! 💨'
                  : '🕯️ Tap to Relight Candles ✨'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Wish Granted Celebration Banner */}
          {candlesBlown && (
            <View style={styles.wishCelebrationBanner}>
              <Text style={styles.wishBannerTitle}>
                🌟 Wish Made Successfully! 🌟
              </Text>
              <Text style={styles.wishBannerSub}>
                May every dream in your precious heart come true this year!
              </Text>
            </View>
          )}

          {/* Heartfelt Birthday Message Card */}
          <View style={styles.messageCard}>
            <View style={styles.messageHeaderRow}>
              <Text style={styles.messageHeartIcon}>💖</Text>
              <Text style={styles.messageTitle}>Forever My Favourite Girl</Text>
              <Text style={styles.messageHeartIcon}>💖</Text>
            </View>

            <Text style={styles.messageBody}>
              To the sweetest, smartest, and most wonderful little sister in the
              universe:
            </Text>

            <Text style={styles.messageBody}>
              Thank you for filling my world with so much laughter, warmth, and
              unforgettable memories. Watching you grow is the biggest joy of my
              life.
            </Text>

            <Text style={styles.messageHighlight}>
              I hope this new year brings you boundless happiness, endless
              giggles, delicious coffee, and dreams that soar higher than the
              clouds! 🌸
            </Text>

            <View style={styles.signatureRow}>
              <Text style={styles.signatureText}>
                Always in your corner with all my love ❤️
              </Text>
            </View>
          </View>

          {/* Action Buttons: Relight & Replay */}
          <View style={styles.buttonActionRow}>
            {onRestart && (
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={onRestart}
                style={styles.replayButton}>
                <Text style={styles.replayButtonText}>
                  🎈 Play Surprise Again 🔄
                </Text>
              </TouchableOpacity>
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
    fontSize: 18.5,
    fontWeight: '800',
    color: '#261C18',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  bigHeadline: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1C120E',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subHeadline: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6E483B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 12,
  },
  cakeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    position: 'relative',
  },
  blowActionPill: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8A598',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  blowActionText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#8D243B',
  },
  wishCelebrationBanner: {
    backgroundColor: '#FFE8EC',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#F8BBD0',
    marginVertical: 10,
    width: '100%',
    maxWidth: 340,
  },
  wishBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#C2185B',
    marginBottom: 2,
  },
  wishBannerSub: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#5C382F',
    textAlign: 'center',
  },
  messageCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#EFE2D4',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  messageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  messageHeartIcon: {
    fontSize: 16,
  },
  messageTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#7B1F34',
    letterSpacing: -0.2,
  },
  messageBody: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 13,
    lineHeight: 19,
    color: '#3B241E',
    textAlign: 'center',
    marginBottom: 8,
  },
  messageHighlight: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 13.5,
    fontWeight: '700',
    color: '#8D1B3D',
    textAlign: 'center',
    lineHeight: 19,
    marginVertical: 4,
  },
  signatureRow: {
    marginTop: 8,
    alignItems: 'center',
  },
  signatureText: {
    fontSize: 12.5,
    fontStyle: 'italic',
    fontWeight: '700',
    color: '#C2185B',
  },
  buttonActionRow: {
    marginTop: 10,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  replayButton: {
    backgroundColor: '#C56D5B',
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#F3BBB0',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  replayButtonText: {
    fontSize: 13.5,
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
