import type { SubjectKey } from "../constants/theme";

export type Lesson = {
  subject: string;
  materia: SubjectKey;
  start: string;
  end: string;
  teacher: string;
  room: string;
};

export type Task = {
  id: number;
  subject: string;
  description: string;
  due: string;
  done: boolean;
};

export const DAY_NAMES = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì"] as const;

const L = (
  subject: string,
  materia: SubjectKey,
  start: string,
  end: string,
  teacher: string,
  room: string,
): Lesson => ({ subject, materia, start, end, teacher, room });

/** Demo timetable. Replace with the real school data / Classroom sync. */
export const WEEK: Lesson[][] = [
  [
    L("Italiano", "italiano", "08:00", "08:55", "Prof.ssa Marino", "Aula 12"),
    L("Storia", "storia", "09:00", "10:10", "Prof. Gallo", "Aula 12"),
    L("Matematica", "matematica", "10:15", "11:05", "Prof. Verdi", "Aula 12"),
    L("Informatica", "informatica", "11:15", "12:05", "Prof. Rossi", "Lab. 1"),
    L("Inglese", "inglese", "12:10", "13:00", "Prof.ssa Neri", "Aula 8"),
  ],
  [
    L("Sistemi e Reti", "sistemi", "08:00", "08:55", "Prof. Bianchi", "Lab. 2"),
    L("Sistemi e Reti", "sistemi", "09:00", "10:10", "Prof. Bianchi", "Lab. 2"),
    L("Matematica", "matematica", "10:15", "11:05", "Prof. Verdi", "Aula 12"),
    L("Italiano", "italiano", "11:15", "12:05", "Prof.ssa Marino", "Aula 12"),
    L("Informatica", "informatica", "12:10", "13:00", "Prof. Rossi", "Lab. 1"),
  ],
  [
    L("Informatica", "informatica", "08:00", "08:55", "Prof. Rossi", "Lab. 1"),
    L("Matematica", "matematica", "09:00", "10:10", "Prof. Verdi", "Aula 12"),
    L("Sistemi e Reti", "sistemi", "10:15", "11:05", "Prof. Bianchi", "Lab. 2"),
    L("Inglese", "inglese", "11:15", "12:05", "Prof.ssa Neri", "Aula 8"),
    L("Storia", "storia", "12:10", "13:00", "Prof. Gallo", "Aula 12"),
  ],
  [
    L("Matematica", "matematica", "08:00", "08:55", "Prof. Verdi", "Aula 12"),
    L("Inglese", "inglese", "09:00", "10:10", "Prof.ssa Neri", "Aula 8"),
    L("Informatica", "informatica", "10:15", "11:05", "Prof. Rossi", "Lab. 1"),
    L("Informatica", "informatica", "11:15", "12:05", "Prof. Rossi", "Lab. 1"),
    L("Italiano", "italiano", "12:10", "13:00", "Prof.ssa Marino", "Aula 12"),
  ],
  [
    L("Storia", "storia", "08:00", "08:55", "Prof. Gallo", "Aula 12"),
    L("Sistemi e Reti", "sistemi", "09:00", "10:10", "Prof. Bianchi", "Lab. 2"),
    L("Inglese", "inglese", "10:15", "11:05", "Prof.ssa Neri", "Aula 8"),
    L("Matematica", "matematica", "11:15", "12:05", "Prof. Verdi", "Aula 12"),
    L("Italiano", "italiano", "12:10", "13:00", "Prof.ssa Marino", "Aula 12"),
  ],
];

export const SEED_TASKS: Task[] = [
  { id: 1, subject: "Matematica", description: "Esercizi 14–18, pag. 212", due: "Domani", done: false },
  { id: 2, subject: "Inglese", description: "Vocabolario Unit 5", due: "Venerdì", done: false },
  { id: 3, subject: "Informatica", description: "Consegna progetto su Classroom", due: "Tra 2 giorni", done: false },
];

export const REWARDS = [
  { id: 1, title: "Buono mensa", detail: "Un pasto in mensa", cost: 300, icon: "restaurant-outline" as const },
  { id: 2, title: "Giornata senza interrogazioni", detail: "Da concordare col docente", cost: 600, icon: "shield-checkmark-outline" as const },
  { id: 3, title: "Scelta del progetto", detail: "Scegli tu il prossimo progetto di classe", cost: 900, icon: "bulb-outline" as const },
];


/** Compito assegnato su Google Classroom (demo locale). */
export type ClassroomAssignment = {
  id: number;
  subject: string;
  materia: SubjectKey;
  title: string;
  due: string;
  points: number;
};

/**
 * Compiti demo "da Classroom". In produzione arrivano dalla Classroom API
 * dopo il login Google della scuola; qui sono dati locali dichiarati demo.
 * I punti NON si accreditano alla consegna: restano "in verifica" finché
 * il prof non conferma la consegna (così un foglio bianco non paga subito).
 * In demo la conferma del prof è simulata dopo pochi secondi.
 */
export const CLASSROOM_ASSIGNMENTS: ClassroomAssignment[] = [
  { id: 1, subject: "Informatica", materia: "informatica", title: "Progetto: app con interfaccia grafica", due: "Scade venerdì", points: 80 },
  { id: 2, subject: "Sistemi e Reti", materia: "sistemi", title: "Laboratorio DHCP e ACL su Packet Tracer", due: "Scade giovedì", points: 60 },
  { id: 3, subject: "Inglese", materia: "inglese", title: "Essay: My future job (200 parole)", due: "Scade domani", points: 50 },
  { id: 4, subject: "Matematica", materia: "matematica", title: "Esercizi sulle derivate, pag. 212", due: "Scade domani", points: 40 },
  { id: 5, subject: "Italiano", materia: "italiano", title: "Tema: la tecnologia a scuola", due: "Scade lunedì", points: 30 },
];

/** Attesa demo prima della conferma simulata del prof (8 secondi). */
export const CLASSROOM_CONFIRM_DELAY_MS = 8_000;

/**
 * Stato di una consegna Classroom.
 * - pending: consegnata, "in verifica", punti in attesa (non spendibili);
 *   confirmAt è il timestamp (ms) in cui scatta la conferma del prof.
 * - confirmed: il prof ha confermato, punti accreditati sul saldo.
 */
export type ClassroomDelivery = {
  status: "pending" | "confirmed";
  confirmAt: number;
};

export type ClassroomState = {
  connected: boolean;
  deliveries: Record<number, ClassroomDelivery>;
};

export const CLASSROOM_EMPTY: ClassroomState = { connected: false, deliveries: {} };

/**
 * Normalizza lo stato salvato. Migra il vecchio formato
 * { connected, deliveredIds: number[] } (punti già accreditati subito)
 * segnando quelle consegne come già confermate, senza ri-accreditarle.
 */
export function normalizeClassroomState(raw: unknown): ClassroomState {
  if (!raw || typeof raw !== "object") return CLASSROOM_EMPTY;
  const saved = raw as {
    connected?: unknown;
    deliveries?: Record<string, ClassroomDelivery>;
    deliveredIds?: unknown;
  };
  const deliveries: Record<number, ClassroomDelivery> = {};
  if (saved.deliveries && typeof saved.deliveries === "object") {
    for (const [key, value] of Object.entries(saved.deliveries)) {
      const id = Number(key);
      if (!Number.isFinite(id) || !value) continue;
      if (value.status === "pending" || value.status === "confirmed") {
        deliveries[id] = {
          status: value.status,
          confirmAt: typeof value.confirmAt === "number" ? value.confirmAt : 0,
        };
      }
    }
  } else if (Array.isArray(saved.deliveredIds)) {
    for (const id of saved.deliveredIds) {
      if (typeof id === "number") deliveries[id] = { status: "confirmed", confirmAt: 0 };
    }
  }
  return { connected: saved.connected === true, deliveries };
}

/**
 * Conferma le consegne in verifica la cui attesa è scaduta.
 * Idempotente: se nessuna è scaduta restituisce lo stesso stato e
 * nessuna conferma, così riavvii multipli non accreditano due volte.
 */
export function confirmDueDeliveries(
  state: ClassroomState,
  now: number,
): { state: ClassroomState; confirmed: ClassroomAssignment[] } {
  const confirmed = CLASSROOM_ASSIGNMENTS.filter((a) => {
    const delivery = state.deliveries[a.id];
    return delivery?.status === "pending" && delivery.confirmAt <= now;
  });
  if (confirmed.length === 0) return { state, confirmed };
  const deliveries = { ...state.deliveries };
  for (const assignment of confirmed) {
    deliveries[assignment.id] = {
      status: "confirmed",
      confirmAt: state.deliveries[assignment.id].confirmAt,
    };
  }
  return { state: { ...state, deliveries }, confirmed };
}

/** Punti Classroom già confermati dal prof: sono quelli spendibili. */
export function confirmedClassroomPoints(state: ClassroomState) {
  return CLASSROOM_ASSIGNMENTS.filter(
    (a) => state.deliveries[a.id]?.status === "confirmed",
  ).reduce((sum, a) => sum + a.points, 0);
}

/** Punti Classroom in attesa di conferma: mostrati a parte, non spendibili. */
export function pendingClassroomPoints(state: ClassroomState) {
  return CLASSROOM_ASSIGNMENTS.filter(
    (a) => state.deliveries[a.id]?.status === "pending",
  ).reduce((sum, a) => sum + a.points, 0);
}

/** Costo di un giro di ruota in punti (alternativa: pubblicità simulata). */
export const WHEEL_COST = 50;

export type WheelSegment = { label: string; value: number; weight: number };

/**
 * Settori della ruota e probabilità reali (peso su 100).
 * La ruota è pensata per far perdere: 70% settori a zero, jackpot 0,5%.
 * Valore atteso di un giro: circa 6,6 punti contro un costo di 50.
 * Le probabilità esatte sono dichiarate nel README, non in UI.
 */
export const WHEEL_SEGMENTS: WheelSegment[] = [
  { label: "0", value: 0, weight: 30 },
  { label: "5", value: 5, weight: 12 },
  { label: "10", value: 10, weight: 9 },
  { label: "0", value: 0, weight: 25 },
  { label: "20", value: 20, weight: 5.5 },
  { label: "Ritenta", value: 0, weight: 15 },
  { label: "50", value: 50, weight: 3 },
  { label: "JACKPOT 500", value: 500, weight: 0.5 },
];

/** Estrae l'indice del settore vincente secondo i pesi. */
export function spinWheelIndex(random = Math.random()) {
  const total = WHEEL_SEGMENTS.reduce((a, s) => a + s.weight, 0);
  let roll = random * total;
  for (let i = 0; i < WHEEL_SEGMENTS.length; i++) {
    roll -= WHEEL_SEGMENTS[i].weight;
    if (roll < 0) return i;
  }
  return 0;
}

export type Bid = { name: string; amount: number; mine?: boolean };

/** Offerte per premio (chiave = id del premio in REWARDS). */
export type AuctionState = Record<number, Bid[]>;

/** Offerte iniziali simulate dei compagni (demo locale). */
export const AUCTION_SEED: AuctionState = {
  1: [
    { name: "Giulia", amount: 120 },
    { name: "Marco", amount: 150 },
  ],
  2: [{ name: "Sara", amount: 320 }],
  3: [
    { name: "Luca", amount: 480 },
    { name: "Emma", amount: 520 },
  ],
};

/** Tetto oltre il quale i compagni simulati smettono di rilanciare. */
export const AUCTION_CAPS: Record<number, number> = { 1: 260, 2: 720, 3: 1150 };

export const CLASSMATES = ["Giulia", "Marco", "Sara", "Luca", "Emma", "Theo", "Mattia", "Laurenc"];

/** L'asta è aperta solo sabato e domenica. */
export function isAuctionOpen(now = new Date()) {
  const day = now.getDay();
  return day === 0 || day === 6;
}

/** Testo conto alla rovescia fino al prossimo sabato 00:00. */
export function auctionCountdown(now = new Date()) {
  const next = new Date(now);
  next.setHours(0, 0, 0, 0);
  const add = (6 - now.getDay() + 7) % 7 || 7;
  next.setDate(now.getDate() + add);
  const ms = next.getTime() - now.getTime();
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const mins = Math.floor((ms % 3_600_000) / 60_000);
  if (days > 0) return `Si apre tra ${days} ${days === 1 ? "giorno" : "giorni"} e ${hours} ore`;
  if (hours > 0) return `Si apre tra ${hours} ore e ${mins} min`;
  return `Si apre tra ${mins} min`;
}

export const BASE_POINTS = 240;
export const POINTS_PER_TASK = 20;

export function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Monday = 0 … Friday = 4. Weekend falls back to Monday. */
export function todayIndex(now = new Date()) {
  const day = now.getDay(); // 0 Sun … 6 Sat
  if (day === 0 || day === 6) return 0;
  return day - 1;
}

export function italianDate(now = new Date()) {
  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
}

/** Movimento punti registrato in locale (storico semplice, ultimi 30). */
export type PointsEntry = {
  id: string;
  label: string;
  delta: number;
  at: number;
  /** Consegna Classroom in verifica: punti in attesa, non ancora sul saldo. */
  pending?: boolean;
  /** Compito Classroom collegato, per aggiornare la voce alla conferma. */
  assignmentId?: number;
};
