# Come provare Campus

Progetto scolastico di Sami Addahre e Zakaria Hassouni, sviluppato
interamente da Kyzen Studios. È una demo: Classroom, conferma del prof,
compagni d'asta e pubblicità sono simulati e dichiarati in app.

## 1. Subito sul computer (2 minuti)
Serve Node.js LTS: https://nodejs.org
Estrai lo zip, apri il terminale dentro la cartella `campus-mobile`:

```bash
npm install
npx expo start --web
```

Si apre nel browser. Vedi animazioni e vetro in versione fallback (blur).

## 2. Sul telefono con Expo Go
Installa **Expo Go** da App Store / Play Store, stessa rete Wi-Fi del computer:

```bash
npm install
npx expo start --go
```

(`--go` serve perché nel progetto c'è `expo-dev-client`: senza, Expo
punta a una development build invece che a Expo Go. Se la rete blocca
il collegamento: `npx expo start --go --tunnel`.)

Scansiona il QR: iPhone con la fotocamera, Android dall'app Expo Go.
Se l'iPhone ha iOS 26+, `expo-glass-effect` è incluso in Expo Go e il
vetro può essere quello nativo: l'app lo dichiara in Profilo → Aspetto.

## 3. Liquid Glass nativo vero (iPhone con iOS 26+)
Serve il MacBook con Xcode installato e l'iPhone collegato via cavo:

```bash
npm install
npx expo run:ios --device
```

Scegli il tuo iPhone, accetta la firma con il tuo Apple ID gratuito e,
se richiesto, autorizza lo sviluppatore in Impostazioni → Generali →
VPN e gestione dispositivi. L'app resta installata circa 7 giorni con
l'account gratuito; poi basta rilanciare il comando.

In alternativa build in cloud con EAS (per installare su iPhone fisico
serve l'account Apple Developer a pagamento):

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform ios
```

## Controlli
```bash
npx tsc --noEmit
npx expo lint
```

## Novità da provare

- **Primo avvio → Onboarding**: 3 card semplici, ultimo passaggio
  "Collega Classroom" (demo dichiarata, nessun login Google reale).
  Saltabile; si riapre da Profilo → "Come funziona".
- **Oggi → Compiti Classroom**: "Collega Classroom" (demo dichiarata),
  poi "Consegna" su un compito: i punti vanno **"In verifica"** (in
  attesa, non spendibili, saldo fermo) e dopo ~8 secondi il prof
  simulato conferma: solo allora i punti vengono accreditati nella pill
  in alto e il compito diventa "Confermato". Flusso completo: consegna
  → in verifica → confermato dal prof → punti spendibili. Se chiudi
  l'app durante l'attesa, al rientro l'accredito avviene una sola volta.
- **Premi → Ruota**: gira per 50 punti o con la pubblicità simulata
  (5 secondi). La ruota è fatta per far perdere: probabilità esatte nel
  README.
- **Premi → Asta del weekend**: aperta solo sabato e domenica; nei
  giorni feriali usa "Prova demo" per testarla. Fai un'offerta e aspetta
  qualche secondo: un compagno simulato può rilanciare e i tuoi punti
  riservati ti vengono restituiti.
