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
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BirthdayCake } from './birthday-cake';
import { ConfettiShower } from './confetti-shower';
import { FloatingDecorations } from './floating-decorations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GrandCelebrationProps {
  onReplay: () => void;
}

export const GrandCelebration: React.FC<GrandCelebrationProps> = ({
  onReplay,
}) => {
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [slideAnim] = useState(() => new Animated.Value(30));
  const [pulseButton] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 750,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseButton, {
          toValue: 1.05,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseButton, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [fadeAnim, slideAnim, pulseButton]);

  return (
    <LinearGradient
      colors={['#FFE6EC', '#F3E5F5', '#E1F5FE', '#FFF9C4']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      <FloatingDecorations />
      <ConfettiShower />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <Animated.View
            style={[
              styles.innerContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}>
            {/* Celebration Badge */}
            <View style={styles.topCelebrationBadge}>
              <Text style={styles.topBadgeText}>🎉 ALL WISHES UNLOCKED! 🎉</Text>
            </View>

            {/* Cake Illustration */}
            <View style={styles.cakeWrapper}>
              <BirthdayCake size={Math.min(SCREEN_WIDTH * 0.65, 230)} />
            </View>

            {/* Main Title Required by Prompt */}
            <Text style={styles.mainBirthdayTitle}>
              Happy Birthday, My Little Star! ❤️
            </Text>

            {/* Sub-message Required by Prompt */}
            <Text style={styles.mainBirthdaySubtitle}>
              You are the brightest little star in my world. I love you endlessly!
            </Text>

            {/* Replay Button */}
            <Animated.View
              style={{ transform: [{ scale: pulseButton }], width: '100%' }}>
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={onReplay}
                style={styles.replayButton}>
                <LinearGradient
                  colors={['#FF6584', '#FF85A2']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.replayGradient}>
                  <Text style={styles.replayButtonText}>
                    🎈 Replay Birthday Surprise ✨
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 999,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: Platform.OS === 'android' ? 24 : 16,
  },
  innerContent: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },
  topCelebrationBadge: {
    backgroundColor: '#FFE082',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#FFCA28',
    shadowColor: '#FFB300',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  topBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#8D4004',
    letterSpacing: 0.5,
  },
  cakeWrapper: {
    marginVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainBirthdayTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#D81B60',
    textAlign: 'center',
    letterSpacing: -0.4,
    marginTop: 4,
    marginBottom: 10,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 8,
  },
  mainBirthdaySubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4E342E',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
    paddingHorizontal: 10,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  replayButton: {
    width: '100%',
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  replayGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replayButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
