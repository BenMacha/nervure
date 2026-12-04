// Languages. Month and day names come from Intl (every language of the platform). The words of the picker itself
// (Today, Apply, This quarter...) are written here for the languages of Europe and for Arabic; any other language
// falls back to English, and the `labels` option replaces any of them.
import type { PeriodName } from './calendar.ts';

export interface Labels {
  today: string;
  now: string;
  clear: string;
  apply: string;
  cancel: string;
  from: string;
  to: string;
  time: string;
  /** Short word before a week number: "W" in "W49". */
  week: string;
  /** Short word before a quarter number: "Q" in "Q4", "T" in "T4". */
  quarter: string;
  previous: string;
  next: string;
  zone: string;
  /** Tab of a free range in the period mode. */
  custom: string;
  compareTo: string;
  previousYear: string;
  previousPeriod: string;
  none: string;
  periods: Record<PeriodName, string>;
}

const KEYS = [
  'today',
  'now',
  'clear',
  'apply',
  'cancel',
  'from',
  'to',
  'time',
  'week',
  'quarter',
  'previous',
  'next',
  'zone',
] as const;
const PERIOD_KEYS: readonly PeriodName[] = [
  'yesterday',
  'last7',
  'last30',
  'thisWeek',
  'lastWeek',
  'thisMonth',
  'lastMonth',
  'thisQuarter',
  'lastQuarter',
  'thisYear',
  'lastYear',
  'yearToDate',
];

const EXTRA_KEYS = ['custom', 'compareTo', 'previousYear', 'previousPeriod', 'none'] as const;

// One line per language, in the order of KEYS, PERIOD_KEYS ("today" is used for both), then EXTRA_KEYS
const WORDS: Record<string, string> = {
  en: 'Today|Now|Clear|Apply|Cancel|From|To|Time|W|Q|Previous|Next|Time zone|Yesterday|Last 7 days|Last 30 days|This week|Last week|This month|Last month|This quarter|Last quarter|This year|Last year|Year to date|Custom|Compare to|Same period last year|Previous period|None',
  fr: "Aujourd'hui|Maintenant|Effacer|Appliquer|Annuler|Du|Au|Heure|S|T|Précédent|Suivant|Fuseau horaire|Hier|7 derniers jours|30 derniers jours|Cette semaine|Semaine dernière|Ce mois-ci|Mois dernier|Ce trimestre|Trimestre dernier|Cette année|Année dernière|Depuis le début de l'année|Personnalisé|Comparer à|Même période N-1|Période précédente|Aucune",
  de: 'Heute|Jetzt|Löschen|Übernehmen|Abbrechen|Von|Bis|Uhrzeit|KW|Q|Zurück|Weiter|Zeitzone|Gestern|Letzte 7 Tage|Letzte 30 Tage|Diese Woche|Letzte Woche|Dieser Monat|Letzter Monat|Dieses Quartal|Letztes Quartal|Dieses Jahr|Letztes Jahr|Seit Jahresbeginn|Benutzerdefiniert|Vergleichen mit|Gleicher Zeitraum im Vorjahr|Vorheriger Zeitraum|Keiner',
  es: 'Hoy|Ahora|Borrar|Aplicar|Cancelar|Desde|Hasta|Hora|S|T|Anterior|Siguiente|Zona horaria|Ayer|Últimos 7 días|Últimos 30 días|Esta semana|Semana pasada|Este mes|Mes pasado|Este trimestre|Trimestre pasado|Este año|Año pasado|Año hasta la fecha|Personalizado|Comparar con|Mismo periodo del año anterior|Periodo anterior|Ninguno',
  it: "Oggi|Adesso|Cancella|Applica|Annulla|Dal|Al|Ora|S|T|Precedente|Successivo|Fuso orario|Ieri|Ultimi 7 giorni|Ultimi 30 giorni|Questa settimana|Settimana scorsa|Questo mese|Mese scorso|Questo trimestre|Trimestre scorso|Quest'anno|Anno scorso|Da inizio anno|Personalizzato|Confronta con|Stesso periodo anno precedente|Periodo precedente|Nessuno",
  pt: 'Hoje|Agora|Limpar|Aplicar|Cancelar|De|Até|Hora|S|T|Anterior|Seguinte|Fuso horário|Ontem|Últimos 7 dias|Últimos 30 dias|Esta semana|Semana passada|Este mês|Mês passado|Este trimestre|Trimestre passado|Este ano|Ano passado|Desde o início do ano|Personalizado|Comparar com|Mesmo período do ano anterior|Período anterior|Nenhum',
  nl: 'Vandaag|Nu|Wissen|Toepassen|Annuleren|Van|Tot|Tijd|W|K|Vorige|Volgende|Tijdzone|Gisteren|Laatste 7 dagen|Laatste 30 dagen|Deze week|Vorige week|Deze maand|Vorige maand|Dit kwartaal|Vorig kwartaal|Dit jaar|Vorig jaar|Dit jaar tot nu|Aangepast|Vergelijken met|Zelfde periode vorig jaar|Vorige periode|Geen',
  sv: 'Idag|Nu|Rensa|Använd|Avbryt|Från|Till|Tid|V|K|Föregående|Nästa|Tidszon|Igår|Senaste 7 dagarna|Senaste 30 dagarna|Denna vecka|Förra veckan|Denna månad|Förra månaden|Detta kvartal|Förra kvartalet|I år|Förra året|Hittills i år|Anpassad|Jämför med|Samma period föregående år|Föregående period|Ingen',
  da: 'I dag|Nu|Ryd|Anvend|Annuller|Fra|Til|Tid|U|K|Forrige|Næste|Tidszone|I går|Seneste 7 dage|Seneste 30 dage|Denne uge|Sidste uge|Denne måned|Sidste måned|Dette kvartal|Sidste kvartal|I år|Sidste år|År til dato|Tilpasset|Sammenlign med|Samme periode sidste år|Forrige periode|Ingen',
  nb: 'I dag|Nå|Tøm|Bruk|Avbryt|Fra|Til|Tid|U|K|Forrige|Neste|Tidssone|I går|Siste 7 dager|Siste 30 dager|Denne uken|Forrige uke|Denne måneden|Forrige måned|Dette kvartalet|Forrige kvartal|I år|I fjor|Hittil i år|Egendefinert|Sammenlign med|Samme periode i fjor|Forrige periode|Ingen',
  fi: 'Tänään|Nyt|Tyhjennä|Käytä|Peruuta|Alkaen|Asti|Aika|Vk|Q|Edellinen|Seuraava|Aikavyöhyke|Eilen|Viimeiset 7 päivää|Viimeiset 30 päivää|Tämä viikko|Viime viikko|Tämä kuukausi|Viime kuukausi|Tämä neljännes|Viime neljännes|Tämä vuosi|Viime vuosi|Vuoden alusta|Mukautettu|Vertaa|Sama jakso viime vuonna|Edellinen jakso|Ei mitään',
  pl: 'Dzisiaj|Teraz|Wyczyść|Zastosuj|Anuluj|Od|Do|Godzina|Tydz.|Kw.|Poprzedni|Następny|Strefa czasowa|Wczoraj|Ostatnie 7 dni|Ostatnie 30 dni|Ten tydzień|Poprzedni tydzień|Ten miesiąc|Poprzedni miesiąc|Ten kwartał|Poprzedni kwartał|Ten rok|Poprzedni rok|Od początku roku|Niestandardowy|Porównaj z|Ten sam okres rok wcześniej|Poprzedni okres|Brak',
  cs: 'Dnes|Nyní|Vymazat|Použít|Zrušit|Od|Do|Čas|T|Q|Předchozí|Další|Časové pásmo|Včera|Posledních 7 dní|Posledních 30 dní|Tento týden|Minulý týden|Tento měsíc|Minulý měsíc|Toto čtvrtletí|Minulé čtvrtletí|Tento rok|Minulý rok|Od začátku roku|Vlastní|Porovnat s|Stejné období loni|Předchozí období|Žádné',
  sk: 'Dnes|Teraz|Vymazať|Použiť|Zrušiť|Od|Do|Čas|T|Q|Predchádzajúci|Ďalší|Časové pásmo|Včera|Posledných 7 dní|Posledných 30 dní|Tento týždeň|Minulý týždeň|Tento mesiac|Minulý mesiac|Tento štvrťrok|Minulý štvrťrok|Tento rok|Minulý rok|Od začiatku roka|Vlastné|Porovnať s|Rovnaké obdobie vlani|Predchádzajúce obdobie|Žiadne',
  hu: 'Ma|Most|Törlés|Alkalmaz|Mégse|Ettől|Eddig|Idő|H|N|Előző|Következő|Időzóna|Tegnap|Elmúlt 7 nap|Elmúlt 30 nap|Ez a hét|Múlt hét|Ez a hónap|Múlt hónap|Ez a negyedév|Múlt negyedév|Idén|Tavaly|Év eleje óta|Egyéni|Összehasonlítás|Előző év azonos időszaka|Előző időszak|Nincs',
  ro: 'Astăzi|Acum|Șterge|Aplică|Anulează|De la|Până la|Ora|S|T|Anterior|Următor|Fus orar|Ieri|Ultimele 7 zile|Ultimele 30 de zile|Săptămâna aceasta|Săptămâna trecută|Luna aceasta|Luna trecută|Trimestrul acesta|Trimestrul trecut|Anul acesta|Anul trecut|De la începutul anului|Personalizat|Compară cu|Aceeași perioadă a anului trecut|Perioada anterioară|Niciuna',
  bg: 'Днес|Сега|Изчисти|Приложи|Отказ|От|До|Час|С|Тр|Предишен|Следващ|Часова зона|Вчера|Последните 7 дни|Последните 30 дни|Тази седмица|Миналата седмица|Този месец|Миналия месец|Това тримесечие|Миналото тримесечие|Тази година|Миналата година|От началото на годината|По избор|Сравни с|Същият период миналата година|Предишен период|Без',
  el: 'Σήμερα|Τώρα|Καθαρισμός|Εφαρμογή|Ακύρωση|Από|Έως|Ώρα|Εβδ|Τρ|Προηγούμενο|Επόμενο|Ζώνη ώρας|Χθες|Τελευταίες 7 ημέρες|Τελευταίες 30 ημέρες|Αυτή την εβδομάδα|Προηγούμενη εβδομάδα|Αυτόν τον μήνα|Προηγούμενος μήνας|Αυτό το τρίμηνο|Προηγούμενο τρίμηνο|Φέτος|Πέρσι|Από την αρχή του έτους|Προσαρμοσμένο|Σύγκριση με|Ίδια περίοδος πέρσι|Προηγούμενη περίοδος|Καμία',
  hr: 'Danas|Sada|Očisti|Primijeni|Odustani|Od|Do|Vrijeme|T|Kv|Prethodno|Sljedeće|Vremenska zona|Jučer|Zadnjih 7 dana|Zadnjih 30 dana|Ovaj tjedan|Prošli tjedan|Ovaj mjesec|Prošli mjesec|Ovo tromjesečje|Prošlo tromjesečje|Ova godina|Prošla godina|Od početka godine|Prilagođeno|Usporedi s|Isto razdoblje prošle godine|Prethodno razdoblje|Ništa',
  sl: 'Danes|Zdaj|Počisti|Uporabi|Prekliči|Od|Do|Čas|T|Č|Prejšnji|Naslednji|Časovni pas|Včeraj|Zadnjih 7 dni|Zadnjih 30 dni|Ta teden|Prejšnji teden|Ta mesec|Prejšnji mesec|To četrtletje|Prejšnje četrtletje|Letos|Lani|Od začetka leta|Po meri|Primerjaj z|Enako obdobje lani|Prejšnje obdobje|Brez',
  uk: 'Сьогодні|Зараз|Очистити|Застосувати|Скасувати|Від|До|Час|Тиж|Кв|Попередній|Наступний|Часовий пояс|Вчора|Останні 7 днів|Останні 30 днів|Цей тиждень|Минулий тиждень|Цей місяць|Минулий місяць|Цей квартал|Минулий квартал|Цей рік|Минулий рік|З початку року|Власний|Порівняти з|Той самий період торік|Попередній період|Немає',
  ru: 'Сегодня|Сейчас|Очистить|Применить|Отмена|С|По|Время|Нед|Кв|Назад|Вперёд|Часовой пояс|Вчера|Последние 7 дней|Последние 30 дней|Эта неделя|Прошлая неделя|Этот месяц|Прошлый месяц|Этот квартал|Прошлый квартал|Этот год|Прошлый год|С начала года|Свой|Сравнить с|Тот же период год назад|Предыдущий период|Нет',
  tr: 'Bugün|Şimdi|Temizle|Uygula|İptal|Başlangıç|Bitiş|Saat|H|Ç|Önceki|Sonraki|Saat dilimi|Dün|Son 7 gün|Son 30 gün|Bu hafta|Geçen hafta|Bu ay|Geçen ay|Bu çeyrek|Geçen çeyrek|Bu yıl|Geçen yıl|Yıl başından bugüne|Özel|Karşılaştır|Geçen yılın aynı dönemi|Önceki dönem|Yok',
  ca: "Avui|Ara|Esborra|Aplica|Cancel·la|Des de|Fins a|Hora|S|T|Anterior|Següent|Fus horari|Ahir|Últims 7 dies|Últims 30 dies|Aquesta setmana|Setmana passada|Aquest mes|Mes passat|Aquest trimestre|Trimestre passat|Aquest any|Any passat|Des de l'inici de l'any|Personalitzat|Compara amb|Mateix període de l'any anterior|Període anterior|Cap",
  lt: 'Šiandien|Dabar|Išvalyti|Taikyti|Atšaukti|Nuo|Iki|Laikas|Sav|Ketv|Ankstesnis|Kitas|Laiko juosta|Vakar|Paskutinės 7 dienos|Paskutinės 30 dienų|Ši savaitė|Praėjusi savaitė|Šis mėnuo|Praėjęs mėnuo|Šis ketvirtis|Praėjęs ketvirtis|Šie metai|Praėję metai|Nuo metų pradžios|Pasirinktinis|Palyginti su|Tas pats laikotarpis pernai|Ankstesnis laikotarpis|Nėra',
  lv: 'Šodien|Tagad|Notīrīt|Lietot|Atcelt|No|Līdz|Laiks|Ned|Cet|Iepriekšējais|Nākamais|Laika josla|Vakar|Pēdējās 7 dienas|Pēdējās 30 dienas|Šī nedēļa|Pagājušā nedēļa|Šis mēnesis|Pagājušais mēnesis|Šis ceturksnis|Pagājušais ceturksnis|Šis gads|Pagājušais gads|Kopš gada sākuma|Pielāgots|Salīdzināt ar|Tas pats periods pērn|Iepriekšējais periods|Nav',
  et: 'Täna|Praegu|Tühjenda|Rakenda|Tühista|Alates|Kuni|Aeg|Näd|Kv|Eelmine|Järgmine|Ajavöönd|Eile|Viimased 7 päeva|Viimased 30 päeva|See nädal|Eelmine nädal|See kuu|Eelmine kuu|See kvartal|Eelmine kvartal|See aasta|Eelmine aasta|Aasta algusest|Kohandatud|Võrdle|Sama periood eelmisel aastal|Eelmine periood|Puudub',
  ar: 'اليوم|الآن|مسح|تطبيق|إلغاء|من|إلى|الوقت|أ|ر|السابق|التالي|المنطقة الزمنية|أمس|آخر 7 أيام|آخر 30 يومًا|هذا الأسبوع|الأسبوع الماضي|هذا الشهر|الشهر الماضي|هذا الربع|الربع الماضي|هذه السنة|السنة الماضية|منذ بداية السنة|مخصص|مقارنة مع|الفترة نفسها من السنة الماضية|الفترة السابقة|بدون',
};

/** The languages the words of the picker are written in. Month and day names exist for every language of the platform. */
export const LANGUAGES: readonly string[] = Object.keys(WORDS);

const languageOf = (locale: string): string => locale.toLowerCase().split(/[-_]/)[0];

/** The words of the picker for a locale, with the reader's own replacements. */
export function labelsFor(
  locale: string,
  custom: Partial<Omit<Labels, 'periods'>> & { periods?: Partial<Labels['periods']> } = {},
): Labels {
  const lang = languageOf(locale);
  const words = (WORDS[lang === 'no' ? 'nb' : lang] ?? WORDS.en).split('|');
  const out = { periods: {} } as Labels;
  KEYS.forEach((k, i) => (out[k] = words[i]!));
  out.periods.today = out.today;
  PERIOD_KEYS.forEach((k, i) => (out.periods[k] = words[KEYS.length + i]!));
  EXTRA_KEYS.forEach((k, i) => (out[k] = words[KEYS.length + PERIOD_KEYS.length + i]!));
  const { periods, ...rest } = custom;
  return { ...out, ...rest, periods: { ...out.periods, ...periods } };
}

/** Right-to-left scripts (Arabic, Persian, Urdu...). */
export function isRtl(locale: string): boolean {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction: string };
      textInfo?: { direction: string };
    };
    const info = l.getTextInfo?.() ?? l.textInfo;
    if (info) return info.direction === 'rtl';
  } catch {
    /* an unknown tag: the language code decides */
  }
  return ['ar', 'fa', 'ur', 'ps', 'dv', 'ckb'].includes(languageOf(locale));
}

/** First day of the week of a locale: 0 Monday to 6 Sunday. */
export function firstDayOf(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info) return (info.firstDay + 6) % 7; // Intl: 1 Monday to 7 Sunday
    const region = l.maximize().region ?? '';
    if (['US', 'CA', 'MX', 'BR', 'JP', 'KR', 'IL', 'IN', 'PH', 'SA', 'ZA', 'CO', 'PE', 'VE'].includes(region)) return 6;
    if (['EG', 'DZ', 'MA', 'TN', 'IQ', 'SY', 'JO', 'KW', 'QA', 'BH', 'OM', 'LY', 'AF', 'IR'].includes(region))
      return region === 'MA' || region === 'TN' ? 0 : 5;
  } catch {
    /* an unknown tag: Monday */
  }
  return 0;
}

/** True when the locale writes hours as 1 to 12 with AM and PM. */
export function uses12Hours(locale: string): boolean {
  try {
    return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 === true;
  } catch {
    return false;
  }
}

const noonUtc = (y: number, m: number, d: number): Date => new Date(Date.UTC(y, m - 1, d, 12));

/** The twelve month names. */
export function monthNames(locale: string, width: 'long' | 'short' = 'long'): string[] {
  const f = new Intl.DateTimeFormat(locale, { month: width, timeZone: 'UTC' });
  return Array.from({ length: 12 }, (_, i) => f.format(noonUtc(2024, i + 1, 15)));
}

/** The seven day names, from the first day of the week. */
export function weekdayNames(locale: string, firstDay: number, width: 'long' | 'short' | 'narrow' = 'short'): string[] {
  const f = new Intl.DateTimeFormat(locale, { weekday: width, timeZone: 'UTC' });
  // 2024-01-01 is a Monday
  return Array.from({ length: 7 }, (_, i) => f.format(noonUtc(2024, 1, 1 + ((firstDay + i) % 7))));
}

/** A number in the digits of the locale (Arabic-Indic digits in `ar-EG`). */
export const digits = (n: number, locale: string, minimum = 1): string =>
  new Intl.NumberFormat(locale, { useGrouping: false, minimumIntegerDigits: minimum }).format(n);
