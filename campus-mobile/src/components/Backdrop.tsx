import { StyleSheet, View, useWindowDimensions } from "react-native";
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import { useTheme } from "../theme/ThemeContext";

/**
 * Fondo a gradiente tonale professionale: colore ricco in alto che
 * scende nel profondo in basso, alone morbido dietro l'hero e una
 * seconda velatura appena percettibile in basso. Matte, niente neon:
 * la profondità serve al Liquid Glass chiarissimo per rifrangere.
 */
export function Backdrop() {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}
    >
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0.25" y2="1">
            <Stop offset="0%" stopColor={colors.bgGradient[0]} />
            <Stop offset="52%" stopColor={colors.bgGradient[1]} />
            <Stop offset="100%" stopColor={colors.bgGradient[2]} />
          </LinearGradient>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.glow} stopOpacity="1" />
            <Stop offset="100%" stopColor={colors.glow} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowLow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors.blobs[1]} stopOpacity="1" />
            <Stop offset="100%" stopColor={colors.blobs[1]} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#bg)" />
        <Ellipse
          cx={width * 0.82}
          cy={-height * 0.1}
          rx={width * 0.95}
          ry={height * 0.46}
          fill="url(#glow)"
        />
        <Ellipse
          cx={width * 0.08}
          cy={height * 1.02}
          rx={width * 0.9}
          ry={height * 0.4}
          fill="url(#glowLow)"
        />
      </Svg>
    </View>
  );
}
