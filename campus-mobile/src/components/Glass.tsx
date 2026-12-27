import { BlurView } from "expo-blur";
import {
  GlassContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { ReactNode, useId } from "react";
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useTheme } from "../theme/ThemeContext";

/**
 * One switch for the whole app.
 * Native Liquid Glass exists only on iOS 26+ in a build compiled with it;
 * everywhere else (Android, web, older iOS) we render a real blur fallback
 * with the same shape, hairline and highlight, so the design never collapses
 * to a flat opaque card.
 *
 * Material direction (Sami): the glass itself is transparent, very light
 * wine; the bottom tab bar is the one darker, deeper glass element.
 * A soft vertical gradient + diagonal sheen give the fallback the depth
 * of a professional material instead of a flat translucent fill.
 */
export const hasNativeGlass: boolean = (() => {
  if (Platform.OS !== "ios") return false;
  try {
    return isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  } catch {
    return false;
  }
})();

type GlassSurfaceProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Corner radius of the glass shape. Keep it concentric with inner content. */
  radius?: number;
  /** 'clear' is thinner/more transparent; 'regular' is the standard material. */
  variant?: "regular" | "clear";
  /** Colour wash inside the glass (tab bar dark glass, accent…). */
  tint?: string;
  /** Vertical gradient wash over the glass (hero surfaces). */
  wash?: [string, string];
  /** Hairline colour override (tab bar). */
  borderColor?: string;
  /** Native touch response on iOS 26 (buttons, tab bar). */
  interactive?: boolean;
  strong?: boolean;
};

export function GlassSurface({
  children,
  style,
  radius = 24,
  variant = "regular",
  tint,
  wash,
  borderColor,
  interactive = false,
  strong = false,
}: GlassSurfaceProps) {
  const { themeName, colors } = useTheme();
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape: ViewStyle = { borderRadius: radius, overflow: "hidden" };
  const border = borderColor ?? colors.glassBorder;

  if (hasNativeGlass) {
    return (
      <GlassView
        glassEffectStyle={{ style: variant, animate: true, animationDuration: 0.35 }}
        tintColor={tint ?? colors.glassTint}
        isInteractive={interactive}
        colorScheme={themeName === "scuro" ? "dark" : "light"}
        style={[shape, styles.nativeBorder, { borderColor: border }, style]}
      >
        {wash && (
          <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id={`w${rawId}`} x1="0" y1="0" x2="0.35" y2="1">
                <Stop offset="0%" stopColor={wash[0]} />
                <Stop offset="100%" stopColor={wash[1]} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#w${rawId})`} />
          </Svg>
        )}
        {children}
      </GlassView>
    );
  }

  // Fallback: blur + transparent very-light-wine gradient + diagonal sheen.
  const top = tint ?? (strong ? colors.glassStrong : colors.glassStrong);
  const bottom = tint ?? colors.glass;
  return (
    <View style={[shape, styles.fallbackShadow, { borderColor: border }, style]}>
      <BlurView
        intensity={themeName === "scuro" ? 46 : 54}
        tint={themeName === "scuro" ? "dark" : "light"}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      >
        <Defs>
          <LinearGradient id={`g${rawId}`} x1="0" y1="0" x2="0.3" y2="1">
            <Stop offset="0%" stopColor={wash ? wash[0] : top} />
            <Stop offset="100%" stopColor={wash ? wash[1] : bottom} />
          </LinearGradient>
          <LinearGradient id={`s${rawId}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={strong ? 0.10 : 0.08} />
            <Stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.02} />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#g${rawId})`} />
        <Rect width="100%" height="100%" fill={`url(#s${rawId})`} />
      </Svg>
      {/* Specular edge: the bright hairline along the top of the glass. */}
      <View
        pointerEvents="none"
        style={[styles.highlight, { backgroundColor: colors.glassHighlight }]}
      />
      {children}
    </View>
  );
}

/**
 * Groups nearby glass shapes so they merge like one material on iOS 26
 * (tab bar, floating buttons). Plain View in the fallback.
 */
export function GlassGroup({
  children,
  style,
  spacing = 12,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  spacing?: number;
}) {
  if (hasNativeGlass) {
    return (
      <GlassContainer spacing={spacing} style={style}>
        {children}
      </GlassContainer>
    );
  }
  return <View style={style}>{children}</View>;
}

const styles = StyleSheet.create({
  nativeBorder: { borderWidth: StyleSheet.hairlineWidth },
  fallbackShadow: {
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 3,
  },
  highlight: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: StyleSheet.hairlineWidth,
    opacity: 0.65,
  },
});
