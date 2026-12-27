import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { GlassGroup, GlassSurface } from "../components/Glass";
import { RiseIn, SPRING } from "../components/motion";
import { SectionTitle } from "../components/ui";
import { DAY_NAMES, WEEK, todayIndex } from "../data/campus";
import { useTheme } from "../theme/ThemeContext";

export function OrarioScreen() {
  const { colors } = useTheme();
  const today = todayIndex();
  const [day, setDay] = useState(today);
  const lessons = WEEK[day];
  const [rowWidth, setRowWidth] = useState(0);
  const thumbX = useSharedValue(0);
  const stretch = useSharedValue(1);
  const pillWidth = rowWidth > 0 ? (rowWidth - 32) / DAY_NAMES.length : 0;

  useEffect(() => {
    if (!pillWidth) return;
    stretch.value = withSequence(withTiming(1.08, { duration: 110 }), withSpring(1, SPRING.slide));
    thumbX.value = withSpring(day * (pillWidth + 8), SPRING.slide);
  }, [day, pillWidth, stretch, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    left: thumbX.value,
    transform: [{ scaleX: stretch.value }],
  }));

  return (
    <View>
      <Text style={[styles.kicker, { color: colors.secondary }]}>Settimana scolastica</Text>
      <Text style={[styles.pageTitle, { color: colors.text }]}>Orario</Text>

      <RiseIn index={0}>
      <GlassGroup spacing={12} style={styles.dayRow}>
        <View
          style={styles.dayRowInner}
          onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
        >
          {pillWidth > 0 && (
            <Animated.View pointerEvents="none" style={[styles.thumb, { width: pillWidth }, thumbStyle]}>
              <GlassSurface
                radius={18}
                interactive
                strong
                
                style={styles.thumbGlass}
              />
            </Animated.View>
          )}
          {DAY_NAMES.map((name, i) => {
            const active = i === day;
            return (
              <Pressable key={name} onPress={() => setDay(i)} accessibilityRole="button" accessibilityLabel={`Orario di ${name}${i === today ? ", oggi" : ""}`} accessibilityState={{ selected: active }} style={({ pressed }) => [styles.dayPress, pressed && styles.pressed]}>
                <View style={styles.dayPill}>
                  <Text style={[styles.dayShort, { color: active ? colors.text : colors.secondary }]}>
                    {name.slice(0, 3)}
                  </Text>
                  {i === today && <View style={[styles.todayDot, { backgroundColor: colors.green }]} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </GlassGroup>
      </RiseIn>

      <SectionTitle right={day === today ? <Text style={[styles.kicker, { color: colors.secondary }]}>Oggi</Text> : undefined}>
        {DAY_NAMES[day]}
      </SectionTitle>

      <RiseIn index={1}>
      <Animated.View key={day} entering={FadeIn.duration(220)}>
      <GlassSurface radius={24} style={styles.card}>
        {lessons.map((lesson, i) => {
          return (
            <View key={`${lesson.start}-${i}`} style={styles.row}>
              {i > 0 && <View style={[styles.rowSeparator, { backgroundColor: colors.glassBorder }]} />}
              <View style={styles.timeCol}>
                <Text style={[styles.start, { color: colors.text }]}>{lesson.start}</Text>
                <Text style={[styles.end, { color: colors.secondary }]}>{lesson.end}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={[styles.subject, { color: colors.text }]}>{lesson.subject}</Text>
                <View style={styles.metaRow}>
                  <Ionicons name="person-outline" size={14} color={colors.secondary} />
                  <Text style={[styles.meta, { color: colors.secondary }]}>{lesson.teacher}</Text>
                  <Ionicons name="location-outline" size={14} color={colors.secondary} />
                  <Text style={[styles.meta, { color: colors.secondary }]}>{lesson.room}</Text>
                </View>
              </View>
              <Text style={[styles.ordinal, { color: colors.secondary }]}>{i + 1}ª</Text>
            </View>
          );
        })}
      </GlassSurface>
      </Animated.View>
      </RiseIn>

      <RiseIn index={2}>
      <View style={styles.note}>
        <Ionicons name="notifications-outline" size={15} color={colors.secondary} />
        <Text style={[styles.noteText, { color: colors.secondary }]}>
          Campus ti avvisa 48 ore prima di ogni scadenza, così niente compiti all’ultimo minuto.
        </Text>
      </View>
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  kicker: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 8 },
  pageTitle: { fontFamily: "Inter_600SemiBold", fontSize: 32, lineHeight: 36, letterSpacing: -1, marginBottom: 32 },
  dayRow: { marginBottom: 8 },
  pressed: { opacity: 0.68 },
  dayRowInner: { flexDirection: "row", gap: 8 },
  thumb: { position: "absolute", top: 0, bottom: 0, left: 0 },
  thumbGlass: { flex: 1, shadowOpacity: 0, elevation: 0 },
  dayPress: { flex: 1 },
  dayPill: { minHeight: 52, alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 8 },
  dayShort: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 16 },
  todayDot: { width: 4, height: 4, borderRadius: 2 },
  card: { padding: 8, marginBottom: 8 },
  rowSeparator: { position: "absolute", top: 0, left: 68, right: 12, height: StyleSheet.hairlineWidth, opacity: 0.72 },
  row: { position: "relative", minHeight: 68, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
  timeCol: { width: 56 },
  start: { fontFamily: "Inter_600SemiBold", fontSize: 14, lineHeight: 18, fontVariant: ["tabular-nums"] },
  end: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"], marginTop: 2 },
  bar: { width: 4, alignSelf: "stretch", borderRadius: 2, marginHorizontal: 12, minHeight: 38 },
  subject: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4, flexWrap: "wrap" },
  meta: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginRight: 8 },
  ordinal: { fontFamily: "Inter_500Medium", fontSize: 13, lineHeight: 16, fontVariant: ["tabular-nums"], marginLeft: 12 },
  note: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4, paddingVertical: 20 },
  noteText: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
});
