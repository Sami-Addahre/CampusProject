import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";

import Animated, { FadeIn, FadeOut, LinearTransition, ZoomIn } from "react-native-reanimated";

import { GlassSurface } from "../components/Glass";
import { RiseIn } from "../components/motion";
import { EmptyState, PrimaryFill, SectionTitle } from "../components/ui";
import {
  CLASSROOM_ASSIGNMENTS,
  ClassroomDelivery,
  Lesson,
  POINTS_PER_TASK,
  Task,
  WEEK,
  italianDate,
  toMinutes,
  todayIndex,
} from "../data/campus";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  tasks: Task[];
  points: number;
  pendingPoints: number;
  classroomConnected: boolean;
  deliveries: Record<number, ClassroomDelivery>;
  onConnectClassroom: () => void;
  onDeliver: (id: number) => void;
  onToggleTask: (id: number) => void;
  onAddTask: (description: string) => void;
  onDeleteTask: (id: number) => void;
  onOpenOrario: () => void;
};

function lessonState(lesson: Lesson, nowMins: number) {
  if (nowMins >= toMinutes(lesson.end)) return "passed" as const;
  if (nowMins >= toMinutes(lesson.start)) return "current" as const;
  return "future" as const;
}

export function OggiScreen({ tasks, points, pendingPoints, classroomConnected, deliveries, onConnectClassroom, onDeliver, onToggleTask, onAddTask, onDeleteTask, onOpenOrario }: Props) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 800;
  const [now, setNow] = useState(() => new Date());
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const lessons = WEEK[todayIndex(now)];
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const currentIdx = lessons.findIndex((l) => lessonState(l, nowMins) === "current");
  const nextIdx = lessons.findIndex((l) => lessonState(l, nowMins) === "future");
  const focusIdx = currentIdx >= 0 ? currentIdx : nextIdx;
  const focus = focusIdx >= 0 ? lessons[focusIdx] : lessons[lessons.length - 1];
  const isCurrent = currentIdx >= 0;
  const dayOver = focusIdx < 0;
  const focusColor = colors.materia[focus.materia];
  const elapsed = isCurrent
    ? Math.min(1, Math.max(0, (nowMins - toMinutes(focus.start)) / (toMinutes(focus.end) - toMinutes(focus.start))))
    : 0;
  const remaining = isCurrent ? Math.max(0, toMinutes(focus.end) - nowMins) : 0;
  const openTasks = tasks.filter((t) => !t.done).length;

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    onAddTask(text);
    setDraft("");
    setAdding(false);
  };

  return (
    <View>
      <Text style={[styles.date, { color: colors.secondary }]}>
        {italianDate(now).replace(/^\w/, (c) => c.toUpperCase())}
      </Text>
      <Text style={[styles.pageTitle, { color: colors.text }]}>Giornata scolastica</Text>

      {/* Current / next lesson — clear glass tinted with the subject colour */}
      <RiseIn index={0}>
      <GlassSurface radius={28} wash={colors.heroGradient} style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={[styles.heroMeta, { color: colors.secondary }]}>
            {dayOver
              ? "Lezioni finite per oggi"
              : `${focusIdx + 1}ª ora · ${focus.start} – ${focus.end} · ${isCurrent ? "In corso" : "Prossima"}`}
          </Text>
        </View>
        <Text style={[styles.subjectTitle, { color: colors.text }]}>
          {dayOver ? "Ci vediamo domani" : focus.subject}
        </Text>
        {!dayOver && (
          <View style={styles.metaRow}>
            <Ionicons name="person-outline" size={15} color={colors.secondary} />
            <Text style={[styles.meta, { color: colors.secondary }]}>{focus.teacher}</Text>
            <Text style={[styles.metaDot, { color: colors.secondary }]}>·</Text>
            <Ionicons name="location-outline" size={15} color={colors.secondary} />
            <Text style={[styles.meta, { color: colors.secondary }]}>{focus.room}</Text>
          </View>
        )}
        {isCurrent && (
          <>
            <View style={styles.tickRow}>
              {Array.from({ length: 10 }, (_, i) => (
                <View
                  key={i}
                  style={[
                    styles.tick,
                    { backgroundColor: i < Math.round(elapsed * 10) ? focusColor : colors.border },
                  ]}
                />
              ))}
            </View>
            <View style={styles.bellRow}>
              <Ionicons name="notifications-outline" size={14} color={colors.secondary} />
              <Text style={[styles.bellText, { color: colors.secondary }]}>
                Campanella tra {remaining} min
              </Text>
            </View>
          </>
        )}
      </GlassSurface>
      </RiseIn>

      <RiseIn index={1}>
      <View style={isWide ? styles.wideGrid : undefined}>
        <View style={isWide ? styles.wideCol : undefined}>
          <SectionTitle
            right={
              <Pressable onPress={onOpenOrario} hitSlop={8} accessibilityRole="button" accessibilityLabel="Apri orario della settimana" style={({ pressed }) => pressed && styles.pressed}>
                <Text style={[styles.link, { color: colors.secondary }]}>Settimana →</Text>
              </Pressable>
            }
          >
            Orario di oggi
          </SectionTitle>
          <GlassSurface radius={24} style={styles.listCard}>
            {lessons.map((lesson, i) => {
              const state = lessonState(lesson, nowMins);
              return (
                <View
                  key={`${lesson.start}-${lesson.subject}`}
                  style={[styles.scheduleRow, state === "current" && { backgroundColor: colors.activeRow }]}
                >
                  {i > 0 && <View style={[styles.rowSeparator, styles.scheduleSeparator, { backgroundColor: colors.glassBorder }]} />}
                  <View
                    style={[
                      styles.circle,
                      state === "passed" && { backgroundColor: colors.green, borderColor: colors.green },
                      state === "current" && { backgroundColor: colors.chip, borderColor: colors.chip },
                      state === "future" && { borderColor: colors.futureBorder },
                    ]}
                  >
                    {state === "passed" ? (
                      <Ionicons name="checkmark" size={15} color={colors.background} />
                    ) : (
                      <Text style={[styles.circleText, { color: state === "current" ? colors.chipText : colors.secondary }]}>
                        {i + 1}ª
                      </Text>
                    )}
                  </View>
                  <View style={styles.flex}>
                    <Text
                      style={[
                        styles.rowTitle,
                        { color: state === "passed" ? colors.secondary : colors.text },
                        state === "current" && styles.bold,
                      ]}
                    >
                      {lesson.subject}
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.secondary }]}>
                      {lesson.teacher} · {lesson.room}
                    </Text>
                  </View>
                  <Text style={[styles.time, { color: colors.secondary }]}>{lesson.start}</Text>
                </View>
              );
            })}
          </GlassSurface>
        </View>

        <View style={isWide ? styles.wideCol : undefined}>
          <SectionTitle
            right={
              <Pressable onPress={() => setAdding((v) => !v)} hitSlop={8} accessibilityRole="button" accessibilityLabel={adding ? "Chiudi aggiunta compito" : "Aggiungi compito"} style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
                <Ionicons name={adding ? "close" : "add"} size={17} color={colors.text} />
                <Text style={[styles.link, { color: colors.text }]}>{adding ? "Chiudi" : "Aggiungi"}</Text>
              </Pressable>
            }
          >
            Da fare
          </SectionTitle>
          <GlassSurface radius={24} style={styles.listCard}>
            {adding && (
              <View style={styles.addRow}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  onSubmitEditing={submit}
                  placeholder="Nuovo compito…"
                  placeholderTextColor={colors.secondary}
                  returnKeyType="done"
                  autoFocus
                  style={[styles.input, { color: colors.text, borderColor: colors.glassBorder, backgroundColor: colors.activeRow }]}
                />
                <Pressable onPress={submit} accessibilityRole="button" accessibilityLabel="Salva compito" style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
                  <PrimaryFill />
                  <Text style={[styles.saveText, { color: colors.chipText }]}>Salva</Text>
                </Pressable>
              </View>
            )}
            {tasks.length === 0 && (
              <EmptyState
                icon="checkmark-done-outline"
                title="Nessun compito."
                actionLabel="Aggiungi"
                onAction={() => setAdding(true)}
              />
            )}
            {tasks.map((task, taskIndex) => (
              <Animated.View
                key={task.id}
                entering={FadeIn.springify().damping(21).stiffness(190)}
                exiting={FadeOut.duration(160)}
                layout={LinearTransition.springify().damping(21).stiffness(190)}
                style={styles.taskRow}
              >
                {taskIndex > 0 && <View style={[styles.rowSeparator, styles.taskSeparator, { backgroundColor: colors.glassBorder }]} />}
                <Pressable
                  onPress={() => onToggleTask(task.id)}
                  hitSlop={10}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.done }}
                  accessibilityLabel={task.done ? `Segna ${task.description} da fare` : `Completa ${task.description} e guadagna ${POINTS_PER_TASK} punti`}
                  style={[
                    styles.checkbox,
                    {
                      borderColor: task.done ? colors.green : colors.futureBorder,
                      backgroundColor: task.done ? colors.green : "transparent",
                    },
                  ]}
                >
                  {task.done && (
                    <Animated.View entering={ZoomIn.springify().damping(13).stiffness(300)}>
                      <Ionicons name="checkmark" size={14} color={colors.background} />
                    </Animated.View>
                  )}
                </Pressable>
                <View style={styles.flex}>
                  <Text style={[styles.rowTitle, { color: colors.text }, task.done && styles.done]}>
                    {task.subject}
                  </Text>
                  <Text style={[styles.rowSub, { color: colors.secondary }, task.done && styles.done]}>
                    {task.description}
                  </Text>
                </View>
                <Text style={[styles.due, { color: colors.secondary }]}>{task.due}</Text>
                <Pressable onPress={() => onDeleteTask(task.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Elimina compito ${task.description}`} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                  <Ionicons name="trash-outline" size={17} color={colors.secondary} />
                </Pressable>
              </Animated.View>
            ))}
            <Text style={[styles.pointsHint, { color: colors.secondary }]}>
              {openTasks === 0
                ? "Tutto fatto. Punti già accreditati."
                : `+${POINTS_PER_TASK} punti a consegna.`}
            </Text>
          </GlassSurface>
        </View>
      </View>

      </RiseIn>


      <RiseIn index={2}>
      <SectionTitle>Compiti Classroom</SectionTitle>
      <GlassSurface radius={24} style={styles.listCard}>
        {!classroomConnected ? (
          <View style={styles.classroomIntro}>
            <View style={styles.classroomHead}>
              <Ionicons name="school-outline" size={20} color={colors.text} />
              <Text style={[styles.classroomTitle, { color: colors.text }]}>
                Collega Google Classroom
              </Text>
            </View>
            <Text style={[styles.classroomText, { color: colors.secondary }]}>
              Consegni, il prof conferma e i punti arrivano sul saldo. Demo —
              il collegamento vero richiede il login Google della scuola.
            </Text>
            <Pressable onPress={onConnectClassroom} accessibilityRole="button" accessibilityLabel="Collega Classroom in modalità demo" style={({ pressed }) => pressed && styles.pressed}>
              <View style={styles.connectBtn}>
                <PrimaryFill />
                <Ionicons name="link-outline" size={16} color={colors.chipText} />
                <Text style={[styles.connectText, { color: colors.chipText }]}>Collega Classroom</Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={[styles.classroomText, styles.classroomNote, { color: colors.secondary }]}>
              Demo collegata. Consegni → in verifica → il prof conferma e
              accredita i punti (in demo, dopo pochi secondi).
            </Text>
            {CLASSROOM_ASSIGNMENTS.map((assignment, assignmentIndex) => {
              const delivery = deliveries[assignment.id];
              const inVerifica = delivery?.status === "pending";
              const confermato = delivery?.status === "confirmed";
              return (
                <View key={assignment.id} style={styles.assignmentRow}>
                  {assignmentIndex > 0 && <View style={[styles.rowSeparator, styles.assignmentSeparator, { backgroundColor: colors.glassBorder }]} />}
                  <View style={styles.flex}>
                    <Text style={[styles.rowTitle, { color: colors.text }, confermato && styles.done]}>
                      {assignment.subject} · +{assignment.points} pt
                    </Text>
                    <Text style={[styles.rowSub, { color: colors.secondary }, confermato && styles.done]}>
                      {inVerifica
                        ? `${assignment.title} · +${assignment.points} pt in attesa`
                        : `${assignment.title} · ${assignment.due}`}
                    </Text>
                  </View>
                  {confermato ? (
                    <View style={styles.deliveredChip}>
                      <Ionicons name="checkmark-circle" size={16} color={colors.green} />
                      <Text style={[styles.deliveredText, { color: colors.green }]}>Confermato</Text>
                    </View>
                  ) : inVerifica ? (
                    <View style={styles.deliveredChip}>
                      <Ionicons name="hourglass-outline" size={15} color={colors.secondary} />
                      <Text style={[styles.deliveredText, { color: colors.secondary }]}>In verifica</Text>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => onDeliver(assignment.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Consegna ${assignment.title}: ${assignment.points} punti in attesa di conferma del prof`}
                      style={({ pressed }) => pressed && styles.pressed}
                    >
                      <View style={styles.deliverBtn}>
                      <PrimaryFill />
                        <Text style={[styles.deliverText, { color: colors.chipText }]}>Consegna</Text>
                      </View>
                    </Pressable>
                  )}
                </View>
              );
            })}
            {CLASSROOM_ASSIGNMENTS.every(
              (a) => deliveries[a.id]?.status === "confirmed",
            ) && (
              <EmptyState
                icon="trophy-outline"
                title="Tutti confermati. Punti accreditati."
              />
            )}
          </>
        )}
      </GlassSurface>
      </RiseIn>

      <RiseIn index={3}>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: colors.secondary }]}>Consegnati</Text>
          <Text style={[styles.statNumber, { color: colors.text }]}>{Object.keys(deliveries).length}</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: colors.secondary }]}>Presenze</Text>
          <Text style={[styles.statNumber, { color: colors.text }]}>94%</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: colors.secondary }]}>Punti</Text>
          <Text style={[styles.statNumber, { color: colors.text }]}>{points}</Text>
          {pendingPoints > 0 && (
            <Text style={[styles.statPending, { color: colors.secondary }]}>
              +{pendingPoints} in attesa
            </Text>
          )}
        </View>
      </View>

      </RiseIn>

      <RiseIn index={4}>
      <View style={styles.assembly}>
        <Ionicons name="megaphone-outline" size={15} color={colors.secondary} />
        <Text style={[styles.assemblyText, { color: colors.secondary }]}>
          Assemblea d’istituto · Venerdì, Aula magna
        </Text>
      </View>
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  date: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 8 },
  pageTitle: { fontFamily: "Inter_600SemiBold", fontSize: 32, lineHeight: 36, letterSpacing: -1, marginBottom: 32 },
  hero: { padding: 24, marginBottom: 8 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 },
  heroMeta: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 16, letterSpacing: 0.8, textTransform: "uppercase", flex: 1, fontVariant: ["tabular-nums"] },
  subjectWrap: { alignSelf: "flex-start", justifyContent: "center", marginBottom: 10 },
  highlighter: { position: "absolute", left: -2, right: -4, height: 13, bottom: 3, borderRadius: 3 },
  subjectTitle: { fontFamily: "Inter_600SemiBold", fontSize: 34, lineHeight: 40, letterSpacing: -0.9, marginBottom: 8 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  metaDot: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20, marginHorizontal: 2 },
  meta: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18 },
  tickRow: { flexDirection: "row", gap: 4, marginTop: 24 },
  tick: { height: 3, flex: 1, borderRadius: 2 },
  bellRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 12 },
  bellText: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  wideGrid: { flexDirection: "row", alignItems: "flex-start", gap: 24 },
  wideCol: { flex: 1, minWidth: 0 },
  link: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 16 },
  pressed: { opacity: 0.68 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44, paddingHorizontal: 6 },
  listCard: { padding: 8, marginBottom: 8 },
  rowSeparator: { position: "absolute", top: 0, right: 12, height: StyleSheet.hairlineWidth, opacity: 0.72 },
  scheduleSeparator: { left: 52 },
  taskSeparator: { left: 50 },
  assignmentSeparator: { left: 12 },
  scheduleRow: { position: "relative", minHeight: 60, flexDirection: "row", alignItems: "center", borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  circle: { width: 28, height: 28, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: "center", justifyContent: "center", marginRight: 12 },
  circleText: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 14, fontVariant: ["tabular-nums"] },
  subjectBar: { width: 4, height: 28, borderRadius: 2, marginHorizontal: 10 },
  rowTitle: { fontFamily: "Inter_500Medium", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  bold: { fontFamily: "Inter_600SemiBold" },
  rowSub: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginTop: 2 },
  time: { fontFamily: "Inter_500Medium", fontSize: 13, lineHeight: 16, fontVariant: ["tabular-nums"], marginLeft: 12 },
  addRow: { flexDirection: "row", gap: 8, padding: 8 },
  input: { flex: 1, minHeight: 44, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 14, fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20 },
  saveBtn: { minHeight: 44, borderRadius: 16, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  saveText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  empty: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 20, padding: 16 },
  taskRow: { position: "relative", minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 8 },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  done: { textDecorationLine: "line-through", opacity: 0.6 },
  due: { fontFamily: "Inter_500Medium", fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  heroState: { fontFamily: "Inter_600SemiBold", fontSize: 12.5 },
  pointsHint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 16, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 12 },
  stats: { flexDirection: "row", alignItems: "center", paddingVertical: 24, marginTop: 24, marginBottom: 8 },
  stat: { flex: 1, alignItems: "center" },
  statLabel: { fontFamily: "Inter_600SemiBold", fontSize: 10, lineHeight: 14, letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 4 },
  statNumber: { fontFamily: "Inter_600SemiBold", fontSize: 28, lineHeight: 32, letterSpacing: -0.5, fontVariant: ["tabular-nums"] },
  statPending: { fontFamily: "Inter_500Medium", fontSize: 12, lineHeight: 16, marginTop: 2, fontVariant: ["tabular-nums"] },
  divider: { width: StyleSheet.hairlineWidth, height: 40, opacity: 0.72 },
  assembly: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4, paddingVertical: 20 },
  assemblyIcon: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  assemblyText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 13, lineHeight: 18 },
  classroomIntro: { padding: 16, gap: 12 },
  classroomHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  classroomTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16, lineHeight: 20, letterSpacing: -0.2 },
  classroomText: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
  classroomNote: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8 },
  connectBtn: { minHeight: 52, borderRadius: 16, overflow: "hidden", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  connectText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  assignmentRow: { position: "relative", minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 8 },
  deliverBtn: { minHeight: 44, borderRadius: 14, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  deliverText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  deliveredChip: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40 },
  deliveredText: { fontFamily: "Inter_600SemiBold", fontSize: 12, lineHeight: 16 },
});
