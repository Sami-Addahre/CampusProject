import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Backdrop } from "../components/Backdrop";
import { PopOnChange, SPRING } from "../components/motion";
import { GlassGroup, GlassSurface } from "../components/Glass";
import { Onboarding } from "../components/Onboarding";
import {
  AUCTION_CAPS,
  AUCTION_SEED,
  AuctionState,
  BASE_POINTS,
  CLASSMATES,
  CLASSROOM_ASSIGNMENTS,
  CLASSROOM_CONFIRM_DELAY_MS,
  CLASSROOM_EMPTY,
  ClassroomState,
  POINTS_PER_TASK,
  PointsEntry,
  SEED_TASKS,
  Task,
  confirmDueDeliveries,
  confirmedClassroomPoints,
  normalizeClassroomState,
  pendingClassroomPoints,
} from "../data/campus";
import { OggiScreen } from "../screens/Oggi";
import { OrarioScreen } from "../screens/Orario";
import { ProfiloScreen, Settings } from "../screens/Profilo";
import { PremiScreen } from "../screens/Premi";
import { useTheme } from "../theme/ThemeContext";

type TabKey = "oggi" | "orario" | "premi" | "profilo";

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "oggi", label: "Oggi", icon: "today-outline", activeIcon: "today" },
  { key: "orario", label: "Orario", icon: "time-outline", activeIcon: "time" },
  { key: "premi", label: "Premi", icon: "gift-outline", activeIcon: "gift" },
  { key: "profilo", label: "Profilo", icon: "person-outline", activeIcon: "person" },
];

const KEYS = {
  tasks: "campus-tasks-v1",
  settings: "campus-settings-v1",
  classroom: "campus-classroom-v2",
  wallet: "campus-wallet-v2",
  auction: "campus-auction-v2",
  ledger: "campus-ledger-v1",
  onboarding: "campus-onboarding-v1",
};

async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function HomeScreen() {
  const { themeName, colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 800;
  const [tab, setTab] = useState<TabKey>(() => {
    // Web preview deep link: ?tab=premi
    if (typeof window !== "undefined") {
      const wanted = new URLSearchParams(window.location.search).get("tab");
      if (wanted === "orario" || wanted === "premi" || wanted === "profilo") return wanted;
    }
    return "oggi";
  });
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [classroom, setClassroom] = useState<ClassroomState>(CLASSROOM_EMPTY);
  // Specchio sincrono dello stato Classroom: la conferma del prof lo aggiorna
  // subito, così timer/riavvii ripetuti non accreditano mai due volte.
  const classroomRef = useRef(classroom);
  const applyClassroom = useCallback((next: ClassroomState) => {
    classroomRef.current = next;
    setClassroom(next);
  }, []);
  // Saldo unico: base + consegne - spese ruota/asta + vincite.
  // walletDelta accumula spese e vincite (ruota, riserve asta, rimborsi).
  const [walletDelta, setWalletDelta] = useState(0);
  const [auction, setAuction] = useState<AuctionState>(AUCTION_SEED);
  const auctionRef = useRef(auction);
  useEffect(() => {
    auctionRef.current = auction;
  }, [auction]);
  const rivalTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [settings, setSettings] = useState<Settings>({
    deadlineAlerts: true,
    morningSummary: false,
  });
  const [ledger, setLedger] = useState<PointsEntry[]>([]);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const fade = useSharedValue(1);
  const shiftX = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const thumbX = useSharedValue(0);
  const thumbStretch = useSharedValue(1);
  const [barWidth, setBarWidth] = useState(0);
  const scrollRef = useRef<Animated.ScrollView>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      loadJSON(KEYS.tasks, SEED_TASKS),
      loadJSON<unknown>(KEYS.classroom, CLASSROOM_EMPTY),
      loadJSON(KEYS.wallet, 0),
      loadJSON<AuctionState>(KEYS.auction, AUCTION_SEED),
      loadJSON(KEYS.settings, { deadlineAlerts: true, morningSummary: false }),
      loadJSON<PointsEntry[]>(KEYS.ledger, []),
      loadJSON(KEYS.onboarding, false),
    ]).then(([savedTasks, savedClassroom, savedWallet, savedAuction, savedSettings, savedLedger, onboardingDone]) => {
      if (!alive) return;
      setTasks(savedTasks);
      // Migra il vecchio formato (deliveredIds) e riprende le attese salvate:
      // se la scadenza è già passata, l'effetto timer conferma una volta sola.
      const restoredClassroom = normalizeClassroomState(savedClassroom);
      applyClassroom(
        typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("classroom") === "1"
          ? { ...restoredClassroom, connected: true }
          : restoredClassroom,
      );
      setWalletDelta(savedWallet);
      setAuction(savedAuction);
      setSettings(savedSettings);
      // Riallinea lo storico: una voce ancora "in verifica" per una consegna
      // già confermata (chiusura proprio durante l'accredito) diventa confermata.
      setLedger(
        savedLedger.map((entry) =>
          entry.pending &&
          entry.assignmentId !== undefined &&
          restoredClassroom.deliveries[entry.assignmentId]?.status === "confirmed"
            ? {
                ...entry,
                label: entry.label.replace("In verifica", "Confermato dal prof"),
                pending: false,
              }
            : entry,
        ),
      );
      // Primo avvio: onboarding. Web preview: ?onboarding=1 lo forza.
      const forced =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("onboarding") === "1";
      const skipped =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("onboarding") === "0";
      setOnboardingOpen(!skipped && (forced || !onboardingDone));
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, [applyClassroom]);

  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.tasks, JSON.stringify(tasks));
  }, [tasks, hydrated]);
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.classroom, JSON.stringify(classroom));
  }, [classroom, hydrated]);
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.wallet, JSON.stringify(walletDelta));
  }, [walletDelta, hydrated]);
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.auction, JSON.stringify(auction));
  }, [auction, hydrated]);
  useEffect(
    () => () => {
      rivalTimers.current.forEach(clearTimeout);
    },
    [],
  );
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
  }, [settings, hydrated]);
  useEffect(() => {
    if (hydrated) void AsyncStorage.setItem(KEYS.ledger, JSON.stringify(ledger));
  }, [ledger, hydrated]);

  // Conferma del prof (simulata in demo): accredita le consegne in verifica
  // la cui attesa è scaduta. Idempotente grazie a confirmDueDeliveries +
  // classroomRef aggiornato subito: nessun doppio accredito a riavvii multipli.
  const confirmDue = useCallback(() => {
    const now = Date.now();
    const { state: next, confirmed } = confirmDueDeliveries(classroomRef.current, now);
    if (confirmed.length === 0) return;
    applyClassroom(next);
    // Storico: la voce "in verifica" diventa "confermato" (una sola voce).
    // Se la voce attesa è uscita dagli ultimi 30 movimenti, la ricreiamo.
    setLedger((items) => {
      const updated = items.map((entry) => {
        const assignment = confirmed.find((a) => a.id === entry.assignmentId && entry.pending);
        return assignment
          ? { ...entry, label: `Confermato dal prof · ${assignment.subject}`, pending: false }
          : entry;
      });
      const missing = confirmed.filter(
        (a) => !updated.some((entry) => entry.assignmentId === a.id),
      );
      return [
        ...missing.map((a) => ({
          id: `classroom-${a.id}`,
          label: `Confermato dal prof · ${a.subject}`,
          delta: a.points,
          at: now,
          assignmentId: a.id,
        })),
        ...updated,
      ].slice(0, 30);
    });
  }, [applyClassroom]);

  // Timer sulla prossima scadenza salvata: copre consegna in app, rientro
  // prima della scadenza (riprende il tempo rimasto) e rientro dopo
  // (scadenza passata -> conferma immediata, una volta sola).
  useEffect(() => {
    if (!hydrated) return;
    const pending = Object.values(classroom.deliveries).filter(
      (d) => d.status === "pending",
    );
    if (pending.length === 0) return;
    const nextAt = Math.min(...pending.map((d) => d.confirmAt));
    const timer = setTimeout(confirmDue, Math.max(0, nextAt - Date.now()));
    return () => clearTimeout(timer);
  }, [hydrated, classroom, confirmDue]);

  // Se l'app torna in primo piano dopo la scadenza, conferma subito.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") confirmDue();
    });
    return () => sub.remove();
  }, [confirmDue]);

  const recordEntry = (label: string, delta: number) => {
    if (delta === 0) return;
    setLedger((items) =>
      [{ id: `${Date.now()}-${Math.random()}`, label, delta, at: Date.now() }, ...items].slice(0, 30),
    );
  };

  // Saldo spendibile: le consegne Classroom contano solo dopo la conferma
  // del prof. Quelle in verifica stanno a parte in pendingPoints.
  const points = useMemo(
    () =>
      BASE_POINTS +
      tasks.filter((t) => t.done).length * POINTS_PER_TASK +
      confirmedClassroomPoints(classroom) +
      walletDelta,
    [tasks, classroom, walletDelta],
  );
  const pendingPoints = useMemo(() => pendingClassroomPoints(classroom), [classroom]);

  const adjustPoints = (delta: number, label?: string) => {
    setWalletDelta((d) => d + delta);
    if (label) recordEntry(label, delta);
  };

  const placeBid = (prizeId: number, amount: number) => {
    const bids = auctionRef.current[prizeId] ?? [];
    const myOld = bids.find((b) => b.mine);
    const top = [...bids].sort((a, b) => b.amount - a.amount)[0];
    if (top && amount < top.amount + 10) return;
    if (amount > points + (myOld?.amount ?? 0)) return;
    // Riserva i punti: scala solo la differenza se stavi già vincendo.
    adjustPoints(-(amount - (myOld?.amount ?? 0)), "Offerta asta riservata");
    setAuction((state) => ({
      ...state,
      [prizeId]: [
        ...(state[prizeId] ?? []).filter((b) => !b.mine),
        { name: "Tu", amount, mine: true },
      ],
    }));
    // Rilancio simulato di un compagno dopo qualche secondo (demo locale).
    const timer = setTimeout(
      () => {
        const current = auctionRef.current[prizeId] ?? [];
        const currentTop = [...current].sort((a, b) => b.amount - a.amount)[0];
        if (!currentTop?.mine) return;
        if (Math.random() > 0.65) return; // a volte nessuno rilancia
        const raise = 10 * (1 + Math.floor(Math.random() * 3));
        const rivalAmount = currentTop.amount + raise;
        if (rivalAmount > (AUCTION_CAPS[prizeId] ?? Infinity)) return;
        const rival =
          CLASSMATES[Math.floor(Math.random() * CLASSMATES.length)];
        // Ti restituiamo i punti riservati: ora vince il compagno.
        adjustPoints(currentTop.amount, "Rimborso asta: rilancio compagno");
        setAuction((state) => ({
          ...state,
          [prizeId]: [
            ...(state[prizeId] ?? []),
            { name: rival, amount: rivalAmount },
          ],
        }));
      },
      2500 + Math.random() * 3000,
    );
    rivalTimers.current.push(timer);
  };

  const tabIndex = TABS.findIndex((t) => t.key === tab);
  const thumbWidth = barWidth > 0 ? (barWidth - 12) / TABS.length : 0;

  // The liquid thumb: slides by layout position (so GlassContainer can merge
  // it with the bar on iOS 26) and stretches a little while it travels.
  useEffect(() => {
    if (!thumbWidth) return;
    thumbStretch.value = withSequence(
      withTiming(1.1, { duration: 130 }),
      withSpring(1, SPRING.slide),
    );
    thumbX.value = withSpring(6 + tabIndex * thumbWidth, SPRING.slide);
  }, [tabIndex, thumbWidth, thumbStretch, thumbX]);

  const switchTab = (next: TabKey) => {
    if (next === tab) return;
    const direction = TABS.findIndex((t) => t.key === next) > tabIndex ? 1 : -1;
    // iOS switches content immediately; the glass thumb does the travelling.
    setTab(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    shiftX.value = 16 * direction;
    shiftX.value = withSpring(0, SPRING.settle);
    fade.value = 0.45;
    fade.value = withTiming(1, { duration: 160 });
  };

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const contentStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateX: shiftX.value }],
  }));

  // iOS 26 behaviour: the floating bar tucks itself smaller while you scroll.
  const tabBarStyle = useAnimatedStyle(() => {
    const tucked = scrollY.value > 60;
    return {
      transform: [
        { scale: withSpring(tucked ? 0.93 : 1, SPRING.settle) },
        { translateY: withSpring(tucked ? 6 : 0, SPRING.settle) },
      ],
    };
  });

  const thumbStyle = useAnimatedStyle(() => ({
    left: thumbX.value,
    transform: [{ scaleX: thumbStretch.value }],
  }));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={themeName === "scuro" ? "light-content" : "dark-content"} />
      <Backdrop />

      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={[styles.content, isWide && styles.contentWide]}>
          <View style={styles.topBar}>
            <View style={styles.brand}>
              <GlassSurface radius={14} interactive style={styles.logo}>
                <Ionicons name="school" size={18} color={colors.text} />
              </GlassSurface>
              <View>
                <Text style={[styles.brandName, { color: colors.text }]}>Campus</Text>
                <Text style={[styles.brandSub, { color: colors.secondary }]}>Kyzen Studios</Text>
              </View>
            </View>
            <PopOnChange trigger={points}>
              <GlassSurface radius={999} variant="clear" interactive style={styles.pointsPill}>
                <Ionicons name="star" size={13} color={colors.green} />
                <Text style={[styles.pointsText, { color: colors.text }]}>{points} pt</Text>
              </GlassSurface>
            </PopOnChange>
          </View>

          <Animated.View style={contentStyle}>
            {tab === "oggi" && (
              <OggiScreen
                tasks={tasks}
                points={points}
                pendingPoints={pendingPoints}
                classroomConnected={classroom.connected}
                deliveries={classroom.deliveries}
                onConnectClassroom={() =>
                  applyClassroom({ ...classroomRef.current, connected: true })
                }
                onDeliver={(id) => {
                  // Consegna -> "in verifica": saldo invariato, punti in attesa.
                  // La conferma del prof (simulata in demo) accredita dopo ~8s.
                  const state = classroomRef.current;
                  if (state.deliveries[id]) return;
                  const assignment = CLASSROOM_ASSIGNMENTS.find((a) => a.id === id);
                  if (!assignment) return;
                  applyClassroom({
                    ...state,
                    deliveries: {
                      ...state.deliveries,
                      [id]: {
                        status: "pending",
                        confirmAt: Date.now() + CLASSROOM_CONFIRM_DELAY_MS,
                      },
                    },
                  });
                  setLedger((items) =>
                    items.some((entry) => entry.assignmentId === id)
                      ? items
                      : [
                          {
                            id: `classroom-${id}`,
                            label: `In verifica · ${assignment.subject}`,
                            delta: assignment.points,
                            at: Date.now(),
                            pending: true,
                            assignmentId: id,
                          },
                          ...items,
                        ].slice(0, 30),
                  );
                }}
                onToggleTask={(id) => {
                  const task = tasks.find((t) => t.id === id);
                  setTasks((items) =>
                    items.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
                  );
                  if (task) {
                    recordEntry(
                      task.done ? `Compito riaperto · ${task.subject}` : `Compito completato · ${task.subject}`,
                      task.done ? -POINTS_PER_TASK : POINTS_PER_TASK,
                    );
                  }
                }}
                onAddTask={(description) =>
                  setTasks((items) => [
                    ...items,
                    { id: Date.now(), subject: "Compito", description, due: "Domani", done: false },
                  ])
                }
                onDeleteTask={(id) => setTasks((items) => items.filter((t) => t.id !== id))}
                onOpenOrario={() => switchTab("orario")}
              />
            )}
            {tab === "orario" && <OrarioScreen />}
            {tab === "premi" && (
              <PremiScreen
                points={points}
                auction={auction}
                onAdjustPoints={adjustPoints}
                onPlaceBid={placeBid}
              />
            )}
            {tab === "profilo" && (
              <ProfiloScreen
                points={points}
                pendingPoints={pendingPoints}
                settings={settings}
                onChangeSettings={setSettings}
                ledger={ledger}
                onOpenOnboarding={() => setOnboardingOpen(true)}
              />
            )}
          </Animated.View>
        </View>
      </Animated.ScrollView>

      {/* Floating Liquid Glass tab bar: the thumb slides and merges inside
          the container on iOS 26, and the bar tucks smaller on scroll. */}
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.tabWrap,
          isWide && { width: 560, left: (width - 560) / 2, right: "auto" },
          tabBarStyle,
        ]}
      >
        <GlassGroup spacing={14}>
          <GlassSurface
            radius={32}
            interactive
            strong
            tint={colors.tabGlass}
            wash={colors.tabGradient}
            borderColor={colors.tabBorder}
            style={styles.tabBar}
          >
            <View
              style={styles.tabRow}
              onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            >
              {thumbWidth > 0 && (
                <Animated.View
                  pointerEvents="none"
                  style={[styles.thumb, { width: thumbWidth }, thumbStyle]}
                >
                  <GlassSurface
                    radius={26}
                    variant="clear"
                    interactive
                    tint={colors.tabThumb}
                    borderColor={colors.tabBorder}
                    style={styles.thumbGlass}
                  />
                </Animated.View>
              )}
              {TABS.map((item) => {
                const active = item.key === tab;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => switchTab(item.key)}
                    accessibilityRole="tab"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [styles.tabPress, pressed && styles.tabPressed]}
                  >
                    <View style={styles.tabInner}>
                      <Ionicons
                        name={active ? item.activeIcon : item.icon}
                        size={20}
                        color={active ? colors.tabText : colors.tabMuted}
                      />
                      <Text
                        style={[
                          styles.tabLabel,
                          active && styles.tabLabelActive,
                          { color: active ? colors.tabText : colors.tabMuted },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </GlassSurface>
        </GlassGroup>
      </Animated.View>

      <Onboarding
        visible={onboardingOpen}
        classroomConnected={classroom.connected}
        onConnectClassroom={() =>
          applyClassroom({ ...classroomRef.current, connected: true })
        }
        onDone={() => {
          setOnboardingOpen(false);
          void AsyncStorage.setItem(KEYS.onboarding, JSON.stringify(true));
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { width: "100%", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 120 },
  content: { width: "100%" },
  contentWide: { maxWidth: 960, alignSelf: "center" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  brandName: { fontFamily: "Fraunces_700Bold", fontSize: 18, lineHeight: 20, letterSpacing: -0.2 },
  brandSub: { fontFamily: "Inter_400Regular", fontSize: 11, lineHeight: 14, marginTop: 2 },
  pointsPill: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
  },
  pointsText: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 16, fontVariant: ["tabular-nums"] },
  tabWrap: { position: "absolute", left: 20, right: 20, bottom: 16 },
  tabBar: { padding: 6 },
  tabRow: { flexDirection: "row", alignItems: "center" },
  thumb: {
    position: "absolute",
    borderRadius: 26,
    overflow: "hidden",
    top: 0,
    bottom: 0,
    left: 6,
  },
  thumbGlass: { flex: 1, shadowOpacity: 0, elevation: 0 },
  tabPress: { flex: 1 },
  tabPressed: { opacity: 0.72 },
  tabInner: {
    minHeight: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
  },
  tabLabel: { fontFamily: "Inter_500Medium", fontSize: 11, lineHeight: 14, letterSpacing: 0.1 },
  tabLabelActive: { fontFamily: "Inter_600SemiBold" },
});
