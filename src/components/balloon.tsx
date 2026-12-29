import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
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

export interface BalloonConfig {
  id: string;
  color: string;
  darkColor: string;
  highlightColor?: string;
  x: number; // offset relative to center
  y: number;
  width: number;
  height: number;
  stringLength?: number;
  stringCurve?: string;
  isHero?: boolean;
  popped?: boolean;
  revealedText?: string;
  zIndex?: number;
  floatDelay?: number;
}

interface BalloonProps {
  balloon: BalloonConfig;
  onPress?: (id: string, event: GestureResponderEvent) => void;
}

export const Balloon: React.FC<BalloonProps> = ({ balloon, onPress }) => {
  const [floatAnim] = useState(() => new Animated.Value(0));
  const [popScaleAnim] = useState(() => new Animated.Value(1));

  // Gentle floating animation
  useEffect(() => {
    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2400 + (balloon.floatDelay || 0) * 400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2600 + (balloon.floatDelay || 0) * 300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    float.start();
    return () => float.stop();
  }, [floatAnim, balloon.floatDelay]);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });

  const rotate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-1deg', '1.5deg'],
  });

  const handlePress = (e: GestureResponderEvent) => {
    if (onPress) {
      onPress(balloon.id, e);
    }
  };

  const {
    id,
    color,
    darkColor,
    highlightColor = '#FFFFFF',
    width,
    height,
    popped,
    revealedText,
    stringLength = 80,
  } = balloon;

  const gradId = `grad-${id}`;
  const radGradId = `rad-${id}`;
  const cx = width / 2;
  const cy = height * 0.46;
  const rx = width * 0.47;
  const ry = height * 0.46;

  // Knot dimensions
  const knotY = height * 0.92;
  const knotW = 10;
  const knotH = 8;

  // String curve path
  const stringStartY = knotY + knotH;
  const stringPath = `M ${cx} ${stringStartY} Q ${cx - 10} ${stringStartY + stringLength * 0.3}, ${cx + 6} ${stringStartY + stringLength * 0.6} T ${cx - 4} ${stringStartY + stringLength}`;

  return (
    <Animated.View
      style={[
        styles.balloonContainer,
        {
          left: balloon.x,
          top: balloon.y,
          width,
          height: height + stringLength,
          zIndex: balloon.zIndex || 1,
          transform: [{ translateY }, { rotate }, { scale: popScaleAnim }],
        },
      ]}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePress}
        style={styles.touchable}>
        <Svg
          width={width + (popped ? 70 : 0)}
          height={height + stringLength}
          viewBox={`0 0 ${width + (popped ? 70 : 0)} ${height + stringLength}`}>
          <Defs>
            <RadialGradient
              id={radGradId}
              cx="35%"
              cy="30%"
              r="65%"
              fx="28%"
              fy="25%">
              <Stop offset="0%" stopColor={highlightColor} stopOpacity="0.85" />
              <Stop offset="30%" stopColor={color} stopOpacity="0.95" />
              <Stop offset="75%" stopColor={color} stopOpacity="1" />
              <Stop offset="100%" stopColor={darkColor} stopOpacity="1" />
            </RadialGradient>
            <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={color} />
              <Stop offset="100%" stopColor={darkColor} />
            </LinearGradient>
          </Defs>

          {/* Balloon string */}
          <Path
            d={stringPath}
            stroke="#C2BAAF"
            strokeWidth={1.2}
            fill="none"
            strokeLinecap="round"
          />

          {popped ? (
            /* Popped balloon state with ragged torn burst on right */
            <G>
              {/* Knot at bottom */}
              <Polygon
                points={`${cx - knotW / 2},${knotY} ${cx + knotW / 2},${knotY} ${cx + knotW / 3},${knotY + knotH} ${cx - knotW / 3},${knotY + knotH}`}
                fill={darkColor}
              />

              {/* Popped balloon body with ragged opening on the right */}
              <Path
                d={`
                  M ${cx} ${knotY}
                  C ${cx - rx * 0.7} ${knotY - 10}, ${cx - rx} ${cy + ry * 0.6}, ${cx - rx} ${cy}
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

              {/* Inner subtle glow / texture */}
              <Ellipse
                cx={cx - 10}
                cy={cy}
                rx={rx * 0.75}
                ry={ry * 0.8}
                fill="#FFF4EE"
                opacity={0.35}
              />

              {/* Left soft specular highlight */}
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
            /* Intact, glossy 3D balloon */
            <G>
              {/* Knot at bottom */}
              <Polygon
                points={`${cx - knotW / 2},${knotY} ${cx + knotW / 2},${knotY} ${cx + knotW / 3},${knotY + knotH} ${cx - knotW / 3},${knotY + knotH}`}
                fill={darkColor}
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

              {/* Primary 3D specular highlight */}
              <Ellipse
                cx={cx - rx * 0.45}
                cy={cy - ry * 0.42}
                rx={rx * 0.22}
                ry={ry * 0.36}
                fill="#FFFFFF"
                opacity={0.58}
                transform={`rotate(-26, ${cx - rx * 0.45}, ${cy - ry * 0.42})`}
              />

              {/* Secondary delicate crescent highlight */}
              <Circle
                cx={cx - rx * 0.28}
                cy={cy - ry * 0.65}
                r={rx * 0.08}
                fill="#FFFFFF"
                opacity={0.65}
              />
            </G>
          )}
        </Svg>

        {/* Revealed text if popped */}
        {popped && revealedText && (
          <View
            style={[
              styles.revealedTextContainer,
              {
                width: width * 0.72,
                height: height * 0.62,
                top: cy - height * 0.26,
                left: cx - width * 0.42,
              },
            ]}>
            <Text style={styles.revealedText}>{revealedText}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  balloonContainer: {
    position: 'absolute',
  },
  touchable: {
    position: 'relative',
  },
  revealedTextContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  revealedText: {
    fontFamily: 'System',
    fontSize: 13,
    fontWeight: '700',
    color: '#2A1F1D',
    textAlign: 'center',
    lineHeight: 17,
    letterSpacing: -0.2,
  },
});
