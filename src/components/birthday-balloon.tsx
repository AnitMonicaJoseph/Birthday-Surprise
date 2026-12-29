import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { ConfettiBurst } from './confetti-burst';
import { BirthdayWish } from '@/types/birthday';
import { playBalloonPopSound, playTouchTapSound } from '@/utils/sound-effects';

export interface BalloonLayoutItem {
  wish: BirthdayWish;
  x: number;
  y: number;
  width: number;
  height: number;
  stringLength: number;
  floatDelay: number;
  zIndex: number;
}

interface BirthdayBalloonProps {
  layout: BalloonLayoutItem;
  isPopped: boolean;
  onPop: (wish: BirthdayWish, event: GestureResponderEvent) => void;
}

export const BirthdayBalloon: React.FC<BirthdayBalloonProps> = ({
  layout,
  isPopped,
  onPop,
}) => {
  const { wish, x, y, width, height, stringLength, floatDelay, zIndex } = layout;

  const [floatAnim] = useState(() => new Animated.Value(0));
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const [burstKey, setBurstKey] = useState(0);

  // Subtle floating motion
  useEffect(() => {
    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2500 + floatDelay * 500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2700 + floatDelay * 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    float.start();
    return () => float.stop();
  }, [floatAnim, floatDelay]);

  // Instant snap pop on touch - fires immediately at any touched point
  const handleTouchInstant = (e: GestureResponderEvent) => {
    if (isPopped) {
      // Distinct tactile touch sound on already popped balloons
      playTouchTapSound();
      return;
    }

    // Authentic realistic Balloon Pop bursting sound!
    playBalloonPopSound();

    // Instant explosive burst animation
    pulseAnim.setValue(1.2);
    Animated.spring(pulseAnim, {
      toValue: 1,
      friction: 4,
      tension: 180,
      useNativeDriver: true,
    }).start();

    setBurstKey((k) => k + 1);

    // Call onPop immediately
    onPop(wish, e);
  };

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });

  const rotate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-1.2deg', '1.4deg'],
  });

  const isSpecial = wish.isSpecial;
  const radGradId = `rad-${wish.id}`;
  const cx = width / 2;
  const cy = height * 0.46;
  const rx = width * 0.47;
  const ry = height * 0.46;

  const knotY = height * 0.92;
  const knotW = isSpecial ? 13 : 10;
  const knotH = isSpecial ? 10 : 8;

  const stringStartY = knotY + knotH;
  const stringPath = `M ${cx} ${stringStartY} Q ${cx - 9} ${stringStartY + stringLength * 0.3}, ${cx + 7} ${stringStartY + stringLength * 0.65} T ${cx - 3} ${stringStartY + stringLength}`;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.balloonContainer,
        {
          left: x,
          top: y,
          width: width + (isPopped ? 45 : 0),
          height: height + stringLength,
          // Popped balloons drop to zIndex 2 so unpopped balloons always receive touch first!
          zIndex: isPopped ? 2 : isSpecial ? 50 : 20 + zIndex,
          transform: [{ translateY }, { rotate }, { scale: pulseAnim }],
        },
      ]}>
      {/* 1. Visual SVG graphics (String, Balloon body, Glow, Crown) - NO touch interception */}
      <View pointerEvents="none" style={styles.svgWrapper}>
        {/* Glow halo for the special middle balloon */}
        {isSpecial && !isPopped && (
          <View
            style={[
              styles.specialGlowHalo,
              {
                width: width + 14,
                height: height + 14,
                left: cx - (width + 14) / 2,
                top: cy - (height + 14) / 2,
                borderRadius: (width + 14) / 2,
              },
            ]}
          />
        )}

        <Svg
          width={width + (isPopped ? 45 : 0)}
          height={height + stringLength}
          viewBox={`0 0 ${width + (isPopped ? 45 : 0)} ${height + stringLength}`}>
          <Defs>
            <RadialGradient
              id={radGradId}
              cx="35%"
              cy="30%"
              r="68%"
              fx="28%"
              fy="25%">
              <Stop
                offset="0%"
                stopColor={wish.highlightColor || '#FFFFFF'}
                stopOpacity="0.88"
              />
              <Stop offset="30%" stopColor={wish.balloonColor} stopOpacity="0.95" />
              <Stop offset="75%" stopColor={wish.balloonColor} stopOpacity="1" />
              <Stop offset="100%" stopColor={wish.balloonDarkColor} stopOpacity="1" />
            </RadialGradient>

            <LinearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFF9C4" />
              <Stop offset="50%" stopColor="#FFD54F" />
              <Stop offset="100%" stopColor="#FF8F00" />
            </LinearGradient>
          </Defs>

          {/* Balloon String (visual only, never blocks touches) */}
          <Path
            d={stringPath}
            stroke="#BCAAA4"
            strokeWidth={1.3}
            fill="none"
            strokeLinecap="round"
          />

          {isPopped ? (
            /* POPPED STATE: Balloon remains with ragged burst on right */
            <G>
              {/* Knot at bottom */}
              <Polygon
                points={`${cx - knotW / 2},${knotY} ${cx + knotW / 2},${knotY} ${cx + knotW / 3},${knotY + knotH} ${cx - knotW / 3},${knotY + knotH}`}
                fill={wish.balloonDarkColor}
              />

              {/* Popped balloon body with ragged torn opening on the right */}
              <Path
                d={`
                  M ${cx} ${knotY}
                  C ${cx - rx * 0.7} ${knotY - 8}, ${cx - rx} ${cy + ry * 0.6}, ${cx - rx} ${cy}
                  C ${cx - rx} ${cy - ry * 0.8}, ${cx - rx * 0.5} ${cy - ry}, ${cx} ${cy - ry}
                  C ${cx + rx * 0.4} ${cy - ry}, ${cx + rx * 0.65} ${cy - ry * 0.6}, ${cx + rx * 0.75} ${cy - ry * 0.3}
                  L ${cx + rx * 0.65} ${cy - ry * 0.15}
                  L ${cx + rx * 0.8} ${cy}
                  L ${cx + rx * 0.68} ${cy + ry * 0.2}
                  L ${cx + rx * 0.78} ${cy + ry * 0.4}
                  L ${cx + rx * 0.6} ${cy + ry * 0.55}
                  C ${cx + rx * 0.4} ${cy + ry * 0.85}, ${cx + rx * 0.2} ${knotY}, ${cx} ${knotY}
                  Z
                `}
                fill={`url(#${radGradId})`}
              />

              {/* Inner light pad for high text legibility */}
              <Ellipse
                cx={cx - (isSpecial ? 8 : 4)}
                cy={cy}
                rx={rx * 0.8}
                ry={ry * 0.84}
                fill="#FFFFFF"
                opacity={0.4}
              />

              {/* Specular highlight on left */}
              <Ellipse
                cx={cx - rx * 0.48}
                cy={cy - ry * 0.45}
                rx={rx * 0.18}
                ry={ry * 0.32}
                fill="#FFFFFF"
                opacity={0.55}
                transform={`rotate(-22, ${cx - rx * 0.48}, ${cy - ry * 0.45})`}
              />
            </G>
          ) : (
            /* INTACT BALLOON */
            <G>
              {/* Knot at bottom */}
              <Polygon
                points={`${cx - knotW / 2},${knotY} ${cx + knotW / 2},${knotY} ${cx + knotW / 3},${knotY + knotH} ${cx - knotW / 3},${knotY + knotH}`}
                fill={wish.balloonDarkColor}
              />

              {/* Main balloon body */}
              <Path
                d={`
                  M ${cx} ${knotY}
                  C ${cx - rx * 0.6} ${knotY - 5}, ${cx - rx} ${cy + ry * 0.6}, ${cx - rx} ${cy}
                  C ${cx - rx} ${cy - ry * 0.8}, ${cx - rx * 0.6} ${cy - ry}, ${cx} ${cy - ry}
                  C ${cx + rx * 0.6} ${cy - ry}, ${cx + rx} ${cy - ry * 0.8}, ${cx + rx} ${cy}
                  C ${cx + rx} ${cy + ry * 0.6}, ${cx + rx * 0.6} ${knotY - 5}, ${cx} ${knotY}
                  Z
                `}
                fill={`url(#${radGradId})`}
              />

              {/* 3D Specular Highlight */}
              <Ellipse
                cx={cx - rx * 0.45}
                cy={cy - ry * 0.42}
                rx={rx * 0.22}
                ry={ry * 0.36}
                fill="#FFFFFF"
                opacity={0.6}
                transform={`rotate(-26, ${cx - rx * 0.45}, ${cy - ry * 0.42})`}
              />

              {/* Delicate Top Highlight */}
              <Circle
                cx={cx - rx * 0.28}
                cy={cy - ry * 0.65}
                r={rx * 0.08}
                fill="#FFFFFF"
                opacity={0.68}
              />

              {/* Cute golden crown for special balloon */}
              {isSpecial && (
                <G transform={`translate(${cx - 15}, ${cy - ry - 14})`}>
                  <Path
                    d="M 2 14 L 6 3 L 15 9 L 24 3 L 28 14 Z"
                    fill="url(#goldGrad)"
                    stroke="#FF8F00"
                    strokeWidth="1"
                  />
                  <Circle cx="6" cy="3" r="1.8" fill="#FFFDE7" />
                  <Circle cx="15" cy="9" r="1.8" fill="#FFFDE7" />
                  <Circle cx="24" cy="3" r="1.8" fill="#FFFDE7" />
                </G>
              )}
            </G>
          )}
        </Svg>
      </View>

      {/* 2. DEDICATED TOUCH TARGET: Covers the balloon body entirely with generous hitSlop */}
      {!isPopped && (
        <Pressable
          hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
          onPressIn={handleTouchInstant}
          style={[
            styles.touchTarget,
            {
              width: width,
              height: height,
            },
          ]}
        />
      )}

      {/* 3. Confetti bursting from the right torn edge when popped */}
      {isPopped && (
        <View
          pointerEvents="none"
          style={[
            styles.burstConfettiWrapper,
            {
              left: cx + rx * 0.45,
              top: cy - ry * 0.65,
            },
          ]}>
          <ConfettiBurst key={burstKey} x={0} y={0} animate={true} />
        </View>
      )}

      {/* 4. SENTENCE INSIDE THE BALLOON */}
      {isPopped && (
        <View
          pointerEvents="none"
          style={[
            styles.textInsideBalloon,
            {
              width: width * (isSpecial ? 0.78 : 0.74),
              height: height * (isSpecial ? 0.72 : 0.66),
              left: cx - (width * (isSpecial ? 0.78 : 0.74)) / 2 - (isSpecial ? 6 : 4),
              top: cy - (height * (isSpecial ? 0.72 : 0.66)) / 2,
            },
          ]}>
          {isSpecial ? (
            <View style={styles.specialTextInsideWrapper}>
              <Text style={styles.specialInsideTitle}>
                Happy Birthday to My Little Star ⭐
              </Text>
              <View style={styles.specialInsideDivider} />
              <Text style={styles.specialInsideSub}>
                Keep shining, my little sunshine. You make the world more beautiful
                just by being in it! ❤️
              </Text>
            </View>
          ) : (
            <Text style={styles.sentenceInsideText}>{wish.message}</Text>
          )}
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  balloonContainer: {
    position: 'absolute',
  },
  svgWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  touchTarget: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'transparent',
    borderRadius: 50,
  },
  specialGlowHalo: {
    position: 'absolute',
    backgroundColor: '#FFE082',
    opacity: 0.35,
  },
  burstConfettiWrapper: {
    position: 'absolute',
    zIndex: 60,
  },
  textInsideBalloon: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  sentenceInsideText: {
    fontFamily: 'System',
    fontSize: 11,
    fontWeight: '800',
    color: '#1E1215',
    textAlign: 'center',
    lineHeight: 14,
    letterSpacing: -0.2,
  },
  specialTextInsideWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  specialInsideTitle: {
    fontFamily: 'System',
    fontSize: 13,
    fontWeight: '900',
    color: '#880E4F',
    textAlign: 'center',
    lineHeight: 16,
    letterSpacing: -0.2,
  },
  specialInsideDivider: {
    width: 24,
    height: 1.5,
    backgroundColor: '#FFB300',
    marginVertical: 3,
    borderRadius: 1,
  },
  specialInsideSub: {
    fontFamily: 'System',
    fontSize: 9.5,
    fontWeight: '700',
    color: '#3E2723',
    textAlign: 'center',
    lineHeight: 12.5,
  },
});
