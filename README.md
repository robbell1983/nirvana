# NIRVANA — Habit tracker personale

Web app installabile (PWA) per registrare ogni singolo evento, osservare i propri vizi e virtù e seguire l'andamento mensile e annuale.

## Funzioni incluse

- Dashboard giornaliera con punteggio, conteggio di vizi e virtù e stato NIRVANA.
- Registrazione di ogni evento con data e ora, modificabili.
- Voci iniziali di vizi e virtù, con possibilità di aggiungerne e rimuoverne.
- Creazione rapida di una nuova voce direttamente dalla schermata **Registra un evento**.
- Analisi mensile e annuale con grafico vizi/virtù.
- Distribuzione oraria dei vizi per riconoscere i momenti più difficili.
- Esportazione e importazione del backup JSON.
- Interfaccia responsive dark, navigazione mobile e PWA installabile su iPhone.
- Cache offline della struttura dell'app (i dati restano nel browser).

## Requisiti

- Node.js 20 o superiore (consigliato).
- Visual Studio Code.
- Un account GitHub per la pubblicazione.

## Avvio sul PC

1. Estrai lo ZIP.
2. Apri la cartella `nirvana` con Visual Studio Code.
3. Apri il terminale integrato (`Terminale > Nuovo terminale`).
4. Esegui:

```bash
npm install
npm run dev
```

5. Apri nel browser l'indirizzo locale mostrato da Vite (di solito `http://localhost:5173`).

Per creare la versione pronta alla pubblicazione:

```bash
npm run build
npm run preview
```

## Pubblicazione su GitHub Pages

1. Crea su GitHub un nuovo repository, ad esempio `nirvana`.
2. Carica tutti i file di questa cartella nella root del repository (non caricare `node_modules`).
3. Vai in **Settings > Pages**.
4. In **Build and deployment**, seleziona **GitHub Actions**.
5. Crea il file `.github/workflows/deploy.yml` con il contenuto seguente (oppure usa quello già incluso nel progetto).
6. Attendi il completamento del workflow nella scheda **Actions**.
7. L'indirizzo sarà simile a `https://TUO-UTENTE.github.io/nirvana/`.

Il progetto usa percorsi relativi, quindi funziona anche se il repository ha un nome diverso.

## Installazione su iPhone

1. Pubblica prima il sito su GitHub Pages: per installare una PWA serve HTTPS.
2. Apri il link pubblicato con **Safari** su iPhone.
3. Tocca **Condividi** (quadrato con freccia).
4. Seleziona **Aggiungi alla schermata Home**.
5. Conferma con **Aggiungi**. NIRVANA comparirà sulla Home e si aprirà in modalità app.

## Dati e privacy: importante

Questa prima versione salva i dati in `localStorage` del browser/dispositivo. Non esiste ancora sincronizzazione tra PC e iPhone: i dati inseriti sul PC non appariranno automaticamente sull'iPhone. Usa **Dati > Esporta i tuoi dati** per creare backup JSON e **Importa un backup** sull'altro dispositivo. Conserva i backup in un luogo sicuro.

Se cancelli i dati del browser, cambi browser o ripristini il telefono, potresti perdere lo storico locale. Esporta periodicamente un backup.

## Come viene calcolato il punteggio

- Punteggio base: 70.
- +5 per ogni evento virtù.
- -10 per ogni evento vizio.
- Limiti: da 0 a 100.
- Stato NIRVANA: nessun evento di tipo vizio registrato nella giornata.

I punti configurabili sulle singole abitudini sono mostrati come peso descrittivo; in questa versione la formula è fissa. Il punteggio è un indicatore motivazionale, non una valutazione medica o morale. Un giorno difficile non annulla i progressi precedenti.

## Nota sulla registrazione

Ogni registrazione crea un evento distinto. Se registri due sigarette, vedrai due eventi e due orari. Puoi eliminare una registrazione errata dalla lista del giorno.

## Struttura

- `src/App.jsx` — schermate, logica, registrazioni e analisi.
- `src/style.css` — interfaccia responsive dark.
- `public/manifest.webmanifest` — impostazioni PWA.
- `public/sw.js` — service worker e cache offline.
- `public/nirvana-icon.svg` — icona app.
- `.github/workflows/deploy.yml` — pubblicazione automatica su GitHub Pages.
