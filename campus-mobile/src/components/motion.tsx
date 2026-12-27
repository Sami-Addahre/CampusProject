import { ReactNode, useEffect } from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

/**
 * iOS motion, one family of springs for the whole app.
 * Liquid Glass moves like a physical material: quick to respond,
 * a small overshoot, then it settles. Nothing loops, nothing bounces twice.
 */
export const SPRING = {
  /** Tab thumb, segmented controls: the signature liquid slide. */
  slide: { damping: 19, stiffness: 210, mass: 0.9 },
  /** Press feedback: squash and release. */
  press: { damping: 16, stiffness: 340, mass: 0.7 },
  /** Entrances and layout changes. */
  settle: { damping: 21, stiffness: 190, mass: 1 },
  /** Small pops: checkbox, stepper, points. */
  pop: { damping: 13, stiffness: 300, mass: 0.7 },
} as const;

/** Staggered entrance: fade, rise 14px, settle. Index drives the delay. */
export function RiseIn({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 32)
        .springify()
        .damping(22)
        .stiffness(180)
        .mass(1)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

/** Pressable with the iOS squash: scale down fast, spring back on release. */
export function PressScale({
  children,
  onPress,
  style,
  accessibilityLabel,
  disabled = false,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  disabled?: boolean;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => {
        scale.set(withSpring(0.97, SPRING.press));
      }}
      onPressOut={() => {
        scale.set(withSpring(1, SPRING.press));
      }}
      style={style}
    >
      <Animated.View style={animated}>{children}</Animated.View>
    </Pressable>
  );
}

/** Pops its child whenever `trigger` changes (points, stepper value…). */
export function PopOnChange({
  trigger,
  children,
  style,
}: {
  trigger: number | string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.08, { duration: 80 }),
      withSpring(1, SPRING.pop),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
