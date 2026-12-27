<div align="center">

<img src="docs/screenshots/logo.svg" width="360" alt="Logo Campus: tocco da laurea semplice in vetro vino con stella punti" />

# Campus

**L'app scolastica in Liquid Glass: colleghi Classroom, consegni i compiti, i punti restano in verifica finché il prof conferma, poi giri la ruota e partecipi all'asta del weekend.**

<sub>Progetto scolastico di Sami Addahre e Zakaria Hassouni, sviluppato interamente da **Kyzen Studios**.</sub>

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Liquid Glass](https://img.shields.io/badge/Liquid%20Glass-iOS%2026-642444?style=flat-square&logo=apple&logoColor=white)
![Stato](https://img.shields.io/badge/stato-demo%20funzionante-9C3A66?style=flat-square)

</div>

---

## 🎬 Demo

<div align="center">

<img src="docs/campus-promo.svg" width="720" alt="Video demo di Campus: la giornata scolastica ora per ora, compiti che diventano punti, ruota della fortuna e temi Ardesia e Vino" />

<sub>La giornata scolastica, ora per ora — compiti, punti, ruota e temi. Versione verticale su [Instagram](https://www.instagram.com/reel/DhdJx0apEzp/).</sub>

</div>

---

## 📱 Anteprima demo

<div align="center">

| Onboarding · Collega Classroom | Punti in verifica | Punti confermati | Oggi · Vino scuro |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/onboarding-classroom.svg" width="200" alt="Onboarding Campus con il passaggio per collegare Google Classroom" /> | <img src="docs/screenshots/punti-in-verifica.svg" width="200" alt="Compito consegnato con punti in verifica, in attesa di conferma del prof" /> | <img src="docs/screenshots/punti-confermati.svg" width="200" alt="Punti confermati dal prof e accreditati sul saldo spendibile" /> | <img src="docs/screenshots/vino-oggi.svg" width="200" alt="Schermata Oggi in palette Vino scura, con lezione in corso e compiti Classroom" /> |

| Premi · Ruota e asta | Oggi · Ardesia | Oggi · Vino chiaro |
| :---: | :---: | :---: |
| <img src="docs/screenshots/vino-premi.svg" width="200" alt="Schermata Premi con ruota della fortuna e asta del weekend" /> | <img src="docs/screenshots/ardesia-oggi.svg" width="200" alt="Schermata Oggi in palette Ardesia blu-grigia" /> | <img src="docs/screenshots/vino-chiaro-oggi.svg" width="200" alt="Schermata Oggi in palette Vino chiara rosa cipria" /> |

<sub>Anteprime demo dell'interfaccia (export web, vetro in fallback blur; su iPhone con iOS 26 il Liquid Glass è quello nativo Apple).</sub>

</div>

---

## ✨ Cosa fa

| Sezione | Cosa trovi |
| --- | --- |
| **Onboarding** | Primo avvio in 3 card semplici: cos'è Campus, compiti → punti, ruota + asta; ultimo passaggio: **collega Google Classroom** (in demo, collegamento simulato dichiarato). Saltabile e riapribile da Profilo → "Come funziona" |
| **Oggi** | Lezione in corso o prossima con minuti alla campanella, orario del giorno, compiti Classroom da consegnare, attività personali |
| **Orario** | Settimana lunedì–venerdì con selettore giorni, docenti, aule e orari |
| **Premi** | Ruota della fortuna e asta a punti aperta solo nel weekend |
| **Profilo** | Saldo punti, livello, premi, scelta palette e tema, stato del Liquid Glass |

## 🎮 Come funziona il gioco dei punti

```text
Colleghi Classroom (onboarding) ──► consegni un compito (30–80 pt)
        ──► punti IN VERIFICA (in attesa, non spendibili)
        ──► il prof conferma ──► punti accreditati e spendibili
                                        │
              ┌─────────────────────────┼─────────────────────────┐
              ▼                         ▼                         ▼
     Ruota della fortuna        Asta del weekend          Premi e livello
     50 pt o pubblicità         offerte in punti          nel Profilo
     simulata gratuita          sabato e domenica
```

- **Punti in verifica**: alla consegna i punti non entrano subito nel saldo — restano "in attesa" (+X in Oggi e Profilo) finché il prof non conferma la consegna; solo allora diventano spendibili. In demo la conferma è simulata dopo ~8 secondi, senza controllo AI del contenuto: decide il prof. Se chiudi l'app durante l'attesa, al rientro il timer riprende o l'accredito avviene una sola volta.
- **Un solo saldo** per tutto: consegne confermate e attività personali (+20 pt subito) aggiungono punti, ruota e offerte li spendono; il saldo resta salvato sul telefono.
- **Ruota**: giro da 50 punti oppure gratis dopo una pubblicità simulata di 5 secondi. Probabilità dichiarate nel README dell'app: è fatta per far vincere poco (valore atteso ≈ 6,6 pt a giro, jackpot 500 pt allo 0,5%).
- **Asta**: aperta solo sabato e domenica (orario reale del telefono), rilancio minimo +10 pt, punti riservati subito e rimborsati se un compagno simulato rilancia. Nei giorni feriali mostra il conto alla rovescia e un pulsante **Prova demo**.

## 🎨 Palette

Due palette matte e opache, ognuna con tema scuro e chiaro. Si cambiano da **Profilo → Aspetto**.

| Ardesia | | Vino | |
| --- | --- | --- | --- |
| ![#06141B](https://img.shields.io/badge/%20-06141B?style=flat-square) | `#06141B` fondo | ![#0C0C14](https://img.shields.io/badge/%20-0C0C14?style=flat-square) | `#0C0C14` base |
| ![#11212D](https://img.shields.io/badge/%20-11212D?style=flat-square) | `#11212D` superfici | ![#44142C](https://img.shields.io/badge/%20-44142C?style=flat-square) | `#44142C` prugna |
| ![#253745](https://img.shields.io/badge/%20-253745?style=flat-square) | `#253745` bordi | ![#642444](https://img.shields.io/badge/%20-642444?style=flat-square) | `#642444` vino |
| ![#4A5C6A](https://img.shields.io/badge/%20-4A5C6A?style=flat-square) | `#4A5C6A` toni medi | ![#E4E4EC](https://img.shields.io/badge/%20-E4E4EC?style=flat-square) | `#E4E4EC` mist |
| ![#9BA8AB](https://img.shields.io/badge/%20-9BA8AB?style=flat-square) | `#9BA8AB` secondario | ![#F6E3EC](https://img.shields.io/badge/%20-F6E3EC?style=flat-square) | `#F6E3EC` cipria (chiaro) |
| ![#CCD0CF](https://img.shields.io/badge/%20-CCD0CF?style=flat-square) | `#CCD0CF` testo | ![#FFFFFF](https://img.shields.io/badge/%20-FFFFFF?style=flat-square) | `#FFFFFF` bianco |

## 🫧 Liquid Glass e animazioni

- Vetro vero Apple con `expo-glass-effect` (`GlassView` / `GlassContainer`) su **iPhone con iOS 26+**: tab bar scura in vetro, superfici trasparenti color vino chiarissimo, gradienti sobri.
- Su Android, web e iOS più vecchi: **fallback blur** di alta qualità, dichiarato onestamente in **Profilo → Aspetto** — mai spacciato per vetro nativo.
- Animazioni iOS con molle (`react-native-reanimated`): thumb della tab bar che scivola e si assesta, barra che si rimpicciolisce allo scroll, consegne che poppano, ruota con luci che si inseguono e puntatore che scatta a ogni settore.

## 🚀 Avvio rapido

Serve [Node.js](https://nodejs.org) installato. Poi:

```bash
cd campus-mobile
npm install
npx expo start --go
```

Inquadra il QR con la fotocamera dell'iPhone e apri con **Expo Go** (stesso Wi-Fi). Se la rete blocca la connessione diretta, usa `npx expo start --go --tunnel`.

<details>
<summary><strong>Build nativa iPhone (Liquid Glass vero)</strong></summary>

Con un Mac con Xcode 26 e iPhone con iOS 26+, collegato via cavo:

```bash
cd campus-mobile
npx expo run:ios --device
```

Con Apple ID gratuito la firma dura circa 7 giorni, poi va reinstallata.

</details>

## 🗂️ Struttura del repo

```text
.
├── README.md            ← questo file
├── docs/                ← video demo e anteprime
├── campus-mobile/       ← app Expo / React Native
│   ├── src/app/         ← navigazione e tab bar in vetro
│   ├── src/screens/     ← Oggi · Orario · Premi · Profilo
│   ├── src/components/  ← Liquid Glass, backdrop, animazioni
│   ├── src/constants/   ← palette Ardesia e Vino
│   └── src/data/        ← compiti, punti, ruota, asta
└── .github/skills/      ← skill di design unslop
```

## ⚠️ Stato demo e limiti onesti

Questa è una **demo funzionante**, non ancora l'app collegata alla scuola:

- **Classroom è simulato** (dichiarato in app e nell'onboarding): il pulsante "Collega Classroom", i compiti, le consegne, l'attesa "in verifica" e la conferma del prof funzionano e si salvano sul telefono, ma non sono i veri compiti né la vera conferma. Per il collegamento reale servono login Google con l'account della scuola, Classroom API, permessi dell'amministratore Workspace e un backend che assegni i punti in modo verificabile.
- **Asta e compagni sono simulati** sul singolo telefono; per l'asta vera tra studenti serve un backend con punti verificabili.
- **Pubblicità simulata** (overlay di 5 secondi); per gli annunci veri serve AdMob con una development build, non Expo Go.
- Orario, docenti e aule sono dati demo da sostituire con quelli reali.

## 👥 Crediti

Campus è il progetto scolastico di **Sami Addahre** e **Zakaria Hassouni**; design e sviluppo interamente a cura di **Kyzen Studios**.
