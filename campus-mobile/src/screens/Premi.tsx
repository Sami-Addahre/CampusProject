import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useRef, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";

import { GlassSurface } from "../components/Glass";
import { PressScale, RiseIn } from "../components/motion";
import { EmptyState, PrimaryFill, SectionTitle } from "../components/ui";
import {
  AuctionState,
  REWARDS,
  WHEEL_COST,
  WHEEL_SEGMENTS,
  auctionCountdown,
  isAuctionOpen,
  spinWheelIndex,
} from "../data/campus";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  points: number;
  auction: AuctionState;
  /** Accredita (positivo) o scala (negativo) punti dal saldo unico. */
  onAdjustPoints: (delta: number, label?: string) => void;
  /** Registra la tua offerta; i punti vengono riservati/scalati dal saldo. */
  onPlaceBid: (prizeId: number, amount: number) => void;
};

const WHEEL_SIZE = 304;
const CENTER = WHEEL_SIZE / 2;
const RING_R = CENTER - 2; // anello esterno con le luci
const BULB_R = CENTER - 13; // raggio su cui stanno i bulbi
const SEG_R = CENTER - 26; // raggio dei settori
const SEGMENT_ANGLE = 360 / WHEEL_SEGMENTS.length;
const BULBS = 16;
const HISTORY_KEY = "campus-wheel-history-v1";

function polar(angleDeg: number, r: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
}

function segmentPath(index: number, r = SEG_R) {
  const start = polar(index * SEGMENT_ANGLE, r);
  const end = polar((index + 1) * SEGMENT_ANGLE, r);
  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y} Z`;
}

/** Un coriandolo discreto: cade, ruota e svanisce. Solo per vincite >= 20. */
function ConfettiPiece({
  x,
  delay,
  drift,
  size,
  color,
  round,
}: {
  x: number;
  delay: number;
  drift: number;
  size: number;
  color: string;
  round: boolean;
}) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 1700, easing: Easing.out(Easing.quad) }),
    );
  }, [delay, progress]);
  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.75 ? 1 : 1 - (progress.value - 0.75) / 0.25,
    transform: [
      { translateX: drift * progress.value },
      { translateY: -10 + 240 * progress.value * progress.value },
      { rotate: `${progress.value * 320}deg` },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top: 0,
          left: x,
          width: size,
          height: round ? size : size * 0.45,
          borderRadius: round ? size / 2 : 1.5,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function PremiScreen({ points, auction, onAdjustPoints, onPlaceBid }: Props) {
  const { colors } = useTheme();
  const rotation = useSharedValue(0);
  const spinIntensity = useSharedValue(0); // 1 mentre gira: fa flettere il puntatore
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState<number | null>(null);
  const [lastLabel, setLastLabel] = useState<string | null>(null);
  const [winIndex, setWinIndex] = useState<number | null>(null);
  const [spinCount, setSpinCount] = useState(0);
  const [bulbPhase, setBulbPhase] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [adOpen, setAdOpen] = useState(false);
  const [adSeconds, setAdSeconds] = useState(5);
  const [demoAuction, setDemoAuction] = useState(false);
  const [bidAmounts, setBidAmounts] = useState<Record<number, number>>({});
  const [now, setNow] = useState(() => new Date());
  const adTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => {
        if (raw) setHistory(JSON.parse(raw) as string[]);
      })
      .catch(() => undefined);
  }, []);

  // Le luci dell'anello si inseguono solo durante il giro.
  useEffect(() => {
    if (!spinning) return;
    const id = setInterval(() => setBulbPhase((v) => v + 1), 160);
    return () => clearInterval(id);
  }, [spinning]);

  // Settori nei toni della palette attiva (Ardesia o Vino), matte e opachi:
  // zero tono più scuro, jackpot tono chiaro/accento.
  const segmentColors = colors.wheelSegments;

  const finishSpin = (index: number) => {
    const segment = WHEEL_SEGMENTS[index];
    setSpinning(false);
    setLastWin(segment.value);
    setLastLabel(segment.label);
    setWinIndex(index);
    setSpinCount((c) => c + 1);
    setHistory((prev) => {
      const next = [segment.label, ...prev].slice(0, 8);
      void AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
    if (segment.value > 0) onAdjustPoints(segment.value, segment.value >= 500 ? "Jackpot ruota" : "Vincita ruota");
  };

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setLastWin(null);
    setLastLabel(null);
    setWinIndex(null);
    const index = spinWheelIndex();
    // Il centro del settore vincente deve fermarsi sotto il puntatore in alto.
    const targetMod = (360 - (index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2)) % 360;
    const currentMod = ((rotation.value % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const target = rotation.value + 360 * 6 + delta;
    spinIntensity.value = withTiming(1, { duration: 250 });
    // Accelerazione breve, poi lunga decelerazione naturale; alla fine un
    // piccolo assestamento elastico sul settore estratto.
    rotation.value = withSequence(
      withTiming(target + 2.5, {
        duration: 5400,
        easing: Easing.bezier(0.32, 0.02, 0.12, 1),
      }),
      withSpring(target, { damping: 14, stiffness: 120, mass: 0.9 }, (finished) => {
        spinIntensity.value = withTiming(0, { duration: 300 });
        if (finished) runOnJS(finishSpin)(index);
      }),
    );
  };

  const spinWithPoints = () => {
    if (spinning || points < WHEEL_COST) return;
    onAdjustPoints(-WHEEL_COST, "Giro ruota");
    spin();
  };

  const watchAd = () => {
    if (spinning || adOpen) return;
    setAdSeconds(5);
    setAdOpen(true);
    adTimer.current = setInterval(() => {
      setAdSeconds((s) => {
        if (s <= 1) {
          if (adTimer.current) clearInterval(adTimer.current);
          setAdOpen(false);
          spin();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(
    () => () => {
      if (adTimer.current) clearInterval(adTimer.current);
    },
    [],
  );

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  // Il puntatore scatta a ogni passaggio di settore, come una linguetta.
  const pointerStyle = useAnimatedStyle(() => {
    const phase = ((rotation.value % SEGMENT_ANGLE) + SEGMENT_ANGLE) % SEGMENT_ANGLE;
    const flick = -16 * Math.pow(1 - phase / SEGMENT_ANGLE, 2) * spinIntensity.value;
    return { transform: [{ rotate: `${flick}deg` }] };
  });

  const confetti = useMemo(() => {
    if (lastWin === null || lastWin < 20) return [];
    const palette = [
      colors.chip,
      colors.green,
      colors.materia.sistemi,
      colors.materia.inglese,
      colors.wheelSegments[7],
    ];
    // Pseudo-casuale deterministico dal numero del giro (render puro).
    const rand = (n: number) => {
      const v = Math.sin(spinCount * 127.1 + n * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    return Array.from({ length: lastWin >= 500 ? 30 : 18 }, (_, i) => ({
      x: 24 + rand(i * 4 + 1) * (WHEEL_SIZE - 48),
      delay: rand(i * 4 + 2) * 350,
      drift: (rand(i * 4 + 3) - 0.5) * 90,
      size: 5 + rand(i * 4 + 4) * 5,
      color: palette[i % palette.length],
      round: i % 3 === 0,
    }));
    // Nuovi coriandoli a ogni giro vincente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinCount]);

  const weekend = isAuctionOpen(now);
  const auctionLive = weekend || demoAuction;

  return (
    <View>
      <Text style={[styles.kicker, { color: colors.secondary }]}>Punti, ruota e asta</Text>
      <Text style={[styles.pageTitle, { color: colors.text }]}>Premi</Text>

      <RiseIn index={0}>
        <SectionTitle>Ruota della fortuna</SectionTitle>
        <View style={styles.wheelCard}>
          <View style={styles.wheelWrap}>

            <Animated.View style={[styles.wheelShadow, wheelStyle]}>
              <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>

                {/* anello esterno */}
                <Circle cx={CENTER} cy={CENTER} r={RING_R} fill={colors.wheelRing} />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={RING_R - 0.75}
                  fill="none"
                  stroke={colors.glassHighlight}
                  strokeOpacity={0.14}
                  strokeWidth={1}
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={SEG_R + 4}
                  fill="none"
                  stroke={colors.glassHighlight}
                  strokeOpacity={0.1}
                  strokeWidth={StyleSheet.hairlineWidth}
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={SEG_R + 2}
                  fill="none"
                  stroke="rgba(0,0,0,0.25)"
                  strokeWidth={1}
                />

                {/* settori */}
                {WHEEL_SEGMENTS.map((segment, i) => (
                  <Path
                    key={`s${i}`}
                    d={segmentPath(i)}
                    fill={segmentColors[i]}
                    stroke={colors.glassBorder}
                    strokeWidth={StyleSheet.hairlineWidth}
                  />
                ))}

                {/* luce radiale: centro luminoso, bordo profondo */}
                <Defs>
                  <RadialGradient id="wheelLight" cx="50%" cy="42%" r="62%">
                    <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.20} />
                    <Stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.03} />
                    <Stop offset="100%" stopColor="#000000" stopOpacity={0.22} />
                  </RadialGradient>
                </Defs>
                <Circle cx={CENTER} cy={CENTER} r={SEG_R} fill="url(#wheelLight)" />

                {/* settore vincente evidenziato a fine giro */}
                {winIndex !== null && !spinning && (
                  <Path
                    d={segmentPath(winIndex)}
                    fill={colors.green}
                    fillOpacity={0.18}
                    stroke={colors.green}
                    strokeWidth={1.5}
                  />
                )}

                {/* etichette radiali, leggibili anche sotto */}
                {WHEEL_SEGMENTS.map((segment, i) => {
                  const mid = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
                  const flip = mid > 90 && mid < 270;
                  const rot = flip ? mid + 180 : mid;
                  const isJackpot = segment.value >= 500;
                  const fill = colors.wheelLabels[i];
                  if (isJackpot) {
                    const a = polar(mid, SEG_R * 0.82);
                    const b = polar(mid, SEG_R * 0.58);
                    return (
                      <G key={`t${i}`}>
                        <SvgText
                          x={a.x}
                          y={a.y}
                          fill={fill}
                          fontSize={12}
                          fontWeight="700"
                          letterSpacing={1.6}
                          textAnchor="middle"
                          alignmentBaseline="middle"
                          transform={`rotate(${rot} ${a.x} ${a.y})`}
                        >
                          JACKPOT
                        </SvgText>
                        <SvgText
                          x={b.x}
                          y={b.y}
                          fill={fill}
                          fontSize={19}
                          fontWeight="700"
                          textAnchor="middle"
                          alignmentBaseline="middle"
                          transform={`rotate(${rot} ${b.x} ${b.y})`}
                        >
                          500
                        </SvgText>
                      </G>
                    );
                  }
                  const pos = polar(mid, SEG_R * 0.72);
                  return (
                    <SvgText
                      key={`t${i}`}
                      x={pos.x}
                      y={pos.y}
                      fill={fill}
                      fontSize={segment.label.length > 2 ? 14 : 19}
                      fontWeight="700"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      transform={`rotate(${rot} ${pos.x} ${pos.y})`}
                    >
                      {segment.label}
                    </SvgText>
                  );
                })}

                {/* luci dell'anello */}
                {Array.from({ length: BULBS }, (_, i) => {
                  const pos = polar((i * 360) / BULBS, BULB_R);
                  const lit = spinning ? (i + bulbPhase) % 2 === 0 : i % 2 === 0;
                  return (
                    <G key={`b${i}`}>
                      {lit && (
                        <Circle cx={pos.x} cy={pos.y} r={4} fill={colors.wheelBulb} opacity={0.14} />
                      )}
                      <Circle
                        cx={pos.x}
                        cy={pos.y}
                        r={2.2}
                        fill={lit ? colors.wheelBulb : colors.wheelBulbOff}
                        stroke="rgba(0,0,0,0.35)"
                        strokeWidth={0.5}
                      />
                    </G>
                  );
                })}
              </Svg>
            </Animated.View>

            {/* mozzo centrale in vetro */}
            <GlassSurface radius={32} variant="clear" strong style={styles.hub}>
              <Ionicons name="star" size={17} color={colors.green} />
            </GlassSurface>

            {/* puntatore a goccia che flette a ogni settore */}
            <Animated.View style={[styles.pointerWrap, pointerStyle]} pointerEvents="none">
              <Svg width={32} height={42}>
                <Path
                  d="M16 40 L5 15 Q5 4 16 4 Q27 4 27 15 Z"
                  fill={colors.wheelPointer}
                  stroke="rgba(0,0,0,0.35)"
                  strokeWidth={0.75}
                />
                <Circle cx={16} cy={14} r={4} fill={colors.wheelPointerDot} />
              </Svg>
            </Animated.View>

            {/* coriandoli discreti solo per vincite vere */}
            {confetti.length > 0 && (
              <View style={styles.confettiLayer} pointerEvents="none" key={spinCount}>
                {confetti.map((piece, i) => (
                  <ConfettiPiece key={i} {...piece} />
                ))}
              </View>
            )}
          </View>

          {/* esito del giro */}
          <View accessibilityLiveRegion="polite" style={styles.resultZone}>
            {spinning ? (
              <Text style={[styles.wheelResult, { color: colors.secondary }]}>
                La ruota gira…
              </Text>
            ) : lastWin !== null ? (
              <Animated.View key={spinCount} entering={FadeInDown.springify().damping(19).stiffness(200)}>
                <GlassSurface radius={999} variant="clear" style={styles.resultPill}>
                  <Ionicons
                    name={lastWin >= 500 ? "trophy" : lastWin > 0 ? "star" : "refresh-outline"}
                    size={15}
                    color={lastWin > 0 ? colors.green : colors.secondary}
                  />
                  <Text style={[styles.resultText, { color: colors.text }]}>
                    {lastWin >= 500
                      ? `JACKPOT! +${lastWin} punti`
                      : lastWin > 0
                        ? `+${lastWin} punti`
                        : lastLabel === "Ritenta"
                          ? "Ritenta, andrà meglio"
                          : "Niente questa volta"}
                  </Text>
                </GlassSurface>
              </Animated.View>
            ) : (
              <Text style={[styles.wheelResult, { color: colors.text }]}>
                Saldo: {points} punti
              </Text>
            )}
            {lastWin !== null && !spinning && (
              <Text style={[styles.balanceLine, { color: colors.secondary }]}>
                Saldo: {points} punti
              </Text>
            )}
          </View>

          {history.length > 0 && (
            <View style={styles.historyRow}>
              <Text style={[styles.historyLabel, { color: colors.secondary }]}>
                Ultimi giri
              </Text>
              {history.map((label, i) => (
                <View
                  key={`${label}-${i}`}
                  style={[styles.historyChip, { opacity: 1 - i * 0.09 }]}
                >
                  <Text style={[styles.historyChipText, { color: colors.text }]}>
                    {label === "JACKPOT 500" ? "500" : label}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.wheelButtons}>
            <PressScale
              disabled={points < WHEEL_COST || spinning}
              onPress={spinWithPoints}
              accessibilityLabel={`Gira la ruota per ${WHEEL_COST} punti`}
              style={styles.flex}
            >
              <View
                style={[
                  styles.wheelBtn,
                  styles.primaryBtn,
                  (points < WHEEL_COST || spinning) && styles.disabled,
                ]}
              >
                <PrimaryFill />
                <Ionicons name="refresh-outline" size={17} color={colors.chipText} />
                <Text style={[styles.wheelBtnText, { color: colors.chipText }]}>
                  Gira · {WHEEL_COST} pt
                </Text>
              </View>
            </PressScale>
            <PressScale
              disabled={spinning}
              onPress={watchAd}
              accessibilityLabel="Guarda una pubblicità simulata e gira gratis"
              style={styles.flex}
            >
              <GlassSurface
                radius={16}
                interactive
                style={[styles.wheelBtn, spinning && styles.disabled]}
              >
                <Ionicons name="play-circle-outline" size={17} color={colors.text} />
                <Text style={[styles.wheelBtnText, { color: colors.text }]}>
                  Pubblicità · gratis
                </Text>
              </GlassSurface>
            </PressScale>
          </View>
          {points < WHEEL_COST && (
            <EmptyState
              icon="star-outline"
              title={`Servono ${WHEEL_COST} pt — o gira gratis con la pubblicità.`}
            />
          )}
        </View>
      </RiseIn>

      <RiseIn index={1}>
        <SectionTitle
          right={
            !weekend ? (
              <Pressable onPress={() => setDemoAuction((v) => !v)} hitSlop={8} accessibilityRole="button" accessibilityLabel={demoAuction ? "Chiudi prova demo asta" : "Apri prova demo asta"} style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
                <Text style={[styles.link, { color: colors.secondary }]}>
                  {demoAuction ? "Chiudi prova" : "Prova demo"}
                </Text>
              </Pressable>
            ) : undefined
          }
        >
          Asta del weekend
        </SectionTitle>
        <View style={styles.auctionStatus}>
          <Ionicons
            name={auctionLive ? "hammer-outline" : "lock-closed-outline"}
            size={19}
            color={colors.text}
          />
          <View style={styles.flex}>
            <Text style={[styles.auctionStatusTitle, { color: colors.text }]}>
              {weekend
                ? "Asta aperta: è weekend"
                : demoAuction
                  ? "Prova demo dell'asta (nei giorni feriali è chiusa)"
                  : "Asta chiusa"}
            </Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              {weekend
                ? "Fai la tua offerta in punti: vince chi offre di più."
                : `${auctionCountdown(now)} · aperta solo sabato e domenica.`}
            </Text>
          </View>
        </View>

        <View style={styles.prizeList}>
          {REWARDS.map((prize) => {
            const bids = [...(auction[prize.id] ?? [])].sort((a, b) => b.amount - a.amount);
            const top = bids[0];
            const myBid = bids.find((b) => b.mine);
            const minBid = (top?.amount ?? prize.cost - 10) + 10;
            const amount = Math.max(bidAmounts[prize.id] ?? minBid, minBid);
            const available = points + (myBid?.amount ?? 0);
            const canBid = auctionLive && amount <= available && (!myBid || amount > myBid.amount);
            return (
              <GlassSurface key={prize.id} radius={24} style={styles.prize}>
                <View style={styles.prizeHead}>
                  <View style={styles.prizeIcon}>
                    <Ionicons name={prize.icon} size={19} color={colors.secondary} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={[styles.prizeTitle, { color: colors.text }]}>{prize.title}</Text>
                    <Text style={[styles.meta, { color: colors.secondary }]}>{prize.detail}</Text>
                  </View>
                  <Text style={[styles.prizeAmount, { color: colors.text }]}>
                    {top ? `${top.amount} pt` : `base ${prize.cost} pt`}
                  </Text>
                </View>

                {bids.length === 0 && (
                  <EmptyState
                    icon="hammer-outline"
                    title="Nessuna offerta."
                  />
                )}
                {bids.length > 0 && (
                  <View style={styles.bidList}>
                    {bids.slice(0, 4).map((bid, i) => (
                      <View key={`${bid.name}-${bid.amount}-${i}`} style={styles.bidRow}>
                        <Text style={[styles.bidName, { color: bid.mine ? colors.text : colors.secondary }]}>
                          {i + 1}. {bid.mine ? "Tu" : bid.name}
                          {i === 0 ? " · in testa" : ""}
                        </Text>
                        <Text style={[styles.bidAmount, { color: colors.text }]}>{bid.amount} pt</Text>
                      </View>
                    ))}
                  </View>
                )}

                {auctionLive ? (
                  <>
                    <View style={styles.bidControls}>
                      <Pressable
                        onPress={() =>
                          setBidAmounts((s) => ({ ...s, [prize.id]: Math.max(minBid, amount - 10) }))
                        }
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel="Riduci offerta di 10 punti"
                        style={({ pressed }) => [styles.stepBtn, { borderColor: colors.glassBorder }, pressed && styles.pressed]}
                      >
                        <Ionicons name="remove" size={16} color={colors.text} />
                      </Pressable>
                      <Text style={[styles.bidValue, { color: colors.text }]}>{amount} pt</Text>
                      <Pressable
                        onPress={() => setBidAmounts((s) => ({ ...s, [prize.id]: amount + 10 }))}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel="Aumenta offerta di 10 punti"
                        style={({ pressed }) => [styles.stepBtn, { borderColor: colors.glassBorder }, pressed && styles.pressed]}
                      >
                        <Ionicons name="add" size={16} color={colors.text} />
                      </Pressable>
                      <PressScale
                        disabled={!canBid}
                        onPress={() => canBid && onPlaceBid(prize.id, amount)}
                        accessibilityLabel={`Offri ${amount} punti per ${prize.title}`}
                        style={styles.flex}
                      >
                        <View
                          style={[
                            styles.bidBtn,
                            !canBid && styles.disabled,
                          ]}
                        >
                          <PrimaryFill />
                          <Text style={[styles.wheelBtnText, { color: colors.chipText }]}>
                            {myBid ? "Rilancia" : "Fai un'offerta"}
                          </Text>
                        </View>
                      </PressScale>
                    </View>
                    <Text style={[styles.hint, { color: colors.secondary }]}>
                      {amount > available
                        ? `Saldo insufficiente: hai ${available} punti disponibili per questa asta.`
                        : `Offerta minima ${minBid} pt · i punti dell'offerta vengono riservati, se un compagno rilancia te li restituiamo.`}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.hint, { color: colors.secondary }]}>
                    Anteprima: le offerte si aprono sabato. Preparati i punti
                    consegnando i compiti.
                  </Text>
                )}
              </GlassSurface>
            );
          })}
        </View>
      </RiseIn>

      <Modal visible={adOpen} transparent animationType="fade">
        <View style={styles.adBackdrop}>
          <GlassSurface radius={28} strong style={styles.adCard}>
            <Ionicons name="megaphone-outline" size={32} color={colors.green} />
            <Text style={[styles.adTitle, { color: colors.text }]}>Pubblicità simulata</Text>
            <Text style={[styles.meta, styles.adText, { color: colors.secondary }]}>
              Qui in produzione andrebbe un annuncio vero (AdMob, richiede
              development build). In demo aspetti solo il conto alla rovescia.
            </Text>
            <Text style={[styles.adCount, { color: colors.text }]}>{adSeconds}</Text>
            <Text style={[styles.meta, { color: colors.secondary }]}>
              Il giro gratis parte da solo alla fine.
            </Text>
          </GlassSurface>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  kicker: { fontFamily: "Inter_600SemiBold", fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 8 },
  pageTitle: { fontFamily: "Inter_600SemiBold", fontSize: 32, lineHeight: 36, letterSpacing: -1, marginBottom: 32 },
  meta: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18, marginTop: 2 },
  hint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17, marginTop: 12 },
  link: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 16 },
  linkButton: { minHeight: 32, justifyContent: "center" },
  pressed: { opacity: 0.68 },
  disabled: { opacity: 0.45 },
  wheelCard: { paddingVertical: 8, marginBottom: 8, alignItems: "center" },
  wheelWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
  },
  wheelGlow: { position: "absolute", top: 0, left: 0 },
  wheelShadow: {
    borderRadius: WHEEL_SIZE / 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 8,
  },
  hub: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  pointerWrap: {
    position: "absolute",
    top: -12,
    zIndex: 3,
    transformOrigin: "50% 18%",
  },
  confettiLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    overflow: "visible",
    zIndex: 4,
  },
  resultZone: { alignItems: "center", marginTop: 24, minHeight: 56, justifyContent: "flex-start" },
  resultPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  resultText: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, fontVariant: ["tabular-nums"] },
  balanceLine: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    lineHeight: 16,
    marginTop: 8,
    fontVariant: ["tabular-nums"],
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  historyLabel: { fontFamily: "Inter_600SemiBold", fontSize: 10, lineHeight: 14, letterSpacing: 1, textTransform: "uppercase", marginRight: 4 },
  historyChip: { paddingHorizontal: 4, paddingVertical: 4 },
  historyChipText: { fontFamily: "Inter_600SemiBold", fontSize: 12, lineHeight: 16, fontVariant: ["tabular-nums"] },
  wheelResult: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  wheelButtons: { flexDirection: "row", gap: 12, marginTop: 24, alignSelf: "stretch" },
  wheelBtn: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  wheelBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, lineHeight: 18, fontVariant: ["tabular-nums"] },
  auctionStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 4,
    paddingVertical: 12,
    marginBottom: 12,
  },
  primaryBtn: { borderRadius: 16, overflow: "hidden" },
  prizeAmount: { fontFamily: "Inter_600SemiBold", fontSize: 14, lineHeight: 18, fontVariant: ["tabular-nums"] },
  auctionStatusTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  prizeList: { gap: 12, marginBottom: 8 },
  prize: { padding: 20 },
  prizeHead: { flexDirection: "row", alignItems: "center", gap: 16 },
  prizeIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  prizeTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 20, letterSpacing: -0.15 },
  bidList: { marginTop: 16, gap: 8 },
  bidRow: { minHeight: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 2 },
  bidName: { fontFamily: "Inter_500Medium", fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  bidAmount: { fontFamily: "Inter_600SemiBold", fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  bidControls: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 },
  stepBtn: {
    width: 44,
    height: 48,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  bidValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    lineHeight: 22,
    minWidth: 80,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  bidBtn: { minHeight: 48, borderRadius: 16, overflow: "hidden", alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  adBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  adCard: { width: "100%", maxWidth: 360, alignItems: "center", padding: 32, gap: 12 },
  adTitle: { fontFamily: "Inter_600SemiBold", fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  adText: { textAlign: "center" },
  adCount: { fontFamily: "Inter_600SemiBold", fontSize: 48, lineHeight: 52, letterSpacing: -1, fontVariant: ["tabular-nums"] },
});
