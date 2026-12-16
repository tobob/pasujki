# Pasujki: App Store and Google Play text optimisation (ASO)

Last pass: 2026-12-16. Source of truth for the texts: `store.config.json` (`apple.info.<locale>`) and
`store/play/listing/<locale>.json`. This file explains why the texts look the way they do and what to test next.

Facts the texts rely on (checked in code on 2026-12-16): 8 worlds, 68 levels (`npx tsx scripts/validate-levels.ts`),
ages 2 to 5, parent-facing UI in 8 languages (pl, en, de, fr, it, es, pt, nl), fully offline, no ads, no purchases,
no data collected. Winter items really in the game: snowflake + mitten / scarf / hat (world "Weather and pairs"),
penguin + iceberg ("Who goes with whom?"), snowman (Make-believe). Summer items: sun, sea, bucket + shovel, sunglasses.

## Rules used

- Apple indexes title + subtitle + keywords together, so a keyword never repeats a word from that locale's title or
  subtitle, and never its singular/plural (e.g. no `jeux` when the title says "Jeu", no `criança` next to "crianças").
- Singular forms, no "app", no competitor names, comma-separated without spaces, as close to 100 characters as fits.
  App Store Connect counts characters, not bytes (Kolorowanki's `uk` keywords are 99 characters / 186 bytes and were
  accepted).
- Numbers are separate tokens: "2+" in a title gives "2", and `year,old` plus `3,4` let Apple combine
  "toddler games for 2 year old", "3 year old" etc.
- Google Play short description: no "free", "no ads", "best", "#1", "new", emojis or calls to action; it never appears
  verbatim in the full description (the full description opens with a different hook sentence).
- No em dash anywhere. The en dash in the French titles and in the world list is kept as it was.

## Cross-localization (which keyword sets are read where)

Apple indexes more than one localization in some storefronts. The ones that matter for Pasujki:

| Storefront | Localizations indexed (of ours) | Consequence |
|---|---|---|
| United States | en-US + es-MX | es-MX is Spanish only and does not repeat English terms, so US Spanish-speaking parents ("juegos para niños") are covered without wasting en-US space. |
| Mexico, Latin America | es-MX (+ en-US) | es-MX uses Mexican words: "figuras" (shapes), "kínder", "rompecabezas", "didáctico". en-US adds English coverage there. |
| United Kingdom, Australia | en-GB | en-GB must carry the core English terms itself (UK has no second set), so it overlaps en-US on purpose, with UK words ("colours", "nursery") instead of US ones. |
| Most EU stores (PL, DE, FR, IT, ES, NL, PT) | local language + en-GB | en-GB terms are a free English bonus there; another reason en-GB stays core-English, not exotic. |
| Canada | fr-CA (+ en-US fallback) | fr-CA uses Québec words: "garderie", "préscolaire", "casse-tête". |

I am not 100% sure about the exact secondary-locale table Apple uses today (it is not published as an API); the
choices above are safe either way, because every set is useful in its primary store on its own.

## Apple: chosen titles, subtitles and keywords

| Locale | Title | Subtitle | Keywords |
|---|---|---|---|
| pl | Pasujki: gry dla dzieci 2+ | Nauka kolorów i kształtów | `maluch,przedszkolak,kolory,kształty,dopasowywanie,zwierzęta,układanka,edukacyjne,latka,cienie,pary,3` |
| en-US | Pasujki: Toddler Matching Game | Calm colors & shapes, ages 2-5 | `kids,preschool,baby,learning,puzzle,educational,year,old,3,4,animal,sorting,shadow,pattern,logic,tot` |
| en-GB | Pasujki: Toddler Matching Game | Calm colours & shapes, age 2-5 | `kids,preschool,nursery,baby,learning,puzzle,educational,year,old,3,4,animal,sorting,shadow,pattern` |
| de-DE | Pasujki: Lernspiel ab 2 Jahren | Ruhig Farben und Formen lernen | `kinderspiele,kleinkind,kinder,baby,spiele,zuordnen,kita,kindergarten,tiere,puzzle,vorschule,schatten` |
| fr-FR | Pasujki – Jeu pour tout-petits | Apprendre couleurs et formes | `enfant,bébé,maternelle,éveil,éducatif,associer,animaux,2,ans,puzzle,ombres,logique,trier,calme,3` |
| fr-CA | Pasujki – Jeu pour tout-petits | Apprendre couleurs et formes | `enfant,bébé,préscolaire,garderie,éveil,éducatif,associer,animaux,2,ans,casse-tête,ombres,trier,calme` |
| it | Pasujki: Giochi per bambini | Imparare colori e forme 2 anni | `bimbi,piccoli,abbinamenti,educativo,prescolare,asilo,animali,puzzle,logica,ombre,sagome,coppie,3` |
| es-ES | Pasujki: Juegos para niños 2+ | Aprender colores y formas | `infantil,bebé,emparejar,educativo,preescolar,peques,animales,puzle,lógica,sombras,parejas,años,3` |
| es-MX | Pasujki: Juegos para niños 2+ | Aprender colores y figuras | `bebé,infantil,didáctico,emparejar,preescolar,kínder,animales,rompecabezas,sombras,formas,años,3,niña` |
| pt-BR | Pasujki: Jogos para crianças | Aprender cores e formas 2 anos | `bebê,infantil,educativo,associar,pré-escola,animais,quebra-cabeça,sombras,lógica,pares,classificar,3` |
| pt-PT | Pasujki: Jogos para crianças | Aprender cores e formas 2 anos | `bebé,infantil,educativo,associar,pré-escolar,animais,puzzle,lógica,sombras,pares,classificar,3,calmo` |
| nl-NL | Pasujki: Peuterspelletjes 2+ | Rustig kleuren en vormen leren | `peuter,kleuter,spelletjes,baby,kinderen,spel,leerspel,matchen,dieren,puzzel,schaduwen,sorteren,paren` |

Rationale per locale (one line each):

- **pl**: "gry dla dzieci" is the biggest Polish kids' query, so it moved into the title; subtitle carries "nauka kolorów" (a real phrase parents type); keywords add "maluch/przedszkolak/latka" for "gry dla 2 latka" and the nominative "kolory/kształty" (Polish inflection is not stemmed by Apple, so "kolory dla dzieci" needs the nominative form; it is not a plural of the subtitle word).
- **en-US**: "toddler", "matching" and "game" in the title, "colors/shapes" in the subtitle; keywords cover "preschool", "baby", "learning/educational", "2/3/4 year old" and the in-game concepts (shadow, pattern, sorting, logic); "tot" is a cheap extra for "tot games".
- **en-GB**: same core, British spelling in the subtitle, "nursery" for UK parents; also read in most EU stores.
- **de-DE**: "Lernspiel ab 2 Jahren" matches the most common German pattern ("Spiele ab 2", "Lernspiele Kleinkinder"); keywords split compounds Apple cannot split itself ("kinderspiele", "kleinkind", "spiele", "kinder") plus Kita/Kindergarten/Vorschule.
- **fr-FR**: kept the Bob-approved title; subtitle adds "apprendre"; "2,ans" for "jeux 2 ans"; "éveil" and "maternelle" are the French parent words; no "jeux" because the title already has "Jeu".
- **fr-CA**: same, with Québec vocabulary (garderie, préscolaire, casse-tête).
- **it**: "giochi per bambini" is the dominant Italian query, now in the title; "2 anni" in the subtitle; "bimbi/piccoli/asilo" in keywords.
- **es-ES**: "juegos para niños" in the title; "peques", "infantil", "puzle" (Spain spelling) in keywords.
- **es-MX**: Mexican vocabulary ("figuras", "kínder", "rompecabezas", "didáctico", "niña"); also the Spanish set for the US store.
- **pt-BR**: "jogos para crianças" in the title; "quebra-cabeça", "pré-escola", "bebê" (Brazilian spelling).
- **pt-PT**: European spelling ("bebé", "pré-escolar", "puzzle").
- **nl-NL**: "peuterspelletjes" is how Dutch parents search; keywords add the split forms ("peuter", "spelletjes") and "kleuter", "leerspel".

Words consciously left out: "Montessori" (a method claim the app does not make), "memory" (it is not a memory game),
"free / no ads" in keywords (wasted; it is said in the description), competitor names.

## Apple promotional text (editable any time, no review)

Current (late December): winter items plus "works offline" for holiday travel. pt-BR uses summer holidays, because
December is summer in Brazil.

### Promo calendar (suggestion)

| When | Theme (true to the app) | Example line (en) |
|---|---|---|
| 1 Dec - 6 Jan | Winter + holiday travel | "Winter in Pasujki: snowflakes, mittens, a scarf and a penguin on its iceberg. Fully offline, ready for holiday car rides and flights." (live now) |
| 7 Jan - end Feb | Calm screen time in the dark months | "Short, calm rounds with no timers and nothing flashing. A gentle way to practise colours and shapes on a winter afternoon." |
| March - April | Spring, Easter (chick, duckling, lamb, flowers, bee) | "Spring in Pasujki: chick, duckling, lamb and bee. Who goes with whom? Mothers and babies to match." |
| May - June | Outdoors, weather (sun, rain, umbrella) | "Sun or rain? In the Weather and pairs world your child matches what we need outside." |
| July - August | Summer travel (offline, sea, bucket and shovel) | "Going on holiday? Pasujki works with no internet. Sea, sun, bucket and shovel to match." |
| September | Back to nursery / preschool | "Starting preschool? 68 calm levels of colours, shapes and shadows, at your child's own pace." |
| October - November | Autumn (acorn, squirrel, hedgehog, pumpkin, mushroom) | "Autumn in Pasujki: acorn, squirrel, hedgehog and pumpkin." |

Southern hemisphere (pt-BR): shift the seasons by six months.

## Descriptions

- First sentence keeps the approved "calm matching game ... aged 2 to 5" and adds the search terms in one go
  ("for toddlers and preschoolers ... colors, shapes, shadows and animals, all at your child's own pace"; the other
  languages use "educational game / Lernspiel / jeu éducatif" as their main phrase), and the trust line
  (no ads, no internet, no data) is in the first paragraph, visible without tapping "more".
- The rest of the Bob-approved text is unchanged.
- One factual fix: "All illustrations and music were made specially for Pasujki" became "The pictures come from
  Pastelki, our own library of pastel illustrations (pastelki.club), and the music was made specially for Pasujki",
  because since 1.0.1 the pictures sync from the Pastelki library and are shared with other apps.

## Google Play

Short descriptions (≤ 80, policy-clean): core purpose + the unique angle (calm, works offline) + age. The old
es-ES / es-419 / fr / nl / it short descriptions contained "Sin anuncios" / "sans pub" / "Geen reclame", which
Google's metadata policy forbids in the short description; they are gone.

Play titles mirror the App Store titles (es-419 uses the es-MX texts). No Play locale was missing: the UI has 8
languages and Play already has all of them (plus en-GB, es-419, fr-CA, pt-PT).

### Category and tags (set in Play Console)

- Category: **Educational** (Games > Educational). Keep the "Designed for Families" / Teacher Approved-eligible
  target age band "5 and under".
- Tags (up to 5), in order: **Educational**, **Puzzle**, **Casual**, **Offline**, **Kids** (if "Kids" is not offered for
  games, use **Family** or **Logic**). Pick the closest available names in the Console list.

## Custom product pages (App Store) / custom store listings (Google Play)

Each page reuses the same build; only screenshots, promo text (Apple) or texts (Play) change. Screenshots are the
graphics agent's job; the texts below are proposals.

1. **"Winter and holiday travel"** (seasonal, Dec - Feb). Screens: the Weather and pairs world with snowflake / mitten /
   scarf, the penguin on the iceberg, the sticker screen. Promo: offline for car rides and flights. Use it as the
   target of Apple Search Ads and of the pastelki.club winter post.
2. **"For Pastelki viewers"** (traffic from pastelki.club and the YouTube channel @pastelki-maluchy). Screens: the
   same pastel animals kids already know from Pastelki. Text: "The animals from Pastelki, now in a calm matching
   game." Link it from the site and video descriptions (campaign link with `ct=`), so we can measure conversion.
3. **"Shadows and shapes, for 3-5"** (older children / learning angle). Screens: Shadows world, Shapes world,
   Patterns world. Text: "Whose shadow is this? Shapes, patterns and shadows for preschoolers." Target for keywords
   like "preschool learning", "shapes game".

On Play, create the same three as custom store listings (Play lets you change the title, short and full description
too); for (2) use a URL-based listing tied to the pastelki.club link.

## In-App Events

There is no real content drop yet, so no event is proposed now (Apple rejects events that are not time-limited
content). When the next build adds new levels or a new world (for example a winter or animals world), publish a
"New world: ..." event (badge "New Season" or "Major Update") for 2 weeks with the world's art as the card.

## Experiments (product page optimization / store listing experiments)

Run one test at a time, 50/50, at least 7 days and until Apple/Google show a confident result.

1. **Icon** (biggest lever, Apple PPO allows icon tests if the alternate icon is in the build; Play: graphics
   experiment). Current icon vs a version with a large, friendly animal face.
2. **First screenshot**: "calm" message (pastel board, "No timers, nothing flashing") vs "learning" message
   ("Colours, shapes, shadows: 68 levels").
3. **Play short description** (Play only, text experiment): current calm+offline line vs a concrete one,
   e.g. "Match colours, shapes, shadows and animals: 68 calm levels for ages 2 to 5".
4. **Title wording on Play** (Play can test it via store listing experiments): "Pasujki: Toddler Matching Game" vs
   "Pasujki: Toddler Learning Games".

Watch: App Store Connect > App Analytics (Sources: App Store Search vs Browse; conversion rate per page) and
Play Console > Store performance (acquisition per search term).
