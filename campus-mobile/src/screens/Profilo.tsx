import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { GlassSurface, hasNativeGlass } from "../components/Glass";
import { RiseIn, SPRING } from "../components/motion";
import { EmptyState, GlassChip, ProgressBar, SectionTitle } from "../components/ui";
import { POINTS_PER_TASK, PointsEntry, REWARDS, WHEEL_COST } from "../data/campus";
import { PaletteName, paletteSwatches, ThemeName } from "../constants/theme";
import { useTheme } from "../theme/ThemeContext";

export type Settings = {
  deadlineAlerts: boolean;
  morningSummary: boolean;
};

type Props = {
  points: number;
  pendingPoints: number;
  settings: Settings;
  onChangeSettings: (next: Settings) => void;
  ledger: PointsEntry[];
  onOpenOnboarding: () => void;
};

const ECONOMY: { label: string; value: string }[] = [
  { label: "Consegna Classroom → in verifica", value: "+30…80 pt" },
  { label: "Confermato dal prof → spendibili", value: "accredito" },
  { label: "Compito personale, subito", value: `+${POINTS_PER_TASK} pt` },
  { label: "Giro ruota (o pubblicità gratis)", value: `-${WHEEL_COST} pt` },
];


type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  swatches?: string[];
};

/** Selettore a due opzioni con thumb in vetro che scivola (tema, palette). */
function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityPrefix,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  accessibilityPrefix: string;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const thumbX = useSharedValue(0);
  const stretch = useSharedValue(1);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const pillWidth = width > 0 ? (width - 4) / options.length : 0;

  useEffect(() => {
    if (!pillWidth) return;
    stretch.value = withSequence(withTiming(1.06, { duration: 100 }), withSpring(1, SPRING.slide));
    thumbX.value = withSpring(index * (pillWidth + 4), SPRING.slide);
  }, [index, pillWidth, stretch, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    left: thumbX.value,
    transform: [{ scaleX: stretch.value }],
  }));

  return (
    <View style={styles.segment} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {pillWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.segmentThumb, { width: pillWidth }, thumbStyle]}
        >
          <GlassSurface radius={16} interactive strong style={styles.segmentThumbGlass} />
        </Animated.View>
      )}
      {options.map((option) => {
        const active = value === option.value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityLabel={`${accessibilityPrefix} ${option.label}`}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.segmentPress, pressed && styles.pressed]}
          >
            <View style={styles.segmentBtn}>
              {option.icon && (
                <Ionicons
                  name={option.icon}
                  size={16}
                  color={active ? colors.text : colors.secondary}
                />
              )}
              {option.swatches && (
                <View style={styles.swatchRow}>
                  {option.swatches.map((c) => (
                    <View
                      key={c}
                      style={[styles.swatch, { backgroundColor: c, borderColor: colors.glassBorder }]}
                    />
                  ))}
                </View>
              )}
              <Text
                style={[styles.segmentText, { color: active ? colors.text : colors.secondary }]}
              >
                {option.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProfiloScreen({ points, pendingPoints, settings, onChangeSettings, ledger, onOpenOnboarding }: Props) {
  const { themeName, paletteName, colors, setThemeName, setPaletteName } = useTheme();
  const level = Math.floor(points / 300) + 1;
  const levelProgress = (points % 300) / 300;

  return (
    <View>
      <Text style={[styles.kicker, { color: colors.secondary }]}>Il tuo Campus</Text>
      <Text style={[styles.pageTitle, { color: colors.text }]}>Profilo</Text>

      <RiseIn index={0}>
      <GlassSurface radius={28} wash={colors.heroGradient} style={styles.hero}>
        <View style={styles.heroRow}>
          <View style={[styles.avatar, { backgroundColor: colors.activeRow, borderColor: colors.glassBorder }]}>
            <Text style={[styles.avatarText, { color: colors.text }]}>SA</Text>
          </View>
          <View style={styles.flex}>
            <Text style={[styles.name, { color: colors.text }]}>Sami Addahre</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>Classe informatica</Text>
          </View>
          <GlassChip label={`Livello ${level}`} />
        </View>
        <View style={styles.pointsRow}>
          <Text style={[styles.points, { color: colors.text }]}>{points}</Text>
          <Text style={[styles.pointsLabel, { color: colors.secondary }]}>
            punti dalle consegne Classroom, al netto di ruota e asta
          </Text>
        </View>
        <ProgressBar value={levelProgress} color={colors.green} />
        <Text style={[styles.hint, { color: colors.secondary }]}>
          {300 - (points % 300)} punti al livello {level + 1}
          {pendingPoints > 0
            ? ` · +${pendingPoints} pt in attesa di conferma del prof`
            : ""}
        </Text>
      </GlassSurface>
      </RiseIn>

      <RiseIn index={1}>
      <SectionTitle>Premi in asta</SectionTitle>
      <Text style={[styles.meta, styles.auctionNote, { color: colors.secondary }]}>
        Si vincono all’asta del weekend, nella tab Premi.
      </Text>
      <View style={styles.rewardList}>
        {REWARDS.map((reward) => {
          const unlocked = points >= reward.cost;
          return (
            <GlassSurface
              key={reward.id}
              radius={24}
              variant={unlocked ? "regular" : "clear"}
              tint={unlocked ? `${colors.green}2E` : undefined}
              style={styles.reward}
            >
              <View style={[styles.rewardIcon, { borderColor: colors.glassBorder }]}>
                <Ionicons name={reward.icon} size={19} color={unlocked ? colors.green : colors.secondary} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.rewardTitle, { color: colors.text }]}>{reward.title}</Text>
                <Text style={[styles.meta, { color: colors.secondary }]}>{reward.detail}</Text>
                {!unlocked && (
                  <View style={styles.rewardProgress}>
                    <ProgressBar value={points / reward.cost} color={colors.materia.matematica} />
                  </View>
                )}
              </View>
              <GlassChip label={unlocked ? "Sbloccato" : `${reward.cost} pt`} />
            </GlassSurface>
          );
        })}
      </View>

      </RiseIn>

      <RiseIn index={2}>
      <SectionTitle>Aspetto</SectionTitle>
      <GlassSurface radius={24} style={styles.card}>
        <View style={styles.settingCol}>
          <View>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Palette</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              {paletteName === "ardesia"
                ? "Ardesia: blu-grigio profondo, matte"
                : "Vino: nero, prugna e vino, matte"}
            </Text>
          </View>
          <Segmented<PaletteName>
            accessibilityPrefix="Palette"
            value={paletteName}
            onChange={setPaletteName}
            options={[
              { value: "ardesia", label: "Ardesia", swatches: paletteSwatches.ardesia },
              { value: "vino", label: "Vino", swatches: paletteSwatches.vino },
            ]}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
        <View style={styles.settingRow}>
          <View style={styles.flex}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Tema</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>Vetro scuro o chiaro, salvato sul telefono</Text>
          </View>
          <Segmented<ThemeName>
            accessibilityPrefix="Tema"
            value={themeName}
            onChange={setThemeName}
            options={[
              { value: "scuro", label: "Scuro", icon: "moon-outline" },
              { value: "chiaro", label: "Chiaro", icon: "sunny-outline" },
            ]}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
        <View style={styles.settingRow}>
          <View style={styles.flex}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Liquid Glass</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              {hasNativeGlass
                ? "Nativo attivo su questo iPhone (iOS 26+)"
                : "Fallback blur attivo: il nativo richiede iPhone con iOS 26+"}
            </Text>
          </View>
          <Ionicons
            name={hasNativeGlass ? "checkmark-circle" : "layers-outline"}
            size={20}
            color={hasNativeGlass ? colors.green : colors.secondary}
          />
        </View>
      </GlassSurface>

      </RiseIn>

      <RiseIn index={3}>
      <SectionTitle>Punti</SectionTitle>
      <GlassSurface radius={24} style={styles.card}>
        {ECONOMY.map((row, i) => (
          <View key={row.label}>
            {i > 0 && <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />}
            <View style={styles.settingRow}>
              <Text style={[styles.settingTitle, styles.flex, { color: colors.text }]}>{row.label}</Text>
              <Text style={[styles.economyValue, { color: colors.text }]}>{row.value}</Text>
            </View>
          </View>
        ))}
      </GlassSurface>

      <SectionTitle>Ultimi movimenti</SectionTitle>
      <GlassSurface radius={24} style={styles.card}>
        {ledger.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="Nessun movimento."
          />
        ) : (
          ledger.slice(0, 5).map((entry, i) => (
            <View key={entry.id}>
              {i > 0 && <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />}
              <View style={styles.ledgerRow}>
                <View style={styles.flex}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>{entry.label}</Text>
                </View>
                <Text style={[styles.economyValue, { color: entry.pending || entry.delta < 0 ? colors.secondary : colors.green }]}>
                  {entry.delta >= 0 ? "+" : ""}{entry.delta} pt{entry.pending ? " in attesa" : ""}
                </Text>
              </View>
            </View>
          ))
        )}
      </GlassSurface>

      <Pressable
        onPress={onOpenOnboarding}
        accessibilityRole="button"
        accessibilityLabel="Rivedi come funziona Campus"
        style={({ pressed }) => [styles.howItWorks, pressed && styles.pressed]}
      >
        <Ionicons name="help-circle-outline" size={19} color={colors.text} />
        <Text style={[styles.settingTitle, styles.flex, { color: colors.text }]}>Come funziona</Text>
        <Ionicons name="chevron-forward" size={17} color={colors.secondary} />
      </Pressable>
      </RiseIn>

      <RiseIn index={4}>
      <SectionTitle>Notifiche</SectionTitle>
      <GlassSurface radius={24} style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.flex}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Scadenze 48 ore prima</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>Avviso prima che un compito scada</Text>
          </View>
          <Switch
            accessibilityLabel="Avvisi scadenze 48 ore prima"
            value={settings.deadlineAlerts}
            onValueChange={(v) => onChangeSettings({ ...settings, deadlineAlerts: v })}
            trackColor={{ true: colors.green, false: colors.futureBorder }}
            thumbColor={themeName === "scuro" ? colors.text : colors.card}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
        <View style={styles.settingRow}>
          <View style={styles.flex}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Riepilogo del mattino</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>Lezioni e compiti del giorno alle 7:30</Text>
          </View>
          <Switch
            accessibilityLabel="Riepilogo del mattino"
            value={settings.morningSummary}
            onValueChange={(v) => onChangeSettings({ ...settings, morningSummary: v })}
            trackColor={{ true: colors.green, false: colors.futureBorder }}
            thumbColor={themeName === "scuro" ? colors.text : colors.card}
          />
        </View>
      </GlassSurface>
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  kicker: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 8 },
  pageTitle: { fontFamily: "Inter_600SemiBold", fontSize: 32, lineHeight: 36, letterSpacing: -1, marginBottom: 32 },
  hero: { padding: 24, marginBottom: 8 },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 24 },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: "Inter_600SemiBold", fontSize: 18, lineHeight: 22, letterSpacing: 0.4 },
  name: { fontFamily: "Inter_600SemiBold", fontSize: 20, lineHeight: 24, letterSpacing: -0.3 },
  meta: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginTop: 2 },
  pointsRow: { flexDirection: "row", alignItems: "baseline", gap: 12, marginBottom: 12 },
  points: { fontFamily: "Inter_600SemiBold", fontSize: 42, lineHeight: 46, letterSpacing: -1, fontVariant: ["tabular-nums"] },
  pointsLabel: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, flex: 1 },
  hint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 16, marginTop: 8, fontVariant: ["tabular-nums"] },
  rewardList: { gap: 12, marginBottom: 8 },
  auctionNote: { marginBottom: 16, fontSize: 13, lineHeight: 19 },
  reward: { flexDirection: "row", alignItems: "center", gap: 16, padding: 20 },
  rewardIcon: { width: 44, height: 44, borderRadius: 14, borderWidth: 0, alignItems: "center", justifyContent: "center" },
  rewardTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  rewardProgress: { marginTop: 12, maxWidth: 220 },
  card: { paddingHorizontal: 20, paddingVertical: 4, marginBottom: 8 },
  settingRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 12 },
  settingCol: { gap: 12, paddingVertical: 16 },
  settingTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  divider: { height: StyleSheet.hairlineWidth, opacity: 0.72 },
  pressed: { opacity: 0.68 },
  segment: { flexDirection: "row", gap: 4, minWidth: 196 },
  segmentThumb: { position: "absolute", top: 0, bottom: 0, left: 0 },
  segmentThumbGlass: { flex: 1, shadowOpacity: 0, elevation: 0 },
  segmentPress: { flex: 1 },
  segmentBtn: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 12 },
  segmentText: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 16 },
  economyValue: { fontFamily: "Inter_600SemiBold", fontSize: 14, lineHeight: 18, fontVariant: ["tabular-nums"] },
  ledgerRow: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 10 },
  howItWorks: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 4, marginTop: 8 },
  swatchRow: { flexDirection: "row", gap: 2 },
  swatch: { width: 7, height: 7, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth },
});
