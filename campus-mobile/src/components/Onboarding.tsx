import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Line, Path, Polygon } from "react-native-svg";

import { useTheme } from "../theme/ThemeContext";
import { GlassSurface } from "./Glass";
import { PressScale } from "./motion";
import { PrimaryFill } from "./ui";

/** Logo semplice: tocco di laurea, tre forme piatte. */
function CapMark({ size = 84 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size * 0.72} viewBox="0 0 100 72" accessibilityLabel="Logo Campus">
      <Path d="M28 38 A22 16 0 0 0 72 38 Z" fill={colors.secondary} opacity={0.55} />
      <Line x1="50" y1="30" x2="96" y2="30" stroke={colors.green} strokeWidth={3} />
      <Line x1="96" y1="30" x2="96" y2="52" stroke={colors.green} strokeWidth={3} />
      <Circle cx="96" cy="56" r="5" fill={colors.green} />
      <Polygon points="50,8 98,30 50,52 2,30" fill={colors.text} />
      <Circle cx="50" cy="30" r="3.4" fill={colors.green} />
    </Svg>
  );
}

type Props = {
  visible: boolean;
  onDone: () => void;
  classroomConnected: boolean;
  onConnectClassroom: () => void;
};

/** Onboarding essenziale: 3 schermate, collegamento Classroom incluso. */
export function Onboarding({ visible, onDone, classroomConnected, onConnectClassroom }: Props) {
  const { colors } = useTheme();
  const [page, setPage] = useState(() => {
    // Web preview deep link: ?onboarding=1&page=2
    if (typeof window !== "undefined") {
      const p = Number(new URLSearchParams(window.location.search).get("page"));
      if (p >= 1 && p <= 3) return p - 1;
    }
    return 0;
  });

  const close = () => {
    setPage(0);
    onDone();
  };
  const next = () => (page === 2 ? close() : setPage(page + 1));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <GlassSurface radius={32} strong wash={colors.heroGradient} style={styles.card}>
          <Animated.View key={page} entering={FadeInDown.springify().damping(21).stiffness(190)}>
            {page === 0 && (
              <View style={styles.center}>
                <CapMark />
                <Text style={[styles.title, { color: colors.text }]}>Campus</Text>
                <Text style={[styles.text, { color: colors.secondary }]}>
                  Orario, compiti e punti. Tutto qui.
                </Text>
              </View>
            )}
            {page === 1 && (
              <View style={styles.center}>
                <Ionicons name="school-outline" size={44} color={colors.text} />
                <Text style={[styles.title, { color: colors.text }]}>Collega Classroom</Text>
                <Text style={[styles.text, { color: colors.secondary }]}>
                  {classroomConnected
                    ? "Account collegato. I compiti sono in Oggi."
                    : "I tuoi compiti arrivano in Campus. Consegni, il prof conferma, guadagni punti."}
                </Text>
              </View>
            )}
            {page === 2 && (
              <View style={styles.center}>
                <Ionicons name="star-outline" size={44} color={colors.text} />
                <Text style={[styles.title, { color: colors.text }]}>Punti</Text>
                <Text style={[styles.text, { color: colors.secondary }]}>
                  Consegni → in verifica → il prof conferma → punti per ruota e asta.
                </Text>
              </View>
            )}
          </Animated.View>

          <View style={styles.dots} accessibilityLabel={`Pagina ${page + 1} di 3`}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === page
                    ? { backgroundColor: colors.green, width: 22 }
                    : { backgroundColor: colors.futureBorder },
                ]}
              />
            ))}
          </View>

          {page === 1 && !classroomConnected ? (
            <>
              <PressScale
                accessibilityLabel="Collega il tuo account Classroom in modalità demo"
                onPress={onConnectClassroom}
              >
                <View style={styles.primaryBtn}>
                  <PrimaryFill />
                  <Text style={[styles.primaryText, { color: colors.chipText }]}>
                    Collega Classroom
                  </Text>
                </View>
              </PressScale>
              <Text style={[styles.note, { color: colors.secondary }]}>
                Demo: il collegamento vero richiede il login Google della scuola.
              </Text>
              <Pressable
                onPress={next}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Collega Classroom più tardi"
                style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
              >
                <Text style={[styles.skipText, { color: colors.secondary }]}>Più tardi</Text>
              </Pressable>
            </>
          ) : (
            <>
              <PressScale
                accessibilityLabel={page === 2 ? "Inizia a usare Campus" : "Pagina successiva"}
                onPress={next}
              >
                <View style={styles.primaryBtn}>
                  <PrimaryFill />
                  <Text style={[styles.primaryText, { color: colors.chipText }]}>
                    {page === 2 ? "Inizia" : page === 1 ? "Continua" : "Avanti"}
                  </Text>
                </View>
              </PressScale>
              {page < 2 && (
                <Pressable
                  onPress={close}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Salta la presentazione"
                  style={({ pressed }) => [styles.skip, pressed && styles.pressed]}
                >
                  <Text style={[styles.skipText, { color: colors.secondary }]}>Salta</Text>
                </Pressable>
              )}
            </>
          )}
        </GlassSurface>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(10,4,8,0.55)",
  },
  card: { width: "100%", maxWidth: 420, padding: 28 },
  center: { alignItems: "center", gap: 12, paddingVertical: 12 },
  title: { fontFamily: "Inter_600SemiBold", fontSize: 26, lineHeight: 32, letterSpacing: -0.5, textAlign: "center" },
  text: { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22, textAlign: "center" },
  dots: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 24, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  primaryBtn: { minHeight: 54, borderRadius: 18, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  primaryText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  note: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17, textAlign: "center", marginTop: 12 },
  skip: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  skipText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  pressed: { opacity: 0.68 },
});
