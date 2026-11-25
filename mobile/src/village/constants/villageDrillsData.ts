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
  if (normId === 'hockey' || normSport === 'ICE_HOCKEY') {
    return [VILLAGE_HOME_DRILLS[0], VILLAGE_HOME_DRILLS[5]];
  }
  if (normId === 'athletics' || normId === 'vm-torget' || normSport === 'ATHLETICS') {
    return [VILLAGE_HOME_DRILLS[4], VILLAGE_HOME_DRILLS[5]];
  }
  if (normId === 'basketball' || normSport === 'BASKETBALL') {
    return [VILLAGE_HOME_DRILLS[2], VILLAGE_HOME_DRILLS[5]];
  }
  if (normId === 'tennis' || normSport === 'TENNIS') {
    return [VILLAGE_HOME_DRILLS[3], VILLAGE_HOME_DRILLS[5]];
  }
  if (normId === 'volleyball' || normSport === 'VOLLEYBALL') {
    return [VILLAGE_HOME_DRILLS[0], VILLAGE_HOME_DRILLS[4]];
  }

  // Default pairs for remaining arenas (skiing, rugby, rowing, skateboard, golf)
  return [VILLAGE_HOME_DRILLS[4], VILLAGE_HOME_DRILLS[5]];
}
