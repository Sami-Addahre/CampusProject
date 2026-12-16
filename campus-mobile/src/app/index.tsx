import { Ionicons } from "@expo/vector-icons";
import { GlassView } from "expo-glass-effect";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../theme/ThemeContext";

type Lesson = {
  ordinal: string;
  subject: string;
  time: string;
  start: string;
  end: string;
  teacher: string;
  room: string;
  status: "passed" | "current" | "future";
  materia: "informatica" | "matematica" | "sistemi" | "inglese";
};

type Task = {
  id: number;
  subject: string;
  description: string;
  due: "Domani" | "Venerdì";
};

const lessons: Lesson[] = [
  { ordinal: "1ª", subject: "Informatica", time: "08:00", start: "08:00", end: "08:55", teacher: "Prof. Rossi", room: "Lab. 1", status: "passed", materia: "informatica" },
  { ordinal: "2ª", subject: "Matematica", time: "09:00", start: "09:00", end: "10:10", teacher: "Prof. Verdi", room: "Aula 12", status: "passed", materia: "matematica" },
  { ordinal: "3ª", subject: "Sistemi e Reti", time: "10:15", start: "10:15", end: "11:05", teacher: "Prof. Bianchi", room: "Lab. 2", status: "passed", materia: "sistemi" },
  { ordinal: "4ª", subject: "Inglese", time: "11:15", start: "11:15", end: "12:05", teacher: "Prof.ssa Neri", room: "Aula 8", status: "current", materia: "inglese" },
];

const tasks: Task[] = [
  { id: 1, subject: "Matematica", description: "Esercizi 14–18, pag. 212", due: "Domani" },
  { id: 2, subject: "Inglese", description: "Vocabolario Unit 5", due: "Venerdì" },
];

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export default function HomeScreen() {
  const { themeName, colors, setThemeName } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 480;
  const isWide = width >= 800;
  const [doneTasks, setDoneTasks] = useState<number[]>([]);
  const currentLesson = lessons[3];
  const [lessonClock, setLessonClock] = useState({
    elapsedTicks: 0,
    remaining: 31,
  });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const start = toMinutes(currentLesson.start);
      const end = toMinutes(currentLesson.end);
      const elapsed = Math.min(end - start, Math.max(0, mins - start));
      setLessonClock({
        elapsedTicks: Math.floor(elapsed / 5),
        remaining: Math.max(0, end - mins),
      });
    };

    updateClock();
    const interval = setInterval(updateClock, 30_000);
    return () => clearInterval(interval);
  }, [currentLesson]);

  const gridLines = Array.from({ length: 31 }, (_, index) => index * 20);
  const gridVerticalLines = Array.from({ length: 81 }, (_, index) => index * 20);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={themeName === "scuro" ? "light-content" : "dark-content"} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {gridVerticalLines.map((offset) => (
          <View key={`h-${offset}`} style={[styles.gridHorizontal, { top: offset, backgroundColor: colors.grid }]} />
        ))}
        {gridLines.map((offset) => (
          <View key={`v-${offset}`} style={[styles.gridVertical, { left: offset, backgroundColor: colors.grid }]} />
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.responsiveContent,
            isWide && { maxWidth: 960, alignSelf: "center", width: "100%" },
          ]}
        >
        <View style={[styles.header, isCompact && styles.headerCompact]}>
          <View style={styles.headerMain}>
            <Text style={[styles.date, { color: colors.secondary }]}>Mercoledì 9 dicembre</Text>
            <Text style={[styles.pageTitle, { color: colors.text }]}>Giornata scolastica</Text>
          </View>
          <View style={[styles.themeSwitcher, { borderColor: colors.border }]}>
            <Pressable
              onPress={() => setThemeName("scuro")}
              style={[
                styles.themeButton,
                themeName === "scuro" && { backgroundColor: colors.text },
              ]}
            >
              <Ionicons
                name="moon"
                size={15}
                color={themeName === "scuro" ? colors.background : colors.secondary}
              />
              <Text style={[styles.themeLabel, { color: themeName === "scuro" ? colors.background : colors.secondary }]}>Scuro</Text>
            </Pressable>
            <Pressable
              onPress={() => setThemeName("chiaro")}
              style={[
                styles.themeButton,
                themeName === "chiaro" && { backgroundColor: colors.text },
              ]}
            >
              <Ionicons
                name="sunny"
                size={15}
                color={themeName === "chiaro" ? colors.background : colors.secondary}
              />
              <Text style={[styles.themeLabel, { color: themeName === "chiaro" ? colors.background : colors.secondary }]}>Chiaro</Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.currentMeta, { color: colors.secondary }]}>4ª ora · 11:15 – 12:05 · In corso</Text>
          <View style={styles.subjectWrap}>
            <View style={[styles.highlighter, { backgroundColor: colors.highlighter }]} />
            <Text style={[styles.subjectTitle, { color: colors.text }]}>Inglese</Text>
          </View>
          <View style={styles.lessonMetaRow}>
            <Ionicons name="person-outline" size={16} color={colors.secondary} />
            <Text style={[styles.lessonMeta, { color: colors.secondary }]}>Prof.ssa Neri</Text>
            <Text style={[styles.lessonMeta, { color: colors.secondary }]}>|</Text>
            <Ionicons name="location-outline" size={16} color={colors.secondary} />
            <Text style={[styles.lessonMeta, { color: colors.secondary }]}>Aula 8</Text>
          </View>

          <View style={styles.tickRow}>
            {Array.from({ length: 10 }, (_, index) => (
              <View
                key={index}
                style={[
                  styles.tick,
                  {
                    backgroundColor: index < lessonClock.elapsedTicks ? colors.materia.inglese : colors.border,
                  },
                ]}
              />
            ))}
          </View>
          <View style={styles.bellRow}>
            <Ionicons name="notifications-outline" size={15} color={colors.secondary} />
            <Text style={[styles.bellText, { color: colors.secondary }]}>
              Campanella tra {lessonClock.remaining} min
            </Text>
          </View>
        </View>

        <View style={[isWide && styles.wideGrid]}>
          <View style={isWide ? styles.wideColumn : undefined}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Orario di oggi</Text>
        <View style={[styles.card, styles.scheduleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {lessons.map((lesson) => {
            const active = lesson.status === "current";
            const passed = lesson.status === "passed";
            const color = colors.materia[lesson.materia];
            return (
              <View
                key={lesson.ordinal}
                style={[
                  styles.scheduleRow,
                  active && { backgroundColor: colors.activeRow },
                ]}
              >
                <View
                  style={[
                    styles.lessonCircle,
                    passed && { backgroundColor: colors.green, borderColor: colors.green },
                    active && { backgroundColor: color, borderColor: color, borderWidth: 3 },
                    !passed && !active && { borderColor: colors.futureBorder, borderWidth: 1 },
                  ]}
                >
                  {passed ? (
                    <Ionicons name="checkmark" size={16} color={colors.card} />
                  ) : (
                    <Text style={[
                      styles.lessonCircleText,
                      { color: active ? colors.chipText : colors.secondary },
                    ]}>
                      {lesson.ordinal}
                    </Text>
                  )}
                </View>
                <View style={[styles.subjectBar, { backgroundColor: color }]} />
                <Text
                  style={[
                    styles.scheduleSubject,
                    {
                      color: passed ? colors.secondary : colors.text,
                      fontWeight: active ? "600" : "400",
                    },
                  ]}
                >
                  {lesson.subject}
                </Text>
                <Text style={[styles.scheduleTime, { color: colors.secondary }]}>{lesson.time}</Text>
              </View>
            );
          })}
        </View>

          </View>
          <View style={isWide ? styles.wideColumn : undefined}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Da fare</Text>
        <View style={[styles.card, styles.tasksCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {tasks.map((task) => {
            const done = doneTasks.includes(task.id);
            return (
              <View key={task.id} style={styles.taskRow}>
                <Pressable
                  onPress={() =>
                    setDoneTasks((items) =>
                      items.includes(task.id)
                        ? items.filter((id) => id !== task.id)
                        : [...items, task.id]
                    )
                  }
                  style={[
                    styles.taskCheckbox,
                    {
                      borderColor: done ? colors.green : colors.futureBorder,
                      backgroundColor: done ? colors.green : "transparent",
                    },
                  ]}
                >
                  {done && <Ionicons name="checkmark" size={14} color={colors.card} />}
                </Pressable>
                <View style={styles.taskTextBlock}>
                  <Text style={[styles.taskTitle, { color: colors.text }, done && styles.taskDone]}>
                    {task.subject}
                  </Text>
                  <Text style={[styles.taskDescription, { color: colors.secondary }, done && styles.taskDone]}>
                    {task.description}
                  </Text>
                </View>
                <View style={[styles.dueChip, { backgroundColor: colors.chip }]}>
                  <Text style={[styles.dueText, { color: colors.chipText }]}>{task.due}</Text>
                </View>
              </View>
            );
          })}
        </View>

          </View>
        </View>

        <View style={[styles.card, styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statSide}>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>Media</Text>
            <View style={styles.statValueRow}>
              <Text style={[styles.statNumber, { color: colors.text }]}>7,8</Text>
              <Text style={[styles.statDelta, { color: colors.green }]}>+0,1</Text>
            </View>
          </View>
          <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statSide}>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>Presenze</Text>
            <Text style={[styles.statNumber, { color: colors.text }]}>94%</Text>
          </View>
        </View>

        <Pressable
          style={[styles.assembly, { backgroundColor: colors.assembly }]}
          onPress={() => {}}
        >
          <View style={[styles.assemblyIcon, { borderColor: themeName === "scuro" ? colors.border : "rgba(255,255,255,0.14)" }]}>
            <Ionicons name="megaphone-outline" size={18} color={colors.assemblyText} />
          </View>
          <Text style={[styles.assemblyText, { color: colors.assemblyText }]}>
            Assemblea d’istituto · Venerdì, Aula magna
          </Text>
          <View style={[styles.newChip, { backgroundColor: colors.chip }]}>
            <Text style={[styles.newText, { color: colors.chipText }]}>Nuovo</Text>
          </View>
        </Pressable>
        </View>
      </ScrollView>

      <FloatingTabBar />
    </SafeAreaView>
  );
}

function FloatingTabBar() {
  const { themeName, colors } = useTheme();
  const { width } = useWindowDimensions();
  const tabs = [
    { label: "Oggi", icon: "today" as const },
    { label: "Orario", icon: "time-outline" as const },
    { label: "Voti", icon: "trophy-outline" as const },
    { label: "Profilo", icon: "person-outline" as const },
  ];

  const TabShell = Platform.OS === "ios" ? GlassView : View;

  return (
    <TabShell
      style={[
        styles.tabBar,
        width >= 800 && { width: 560, left: (width - 560) / 2, right: "auto" },
        Platform.OS !== "ios" && {
          backgroundColor: themeName === "scuro"
            ? "rgba(26,24,22,0.82)"
            : "rgba(255,253,248,0.82)",
        },
      ]}
      {...(Platform.OS === "ios"
        ? {
            glassEffectStyle: "regular",
            tintColor: "transparent",
            colorScheme: themeName === "scuro" ? "dark" : "light",
          }
        : {})}
    >
      {tabs.map((tab, index) => {
        const active = index === 0;
        return (
          <Pressable
            key={tab.label}
            style={[
              styles.tab,
              active && [
                styles.activeTab,
                {
                  backgroundColor: themeName === "scuro"
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(31,42,68,0.10)",
                  borderColor: colors.border,
                },
              ],
            ]}
          >
            <Ionicons
              name={tab.icon}
              size={18}
              color={active ? colors.text : colors.secondary}
            />
            <Text style={[styles.tabLabel, { color: active ? colors.text : colors.secondary }]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </TabShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { width: "100%", paddingHorizontal: 16, paddingTop: 8, paddingBottom: 92 },
  responsiveContent: { width: "100%" },
  gridHorizontal: { position: "absolute", left: 0, right: 0, height: 1 },
  gridVertical: { position: "absolute", top: 0, bottom: 0, width: 1 },
  header: { minHeight: 72, flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 },
  headerCompact: { flexDirection: "column", gap: 12, marginBottom: 16 },
  headerMain: { flex: 1, paddingRight: 8 },
  wideGrid: { flexDirection: "row", alignItems: "flex-start", gap: 20 },
  wideColumn: { flex: 1, minWidth: 0 },
  date: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginBottom: 4 },
  pageTitle: { fontFamily: "Fraunces_700Bold", fontSize: 28, lineHeight: 34 },
  themeSwitcher: { height: 36, flexDirection: "row", alignItems: "center", borderRadius: 18, borderWidth: 1, padding: 3 },
  themeButton: { height: 28, borderRadius: 14, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8 },
  themeLabel: { fontFamily: "Inter_500Medium", fontSize: 11 },
  card: { borderWidth: 1, borderRadius: 20, padding: 20, marginBottom: 20 },
  currentMeta: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginBottom: 8 },
  subjectWrap: { alignSelf: "flex-start", justifyContent: "center", marginBottom: 12 },
  highlighter: { position: "absolute", left: -2, right: -4, height: 12, bottom: 2, borderRadius: 2 },
  subjectTitle: { fontFamily: "Fraunces_700Bold", fontSize: 34, lineHeight: 40 },
  lessonMetaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  lessonMeta: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20 },
  tickRow: { flexDirection: "row", gap: 4, marginTop: 20 },
  tick: { height: 8, flex: 1, borderRadius: 2 },
  bellRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  bellText: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18 },
  sectionTitle: { fontFamily: "Fraunces_600SemiBold", fontSize: 17, lineHeight: 24, marginBottom: 8 },
  scheduleCard: { padding: 8, marginBottom: 20 },
  scheduleRow: { height: 44, flexDirection: "row", alignItems: "center", borderRadius: 10, paddingHorizontal: 8 },
  lessonCircle: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  lessonCircleText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  subjectBar: { width: 4, height: 24, borderRadius: 2, marginHorizontal: 8 },
  scheduleSubject: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 14, lineHeight: 20 },
  scheduleTime: { width: 48, textAlign: "right", fontFamily: "Inter_400Regular", fontSize: 13, fontVariant: ["tabular-nums"] },
  tasksCard: { paddingVertical: 4, paddingHorizontal: 8, marginBottom: 20 },
  taskRow: { height: 52, flexDirection: "row", alignItems: "center" },
  taskCheckbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, alignItems: "center", justifyContent: "center", marginRight: 12 },
  taskTextBlock: { flex: 1, paddingRight: 8 },
  taskTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14, lineHeight: 18 },
  taskDescription: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18 },
  taskDone: { textDecorationLine: "line-through", opacity: 0.65 },
  dueChip: { height: 28, borderRadius: 14, justifyContent: "center", paddingHorizontal: 10 },
  dueText: { fontFamily: "Inter_500Medium", fontSize: 12, lineHeight: 16 },
  statsCard: { height: 84, flexDirection: "row", alignItems: "center", paddingVertical: 12, marginBottom: 20 },
  statSide: { flex: 1, alignItems: "center" },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 16 },
  statValueRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  statNumber: { fontFamily: "Fraunces_700Bold", fontSize: 24, lineHeight: 32, fontVariant: ["tabular-nums"] },
  statDelta: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 18 },
  statsDivider: { width: 1, height: 52 },
  assembly: { height: 64, borderRadius: 20, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, marginBottom: 8 },
  assemblyIcon: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  assemblyText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 13, lineHeight: 18, marginHorizontal: 10 },
  newChip: { height: 28, borderRadius: 14, justifyContent: "center", paddingHorizontal: 10 },
  newText: { fontFamily: "Inter_600SemiBold", fontSize: 12, lineHeight: 16 },
  tabBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 14,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    overflow: "hidden",
  },
  tab: { flex: 1, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", gap: 2 },
  activeTab: { borderWidth: 1 },
  tabLabel: { fontFamily: "Inter_500Medium", fontSize: 11, lineHeight: 14 },
});
