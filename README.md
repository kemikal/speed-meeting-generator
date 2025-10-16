# Speedroulette

Ett lättviktigt verktyg för att skapa rättvisa speed meeting-sessioner. Skapat av **Spinnrock Innovation Lab** och **Janne Kemi ([@kemikal](https://github.com/kemikal))**.

## Översikt

Speedroulette säkerställer att varje deltagare paras ihop med nya personer varje runda tills alla kombinationer har spelats. Verktyget kör helt i webbläsaren, sparar automatiskt allt i `localStorage` och kräver inget backend-stöd.

## Funktioner

- 🧮 **Unika par** – backtracking-algoritm som garanterar att nya par genereras tills alla kombinationer är använda.
- 🔄 **Rundöversikt** – tydlig visning av spelade/återstående rundor och historik i kronologisk ordning.
- 📋 **Deltagarhantering** – lägg till, visa/dölj eller rensa alla deltagare med ett klick.
- 🕶️ **Dark mode UI** – responsiv tvåkolumnslayout (60/40) optimerad för presentationer.
- 💾 **Permanent lagring** – all data (deltagare, rundor, historik) sparas lokalt i webbläsaren.

## Live-demo

1. Forka eller klona repot.
2. Aktivera **GitHub Pages** i repots inställningar (Branch: `main`, Folder: `/root`).
3. Dela den genererade URL:en – sidan är statisk och körs direkt i webbläsaren.

Alternativt kan du lägga projektet på valfri statisk host, t.ex. Vercel, Netlify eller ditt eget webbhotell.

## Kom igång lokalt

```bash
git clone https://github.com/<ditt-konto>/speedroulette.git
cd speedroulette
```

Öppna sedan `index.html` i valfri modern webbläsare:

- Dubbelklicka på filen (macOS/Windows).
- Eller starta en enkel server:

```bash
npx serve .
# eller
python3 -m http.server
```

## Så använder du verktyget

1. Lägg till deltagare via formuläret (godtar kommatecken eller en per rad).
2. Spara – listan uppdateras och inmatningsfältet töms.
3. Klicka på **Nästa runda** för att generera nya par.
4. Använd **Visa/Dölj sparade deltagare** och **Visa/Dölj historik** för översikt.
5. När alla kombinationer är använda blockeras **Nästa runda** automatiskt.
6. Behöver du börja om?
   - `Ta bort alla deltagare` nollställer deltagare och historik.
   - `Återställ rundor` behåller deltagarna men rensar historiken.

## Teknisk översikt

| Del              | Beskrivning                                                                 |
| ---------------- | --------------------------------------------------------------------------- |
| `index.html`     | Grundlayout, inline-styles och gränssnitt för listor, knappar och historik. |
| `script.js`      | Affärslogik: deltagarhantering, pairing-algoritm, localStorage, UI-state.   |
| `localStorage`   | Nycklarna `participants`, `pastPairs`, `round`, `roundHistory`, `noMoreRounds`. |

### Algoritm för parning

- Deltagarna måste vara jämnt antal (minst två).
- Möjliga par beräknas enligt `n * (n - 1) / 2`.
- Backtracking används för att hitta en full uppsättning nya par varje runda.
- Presentationen av paren slumpas efter att rundan är beräknad för ökad variation.

## Anpassning

- Vill du ändra tema? Justera inline-styles i `index.html`.
- Behov av egna regler (t.ex. fasta bord eller tidsblock)? Utöka `findNextRound` eller lägg till metadata i `roundHistory`.
- Önskas export/import? Lägg till JSON-export av localStorage för att dela sessioner.

## Licens & attribut

Projektet distribueras under MIT-licensen (lägg till valfri licensfil om du behöver). Vid återbruk – länka gärna tillbaka hit och creda **Spinnrock Innovation Lab** och **Janne Kemi / kemikal**.

## Support & feedback

Öppna ett issue eller starta en diskussion i repot – pull requests välkomnas! Tagga oss gärna när du delar din variant.
