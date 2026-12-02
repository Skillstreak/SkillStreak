import { HomeDrillDto, SportType } from '../villageTypes';

/**
 * 6 Core Home Drills for Skillstreak Village (I-004 v4 / I-010).
 * Grounded in Product specification 2026-11-13 & 2026-11-25.
 *
 * Rules:
 * - 0-5 minutes each (1 min = 1 point to team pot).
 * - 100% 0 kr household equipment (towels, socks, pillows).
 * - Strict 2x2m safety zone, non-slip footwear, pain/dizziness halt alert.
 * - Zero PII, no video prompt for < 13 years.
 */
export const VILLAGE_HOME_DRILLS: HomeDrillDto[] = [
  {
    id: 'innebandy_sidledshopp_teknik_v1',
    arenaId: 'floorball',
    sportName: 'Innebandy',
    title: 'Sidledshopp och klubbkontroll',
    durationMinutes: 3,
    points: 3,
    difficulty: 'Medel',
    mascotId: 'floorball',
    mascotName: 'CoachHare',
    sportIcon: '🏑',
    equipmentHousehold: [
      'Mjuk rullad badhandduk (som hopphinder)',
      'Mjuk innebandyboll eller ihopknycklad sockboll',
      'Innebandyklubba (eller moppskaft med socka)',
    ],
    safetyWarnings: [
      'Hoppa ALDRIG över en hård klubba – använd alltid rullad handduk!',
      'Hoppa ALDRIG i vanliga strumpor på glatt golv! Kör barfota eller i inneskor.',
      'Håll klubbladet lågt under knähöjd och landa mjukt på böjda knän.',
      'Fri golvyta minst 2 x 2 meter utan vassa bordshörn.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Rulla ihop en handduk och lägg den platt på golvet. Lägg bollen på ena sidan.' },
      { stepNumber: 2, instruction: 'Fatta klubban med två händer i bekväm grundposition och böj lätt på knäna.' },
      { stepNumber: 3, instruction: 'Ta ett mjukt sidledshopp över handduken med båda fötterna. Landa mjukt som en katt!' },
      { stepNumber: 4, instruction: 'Dämpa bollen mjukt direkt vid landning och för den fram och tillbaka.' },
      { stepNumber: 5, instruction: 'Hoppa tillbaka till andra sidan och upprepa i ett lugnt och fint tempo.' },
    ],
    coachTip: 'Tyst landning = bra landning! Hörs det inte när du landar är knäna helt rätt böjda.',
    praiseText: 'Stabilt fotarbete! Du bygger snabbhet och klubbkänsla som ger fördel i varje sargvinst.',
  },
  {
    id: 'innebandy_zorro_kontroll_v1',
    arenaId: 'floorball',
    sportName: 'Innebandy',
    title: 'Zorro-kontroll och mjuk åtta',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'floorball',
    mascotName: 'CoachHare',
    sportIcon: '🏑',
    equipmentHousehold: [
      'Innebandyklubba',
      'Mjuk skumboll eller innebandyboll',
      'Vardagsrumsmatta (dämpar ljud och rullhastighet)',
    ],
    safetyWarnings: [
      'Håll alltid klubban lågt! Bladet får aldrig lyftas över midjehöjd.',
      'Träna på en matta för att dämpa ljud och skydda golvet.',
      'Se till att ingen står precis bakom dig.',
      'Fri golvyta minst 2 x 2 meter utan glasbord eller vassa hörn.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå med fötterna axelbrett isär och lätt böjda knän.' },
      { stepNumber: 2, instruction: 'Håll klubban med avslappnade händer. Övre handen styr, nedre stöttar mjukt.' },
      { stepNumber: 3, instruction: 'Rulla bollen mjukt på mattan i formen av en liggande åtta (∞).' },
      { stepNumber: 4, instruction: 'Vinkla bladet mjukt över bollen vid varje kurva så bollen klistras mot bladet.' },
      { stepNumber: 5, instruction: 'Försök hålla bollen på bladet i 3 sekunder utan att den trillar av innan du rullar vidare.' },
    ],
    coachTip: 'Mjuka handleder! Känn att klubban är som en pensel som målar på mattan.',
    praiseText: 'Grymt handledsarbete! Med den här bollkänslan dribblar du förbi vilket försvar som helst.',
  },
  {
    id: 'fotboll_sulduttar_snabbhet_v1',
    arenaId: 'football',
    sportName: 'Fotboll',
    title: 'Sul-duttar och snabba fötter',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'football',
    mascotName: 'CheetahLeo',
    sportIcon: '⚽',
    equipmentHousehold: [
      'Fotboll, futsalboll eller skumboll (alt. mjuk sockboll)',
      'Halkskyddsstrumpor, barfota eller inomhusskor',
    ],
    safetyWarnings: [
      'Trampa ALDRIG med full kroppsvikt på bollen – då kan du halka!',
      'Dutta bara fjäderlätt med tåspetsen eller främre trampdynan.',
      'Fri yta minst 2 x 2 meter utan glasbord, TV eller vassa hörn.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Placera bollen på golvet mitt framför dig.' },
      { stepNumber: 2, instruction: 'Dutta försiktigt med höger fotsula på bollens ovansida utan att flytta den.' },
      { stepNumber: 3, instruction: 'Hoppa lätt och byt fot så att vänster fotsula duttar på bollen.' },
      { stepNumber: 4, instruction: 'Hitta takten – tänk dutt, dutt, dutt som en trumtakt. Bollen ska ligga still!' },
      { stepNumber: 5, instruction: 'När du hittat takten, försök lyfta blicken och titta rakt fram.' },
    ],
    coachTip: 'Fjäderlätt touch! Tänk att bollen är ett ägg som inte får spricka när du rör vid det.',
    praiseText: 'Snabba fötter! 50 lätta duttar ger dig reflexer och förstatouch som proffsen.',
  },
  {
    id: 'fotboll_forstatouch_kudde_v1',
    arenaId: 'football',
    sportName: 'Fotboll',
    title: 'Förstatouch mot soffkudde',
    durationMinutes: 3,
    points: 3,
    difficulty: 'Medel',
    mascotId: 'football',
    mascotName: 'KeeperLeo',
    sportIcon: '⚽',
    equipmentHousehold: [
      'Mjuk skumboll eller sockboll',
      'Tjock soffkudde eller ihoprullad filt mot stabil vägg',
    ],
    safetyWarnings: [
      'Spela bara med mjuka passningar längs marken – skjut ALDRIG hårda skott inomhus.',
      'Placera kudden mot en stabil vägg utan tavlor eller lampor ovanför.',
      'Fri yta minst 2 x 2 meter utan ömtåliga föremål.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ en tjock kudde på golvet mot en stadig vägg eller soffkant.' },
      { stepNumber: 2, instruction: 'Ställ dig cirka 1,5–2 meter från kudden med bollen vid fötterna.' },
      { stepNumber: 3, instruction: 'Rulla iväg bollen med insidan av foten mjukt rakt mot kuddens mitt.' },
      { stepNumber: 4, instruction: 'Dämpa returen med insidan av din andra fot med en mjuk kattfots-touch.' },
      { stepNumber: 5, instruction: 'Variera fot: passa med höger, dämpa med vänster, och tvärtom.' },
    ],
    coachTip: 'När du tar emot bollen ska foten backa pyttelite bakåt precis vid träffen, som en mjuk stötdämpare.',
    praiseText: 'Briljant bollkontroll! En bra förstatouch sparar sekunder på matchplanen.',
  },
  {
    id: 'fys_kneetucks_sliders_core_v1',
    arenaId: 'athletics',
    sportName: 'Friidrott & Fys',
    title: 'Sock-sliders och bålstyrka i planka',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Utmanande',
    mascotId: 'bear',
    mascotName: 'BearBjorn',
    sportIcon: '🐻',
    equipmentHousehold: [
      'Glatta strumpor på glatt golv ELLER handduk/trasa under tårna',
      'Två plasttallrikar under fötterna om du har heltäckningsmatta',
    ],
    safetyWarnings: [
      'Häng inte i svanken – håll ryggen rak som ett bord!',
      'Händerna måste vila på ett halkfritt underlag med stabilt grepp så du inte glider framåt.',
      'Placera händerna rakt under axlarna.',
      'Fri golvyta minst 2 x 2 meter utan vassa bordshörn.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ dig i en hög armhävningsposition (planka på raka armar) med händerna under axlarna.' },
      { stepNumber: 2, instruction: 'Ha strumporna på ett glatt golv eller tårna placerade på en liten handduk.' },
      { stepNumber: 3, instruction: 'Spänn magen och dra båda knäna framåt mot bröstet genom att glida med fötterna.' },
      { stepNumber: 4, instruction: 'Skjut tillbaka fötterna kontrollerat tills kroppen är helt rak igen.' },
      { stepNumber: 5, instruction: 'Rusa inte! 5 lugna och kontrollerade repetitioner bygger mer styrka än 15 stressade.' },
    ],
    coachTip: 'Föreställ dig att du har ett glas vatten på ryggen som inte får spillas ut. Håll kroppen helt stabil!',
    praiseText: 'Otrolig bålstyrka! Starka magmuskler skyddar ryggen och ger kraft i alla sporter.',
  },
  {
    id: 'agility_reflex_vandningsbana_v1',
    arenaId: 'athletics',
    sportName: 'Friidrott & Agility',
    title: 'Mjuk hinderbana och reflexvändning',
    durationMinutes: 3,
    points: 3,
    difficulty: 'Medel',
    mascotId: 'lynx',
    mascotName: 'LynxLova',
    sportIcon: '🐱',
    equipmentHousehold: [
      '3–4 mjuka föremål i linje (rullade sockor, mjuka tofflor eller små kuddar)',
    ],
    safetyWarnings: [
      'Använd BARA helt mjuka saker som plattas till om man råkar trampa på dem.',
      'Trampa ALDRIG på de utlagda strumporna – de kan glida som skridskor på golvet!',
      'Träna barfota med bra fäste eller med halkskydd. Inga vanliga strumpor!',
      'Använd ALDRIG hårda koner, böcker eller flaskor.',
      'Fri golvyta minst 2 x 2 meter.',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Lägg ut 3 sockor i en rak linje på golvet med ett stort kliv mellan varje.' },
      { stepNumber: 2, instruction: 'Trippla snabbt på tårna i sicksack mellan sockorna utan att vidröra dem.' },
      { stepNumber: 3, instruction: 'När du passerat sista sockan, bromsa in mjukt och vänd runt på en femöring!' },
      { stepNumber: 4, instruction: 'Ta snabba sidleds-chassésteg tillbaka till startlinjen.' },
      { stepNumber: 5, instruction: 'Håll korta, kvicka steg med sänkta axlar och avslappnade armar.' },
    ],
    coachTip: 'Snabba fötter, tyst kontakt! Håll tyngdpunkten låg när du vänder, som en katt som jagar.',
    praiseText: 'Blixtrande snabbhet! Den här typen av fotarbete gör dig svårstoppad i alla lagidrotter.',
  },
  // Batch 3 övningar (Ishockey, Handboll, Racket)
  {
    id: 'hockey_indragare_release_v1',
    arenaId: 'ice_hockey',
    sportName: 'Ishockey',
    title: 'Maskerad Release & Snabb Indragare',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'moose_hockey',
    mascotName: 'Älgen Moppe',
    sportIcon: '🏒',
    equipmentHousehold: [
      '1 mjuk sockboll',
      '1 soffkudde på golvet som måltavla',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Flytta lösa mattor och bord.',
      'Träna alltid barfota eller i inneskor med gummisula. ALDRIG vanliga strumpor på halt golv!',
      'Använd ENDAST mjuk sockboll inomhus. Inga hårda puckar eller klubbor!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå i låg hockeyposition med fötterna lite bredare än axelbrett och böjda knän.' },
      { stepNumber: 2, instruction: 'Placera sockbollen snett framför främre foten och kudden 1,5 meter framför dig.' },
      { stepNumber: 3, instruction: 'Dra snabbt in bollen mot kroppen i en mjuk båge med händerna för att maskera skottet.' },
      { stepNumber: 4, instruction: 'Flytta kroppsvikten framåt och släpp iväg bollen med en snabb handledsknäpp mot kudden.' },
    ],
    coachTip: 'Snabb release slår hårt skott! Överraska målvakten genom att skjuta utan lång baksving.',
    praiseText: 'Kanonfin handledssnärt! Din tyngdöverföring sitter som en smäck.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'hockey_malvakt_fjaril_v1',
    arenaId: 'ice_hockey',
    sportName: 'Ishockey',
    title: 'Fjärilsfall & Handledsreflexer',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Medel',
    mascotId: 'moose_hockey',
    mascotName: 'Älgen Moppe',
    sportIcon: '🏒',
    equipmentHousehold: [
      '2 mjuka soffkuddar eller vikt filt som knäskydd',
      '2 mjuka sockbollar',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta med gott avstånd till hårda möbler.',
      'Placera ALLTID mjuka kuddar under knäna för att dämpa fallet mjukt.',
      'Träna barfota eller i inneskor. ALDRIG vanliga strumpor på glatta trägolv!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå 30 cm framför de utlagda kuddarna med händerna framåt i målvaktsposition.' },
      { stepNumber: 2, instruction: 'Sjunk mjukt ner med knäna på varsin kudde. Håll överkroppen stolt och upprätt.' },
      { stepNumber: 3, instruction: 'Kasta en sockboll lätt i luften och parera eller fånga den med ett snabbt handgrepp framåt.' },
      { stepNumber: 4, instruction: 'Skjut ifrån med benen och res dig smidigt upp till stående grundposition.' },
    ],
    coachTip: 'Mjuk som en katt i fallet! Låt kuddarna ta emot knäna helt utan dunsar.',
    praiseText: 'Vilka målvaktsreflexer! Du täcker målet med grym rörlighet och balans.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'handboll_ansats_skottarm_v1',
    arenaId: 'handball',
    sportName: 'Handboll',
    title: '3-stegsansats & Skottarm i Luften',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Medel',
    mascotId: 'cheetah',
    mascotName: 'Geparden Leo',
    sportIcon: '🤾',
    equipmentHousehold: [
      '1 mjuk sockboll',
      '3 bitar maskeringstejp på golvet (eller 3 utlagda strumpor) som stegmarkörer',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Kontrollera takhöjd och taklampor vid upphopp!',
      'Träna barfota eller i inneskor. Strängt förbud mot vanliga strumpor på glatta golv!',
      'Håll ett fast klogrepp om bollen under hela hoppet – kasta ALDRIG iväg den i luften!',
      'Landa ALLTID mjukt och fjädrande på båda fötterna samtidigt med böjda knän.',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ dig bakom tejp 1 med sockbollen hållen i ett fast klogrepp.' },
      { stepNumber: 2, instruction: 'Ta tre rytmiska steg framåt: Vänster-Höger-Vänster över markeringarna (omvänd ordning för vänsterhänta).' },
      { stepNumber: 3, instruction: 'Hoppa uppåt på sista steget, dra upp armbågen i öronhöjd och gör en skottrörelse (håll fast bollen!).' },
      { stepNumber: 4, instruction: 'Landa fjädrande på båda fötterna samtidigt med böjda knän för att skydda lederna.' },
    ],
    coachTip: 'Tyst landning skyddar knäna! Bollen stannar i handen – låt armbågen leda skottet.',
    praiseText: 'Vilket lyft i steget! Rytmen i din 3-stegsansats är helt klockren.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'handboll_klogrepp_studs_v1',
    arenaId: 'handball',
    sportName: 'Handboll',
    title: 'Väggstuds & Klopassning mot Kudde',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'cheetah',
    mascotName: 'Geparden Leo',
    sportIcon: '🤾',
    equipmentHousehold: [
      '1 mjuk sockboll (gärna större nystan)',
      '1 soffkudde lutad mot stadig vägg eller soffkant (ALDRIG stol)',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri yta framför väggen.',
      'Luta kudden mot en stadig vägg eller soffkant. Använd ALDRIG en lös stol eller pall som kan välta!',
      'Träna barfota eller i inneskor med gummisula. Aldrig vanliga strumpor!',
      'Kasta ENDAST mjuk sockboll mot kudden för att skydda hemmet.',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ dig 1–1,5 meter framför kudden som vilar stadigt mot en fast vägg.' },
      { stepNumber: 2, instruction: 'Kasta sockbollen med en snabb handledsrörelse mot kuddens mitt så att den studsar tillbaka.' },
      { stepNumber: 3, instruction: 'Fånga bollen i luften med en hand genom att spreta med fingrarna i ett starkt klogrepp.' },
      { stepNumber: 4, instruction: 'Kör 30 sekunder med höger hand, vila 10 sekunder och växla sedan till vänster hand.' },
    ],
    coachTip: 'Spreta med fingrarna som en gepardklo! Greppstyrkan ger total bollkontroll.',
    praiseText: 'Stenhårt enhandsgrepp! Du suger åt dig bollen precis som ett proffs.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'racket_multiboll_reflexer_v1',
    arenaId: 'racket',
    sportName: 'Racketsporter',
    title: 'Multibollsreflexer & Lugnt Fokus ("Control Your Anxiety")',
    durationMinutes: 3,
    points: 3,
    difficulty: 'Medel',
    mascotId: 'owl_tennis',
    mascotName: 'Ugglan Uffe',
    sportIcon: '🏸',
    equipmentHousehold: [
      '1 plattvikt badhandduk eller maskeringstejp som nätlinje',
      '2–3 mjuka sockbollar',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta utan hinder eller lampor i närheten.',
      'Träna barfota eller i inneskor. Strängt förbud mot vanliga strumpor på glatta golv!',
      'Vik handduken platt så att den inte kan rulla under foten! På glatta golv rekommenderas tejp.',
      'Använd ENDAST mjuka sockbollar inomhus.',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Lägg den plattvikta handduken (eller tejpen) på golvet som nätlinje och ställ dig bakom den.' },
      { stepNumber: 2, instruction: 'Lyft händerna i brösthöjd med två sockbollar redo i händerna.' },
      { stepNumber: 3, instruction: 'Kasta upp och reflexdutta bollarna i luften i ett snabbt och intensivt växel-tempo.' },
      { stepNumber: 4, instruction: 'Fäst blicken framåt, sänk axlarna och andas djupt och lugnt även när farten ökar.' },
    ],
    coachTip: 'Lugn i sinnet = blixtrande händer! Låt inte tempot stressa dig, andas lugnt genom näsan.',
    praiseText: 'Enastående fokus under press! Du hanterar stressiga matchsituationer som en mästare.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'racket_natreflexer_position_v1',
    arenaId: 'racket',
    sportName: 'Racketsporter',
    title: 'Hög Racketposition & Nätreflexer',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'owl_tennis',
    mascotName: 'Ugglan Uffe',
    sportIcon: '🏸',
    equipmentHousehold: [
      '1 liten mjuk sockboll eller hopknycklad pappersboll',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Se upp för tak och taklampor!',
      'Träna barfota eller i inneskor med gummisula. Aldrig vanliga strumpor!',
      'Använd ENDAST mjuk sockboll inomhus.',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå i atletisk ställning med axelbrett mellan fötterna och lätt böjda knän.' },
      { stepNumber: 2, instruction: 'Lyft handen till ögonhöjd med böjd armbåge och stabil handled (sänk aldrig handen!).' },
      { stepNumber: 3, instruction: 'Kasta sockbollen 10–20 cm upp och håll den svävande med korta handflateduttar i ögonhöjd.' },
      { stepNumber: 4, instruction: 'Växla mellan handflata (forehand) och handrygg (backhand) med korta handledsknyckar.' },
    ],
    coachTip: 'Håll handen hög! Vid nätet i badminton vinner den som möter bollen tidigast.',
    praiseText: 'Kvicka handleder! Med den nätkontrollen vinner du varje duell vid nätet.',
    videoPromptDisabledUnder13: true,
  },
  // Batch 4 övningar (Basket, Fotbollsmålvakt & Vardagsrumskontroll, Spänst & Fys)
  {
    id: 'basket_dribble_combo_watch_repeat_v1',
    arenaId: 'basketball',
    sportName: 'Basket',
    title: 'Dribble Combo "Watch & Repeat"',
    durationMinutes: 3,
    points: 3,
    difficulty: 'Medel',
    mascotId: 'lion_basketball',
    mascotName: 'CoachLeo',
    sportIcon: '🏀',
    equipmentHousehold: [
      '1 mjuk sockboll eller liten skumboll (0 kr)',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Fritt från TV och taklampor.',
      'Träna alltid barfota eller i inneskor med gummisula. ALDRIG vanliga strumpor på glatt golv!',
      'Använd ENDAST mjuk sockboll inomhus. Hårda basketbollar är förbjudna!',
      'Tappar du bollen – stanna helt och kliv lugnt framåt. Backa aldrig i blindo!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå i djup basketposition med böjda knän och blicken fäst på skärmen.' },
      { stepNumber: 2, instruction: 'Titta noga när CoachLeo visar kombon: mellan benen, bakom ryggen, crossover.' },
      { stepNumber: 3, instruction: 'Klockan plingar! Härma kombon i eget tempo: för sockbollen mellan benen till bakre handen.' },
      { stepNumber: 4, instruction: 'Svep bollen bakom ryggen över till främre handen och slå en snabb crossover framför knäna.' },
      { stepNumber: 5, instruction: 'Hitta en mjuk rytm under 45 sekunder. Vila i 15 sekunder mellan omgångarna.' },
    ],
    coachTip: 'Mjuka handleder och böjda knän! Fäst blicken på skärmen så har du koll på hela planen.',
    praiseText: 'Blixtrande bollkontroll! Den här trippelkombon gör dig till en trollkarl på basketplanen.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'basket_stationar_behind_the_back_wrap_v1',
    arenaId: 'basketball',
    sportName: 'Basket',
    title: 'Stationär Behind-the-Back Wrap',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'lion_basketball',
    mascotName: 'CoachLeo',
    sportIcon: '🏀',
    equipmentHousehold: [
      '1 mjuk sockboll eller skumboll (0 kr)',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Se till att det är helt fritt bakom ryggen.',
      'Träna barfota eller i inneskor med gummisula. Aldrig vanliga strumpor på halt golv!',
      'Använd mjuk sockboll som är tyst och säker för hemmiljön.',
      'Om bollen rullar iväg – vänd dig om lugnt och hämta den. Trampa aldrig baklänges!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå med fötterna axelbrett isär, böj lätt på knäna och håll ryggen rak.' },
      { stepNumber: 2, instruction: 'Håll bollen med båda händerna framför naveln och fäst blicken rakt framåt på väggen.' },
      { stepNumber: 3, instruction: 'För bollen med höger hand bakom ryggen och möt med vänster hand vid ländryggen.' },
      { stepNumber: 4, instruction: 'Cirkla bollen runt vänster höft fram till magen och lämna över till höger hand igen.' },
      { stepNumber: 5, instruction: 'Kör 2 omgångar medurs (2 x 20 s) och växla till moturs i de sista 2 omgångarna.' },
    ],
    coachTip: 'Fäst blicken rakt fram! Låt fingrarna känna var bollen är utan att du tittar ner på händerna.',
    praiseText: 'Suverän fingertoppskänsla! Blind bollkontroll gör att du ser medspelarna blixtsnabbt.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'fotboll_malvakt_laga_markraddningar_v1',
    arenaId: 'football',
    sportName: 'Fotboll',
    title: 'Målvakt: Låga Markräddningar',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Medel',
    mascotId: 'cheetah',
    mascotName: 'KeeperCheetah',
    sportIcon: '⚽',
    equipmentHousehold: [
      '1 mjuk sockboll',
      '1 mjuk soffkudde eller dubbelvikt filt på golvet',
    ],
    safetyWarnings: [
      'Minst 2 x 2 meter fri golvyta. Håll säkert avstånd till hårda möbelben och bord!',
      'Placera ALLTID en mjuk soffkudde eller filt under höft och lår som stötdämpare.',
      'Landa på lårets mjukdelar – landa ALDRIG rakt på armbågen eller knäskålen!',
      'Träna barfota eller i inneskor med gummisula. Aldrig vanliga strumpor!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå på knä eller i låg huksittande position precis bakom den mjuka kudden.' },
      { stepNumber: 2, instruction: 'Håll händerna framför bröstet i aktiv skålform med tummarna nära (W-grepp).' },
      { stepNumber: 3, instruction: 'Rulla sockbollen 50 cm snett framåt längs golvet.' },
      { stepNumber: 4, instruction: 'Attackera bollen framåt med båda händerna samtidigt som höften dämpas mjukt på kudden.' },
      { stepNumber: 5, instruction: 'Lås bollen i markhöjd, krama den mot bröstet och res dig upp. Varva höger och vänster sida.' },
    ],
    coachTip: 'Attackera bollen framåt! Sträck händerna mot bollen istället för att falla bakåt.',
    praiseText: 'Vilken panterräddning! Att attackera bollen framåt gör dig till en trygg mur i målet.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'fotboll_vardagsrumskontroll_liten_yta_v1',
    arenaId: 'football',
    sportName: 'Fotboll',
    title: 'Vardagsrumskontroll & Förstatouch',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Lätt',
    mascotId: 'cheetah',
    mascotName: 'CheetahLeo',
    sportIcon: '⚽',
    equipmentHousehold: [
      '1 mjuk sockboll eller skumboll (0 kr)',
    ],
    safetyWarnings: [
      'Fri golvyta 2 x 2 meter. Bollen ska hållas inom en 1 x 1 meters ruta!',
      'Träna barfota eller i inneskor. ALDRIG fotbollsskor eller dobbar inomhus!',
      'Dutta fjäderlätt med fötterna. Skjut eller sparka ALDRIG hårt inomhus!',
      'Träna barfota med bra golvfäste eller inneskor. Aldrig vanliga strumpor på glatt golv!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ dig på en fri yta och föreställ dig en liten ruta på 1 x 1 meter på golvet.' },
      { stepNumber: 2, instruction: 'Peta sockbollen fjäderlätt med insidan av foten framåt och dämpa med utsidan.' },
      { stepNumber: 3, instruction: 'Sätt fotsulan mjukt på bollen och rulla den kontrollerat bakåt mot kroppen.' },
      { stepNumber: 4, instruction: 'Växla över bollen till andra foten och upprepa mönstret: insida, utsida, suldrag.' },
      { stepNumber: 5, instruction: 'Håll en dansande, mjuk rytm under 30 sekunder. Bollen får aldrig lämna rutan!' },
    ],
    coachTip: 'Tänk att bollen har ett osynligt koppel! Fjäderlätta duttar ger bäst bollkontroll.',
    praiseText: 'Briljant fotarbete! Den som har bra förstatouch i vardagsrummet glänser i trånga matchlägen.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'fys_planka_kneetucks_sliders_v1',
    arenaId: 'athletics',
    sportName: 'Friidrott & Fys',
    title: 'Knee Tucks & Sock-Sliders i Planka',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Utmanande',
    mascotId: 'bear_rugby',
    mascotName: 'BearBjorn',
    sportIcon: '🐻',
    equipmentHousehold: [
      'Glatta strumpor på glatt golv ELLER en plattvikt disktrasa/handduk under tårna (0 kr)',
    ],
    safetyWarnings: [
      'Händerna MÅSTE vila på ett 100 % halkfritt underlag (träningsmatta eller torrt golv). Händerna får ALDRIG glida!',
      'Svanka ALDRIG! Håll ryggen rak som ett bord. Känns det i ländryggen – avbryt direkt.',
      'Minst 2 x 2 meter fri golvyta utan hårda möbler framför eller bakom kroppen.',
      'Strumpor/trasa används BARA under tårna för avsiktligt kontrollerat glid i planka.',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Ställ dig i hög planka på raka armar med händerna rakt under axlarna på ett fast underlag.' },
      { stepNumber: 2, instruction: 'Ha strumpor på fötterna på det glatta golvet, eller tårna på en plattvikt disktrasa.' },
      { stepNumber: 3, instruction: 'Spänn magen ordentligt och håll ryggen rak som en bänk.' },
      { stepNumber: 4, instruction: 'Glid långsamt och kontrollerat med båda fötterna framåt så att knäna dras in mot bröstet.' },
      { stepNumber: 5, instruction: 'Skjut kontrollerat tillbaka fötterna tills kroppen är helt rak igen. Gör 4–6 lugna repetitioner.' },
    ],
    coachTip: 'Föreställ dig att du bär ett glas vatten på ryggen! Håll bålen stilla och rör bara benen.',
    praiseText: 'Järnstark bål! Starka magmuskler skyddar ryggen och ger dig kraft i alla idrotter.',
    videoPromptDisabledUnder13: true,
  },
  {
    id: 'fys_assisterade_boxhopp_stabil_bank_v1',
    arenaId: 'athletics',
    sportName: 'Friidrott & Fys',
    title: 'Assisterade Boxhopp mot Bänk/Steg',
    durationMinutes: 2,
    points: 2,
    difficulty: 'Medel',
    mascotId: 'kangaroo_volleyball',
    mascotName: 'CoachKangaroo',
    sportIcon: '🦘',
    equipmentHousehold: [
      'En tung och stabil låg bänk (max 20–30 cm) ELLER nedersta trappsteget med fast räcke (0 kr)',
    ],
    safetyWarnings: [
      'MÖBELFÖRBUD: Det är STRÄNGT FÖRBJUDET att använda stolar, pallar eller rullande bord!',
      'Använd ENDAST en tung fast bänk som inte kan tippa, eller nedersta trappsteget med ledstång.',
      'Hoppa ALDRIG ner baklänges! Kliv alltid lugnt ner ett steg i taget för att skona knäna.',
      'Håll händerna lätt på räcket eller väggen för att avlasta kroppsvikten och säkra balansen.',
      'Träna barfota eller i inneskor med gummisula. ALDRIG vanliga strumpor på glatt golv!',
      '⚠️ Avbryt omedelbart om det gör ont eller om du känner dig yr!',
    ],
    instructions: [
      { stepNumber: 1, instruction: 'Stå cirka 20 cm framför den stabila bänken eller nedersta trappsteget med fötterna axelbrett.' },
      { stepNumber: 2, instruction: 'Placera händerna lätt på räcket, väggen eller bänkkanten för stöd och balans.' },
      { stepNumber: 3, instruction: 'Böj på knäna och skjut ifrån explosivt med båda fötterna samtidigt som händerna avlastar.' },
      { stepNumber: 4, instruction: 'Landa mjukt som en katt mitt på bänkytan på böjda knän utan en duns.' },
      { stepNumber: 5, instruction: 'Räta på kroppen och KLIV lugnt ner med ett ben i taget tillbaka till golvet.' },
    ],
    coachTip: 'Landa tyst som en ninja! Låt knän och vrister dämpa stöten mjukt och fjädrande.',
    praiseText: 'Explosiv spänst! Med assisterade upphopp bygger du raketfart i benen utan att slita på lederna.',
    videoPromptDisabledUnder13: true,
  },
];

/**
 * Returns the paired 0-5 min home exercises for an arena or sport.
 * Fallback ensures every arena node has 2 motivating drills.
 */
export function getDrillsForArena(arenaId: string, sport?: SportType): HomeDrillDto[] {
  const normId = arenaId.toLowerCase();
  const normSport = sport?.toUpperCase();

  if (normId === 'floorball' || normSport === 'FLOORBALL') {
    return [VILLAGE_HOME_DRILLS[0], VILLAGE_HOME_DRILLS[1]];
  }
  if (normId === 'football' || normSport === 'FOOTBALL') {
    return [VILLAGE_HOME_DRILLS[2], VILLAGE_HOME_DRILLS[3]];
  }
  if (normId === 'hockey' || normId === 'ice_hockey' || normSport === 'ICE_HOCKEY') {
    return [VILLAGE_HOME_DRILLS[6], VILLAGE_HOME_DRILLS[7]];
  }
  if (normId === 'handball' || normSport === 'HANDBALL') {
    return [VILLAGE_HOME_DRILLS[8], VILLAGE_HOME_DRILLS[9]];
  }
  if (normId === 'athletics' || normId === 'vm-torget' || normSport === 'ATHLETICS') {
    return [VILLAGE_HOME_DRILLS[16], VILLAGE_HOME_DRILLS[17]];
  }
  if (normId === 'basketball' || normSport === 'BASKETBALL') {
    return [VILLAGE_HOME_DRILLS[12], VILLAGE_HOME_DRILLS[13]];
  }
  if (normId === 'tennis' || normId === 'racket' || normSport === 'TENNIS') {
    return [VILLAGE_HOME_DRILLS[10], VILLAGE_HOME_DRILLS[11]];
  }
  if (normId === 'volleyball' || normSport === 'VOLLEYBALL') {
    return [VILLAGE_HOME_DRILLS[0], VILLAGE_HOME_DRILLS[4]];
  }

  // Default pairs for remaining arenas (skiing, rugby, rowing, skateboard, golf)
  return [VILLAGE_HOME_DRILLS[4], VILLAGE_HOME_DRILLS[5]];
}
