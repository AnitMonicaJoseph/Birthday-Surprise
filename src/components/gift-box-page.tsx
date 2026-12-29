import React, { useEffect, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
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
  Path,
  Polygon,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';
import { FloatingDecorations } from './floating-decorations';
import { playSuccessChimeSound, playTouchTapSound } from '@/utils/sound-effects';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SUNBURST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

interface GiftBoxPageProps {
  onBack?: () => void;
  onNext?: () => void;
  onAutoAdvance?: () => void;
  couponTitle?: string;
  couponLine1?: string;
  couponLine2?: string;
}

export const GiftBoxPage: React.FC<GiftBoxPageProps> = ({
  onBack,
  onNext,
  onAutoAdvance,
  couponTitle = 'Sister Treat Coupon:',
  couponLine1 = 'Free Coffee &',
  couponLine2 = 'Shopping',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Automatically advance to Scratch Card 2 seconds after the gift box is opened!
  useEffect(() => {
    if (isOpen && onAutoAdvance) {
      const timer = setTimeout(() => {
        onAutoAdvance();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onAutoAdvance]);

  // Animations
  const [lidTranslateY] = useState(() => new Animated.Value(0));
  const [lidRotate] = useState(() => new Animated.Value(0));
  const [couponTranslateY] = useState(() => new Animated.Value(20));
  const [couponScale] = useState(() => new Animated.Value(0.3));
  const [couponOpacity] = useState(() => new Animated.Value(0));
  const [glowAnim] = useState(() => new Animated.Value(0));
  const [sparkleAnim] = useState(() => new Animated.Value(0));
  const [floatLid] = useState(() => new Animated.Value(0));

  // Visual enhancement animations
  const [boxPulseAnim] = useState(() => new Animated.Value(0));
  const [raysRotateAnim] = useState(() => new Animated.Value(0));
  const [promptBounceAnim] = useState(() => new Animated.Value(0));
  const [treatFloatAnim] = useState(() => new Animated.Value(0));

  // Loops for ambient attractive animations
  useEffect(() => {
    // 1. Box Breathing Pulse Loop (makes the box look alive and inviting)
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(boxPulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(boxPulseAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    // 2. Sunburst Golden Rays Continuous Rotation
    const raysLoop = Animated.loop(
      Animated.timing(raysRotateAnim, {
        toValue: 1,
        duration: 16000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    raysLoop.start();

    // 3. Prompt Pill Bounce Loop
    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(promptBounceAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(promptBounceAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    bounceLoop.start();

    // 4. Floating treat stickers loop
    const treatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(treatFloatAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(treatFloatAnim, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    treatLoop.start();

    return () => {
      pulseLoop.stop();
      raysLoop.stop();
      bounceLoop.stop();
      treatLoop.stop();
    };
  }, [boxPulseAnim, promptBounceAnim, raysRotateAnim, treatFloatAnim]);

  // Handle Box Tap to Open / Close
  const handleToggleOpen = () => {
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(35);
      } catch {
        // Safe fallback
      }
    }

    if (!isOpen) {
      // OPEN ANIMATION
      setIsOpen(true);
      playSuccessChimeSound();

      Animated.parallel([
        // 1. Lid lifts up above the box and tilts
        Animated.spring(lidTranslateY, {
          toValue: -185,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.spring(lidRotate, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),

        // 2. Coupon rises right into the middle space between lid and box base
        Animated.sequence([
          Animated.delay(60),
          Animated.parallel([
            Animated.spring(couponTranslateY, {
              toValue: -55, // Centers cleanly in the open space between the lid and box
              friction: 6,
              tension: 65,
              useNativeDriver: true,
            }),
            Animated.spring(couponScale, {
              toValue: 1,
              friction: 5,
              tension: 80,
              useNativeDriver: true,
            }),
            Animated.timing(couponOpacity, {
              toValue: 1,
              duration: 320,
              useNativeDriver: true,
            }),
          ]),
        ]),

        // 3. Glow and sparkles from box interior
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleAnim, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // CLOSE ANIMATION
      playTouchTapSound();
      Animated.parallel([
        Animated.spring(lidTranslateY, {
          toValue: 0,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.spring(lidRotate, {
          toValue: 0,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(couponTranslateY, {
            toValue: 20,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(couponScale, {
            toValue: 0.3,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(couponOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsOpen(false);
      });
    }
  };

  // Gentle float for open lid
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatLid, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatLid, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatLid]);

  const lidFloatingY = floatLid.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  const lidRotationDeg = lidRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-15deg'],
  });

  const boxScaleInterpolation = boxPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.036],
  });

  const raysRotateInterpolation = raysRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const promptBounceInterpolation = promptBounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  const treatFloatY1 = treatFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -9],
  });

  const treatFloatY2 = treatFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 2],
  });

  const boxWidth = Math.min(SCREEN_WIDTH * 0.58, 220);
  const ticketWidth = Math.min(SCREEN_WIDTH * 0.76, 280);

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      {/* Gentle Celebratory Confetti Shower */}
      <ConfettiShower />

      {/* Floating Sparkles, Stars and Hearts in background */}
      <FloatingDecorations />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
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

          {/* Framed top title badge */}
          <View style={styles.topPageTitleContainer}>
            <Text style={styles.topPageTitle}>
              ✨ A Special Treat for My Favourite Girl ✨
            </Text>
          </View>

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

        {/* Main Gift Box Interactive Stage */}
        <View style={styles.stageArea}>
          {/* Floating Treat Sticker Badges around the box */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.floatingTreatBadge,
              styles.treatBadge1,
              { transform: [{ translateY: treatFloatY1 }] },
            ]}>
            <Text style={styles.treatBadgeEmoji}>☕</Text>
            <Text style={styles.treatBadgeText}>Caramel Latte</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.floatingTreatBadge,
              styles.treatBadge2,
              { transform: [{ translateY: treatFloatY2 }] },
            ]}>
            <Text style={styles.treatBadgeEmoji}>🛍️</Text>
            <Text style={styles.treatBadgeText}>Shopping Time</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.floatingTreatBadge,
              styles.treatBadge3,
              { transform: [{ translateY: treatFloatY2 }] },
            ]}>
            <Text style={styles.treatBadgeEmoji}>🍰</Text>
            <Text style={styles.treatBadgeText}>Sweet Treats</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.floatingTreatBadge,
              styles.treatBadge4,
              { transform: [{ translateY: treatFloatY1 }] },
            ]}>
            <Text style={styles.treatBadgeEmoji}>💖</Text>
            <Text style={styles.treatBadgeText}>VIP Princess</Text>
          </Animated.View>

          {/* Golden Radiant Sunburst Rays when opened */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.sunburstContainer,
              {
                opacity: glowAnim,
                transform: [
                  { rotate: raysRotateInterpolation },
                  { scale: couponScale },
                ],
              },
            ]}>
            <Svg width={310} height={310} viewBox="0 0 310 310">
              <Defs>
                <RadialGradient id="sunburstGrad" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#FFF4D0" stopOpacity="0.95" />
                  <Stop offset="45%" stopColor="#FFD54F" stopOpacity="0.55" />
                  <Stop offset="100%" stopColor="#FFA726" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx="155" cy="155" r="140" fill="url(#sunburstGrad)" />
              {SUNBURST_ANGLES.map((angle, i) => (
                <Path
                  key={i}
                  d="M 155 155 L 144 10 L 166 10 Z"
                  fill="#FFE082"
                  opacity={0.38}
                  transform={`rotate(${angle}, 155, 155)`}
                />
              ))}
            </Svg>
          </Animated.View>

          {/* Background Ambient Sparkles */}
          <View pointerEvents="none" style={styles.ambientSparklesContainer}>
            <Animated.View style={{ opacity: sparkleAnim }}>
              <Svg width={SCREEN_WIDTH} height={380} viewBox="0 0 360 380">
                <Circle cx="80" cy="110" r="2.5" fill="#E89B8C" opacity={0.7} />
                <Circle cx="70" cy="190" r="3.5" fill="#F4B2A5" opacity={0.8} />
                <Circle cx="110" cy="80" r="2" fill="#E89B8C" opacity={0.7} />
                <Circle cx="250" cy="90" r="3" fill="#F4B2A5" opacity={0.8} />
                <Circle cx="290" cy="160" r="2" fill="#E89B8C" opacity={0.7} />
                <Circle cx="270" cy="220" r="2.5" fill="#F4B2A5" opacity={0.8} />

                {/* Star Sparkles */}
                <Path
                  d="M 60 140 Q 60 145, 65 145 Q 60 145, 60 150 Q 60 145, 55 145 Q 60 145, 60 140 Z"
                  fill="#E58A7A"
                />
                <Path
                  d="M 300 120 Q 300 126, 306 126 Q 300 126, 300 132 Q 300 126, 294 126 Q 300 126, 300 120 Z"
                  fill="#E58A7A"
                />
                <Path
                  d="M 120 50 Q 120 55, 125 55 Q 120 55, 120 60 Q 120 55, 115 55 Q 120 55, 120 50 Z"
                  fill="#F5AA9C"
                />
              </Svg>
            </Animated.View>
          </View>

          {/* Floating Spiral Rose-Gold Ribbons on sides */}
          <View pointerEvents="none" style={styles.ribbonsContainer}>
            <Svg width={SCREEN_WIDTH} height={380} viewBox="0 0 360 380">
              <Defs>
                <SvgLinearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#FFF2EE" />
                  <Stop offset="45%" stopColor="#E8A99B" />
                  <Stop offset="100%" stopColor="#C97B6B" />
                </SvgLinearGradient>
              </Defs>

              {/* Left Curled Ribbon */}
              <Path
                d="M 35 150 C 50 160, 25 180, 55 195 C 75 205, 30 225, 65 245 C 80 255, 45 270, 75 285"
                stroke="url(#ribbonGrad)"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
              />

              {/* Right Curled Ribbon */}
              <Path
                d="M 335 170 C 315 185, 345 200, 310 220 C 290 232, 335 250, 305 270 C 290 280, 320 295, 295 315"
                stroke="url(#ribbonGrad)"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
              />
            </Svg>
          </View>

          {/* Golden Glow emanating from inside the open box */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.boxInnerGlow,
              {
                opacity: glowAnim,
              },
            ]}
          />

          {/* THE 3D ROSE-GOLD GIFT BOX CONTAINER */}
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={handleToggleOpen}
            style={styles.boxInteractiveContainer}>
            <Animated.View
              style={{
                alignItems: 'center',
                transform: [{ scale: !isOpen ? boxScaleInterpolation : 1 }],
              }}>
              {/* 1. ANIMATED LID (Lifts high above to the top) */}
              <Animated.View
                style={[
                  styles.lidAnimatedWrapper,
                  {
                    transform: [
                      { translateY: lidTranslateY },
                      { translateY: lidFloatingY },
                      { rotate: lidRotationDeg },
                    ],
                  },
                ]}>
                <Svg width={boxWidth + 24} height={105} viewBox="0 0 240 105">
                  <Defs>
                    {/* Rose Gold Lid Top Gradient */}
                    <SvgLinearGradient id="lidTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <Stop offset="0%" stopColor="#FFF2EE" />
                      <Stop offset="35%" stopColor="#F5BEB2" />
                      <Stop offset="80%" stopColor="#D98E7F" />
                      <Stop offset="100%" stopColor="#BF7364" />
                    </SvgLinearGradient>

                    {/* Rose Gold Rim Gradient */}
                    <SvgLinearGradient id="lidRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <Stop offset="0%" stopColor="#F2B7AA" />
                      <Stop offset="100%" stopColor="#A85C4E" />
                    </SvgLinearGradient>

                    {/* Ribbon on Lid */}
                    <SvgLinearGradient id="ribbonLidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                      <Stop offset="50%" stopColor="#FAD3CA" stopOpacity="0.95" />
                      <Stop offset="100%" stopColor="#D98A7A" stopOpacity="0.95" />
                    </SvgLinearGradient>
                  </Defs>

                  {/* Bow on Top of Lid */}
                  <G transform="translate(120, 26)">
                    {/* Left Bow Loop */}
                    <Path
                      d="M 0 0 C -25 -25, -45 -12, -28 5 C -15 12, 0 2, 0 0 Z"
                      fill="url(#lidTopGrad)"
                      stroke="#BA6A5B"
                      strokeWidth="1.2"
                    />
                    {/* Right Bow Loop */}
                    <Path
                      d="M 0 0 C 25 -25, 45 -12, 28 5 C 15 12, 0 2, 0 0 Z"
                      fill="url(#lidTopGrad)"
                      stroke="#BA6A5B"
                      strokeWidth="1.2"
                    />
                    {/* Bow Center Knot */}
                    <Circle cx="0" cy="1" r="5" fill="#FFF2EE" stroke="#A85C4E" strokeWidth="1" />
                  </G>

                  {/* 3D Isometric Top Face of Lid */}
                  <Polygon
                    points="120,24 225,50 120,76 15,50"
                    fill="url(#lidTopGrad)"
                    stroke="#BA6A5B"
                    strokeWidth="1.5"
                  />

                  {/* Ribbon Cross on Lid Top */}
                  <Polygon
                    points="105,28 135,35 135,65 105,58"
                    fill="url(#ribbonLidGrad)"
                    opacity={0.65}
                  />
                  <Polygon
                    points="50,42 190,58 190,68 50,52"
                    fill="url(#ribbonLidGrad)"
                    opacity={0.65}
                  />

                  {/* 3D Left Rim Face of Lid */}
                  <Polygon
                    points="15,50 120,76 120,95 15,69"
                    fill="url(#lidRimGrad)"
                    stroke="#8E4639"
                    strokeWidth="1.2"
                  />

                  {/* 3D Right Rim Face of Lid */}
                  <Polygon
                    points="120,76 225,50 225,69 120,95"
                    fill="#AA5F51"
                    stroke="#7A362B"
                    strokeWidth="1.2"
                  />
                </Svg>
              </Animated.View>

              {/* 2. THE GIFT PAPER / TICKET:
                  Anchored directly inside the box container so it animates
                  into the EXACT OPEN PORTION between the floating lid and box base! */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.ticketWrapper,
                  {
                    width: ticketWidth,
                    opacity: couponOpacity,
                    transform: [
                      { translateY: couponTranslateY },
                      { scale: couponScale },
                    ],
                  },
                ]}>
                <View style={styles.ticketCard}>
                  {/* Left half-circle cutout notch */}
                  <View style={styles.ticketNotchLeft} />

                  {/* Right half-circle cutout notch */}
                  <View style={styles.ticketNotchRight} />

                  {/* Coupon Sentence Content */}
                  <View style={styles.ticketInner}>
                    <Text style={styles.couponHeading}>{couponTitle}</Text>
                    <Text style={styles.couponBodyBold}>{couponLine1}</Text>
                    <Text style={styles.couponBodyBold}>{couponLine2}</Text>
                  </View>
                </View>
              </Animated.View>

              {/* 3. BASE OF 3D GIFT BOX (With Gift Tissue Paper inside rim) */}
              <View style={styles.boxBaseWrapper}>
                <Svg width={boxWidth} height={180} viewBox="0 0 220 180">
                  <Defs>
                    {/* Left Box Face */}
                    <SvgLinearGradient id="boxLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <Stop offset="0%" stopColor="#F5BEB2" />
                      <Stop offset="40%" stopColor="#E29A8C" />
                      <Stop offset="100%" stopColor="#B36556" />
                    </SvgLinearGradient>

                    {/* Right Box Face */}
                    <SvgLinearGradient id="boxRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <Stop offset="0%" stopColor="#D98E7F" />
                      <Stop offset="40%" stopColor="#C47566" />
                      <Stop offset="100%" stopColor="#8C4436" />
                    </SvgLinearGradient>

                    {/* Inner Box Floor Gradient */}
                    <RadialGradient id="innerBoxLight" cx="50%" cy="50%" r="50%">
                      <Stop offset="0%" stopColor="#FFFFFF" />
                      <Stop offset="50%" stopColor="#FFE0D6" />
                      <Stop offset="100%" stopColor="#D48272" />
                    </RadialGradient>
                  </Defs>

                  {/* Soft ground shadow underneath box */}
                  <Polygon
                    points="110,180 205,152 110,126 15,152"
                    fill="#9C6B5E"
                    opacity={0.28}
                  />

                  {/* Open Inside Top Cavity (visible when lid opens) */}
                  <Polygon
                    points="110,14 205,40 110,66 15,40"
                    fill="url(#innerBoxLight)"
                    stroke="#A85C4E"
                    strokeWidth="1"
                  />

                  {/* Ruffled Gift Tissue Paper Lining the Box Opening */}
                  {isOpen && (
                    <Path
                      d="M 22 42 Q 35 28, 50 38 Q 68 25, 85 36 Q 105 24, 120 35 Q 140 24, 160 36 Q 180 26, 198 42 L 180 50 Q 110 65, 35 50 Z"
                      fill="#FDEEE9"
                      stroke="#E5A89B"
                      strokeWidth="1.2"
                    />
                  )}

                  {/* Left 3D Face of Box Base */}
                  <Polygon
                    points="15,40 110,66 110,165 15,138"
                    fill="url(#boxLeftGrad)"
                    stroke="#9E5345"
                    strokeWidth="1.2"
                  />

                  {/* Left Vertical Ribbon */}
                  <Polygon
                    points="55,51 72,56 72,154 55,149"
                    fill="#FFF0EB"
                    opacity={0.5}
                  />

                  {/* Right 3D Face of Box Base */}
                  <Polygon
                    points="110,66 205,40 205,138 110,165"
                    fill="url(#boxRightGrad)"
                    stroke="#7A362B"
                    strokeWidth="1.2"
                  />

                  {/* Right Vertical Ribbon */}
                  <Polygon
                    points="148,56 165,51 165,149 148,154"
                    fill="#FFF0EB"
                    opacity={0.4}
                  />

                  {/* Curling Bottom Ribbon Tails */}
                  <Path
                    d="M 15 130 C -15 140, -10 160, -30 165 C -15 155, 5 150, 15 138 Z"
                    fill="#ECA89B"
                  />
                  <Path
                    d="M 205 130 C 235 140, 230 160, 250 165 C 235 155, 215 150, 205 138 Z"
                    fill="#C67D6F"
                  />
                </Svg>
              </View>
            </Animated.View>
          </TouchableOpacity>

          {/* Bouncing Cute Tap Prompt Pill */}
          <Animated.View
            style={[
              styles.tapPromptPill,
              {
                transform: [{ translateY: promptBounceInterpolation }],
              },
            ]}>
            <Text style={styles.tapPromptEmoji}>{!isOpen ? '👆' : '🎉'}</Text>
            <Text style={styles.tapPromptText}>
              {!isOpen ? 'Tap the magic box to unwrap! 🎁✨' : 'Your Sister Treat is Unlocked! 💕'}
            </Text>
          </Animated.View>
        </View>

        {/* Bottom Section with Framed Love Note Card */}
        <View style={styles.bottomLoveNoteContainer}>
          <View style={styles.bottomLoveNoteCard}>
            <Text style={styles.bottomHeartEmoji}>💖</Text>
            <Text style={styles.bottomMessageText}>
              Because you deserve to be spoiled sometimes! 💕
            </Text>
            <Text style={styles.bottomHeartEmoji}>🌸</Text>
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
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 4,
    zIndex: 10,
  },
  topPageTitleContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0D5CC',
    marginHorizontal: 6,
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  topPageTitle: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 14.5,
    fontWeight: '700',
    color: '#381E17',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerSpacer: {
    width: 36,
  },
  stageArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  // Floating Treat Sticker Badges
  floatingTreatBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F5C6BC',
    shadowColor: '#592E25',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 6,
  },
  treatBadge1: {
    left: 14,
    top: 55,
  },
  treatBadge2: {
    right: 14,
    top: 75,
  },
  treatBadge3: {
    left: 18,
    bottom: 95,
  },
  treatBadge4: {
    right: 18,
    bottom: 110,
  },
  treatBadgeEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  treatBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#632A20',
  },
  // Golden Sunburst Rays
  sunburstContainer: {
    position: 'absolute',
    width: 310,
    height: 310,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  ambientSparklesContainer: {
    position: 'absolute',
    top: 20,
    zIndex: 1,
  },
  ribbonsContainer: {
    position: 'absolute',
    top: 30,
    zIndex: 2,
  },
  boxInnerGlow: {
    position: 'absolute',
    bottom: 180,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFE5DC',
    shadowColor: '#FFB8A8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 30,
    elevation: 15,
    zIndex: 4,
  },
  boxInteractiveContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 8,
  },
  ticketWrapper: {
    position: 'absolute',
    top: 2,
    zIndex: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E29A8C',
    paddingVertical: 14,
    paddingHorizontal: 20,
    position: 'relative',
    shadowColor: '#6B352A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
    alignItems: 'center',
  },
  ticketNotchLeft: {
    position: 'absolute',
    left: -13,
    top: '50%',
    marginTop: -11,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFF4EB',
    borderRightWidth: 2,
    borderRightColor: '#E29A8C',
  },
  ticketNotchRight: {
    position: 'absolute',
    right: -13,
    top: '50%',
    marginTop: -11,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFF4EB',
    borderLeftWidth: 2,
    borderLeftColor: '#E29A8C',
  },
  ticketInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B241E',
    textAlign: 'center',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  couponBodyBold: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1C120E',
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  lidAnimatedWrapper: {
    position: 'absolute',
    top: -46,
    zIndex: 25,
    alignItems: 'center',
  },
  boxBaseWrapper: {
    zIndex: 10,
    alignItems: 'center',
  },
  // Bouncing Cute Tap Prompt Pill
  tapPromptPill: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8ADA1',
    shadowColor: '#451E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    gap: 6,
  },
  tapPromptEmoji: {
    fontSize: 16,
  },
  tapPromptText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#5C2D23',
    letterSpacing: 0.2,
  },
  // Bottom Love Note Card
  bottomLoveNoteContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    zIndex: 10,
  },
  bottomLoveNoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0CEC5',
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    gap: 6,
  },
  bottomHeartEmoji: {
    fontSize: 14,
  },
  bottomMessageText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6E3A2E',
    textAlign: 'center',
    letterSpacing: 0.1,
  },
});
