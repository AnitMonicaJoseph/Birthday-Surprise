import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { BirthdayWish } from '@/types/birthday';

interface WishModalProps {
  wish: BirthdayWish | null;
  visible: boolean;
  onClose: () => void;
  poppedCount: number;
  totalCount: number;
}

export const WishModal: React.FC<WishModalProps> = ({
  wish,
  visible,
  onClose,
  poppedCount,
  totalCount,
}) => {
  const [scaleAnim] = useState(() => new Animated.Value(0.7));
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [bounceHeart] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.7);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(bounceHeart, {
            toValue: 1.2,
            duration: 450,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(bounceHeart, {
            toValue: 1,
            duration: 450,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [visible, scaleAnim, opacityAnim, bounceHeart]);

  if (!wish) return null;

  const isSpecial = wish.isSpecial;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Semi-transparent pastel backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]} />

        {/* Modal Card */}
        <Animated.View
          style={[
            styles.cardContainer,
            isSpecial ? styles.specialCardBorder : styles.normalCardBorder,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}>
          {/* Top Decorative Floating Hearts & Stars */}
          <View style={styles.topIconWrapper}>
            <Animated.View
              style={[
                styles.emojiCircle,
                {
                  backgroundColor: isSpecial ? '#FFF9C4' : '#FFF0F5',
                  transform: [{ scale: bounceHeart }],
                },
              ]}>
              <Text style={styles.emojiText}>{wish.emoji}</Text>
            </Animated.View>
          </View>

          {/* Badge */}
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isSpecial ? '#FFE082' : '#FCE4EC',
              },
            ]}>
            <Text
              style={[
                styles.badgeText,
                { color: isSpecial ? '#C25E00' : '#AD1457' },
              ]}>
              {isSpecial
                ? '⭐ Special Birthday Surprise ⭐'
                : `🎈 Surprise Wish #${poppedCount} of ${totalCount}`}
            </Text>
          </View>

          {/* Message Content */}
          <View style={styles.messageContent}>
            {isSpecial ? (
              <>
                <Text style={styles.specialTitleText}>{wish.title}</Text>
                <View style={styles.separator} />
                <Text style={styles.specialSubMessageText}>{wish.subMessage}</Text>
              </>
            ) : (
              <Text style={styles.normalMessageText}>{wish.message}</Text>
            )}
          </View>

          {/* Cute Confetti Decorative Scatter inside card */}
          <View pointerEvents="none" style={styles.cardConfettiContainer}>
            <Svg width="100%" height={50} viewBox="0 0 260 50">
              <Circle cx="20" cy="15" r="3" fill="#FF80AB" />
              <Rect x="50" y="8" width="5" height="5" rx="1" fill="#FFD54F" transform="rotate(30, 50, 8)" />
              <Circle cx="85" cy="30" r="2.5" fill="#80DEEA" />
              <Rect x="180" y="25" width="5" height="5" rx="1" fill="#BA68C8" transform="rotate(-25, 180, 25)" />
              <Circle cx="230" cy="12" r="3.5" fill="#FF8A80" />
              <Path d="M 210 35 Q 214 38, 212 44" stroke="#4DB6AC" strokeWidth="2" fill="none" />
            </Svg>
          </View>

          {/* Action Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onClose}
            style={[
              styles.actionButton,
              {
                backgroundColor: isSpecial ? '#FF6F91' : '#FF85A2',
              },
            ]}>
            <Text style={styles.actionButtonText}>
              {poppedCount === totalCount ? 'See Birthday Finale! 🎂' : 'Keep Popping! 🎈'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(64, 30, 60, 0.45)',
  },
  cardContainer: {
    width: '100%',
    maxWidth: 350,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 36,
    paddingBottom: 24,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#4A154B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 14,
    position: 'relative',
  },
  normalCardBorder: {
    borderWidth: 2.5,
    borderColor: '#FFD1DC',
  },
  specialCardBorder: {
    borderWidth: 3,
    borderColor: '#FFD54F',
    backgroundColor: '#FFFDFA',
  },
  topIconWrapper: {
    position: 'absolute',
    top: -32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  emojiText: {
    fontSize: 32,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  messageContent: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    paddingHorizontal: 6,
  },
  normalMessageText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#372033',
    textAlign: 'center',
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  specialTitleText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#C2185B',
    textAlign: 'center',
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  separator: {
    width: 44,
    height: 3,
    backgroundColor: '#FFD54F',
    borderRadius: 1.5,
    marginVertical: 12,
  },
  specialSubMessageText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4E342E',
    textAlign: 'center',
    lineHeight: 23,
  },
  cardConfettiContainer: {
    width: '100%',
    height: 35,
    marginVertical: 4,
  },
  actionButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6F91',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
