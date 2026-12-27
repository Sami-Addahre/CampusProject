# Campus — Liquid Glass

Progetto scolastico di Sami Addahre e Zakaria Hassouni, sviluppato
interamente da Kyzen Studios. App scolastica in Liquid Glass su tutte le
superfici: card, chip, pulsanti, selettori e tab bar galleggiante.
Logo semplice: tocco da laurea in vetro vino con stella punti.

## Direzione visiva: due palette matte e opache, dettagli e minimal

Due versioni complete, selezionabili in **Profilo → Aspetto → Palette**
(scelta salvata sul telefono, chiave `campus-palette`; default Ardesia).
Ognuna ha tema scuro (principale) e chiaro, superfici matte e opache,
Liquid Glass sopra, gradienti tonali professionali e sobri (mai vistosi):
fondo a gradiente ricco con alone morbido, card in vetro chiarissimo,
pulsanti primari a gradiente, ruota con luce radiale.

- **Ardesia** (blu-grigio profondo): `#06141B` fondo scuro, `#11212D`
  superfici, `#253745` bordi, `#4A5C6A` toni medi, `#9BA8AB` secondario/
  accento, `#CCD0CF` testo e pulsanti primari su scuro. Chiaro derivato:
  fondo `#DDE1E0` (CCD0CF schiarito), testo `#06141B`.
- **Vino** (dark premium): scuro prugna/vino chiaramente colorato, niente
  quasi-nero — fondo `#2A0E22`, card prugna matte `#4E1B38`, bordi
  `#7A3555`, attivo/assembly `#642444` Wine, accento luminoso `#9C3A66`
  (jackpot ruota, stati attivi, con misura), secondario malva `#D8AEC4`,
  testo `#F7EDF3`, pulsanti primari a gradiente vino `#B44A7C → #5C1F3F`.
  Tre livelli tonali distinguibili: fondo → card → attivo.
  Chiaro = vero vino chiaro, non grigio: fondo rosa cipria/blush
  `#F6E3EC`, card bianco rosato `#FFF8FA`, bordi malva `#E7C3D4`, testo
  prugna profondo `#3D0F27`, secondario malva `#7A425E`, primari e
  jackpot vino `#642444` pieni con testo bianco, vetro con tinta rosata,
  ruota in rosa cipria/malva/vino chiaro.

I toni intermedi (materie, settori ruota, secondari) sono derivati
mescolando i colori della palette, mai colori estranei. Ruota ricolorata
per palette: zero tono più scuro, jackpot Ardesia `#CCD0CF` / Vino scuro
`#9C3A66` / Vino chiaro `#642444`, luci, puntatore e coriandoli in palette. Contrasti testo/fondo
verificati (secondari ≥ 6,4:1, testi principali ≥ 12:1).

Resta la rifinitura "dettagli e minimal": sfondo quasi piatto, pochi
contenitori, liste piatte con separatori hairline inset, molto respiro,
tipografia sans pulita (serif solo per il nome Campus), scala di
spaziature 4/8pt, micro-etichette maiuscole con tracking leggero, numeri
tabular, highlight Liquid Glass sottilissimo, ombre lunghe quasi
invisibili, stati pressed/disabled curati. Animazioni iOS full con
un'unica famiglia di molle (thumb tab e selettori che scivolano e si
allungano, barra che si rimpicciolisce allo scroll, press elastico,
consegne con pop, ruota con puntatore che scatta e lunga decelerazione),
niente loop decorativi. Il cambio palette/tema è immediato e pulito.

## Liquid Glass: come funziona davvero

- **iPhone con iOS 26+**: vetro nativo Apple tramite `expo-glass-effect`
  (`GlassView` regular/clear, tint in palette, `isInteractive`,
  `GlassContainer` che fa fondere le forme vicine nella tab bar).
  Controllo runtime con `isGlassEffectAPIAvailable()` +
  `isLiquidGlassAvailable()` in `src/components/Glass.tsx`.
- **Android, web, iOS più vecchi**: fallback reale con `expo-blur`
  (blur + tinta traslucida + filo di luce superiore + ombra), stessa forma e
  stessi raggi. Non è il materiale nativo Apple e non viene presentato come tale:
  in Profilo → Aspetto l'app dice quale dei due è attivo sul dispositivo.
- Lo sfondo è quasi piatto: una velatura appena percettibile in alto
  basta perché il vetro abbia qualcosa da rifrangere.

Per vedere il vetro nativo serve una **development build** su iPhone iOS 26+
(Expo Go non basta per i moduli nativi aggiunti):

```bash
npx eas build --profile development --platform ios
```

## Schermate

- **Oggi**: data reale, lezione in corso/prossima calcolata dall'orologio,
  avanzamento ora e minuti alla campanella, orario del giorno, compiti
  personali (aggiungi / completa +20 punti / elimina), sezione **Compiti
  Classroom** (vedi sotto), consegnati, presenze, punti, assemblea.
  I voti non c'entrano: niente media, niente tab Voti.
- **Orario**: settimana Lun–Ven, selettore giorni in vetro, docente e aula.
- **Premi**: ruota della fortuna e asta del weekend (vedi sotto).
- **Profilo**: saldo punti e livello, premi in asta, palette Ardesia/Vino
  e tema scuro/chiaro,
  stato Liquid Glass, notifiche scadenze 48h e riepilogo mattino.

## Punti: un unico saldo vero

Saldo = 240 punti base + compiti personali completati (+20 l'uno, subito) +
consegne Classroom confermate dal prof (30–80 punti l'una; prima della
conferma sono "in verifica" e non spendibili) − giri di ruota a punti −
punti riservati nelle offerte d'asta + vincite della ruota + rimborsi
quando un compagno rilancia. La pill in alto e Profilo mostrano lo
stesso saldo. Tutto è salvato sul dispositivo (AsyncStorage, chiavi
`campus-*-v2` per Classroom/portafoglio/asta).

## Google Classroom (demo locale)

In Oggi, "Collega Classroom" attiva una **modalità demo dichiarata in
UI**: elenco compiti demo (materia, titolo, scadenza, punti) e pulsante
"Consegna" che segna il compito come **In verifica**: i punti restano in
attesa (saldo invariato, "+X in attesa" in Oggi/Profilo) finché il prof
non conferma — in demo la conferma è simulata dopo ~8 secondi — e solo
allora vengono accreditati sul saldo e il compito diventa **Confermato**.
La scadenza dell'attesa è salvata: chiudendo e riaprendo durante
l'attesa, al rientro si riprende il timer o si accredita una volta sola
se è già scaduta. Niente controllo AI del contenuto: decide il prof.

Per il collegamento vero serve: login OAuth Google con l'account della
scuola, Google Classroom API (corsi e compiti assegnati, stato di
consegna), permessi dell'amministratore Workspace della scuola e un
backend che custodisca i token e assegni i punti in modo verificabile
(il client da solo potrebbe barare).

## Ruota della fortuna

Giro a **50 punti** oppure gratis dopo una **pubblicità simulata**
(overlay di 5 secondi con conto alla rovescia, dichiarata simulata;
la pubblicità vera richiede AdMob e una development build, non Expo Go).

Probabilità esatte (dichiarate qui, non in UI): la ruota è pensata
per far perdere.

| Settore | Probabilità |
| --- | --- |
| 0 (due settori) | 55% |
| Ritenta | 15% |
| 5 punti | 12% |
| 10 punti | 9% |
| 20 punti | 5,5% |
| 50 punti | 3% |
| Jackpot 500 | 0,5% |

Settori a zero: 70%. Valore atteso di un giro: circa 6,6 punti contro
un costo di 50. L'estrazione è pesata (`spinWheelIndex` in
`src/data/campus.ts`) e la ruota si ferma davvero sul settore estratto.

## Asta del weekend

Aperta **solo sabato e domenica** (data reale): nei giorni feriali è
chiusa, mostra il conto alla rovescia al sabato e l'anteprima dei premi
(Buono mensa, Giornata senza interrogazioni, Scelta del progetto).
Un pulsante "Prova demo" la apre fuori weekend per testarla.

In demo le offerte dei compagni sono simulate localmente: rilanciano
dopo qualche secondo (65% di probabilità, +10/20/30 punti, fino a un
tetto per premio). Offerta minima = offerta corrente + 10, mai più del
saldo disponibile. I punti della tua offerta vengono riservati/scalati
subito; se un compagno rilancia, ti vengono restituiti. Stato asta
persistito sul dispositivo.

Per l'asta vera multiutente serve un backend condiviso (account,
offerte in tempo reale, chiusura e assegnazione premi): in locale ogni
telefono vedrebbe solo la propria asta simulata.

## Come avviarla (in breve)

Dettagli passo passo in `PROVALO.md` (computer, Expo Go, iPhone iOS 26).
In breve: `npm install`, poi `npx expo start --go` e inquadra il QR con
Expo Go sullo stesso Wi-Fi (se la rete blocca: `--tunnel`).

## Avvio

```bash
npm install
npx expo start        # poi: a = Android, i = iOS, w = web
npx tsc --noEmit      # controllo tipi
npx expo lint         # lint
```

Anteprima web con sezione e tema preselezionati: `?tab=premi&theme=chiaro`
(tab: oggi, orario, premi, profilo).

## Struttura

- `src/components/Glass.tsx` — unico interruttore vetro nativo / fallback
- `src/components/Backdrop.tsx` — griglia + velature colorate
- `src/components/ui.tsx` — titoli sezione, chip in vetro, barre progresso
- `src/screens/` — Oggi, Orario, Premi, Profilo
- `src/data/campus.ts` — orario, compiti, compiti Classroom demo, ruota, asta, premi
- `src/constants/theme.ts` — palette scuro/chiaro e colori materie

## Animazioni Liquid Glass

Un'unica famiglia di molle iOS in `src/components/motion.tsx`
(slide / press / settle / pop), niente loop e niente rimbalzi doppi:

- **Tab bar**: indicatore in vetro che scorre per posizione di layout
  (così `GlassContainer` lo fonde con la barra su iOS 26), si allunga
  mentre viaggia e si assesta con overshoot minimo; la barra si
  rimpicciolisce allo scroll come su iOS 26.
- **Selettori** giorni e tema: stesso thumb liquido scorrevole.
- **Pressione**: squash elastico sui pulsanti in vetro, oltre alla
  risposta tattile nativa `isInteractive` su iOS 26.
- **Entrate**: cascata breve (fade + salita) a ogni schermata, cambio
  tab immediato con scorrimento nella direzione del gesto.
- **Dettagli**: checkbox che poppa, compiti che si riordinano
  con layout animato, numero dello stepper e punti che pulsano al
  cambio, barre di progresso a molla.
- Il cambio di stile del vetro nativo (regular/clear) è animato con
  `glassEffectStyle: { animate: true }`, mai con l'opacità.

Direzione grafica (unslop): dettagli e minimal matte — fondo piatto, chrome
quieta, zero colore, movimento iOS come firma. Professionale, non patinato.


## Materiali e gradienti (rifinitura professionale)

- **Barra sotto più scura**: la tab bar è l'unico elemento in vetro scuro
  e profondo, a gradiente (Vino scuro `rgba(58,18,44,.78) → rgba(18,4,14,.88)`;
  Vino chiaro prugna `rgba(100,36,68,.88) → rgba(48,10,32,.94)`), testo e
  icone chiari, thumb attivo in vetro chiarissimo. Stacca dal fondo come
  elemento premium in entrambi i temi (Ardesia: stessa logica blu-grigia).
- **Liquid Glass trasparente vino chiarissimo**: pill punti, card, chip,
  selettori, banner e mozzo ruota usano una tinta rosa pallidissima quasi
  trasparente (Vino scuro `rgba(255,235,244,.06–.11)`, chiaro bianco rosato
  `.40–.62`) con gradiente verticale, riflesso diagonale e bordo hairline
  luminoso. Su iOS 26 la tinta nativa è `glassTint` chiarissima.
- **Gradienti sobri ovunque**: fondo tonale a tre stop con alone malva,
  hero lezione/profilo con velatura prugna/vino, pulsanti primari a
  gradiente chiaro→profondo con riflesso superiore, settori ruota con
  luce radiale (centro luminoso, bordo profondo). Matte, niente neon.
- Implementazione senza dipendenze nuove: gradienti SVG
  (`react-native-svg`, già presente), `expo-linear-gradient` non usato
  perché non era nelle dipendenze.

## Icona, onboarding e concetti base (chiusura demo)

- **Icona Kyzen Studios**: monogramma "C" in vetro vino chiarissimo con
  stella punti su gradiente prugna/vino, generata in codice (niente AI).
  Tutte le misure Expo: `icon.png` 1024, adaptive Android
  foreground/background/monochrome, `favicon.png`, `splash-icon.png`
  con fondo splash prugna `#2A0E22`.
- **Onboarding** al primo avvio: 3 card (cos'è Campus, compiti → punti,
  ruota + asta weekend) con passaggio finale **"Collega Classroom"**
  (demo dichiarata: collegamento simulato, nessun login Google reale),
  saltabile, salvato sul telefono e riapribile da Profilo → "Come
  funziona". Dichiara che è una versione demo.
- **Stati vuoti curati**: nessun compito, tutti i compiti Classroom
  consegnati, punti insufficienti per la ruota, nessuna offerta all'asta,
  nessuno storico movimenti — icona sobria, messaggio breve, azione chiara.
- **Economia punti chiara in Profilo**: 4 righe con i valori veri
  (consegna Classroom → in verifica +30…80, confermato dal prof →
  spendibili, compito personale +20 subito, giro ruota -50 o pubblicità)
  e "Ultimi movimenti" persistito in locale (ultime 30 voci: consegne in
  verifica/confermate senza doppioni, compiti, giri, vincite, offerte e
  rimborsi asta).
- **Accessibilità**: label complete sugli elementi toccabili, touch target
  principali ≥44pt, contrasti delle palette invariati.
