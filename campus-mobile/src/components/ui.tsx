import { ReactNode, useEffect, useId } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useTheme } from "../theme/ThemeContext";
import { GlassSurface } from "./Glass";
import { SPRING } from "./motion";

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{children}</Text>
      {right}
    </View>
  );
}

export function GlassChip({ label, tint, strong = false }: { label: string; tint?: string; strong?: boolean }) {
  const { colors } = useTheme();
  return (
    <GlassSurface radius={12} variant="clear" tint={tint} strong={strong} style={styles.chip}>
      <Text style={[styles.chipText, { color: colors.text }]}>{label}</Text>
    </GlassSurface>
  );
}

/**
 * Gradiente professionale dentro un contenitore con overflow hidden:
 * chiaro in alto a sinistra, profondo in basso, più un riflesso
 * superiore appena percettibile. SVG, nessuna dipendenza nuova.
 */
export function GradientFill({ colors: stops }: { colors: [string, string] }) {
  const id = `pf${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
          <Stop offset="0%" stopColor={stops[0]} />
          <Stop offset="100%" stopColor={stops[1]} />
        </LinearGradient>
        <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
          <Stop offset="45%" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
      <Rect width="100%" height="100%" fill={`url(#${id}s)`} />
    </Svg>
  );
}

/** Riempimento dei pulsanti primari: gradiente vino della palette. */
export function PrimaryFill() {
  const { colors } = useTheme();
  return <GradientFill colors={colors.primaryGradient} />;
}


/** Stato vuoto essenziale: una riga, eventuale azione. */
export function EmptyState({
  title,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  text?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.emptyWrap} accessibilityLabel={title}>
      <Text style={[styles.emptyTitle, { color: colors.secondary }]}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [styles.emptyAction, pressed && styles.emptyPressed]}
        >
          <Text style={[styles.emptyActionText, { color: colors.text }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Progress that springs to its value; scaleX so it never triggers layout. */
export function ProgressBar({ value, color }: { value: number; color: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withSpring(pct, SPRING.settle);
  }, [pct, progress]);
  const fill = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));
  return (
    <View style={[styles.track, { backgroundColor: colors.activeRow }]}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 32,
  },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.2 },
  chip: { minHeight: 28, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 4 },
  chipText: { fontFamily: "Inter_600SemiBold", fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  emptyWrap: { alignItems: "center", paddingHorizontal: 20, paddingVertical: 18, gap: 2 },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, textAlign: "center" },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19, textAlign: "center" },
  emptyAction: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12 },
  emptyActionText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  emptyPressed: { opacity: 0.68 },
  track: { height: 3, borderRadius: 2, overflow: "hidden" },
  fill: {
    height: "100%",
    width: "100%",
    borderRadius: 2,
    transformOrigin: "left center",
  },
});
