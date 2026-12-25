import { loadEnvFile } from 'node:process';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  CefrLevel,
  PartOfSpeech,
  WordAliasKind,
  WordFrequency,
} from '../generated/prisma/enums.js';

try {
  loadEnvFile('.env');
} catch {
  // .env may already be loaded via environment
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

interface SeedMeaning {
  key: string; // внутренний ключ для привязки к CardPack
  word: string;
  translation: string;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  explanation: string;
  explanationTranslation: string;
  synonyms: string[];
  example: string;
  exampleTranslation: string;
}

interface SeedCardPack {
  key: string;
  level: string;
  interestKey: string;
  categoryTag?: string;
  name: { en: string; ru: string };
  meaningKeys: readonly string[];
}

interface SeedLexeme {
  lemma: string;
  frequency: WordFrequency;
  aliases?: Array<{
    rawInput: string;
    correctedForm: string;
    kind: WordAliasKind;
  }>;
  meanings: SeedMeaning[];
}

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
] as const;

const INTEREST_CATEGORIES = [
  {
    key: 'life',
    name: 'Жизнь',
    interests: [
      { key: 'daily_life_household', name: 'Быт и повседневная жизнь' },
      { key: 'food_cooking', name: 'Еда и готовка' },
      { key: 'health_fitness', name: 'Здоровье и фитнес' },
      { key: 'travel', name: 'Путешествия' },
    ],
  },
  {
    key: 'people_culture',
    name: 'Люди и культура',
    interests: [
      { key: 'movies_tv_music', name: 'Кино, сериалы и музыка' },
      { key: 'books_reading', name: 'Книги и чтение' },
      { key: 'relationships_family', name: 'Отношения и семья' },
      { key: 'culture_traditions', name: 'Культура и традиции' },
    ],
  },
  {
    key: 'work_money',
    name: 'Работа и деньги',
    interests: [
      { key: 'it_technology', name: 'IT и технологии' },
      { key: 'business_career', name: 'Бизнес и карьера' },
      { key: 'money_finance', name: 'Деньги и финансы' },
    ],
  },
  {
    key: 'world_knowledge',
    name: 'Мир и знания',
    interests: [
      { key: 'news_society', name: 'Новости и общество' },
      { key: 'science_inventions', name: 'Наука и изобретения' },
      { key: 'history', name: 'История' },
      { key: 'psychology_self_development', name: 'Психология и саморазвитие' },
      { key: 'nature_environment', name: 'Природа и экология' },
    ],
  },
] as const;

const LEXEMES_EN_RU: SeedLexeme[] = [
  {
    lemma: 'charge',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'charged', correctedForm: 'charged', kind: WordAliasKind.FORM },
      { rawInput: 'charging', correctedForm: 'charging', kind: WordAliasKind.FORM },
      { rawInput: 'chrge', correctedForm: 'charge', kind: WordAliasKind.TYPO },
    ],
    meanings: [
      {
        key: 'charge_power',
        word: 'charge',
        translation: 'заряжать (устройство)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Used in everyday speech when restoring battery power to a phone, laptop, or electric car.',
        explanationTranslation:
          'Используется в повседневной речи, когда нужно пополнить заряд батареи телефона, ноутбука или электромобиля.',
        synonyms: ['power up', 'recharge'],
        example: 'I forgot to charge my phone overnight.',
        exampleTranslation: 'Я забыл зарядить телефон ночью.',
      },
      {
        key: 'charge_money',
        word: 'charge',
        translation: 'взимать плату',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Common in shops, hotels, and services when asking someone to pay a specific amount of money.',
        explanationTranslation:
          'Часто используется в магазинах, отелях и сервисах, когда за услугу или товар просят определённую сумму.',
        synonyms: ['bill', 'ask in payment'],
        example: 'Do they charge extra for carry-on luggage?',
        exampleTranslation: 'Они берут доплату за ручную кладь?',
      },
      {
        key: 'charge_accusation',
        word: 'charge',
        translation: 'обвинение',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Formal and legal term referring to an official statement accusing someone of a crime.',
        explanationTranslation:
          'Официальный и юридический термин, означающий формальное обвинение в правонарушении.',
        synonyms: ['accusation', 'indictment'],
        example: 'He was arrested on a serious fraud charge.',
        exampleTranslation: 'Его арестовали по серьёзному обвинению в мошенничестве.',
      },
    ],
  },
  {
    lemma: 'book',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'booked', correctedForm: 'booked', kind: WordAliasKind.FORM },
      { rawInput: 'booking', correctedForm: 'booking', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'book_noun',
        word: 'book',
        translation: 'книга',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Basic everyday noun for a printed or digital work made of pages.',
        explanationTranslation:
          'Базовое повседневное существительное для печатной или электронной книги.',
        synonyms: ['volume', 'publication'],
        example: 'This book completely changed my perspective.',
        exampleTranslation: 'Эта книга полностью изменила мой взгляд на вещи.',
      },
      {
        key: 'book_verb',
        word: 'book',
        translation: 'бронировать',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Used when reserving tickets, hotel rooms, restaurants, or flights in advance.',
        explanationTranslation:
          'Используется при предварительном бронировании билетов, отелей, столиков или авиарейсов.',
        synonyms: ['reserve', 'schedule'],
        example: 'We should book our flights at least a month early.',
        exampleTranslation: 'Нам стоит забронировать авиабилеты хотя бы за месяц.',
      },
    ],
  },
  {
    lemma: 'run',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'ran', correctedForm: 'ran', kind: WordAliasKind.FORM },
      { rawInput: 'running', correctedForm: 'running', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'run_move',
        word: 'run',
        translation: 'бежать',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A1,
        explanation: 'Everyday verb meaning to move quickly on foot.',
        explanationTranslation: 'Повседневный глагол со значением быстро двигаться бегом.',
        synonyms: ['sprint', 'jog'],
        example: 'I usually run five kilometers in the morning.',
        exampleTranslation: 'По утрам я обычно пробегаю пять километров.',
      },
      {
        key: 'run_execute',
        word: 'run',
        translation: 'запускать (программу, скрипт)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Standard technical verb for executing code, tests, containers, or applications.',
        explanationTranslation:
          'Стандартный технический глагол для запуска кода, тестов, контейнеров или приложений.',
        synonyms: ['execute', 'launch'],
        example: 'Run the database migrations before starting the server.',
        exampleTranslation: 'Запусти миграции базы данных перед стартом сервера.',
      },
      {
        key: 'run_manage',
        word: 'run',
        translation: 'управлять (бизнесом, проектом)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used in business and everyday contexts when someone is in charge of a company or team.',
        explanationTranslation:
          'Употребляется в деловой и обычной речи, когда человек руководит компанией или проектом.',
        synonyms: ['manage', 'operate'],
        example: 'She runs a small design studio in Berlin.',
        exampleTranslation: 'Она управляет небольшой дизайн-студией в Берлине.',
      },
    ],
  },
  {
    lemma: 'deploy',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'deployed', correctedForm: 'deployed', kind: WordAliasKind.FORM },
      { rawInput: 'depoly', correctedForm: 'deploy', kind: WordAliasKind.TYPO },
    ],
    meanings: [
      {
        key: 'deploy_it',
        word: 'deploy',
        translation: 'выкатывать в продакшен (развёртывать)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Core software engineering term for releasing an application or update to a server.',
        explanationTranslation:
          'Ключевой IT-термин для релиза приложения или обновления на боевой сервер.',
        synonyms: ['release', 'roll out'],
        example: 'We never deploy major changes on Friday evening.',
        exampleTranslation: 'Мы никогда не выкатываем крупные изменения в пятницу вечером.',
      },
    ],
  },
  {
    lemma: 'bottleneck',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'bottleneck_it',
        word: 'bottleneck',
        translation: 'узкое место (ограничивающий фактор)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used in tech and business to describe the single slowest part that limits overall performance.',
        explanationTranslation:
          'Используется в IT и бизнесе для описания самого медленного звена, тормозящего всю систему.',
        synonyms: ['constraint', 'chokepoint'],
        example: 'Slow database queries became our main bottleneck.',
        exampleTranslation: 'Медленные запросы к базе стали нашим главным узким местом.',
      },
    ],
  },
  {
    lemma: 'resilient',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'resillient', correctedForm: 'resilient', kind: WordAliasKind.TYPO },
    ],
    meanings: [
      {
        key: 'resilient_adj',
        word: 'resilient',
        translation: 'устойчивый к сбоям и трудностям',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.C1,
        explanation:
          'Describes either a person who recovers quickly from setbacks or a system that tolerates failures.',
        explanationTranslation:
          'Описывает человека, быстро оправляющегося от трудностей, или отказоустойчивую систему.',
        synonyms: ['robust', 'tough'],
        example: 'A resilient architecture keeps working even if one service crashes.',
        exampleTranslation: 'Отказоустойчивая архитектура продолжает работать, даже если один сервис упадёт.',
      },
    ],
  },
  {
    lemma: 'breakthrough',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'breakthrough_noun',
        word: 'breakthrough',
        translation: 'прорыв (важное открытие)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used in science, AI, and news for a sudden, dramatic discovery or advance.',
        explanationTranslation:
          'Используется в науке, AI и новостях для обозначения резкого, важного шага вперёд.',
        synonyms: ['leap', 'milestone'],
        example: 'Transformers were a major breakthrough in artificial intelligence.',
        exampleTranslation: 'Трансформеры стали крупным прорывом в искусственном интеллекте.',
      },
    ],
  },
  {
    lemma: 'boarding pass',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'boarding_pass',
        word: 'boarding pass',
        translation: 'посадочный талон',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Essential airport phrase for the document or QR code allowing you to board a plane.',
        explanationTranslation:
          'Базовая фраза для аэропорта: документ или QR-код для посадки в самолёт.',
        synonyms: ['boarding ticket'],
        example: 'Please have your passport and boarding pass ready.',
        exampleTranslation: 'Пожалуйста, приготовьте паспорт и посадочный талон.',
      },
    ],
  },
  {
    lemma: 'luggage',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'luggage_noun',
        word: 'luggage',
        translation: 'багаж',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Uncountable everyday noun for suitcases and bags taken when traveling.',
        explanationTranslation:
          'Неисчисляемое существительное для чемоданов и сумок в поездке.',
        synonyms: ['baggage'],
        example: 'My luggage arrived on the last carousel.',
        exampleTranslation: 'Мой багаж приехал на последней ленте.',
      },
    ],
  },
  {
    lemma: 'layover',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'layover_noun',
        word: 'layover',
        translation: 'пересадка (ожидание между рейсами)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Travel noun describing a short stop at an intermediate airport between connecting flights.',
        explanationTranslation:
          'Туристический термин: остановка и ожидание в промежуточном аэропорту между рейсами.',
        synonyms: ['stopover', 'connection'],
        example: 'We have a four-hour layover in Istanbul.',
        exampleTranslation: 'У нас четырёхчасовая пересадка в Стамбуле.',
      },
    ],
  },
  {
    lemma: 'deadline',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'deadlines', correctedForm: 'deadlines', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'deadline_noun',
        word: 'deadline',
        translation: 'крайний срок (дедлайн)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Everyday work and study term for the latest time by which a task must be completed.',
        explanationTranslation:
          'Рабочий и учебный термин: последнее время, к которому задача должна быть сдана.',
        synonyms: ['due date', 'time limit'],
        example: 'Can we push the deadline back by two days?',
        exampleTranslation: 'Можем ли мы сдвинуть дедлайн на два дня вперёд?',
      },
    ],
  },
  {
    lemma: 'follow up',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'follow_up_phrase',
        word: 'follow up',
        translation: 'вернуться с уточнением / напомнить о вопросе',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Very common in work emails and standups when checking progress or sending next steps after a meeting.',
        explanationTranslation:
          'Очень частый фразовый глагол в рабочих письмах и созвонах: вернуться к вопросу или уточнить статус.',
        synonyms: ['check back', 'circle back'],
        example: "I'll follow up with the backend team after lunch.",
        exampleTranslation: 'Я свяжусь с бэкенд-командой по этому вопросу после обеда.',
      },
    ],
  },
  {
    lemma: 'on the same page',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'same_page_phrase',
        word: 'on the same page',
        translation: 'понимать друг друга одинаково (быть на одной волне)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Idiomatic phrase used in meetings to confirm everyone shares the same understanding of a plan.',
        explanationTranslation:
          'Идиома для рабочих встреч: убедиться, что все участники одинаково понимают план и договорённости.',
        synonyms: ['aligned', 'in agreement'],
        example: "Let's do a quick recap so we're all on the same page.",
        exampleTranslation: 'Давайте коротко подведём итог, чтобы все всё понимали одинаково.',
      },
    ],
  },
  {
    lemma: 'cliffhanger',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'cliffhanger_noun',
        word: 'cliffhanger',
        translation: 'интригующая концовка на самом интересном месте',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used when talking about TV series, movies, or books that end in suspense.',
        explanationTranslation:
          'Используется о сериалах, фильмах или книгах, которые обрываются на самом напряжённом моменте.',
        synonyms: ['suspenseful ending'],
        example: 'The season finale ended on a massive cliffhanger.',
        exampleTranslation: 'Финал сезона закончился на невероятно интригующем моменте.',
      },
    ],
  },
  {
    lemma: 'binge-watch',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'binge_watch_verb',
        word: 'binge-watch',
        translation: 'смотреть сериал запоем (несколько серий подряд)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Informal modern verb for watching many episodes of a show in one sitting.',
        explanationTranslation:
          'Разговорный современный глагол: посмотреть много серий подряд за один присест.',
        synonyms: ['marathon'],
        example: 'We binge-watched the entire season over the weekend.',
        exampleTranslation: 'За выходные мы залпом посмотрели весь сезон.',
      },
    ],
  },
  {
    lemma: 'subtle',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'subtle_adj',
        word: 'subtle',
        translation: 'тонкий, едва заметный',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Describes details, jokes, hints, or differences that are delicate and not immediately obvious (note: the "b" is silent).',
        explanationTranslation:
          'Описывает тонкие детали, намёки, юмор или различия, которые не бросаются в глаза (буква "b" не произносится).',
        synonyms: ['nuanced', 'delicate', 'understated'],
        example: 'The movie is full of subtle humor and visual clues.',
        exampleTranslation: 'Фильм полон тонкого юмора и визуальных подсказок.',
      },
    ],
  },

  // --- Слова ребёнка 0–3 лет (A1) ---
  {
    lemma: 'tummy',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age0_3_tummy',
        word: 'tummy',
        translation: 'животик',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Warm, child-friendly everyday word for stomach or belly, constantly used with toddlers.',
        explanationTranslation:
          'Тёплое разговорное детское слово для обозначения живота, постоянно используется в речи с малышами.',
        synonyms: ['belly', 'stomach'],
        example: 'My tummy is full after breakfast.',
        exampleTranslation: 'Мой животик наелся после завтрака.',
      },
    ],
  },
  {
    lemma: 'blanket',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age0_3_blanket',
        word: 'blanket',
        translation: 'одеяло',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Basic household noun for a soft warm cover on a bed or crib.',
        explanationTranslation:
          'Базовое бытовое существительное: мягкое тёплое одеяло или плед.',
        synonyms: ['cover', 'quilt'],
        example: 'Pull the warm blanket up to your chin.',
        exampleTranslation: 'Натяни тёплое одеяло до подбородка.',
      },
    ],
  },
  {
    lemma: 'hug',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'hugged', correctedForm: 'hugged', kind: WordAliasKind.FORM },
      { rawInput: 'hugs', correctedForm: 'hugs', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'age0_3_hug',
        word: 'hug',
        translation: 'обнимать',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Everyday affectionate verb meaning to hold someone close in your arms.',
        explanationTranslation:
          'Базовый тёплый глагол: крепко прижать кого-то к себе руками.',
        synonyms: ['cuddle', 'embrace'],
        example: 'Come here and hug your mom goodnight.',
        exampleTranslation: 'Иди сюда и обними маму перед сном.',
      },
    ],
  },
  {
    lemma: 'thirsty',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age0_3_thirsty',
        word: 'thirsty',
        translation: 'хотящий пить (испытывающий жажду)',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.A1,
        explanation:
          'One of the earliest everyday adjectives children learn to say they need water or milk.',
        explanationTranslation:
          'Одно из первых базовых прилагательных, которым говорят, что хотят пить.',
        synonyms: ['parched'],
        example: 'I am thirsty, can I have some water?',
        exampleTranslation: 'Я хочу пить, можно мне воды?',
      },
    ],
  },
  {
    lemma: 'sleepy',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age0_3_sleepy',
        word: 'sleepy',
        translation: 'сонный',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Everyday adjective describing the feeling of wanting to go to sleep.',
        explanationTranslation:
          'Повседневное прилагательное: состояние, когда слипаются глаза и хочется спать.',
        synonyms: ['drowsy', 'tired'],
        example: 'The baby gets sleepy right after bath time.',
        exampleTranslation: 'Малыш становится сонным сразу после купания.',
      },
    ],
  },

  // --- Слова ребёнка 3–6 лет (A1–A2) ---
  {
    lemma: 'share',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'shared', correctedForm: 'shared', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'age3_6_share',
        word: 'share',
        translation: 'делиться',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A1,
        explanation:
          'Core social verb taught to preschoolers when letting others use their toys or snacks.',
        explanationTranslation:
          'Базовый социальный глагол: поделиться игрушкой, едой или вещью с другими.',
        synonyms: ['split', 'divide'],
        example: 'It is nice to share your toys with friends.',
        exampleTranslation: 'Здорово делиться игрушками с друзьями.',
      },
    ],
  },
  {
    lemma: 'whisper',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'whispered', correctedForm: 'whispered', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'age3_6_whisper',
        word: 'whisper',
        translation: 'шептать',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Everyday verb meaning to speak very softly using your breath without your voice.',
        explanationTranslation:
          'Повседневный глагол: говорить очень тихо, на ухо.',
        synonyms: ['murmur', 'mutter'],
        example: 'She leaned in to whisper a secret in my ear.',
        exampleTranslation: 'Она наклонилась, чтобы прошептать мне на ухо секрет.',
      },
    ],
  },
  {
    lemma: 'pretend',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age3_6_pretend',
        word: 'pretend',
        translation: 'притворяться / играть понарошку',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Used both for children playing make-believe games and adults acting as if something is true.',
        explanationTranslation:
          'Используется и для детских игр «понарошку», и когда взрослый делает вид, будто что-то правда.',
        synonyms: ['make believe', 'act'],
        example: 'Let us pretend the sofa is a pirate ship!',
        exampleTranslation: 'Давай представим понарошку, что диван — это пиратский корабль!',
      },
    ],
  },
  {
    lemma: 'puddle',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age3_6_puddle',
        word: 'puddle',
        translation: 'лужа',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Everyday noun for a small pool of rainwater on the ground.',
        explanationTranslation:
          'Обычное бытовое слово для небольшой лужи воды на земле после дождя.',
        synonyms: ['pool'],
        example: 'Kids love jumping in muddy puddles after rain.',
        exampleTranslation: 'Дети обожают прыгать по грязным лужам после дождя.',
      },
    ],
  },
  {
    lemma: 'polite',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age3_6_polite',
        word: 'polite',
        translation: 'вежливый',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Describes someone who shows good manners and says "please" and "thank you".',
        explanationTranslation:
          'Описывает воспитанного человека с хорошими манерами.',
        synonyms: ['courteous', 'well-mannered'],
        example: 'It is polite to hold the door for the person behind you.',
        exampleTranslation: 'Вежливо придержать дверь для человека позади тебя.',
      },
    ],
  },

  // --- Слова школьника 6–12 лет (A2–B1) ---
  {
    lemma: 'curious',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age6_12_curious',
        word: 'curious',
        translation: 'любопытный, любознательный',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Positive everyday adjective for someone eager to ask questions and learn how things work.',
        explanationTranslation:
          'Частое прилагательное для человека, которому интересно узнавать новое и задавать вопросы.',
        synonyms: ['inquisitive', 'interested'],
        example: 'She was curious about how airplanes stay in the sky.',
        exampleTranslation: 'Ей было любопытно, как самолёты держатся в небе.',
      },
    ],
  },
  {
    lemma: 'chore',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'chores', correctedForm: 'chores', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'age6_12_chore',
        word: 'chore',
        translation: 'домашняя обязанность (рутинное дело по дому)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Everyday family word for routine household tasks like washing dishes or making your bed.',
        explanationTranslation:
          'Повседневное слово для домашних дел вроде мытья посуды, уборки комнаты или выноса мусора.',
        synonyms: ['household task', 'errand'],
        example: 'Finish your chores before playing video games.',
        exampleTranslation: 'Закончи домашние дела перед тем, как играть в видеоигры.',
      },
    ],
  },
  {
    lemma: 'borrow',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'borrowed', correctedForm: 'borrowed', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'age6_12_borrow',
        word: 'borrow',
        translation: 'одолжить (взять на время)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Means taking something from someone temporarily with the intention of giving it back (opposite of "lend").',
        explanationTranslation:
          'Означает взять чужую вещь на время с возвратом (не путать с "lend" — дать взаймы).',
        synonyms: ['take on loan'],
        example: 'Can I borrow your pencil for the math test?',
        exampleTranslation: 'Можно я возьму твой карандаш на контрольную по математике?',
      },
    ],
  },
  {
    lemma: 'stubborn',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age6_12_stubborn',
        word: 'stubborn',
        translation: 'упрямый',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Describes someone who refuses to change their mind even when given good reasons.',
        explanationTranslation:
          'Описывает человека, который стоит на своём и не хочет менять решение.',
        synonyms: ['obstinate', 'headstrong'],
        example: 'He was too stubborn to admit he had taken the wrong road.',
        exampleTranslation: 'Он был слишком упрям, чтобы признать, что свернул не туда.',
      },
    ],
  },
  {
    lemma: 'adventure',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age6_12_adventure',
        word: 'adventure',
        translation: 'приключение',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Everyday noun for an exciting, unusual, and sometimes risky journey or experience.',
        explanationTranslation:
          'Повседневное слово для захватывающего путешествия или необычного события.',
        synonyms: ['quest', 'journey'],
        example: 'Camping in the woods felt like a real adventure.',
        exampleTranslation: 'Ночёвка с палаткой в лесу казалась настоящим приключением.',
      },
    ],
  },

  // --- Слова подростка 12–16 лет (B1–B2) ---
  {
    lemma: 'awkward',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'age12_16_awkward',
        word: 'awkward',
        translation: 'неловкий, стеснительный (вызывающий неловкость)',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Extremely common in everyday conversation for socially uncomfortable silences or clumsy moments.',
        explanationTranslation:
          'Очень частое разговорное слово для неловкого молчания, смущения или неуклюжей ситуации.',
        synonyms: ['uncomfortable', 'clumsy'],
        example: 'There was an awkward silence after his joke.',
        exampleTranslation: 'После его шутки повисла неловкая пауза.',
      },
    ],
  },
  {
    lemma: 'overwhelmed',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age12_16_overwhelmed',
        word: 'overwhelmed',
        translation: 'перегруженный (делами или эмоциями)',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used when someone feels they have too many tasks, worries, or emotions to cope with at once.',
        explanationTranslation:
          'О состоянии, когда на человека навалилось слишком много задач, стресса или эмоций сразу.',
        synonyms: ['swamped', 'stressed out'],
        example: 'She felt overwhelmed during exam week.',
        exampleTranslation: 'На неделе экзаменов она чувствовала себя совершенно перегруженной.',
      },
    ],
  },
  {
    lemma: 'procrastinate',
    frequency: WordFrequency.COMMON,
    aliases: [
      {
        rawInput: 'procrastinating',
        correctedForm: 'procrastinating',
        kind: WordAliasKind.FORM,
      },
    ],
    meanings: [
      {
        key: 'age12_16_procrastinate',
        word: 'procrastinate',
        translation: 'откладывать дела на потом (прокрастинировать)',
        partOfSpeech: PartOfSpeech.verb,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Everyday verb for delaying important tasks by doing easier or more pleasant distractions instead.',
        explanationTranslation:
          'Повседневный глагол: тянуть время и откладывать важные задачи до последнего момента.',
        synonyms: ['put off', 'delay'],
        example: 'I always procrastinate by scrolling through short videos.',
        exampleTranslation: 'Я вечно откладываю дела, залипая в короткие видео.',
      },
    ],
  },
  {
    lemma: 'peer pressure',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age12_16_peer_pressure',
        word: 'peer pressure',
        translation: 'давление сверстников (влияние компании)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Social phrase describing the strong influence from people of your own age group to fit in.',
        explanationTranslation:
          'Устойчивое выражение: психологическое давление со стороны ровесников или компании, чтобы «быть как все».',
        synonyms: ['social pressure'],
        example: 'It takes confidence to say no to peer pressure.',
        exampleTranslation: 'Нужна уверенность в себе, чтобы не поддаваться давлению сверстников.',
      },
    ],
  },
  {
    lemma: 'insecure',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age12_16_insecure',
        word: 'insecure',
        translation: 'неуверенный в себе (закомплексованный)',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Everyday psychological adjective for doubting yourself, your appearance, or your abilities.',
        explanationTranslation:
          'Описывает человека, который сомневается в себе, своей внешности или способностях.',
        synonyms: ['self-conscious', 'uncertain'],
        example: 'Almost everyone feels insecure about something as a teenager.',
        exampleTranslation: 'Почти каждый в подростковом возрасте комплексует из-за чего-нибудь.',
      },
    ],
  },

  // --- Слова старшеклассника / выпускника 16–18 лет (B2–C1) ---
  {
    lemma: 'ambitious',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age16_18_ambitious',
        word: 'ambitious',
        translation: 'амбициозный, целеустремлённый',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Describes a person with strong determination to achieve high goals, or a bold project itself.',
        explanationTranslation:
          'О человеке с высокими целями и стремлением к успеху, либо о смелом масштабном плане.',
        synonyms: ['driven', 'aspiring'],
        example: 'She set an ambitious goal to get a full scholarship.',
        exampleTranslation: 'Она поставила амбициозную цель — получить полную стипендию.',
      },
    ],
  },
  {
    lemma: 'mindset',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age16_18_mindset',
        word: 'mindset',
        translation: 'образ мышления (жизненный настрой)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Modern everyday and academic noun for a person’s established attitude and way of thinking.',
        explanationTranslation:
          'Современное слово для устоявшегося склада ума, отношения к ошибкам и жизненным задачам.',
        synonyms: ['attitude', 'outlook', 'mentality'],
        example: 'A growth mindset treats mistakes as lessons rather than failures.',
        exampleTranslation: 'Мышление роста воспринимает ошибки как уроки, а не как провал.',
      },
    ],
  },
  {
    lemma: 'consequence',
    frequency: WordFrequency.COMMON,
    aliases: [
      {
        rawInput: 'consequences',
        correctedForm: 'consequences',
        kind: WordAliasKind.FORM,
      },
    ],
    meanings: [
      {
        key: 'age16_18_consequence',
        word: 'consequence',
        translation: 'последствие',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used in serious discussions and essays for a result or effect of an action, often unpleasant.',
        explanationTranslation:
          'Используется в серьёзной речи и эссе для обозначения результата или последствий поступка.',
        synonyms: ['outcome', 'repercussion', 'aftermath'],
        example: 'Every major decision comes with long-term consequences.',
        exampleTranslation: 'У каждого серьёзного решения есть долгосрочные последствия.',
      },
    ],
  },
  {
    lemma: 'perspective',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age16_18_perspective',
        word: 'perspective',
        translation: 'точка зрения (ракурс, взгляд на вещи)',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Key noun for expressing viewpoints, empathy, and balanced arguments.',
        explanationTranslation:
          'Важное слово для обсуждения разных взглядов на проблему и аргументации своей позиции.',
        synonyms: ['viewpoint', 'standpoint', 'angle'],
        example: 'Living abroad gave him a fresh perspective on his own culture.',
        exampleTranslation: 'Жизнь за границей дала ему свежий взгляд на собственную культуру.',
      },
    ],
  },
  {
    lemma: 'articulate',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'age16_18_articulate',
        word: 'articulate',
        translation: 'чётко и грамотно формулирующий мысли',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.C1,
        explanation:
          'High-register adjective praising someone who expresses complex ideas clearly and persuasively.',
        explanationTranslation:
          'Описывает человека, который умеет ясно, связно и убедительно выражать сложные мысли.',
        synonyms: ['eloquent', 'well-spoken'],
        example: 'She was remarkably articulate during the university interview.',
        exampleTranslation: 'На собеседовании в университет она удивительно чётко формулировала мысли.',
      },
    ],
  },
  // --- Phrases: Do vs Make ---
  {
    lemma: 'make a decision',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'made a decision', correctedForm: 'made a decision', kind: WordAliasKind.FORM },
      { rawInput: 'making a decision', correctedForm: 'making a decision', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_make_a_decision',
        word: 'make a decision',
        translation: 'принять решение',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Standard collocation for choosing one option after thinking. Always uses "make", never "do".',
        explanationTranslation:
          'Устойчивое выражение для выбора после раздумий. Всегда используется с глаголом make, а не do.',
        synonyms: ['decide', 'choose'],
        example: 'We need to make a decision before Friday.',
        exampleTranslation: 'Нам нужно принять решение до пятницы.',
      },
    ],
  },
  {
    lemma: 'make a mistake',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'made a mistake', correctedForm: 'made a mistake', kind: WordAliasKind.FORM },
      { rawInput: 'making a mistake', correctedForm: 'making a mistake', kind: WordAliasKind.FORM },
      { rawInput: 'make mistakes', correctedForm: 'make mistakes', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_make_a_mistake',
        word: 'make a mistake',
        translation: 'совершить ошибку',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Everyday collocation for doing something wrong unintentionally. Always uses "make", not "do".',
        explanationTranslation:
          'Повседневное выражение для случайной ошибки. Всегда употребляется с make, а не с do.',
        synonyms: ['slip up', 'mess up'],
        example: 'Everyone makes a mistake when learning a new language.',
        exampleTranslation: 'Каждый совершает ошибки, когда учит новый язык.',
      },
    ],
  },
  {
    lemma: 'make sense',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'makes sense', correctedForm: 'makes sense', kind: WordAliasKind.FORM },
      { rawInput: 'made sense', correctedForm: 'made sense', kind: WordAliasKind.FORM },
      { rawInput: 'making sense', correctedForm: 'making sense', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_make_sense',
        word: 'make sense',
        translation: 'иметь смысл, быть логичным',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Used when an idea, explanation, or plan feels logical and easy to understand.',
        explanationTranslation:
          'Используется, когда мысль, объяснение или план кажутся логичными и понятными.',
        synonyms: ['be logical', 'add up'],
        example: 'Your explanation finally makes sense to me.',
        exampleTranslation: 'Твоё объяснение наконец-то стало мне понятно.',
      },
    ],
  },
  {
    lemma: 'do a favor',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'did a favor', correctedForm: 'did a favor', kind: WordAliasKind.FORM },
      { rawInput: 'doing a favor', correctedForm: 'doing a favor', kind: WordAliasKind.FORM },
      { rawInput: 'do a favour', correctedForm: 'do a favour', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_do_a_favor',
        word: 'do a favor',
        translation: 'оказать услугу, помочь',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Polite everyday collocation for asking someone for help or helping someone out.',
        explanationTranslation:
          'Вежливое повседневное выражение, когда просят о помощи или делают что-то доброе для другого.',
        synonyms: ['help out'],
        example: 'Could you do me a favor and water my plants?',
        exampleTranslation: 'Не мог бы ты оказать мне услугу и полить мои растения?',
      },
    ],
  },
  {
    lemma: 'do your best',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'do my best', correctedForm: 'do my best', kind: WordAliasKind.FORM },
      { rawInput: 'did my best', correctedForm: 'did my best', kind: WordAliasKind.FORM },
      { rawInput: 'doing my best', correctedForm: 'doing my best', kind: WordAliasKind.FORM },
      { rawInput: 'did your best', correctedForm: 'did your best', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_do_your_best',
        word: 'do your best',
        translation: 'сделать всё возможное, постараться изо всех сил',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Encouraging phrase meaning to try as hard as you can, regardless of the final result.',
        explanationTranslation:
          'Ободряющее выражение со смыслом «выложиться по максимуму», независимо от результата.',
        synonyms: ['try your hardest', 'give it your all'],
        example: 'Do not worry about perfection—just do your best.',
        exampleTranslation: 'Не переживай об идеале — просто сделай всё, что в твоих силах.',
      },
    ],
  },
  {
    lemma: 'do the dishes',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'did the dishes', correctedForm: 'did the dishes', kind: WordAliasKind.FORM },
      { rawInput: 'doing the dishes', correctedForm: 'doing the dishes', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_do_the_dishes',
        word: 'do the dishes',
        translation: 'помыть посуду',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Household chores typically take "do" in English (do the dishes, do the laundry, do the shopping).',
        explanationTranslation:
          'Домашние дела в английском обычно идут с глаголом do (помыть посуду, постирать, сходить за покупками).',
        synonyms: ['wash up', 'wash the dishes'],
        example: 'If you cook dinner, I will do the dishes.',
        exampleTranslation: 'Если ты приготовишь ужин, я помою посуду.',
      },
    ],
  },
  // --- Phrases: Everyday Get ---
  {
    lemma: 'get rid of',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'got rid of', correctedForm: 'got rid of', kind: WordAliasKind.FORM },
      { rawInput: 'getting rid of', correctedForm: 'getting rid of', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_rid_of',
        word: 'get rid of',
        translation: 'избавиться от',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used when throwing away unwanted things or ending an annoying habit or problem.',
        explanationTranslation:
          'Используется, когда выбрасывают ненужные вещи или избавляются от привычки или проблемы.',
        synonyms: ['throw away', 'eliminate'],
        example: 'I finally got rid of those old cables in the drawer.',
        exampleTranslation: 'Я наконец избавился от тех старых проводов в ящике.',
      },
    ],
  },
  {
    lemma: 'get along with',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'got along with', correctedForm: 'got along with', kind: WordAliasKind.FORM },
      { rawInput: 'getting along with', correctedForm: 'getting along with', kind: WordAliasKind.FORM },
      { rawInput: 'get on with', correctedForm: 'get on with', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_along_with',
        word: 'get along with',
        translation: 'ладить с кем-либо',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Describes having a friendly, smooth relationship with a colleague, neighbor, or family member.',
        explanationTranslation:
          'Описывает хорошие, спокойные отношения с коллегами, соседями или близкими.',
        synonyms: ['hit it off', 'get on with'],
        example: 'She gets along well with everyone on the new team.',
        exampleTranslation: 'Она отлично ладит со всеми в новой команде.',
      },
    ],
  },
  {
    lemma: 'get used to',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'got used to', correctedForm: 'got used to', kind: WordAliasKind.FORM },
      { rawInput: 'getting used to', correctedForm: 'getting used to', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_used_to',
        word: 'get used to',
        translation: 'привыкнуть к чему-либо',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Describes the process of adapting to something unfamiliar until it feels normal. Followed by a noun or -ing verb.',
        explanationTranslation:
          'Описывает процесс адаптации к новому, пока оно не станет привычным. После фразы идёт существительное или глагол с -ing.',
        synonyms: ['adapt to', 'adjust to'],
        example: 'It took me a few weeks to get used to waking up early.',
        exampleTranslation: 'Мне понадобилось несколько недель, чтобы привыкнуть рано вставать.',
      },
    ],
  },
  {
    lemma: 'get over',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'got over', correctedForm: 'got over', kind: WordAliasKind.FORM },
      { rawInput: 'getting over', correctedForm: 'getting over', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_over',
        word: 'get over',
        translation: 'пережить, оправиться от',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used for recovering from an illness, a breakup, or a disappointment.',
        explanationTranslation:
          'Используется, когда человек восстанавливается после болезни, расставания или разочарования.',
        synonyms: ['recover from', 'move past'],
        example: 'It took him months to get over the disappointment.',
        exampleTranslation: 'Ему понадобились месяцы, чтобы оправиться от разочарования.',
      },
    ],
  },
  {
    lemma: 'get in touch',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'got in touch', correctedForm: 'got in touch', kind: WordAliasKind.FORM },
      { rawInput: 'getting in touch', correctedForm: 'getting in touch', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_in_touch',
        word: 'get in touch',
        translation: 'связаться (написать или позвонить)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Friendly and natural way to say "contact someone" in both casual and work situations.',
        explanationTranslation:
          'Естественный способ сказать «связаться с кем-то» и в дружеской, и в деловой переписке.',
        synonyms: ['reach out', 'contact'],
        example: 'Feel free to get in touch if you have any questions.',
        exampleTranslation: 'Смело связывайся со мной, если появятся вопросы.',
      },
    ],
  },
  {
    lemma: 'get out of hand',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'got out of hand', correctedForm: 'got out of hand', kind: WordAliasKind.FORM },
      { rawInput: 'getting out of hand', correctedForm: 'getting out of hand', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_get_out_of_hand',
        word: 'get out of hand',
        translation: 'выйти из-под контроля',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Idiomatic phrase describing a situation, cost, or argument that becomes difficult to manage.',
        explanationTranslation:
          'Идиома для ситуации, расходов или спора, которые перестают поддаваться контролю.',
        synonyms: ['spiral out of control'],
        example: 'The renovation budget quickly got out of hand.',
        exampleTranslation: 'Бюджет на ремонт быстро вышел из-под контроля.',
      },
    ],
  },
  // --- Phrases: Take, Have & Give ---
  {
    lemma: 'take care of',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'took care of', correctedForm: 'took care of', kind: WordAliasKind.FORM },
      { rawInput: 'taking care of', correctedForm: 'taking care of', kind: WordAliasKind.FORM },
      { rawInput: 'taken care of', correctedForm: 'taken care of', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_take_care_of',
        word: 'take care of',
        translation: 'заботиться о; взять на себя задачу',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Used both for looking after people/pets and for handling a practical task.',
        explanationTranslation:
          'Употребляется и для заботы о людях или питомцах, и для решения бытовых или рабочих задач.',
        synonyms: ['look after', 'handle'],
        example: 'Do not worry about the tickets—I will take care of them.',
        exampleTranslation: 'Не переживай о билетах — я ими займусь.',
      },
    ],
  },
  {
    lemma: 'take for granted',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'took for granted', correctedForm: 'took for granted', kind: WordAliasKind.FORM },
      { rawInput: 'taking for granted', correctedForm: 'taking for granted', kind: WordAliasKind.FORM },
      { rawInput: 'taken for granted', correctedForm: 'taken for granted', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_take_for_granted',
        word: 'take for granted',
        translation: 'принимать как должное',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B2,
        explanation:
          'Used when someone stops appreciating something good because it has always been there.',
        explanationTranslation:
          'Используется, когда перестают ценить что-то хорошее просто потому, что оно всегда рядом.',
        synonyms: ['underappreciate'],
        example: 'We often take good health for granted until we get sick.',
        exampleTranslation: 'Мы часто принимаем хорошее здоровье как должное, пока не заболеем.',
      },
    ],
  },
  {
    lemma: 'take place',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'took place', correctedForm: 'took place', kind: WordAliasKind.FORM },
      { rawInput: 'taking place', correctedForm: 'taking place', kind: WordAliasKind.FORM },
      { rawInput: 'takes place', correctedForm: 'takes place', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_take_place',
        word: 'take place',
        translation: 'происходить, состояться',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Slightly more structured than "happen", commonly used for planned events, meetings, or festivals.',
        explanationTranslation:
          'Чаще всего используется для запланированных событий, встреч, концертов или конференций.',
        synonyms: ['happen', 'occur'],
        example: 'The conference will take place in Lisbon next spring.',
        exampleTranslation: 'Конференция состоится в Лиссабоне следующей весной.',
      },
    ],
  },
  {
    lemma: 'have a point',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'has a point', correctedForm: 'has a point', kind: WordAliasKind.FORM },
      { rawInput: 'had a point', correctedForm: 'had a point', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_have_a_point',
        word: 'have a point',
        translation: 'быть правым (в аргументе), говорить дело',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Polite way to acknowledge that someone made a valid or convincing observation.',
        explanationTranslation:
          'Естественный способ признать, что собеседник высказал здравую и убедительную мысль.',
        synonyms: ['be right', 'make a valid argument'],
        example: 'I did not agree at first, but you actually have a point.',
        exampleTranslation: 'Сначала я не соглашался, но ты действительно прав.',
      },
    ],
  },
  {
    lemma: 'give up',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'gave up', correctedForm: 'gave up', kind: WordAliasKind.FORM },
      { rawInput: 'giving up', correctedForm: 'giving up', kind: WordAliasKind.FORM },
      { rawInput: 'given up', correctedForm: 'given up', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_give_up',
        word: 'give up',
        translation: 'сдаться; бросить (привычку)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'High-frequency phrasal verb meaning to stop trying or to quit an unhealthy habit.',
        explanationTranslation:
          'Очень частый фразовый глагол: прекратить попытки или отказаться от привычки.',
        synonyms: ['quit', 'surrender'],
        example: 'She almost gave up, but one more try solved the bug.',
        exampleTranslation: 'Она почти сдалась, но ещё одна попытка помогла исправить баг.',
      },
    ],
  },
  {
    lemma: 'give it a try',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'gave it a try', correctedForm: 'gave it a try', kind: WordAliasKind.FORM },
      { rawInput: 'give a try', correctedForm: 'give a try', kind: WordAliasKind.FORM },
      { rawInput: 'giving it a try', correctedForm: 'giving it a try', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_give_it_a_try',
        word: 'give it a try',
        translation: 'попробовать (попытать удачу)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Warm, casual phrase encouraging someone to test something new without pressure.',
        explanationTranslation:
          'Неформальное и дружелюбное выражение, чтобы предложить попробовать что-то новое без страха ошибиться.',
        synonyms: ['give it a shot', 'try out'],
        example: 'I have never tried pottery, but I would love to give it a try.',
        exampleTranslation: 'Я никогда не пробовал лепить из глины, но с удовольствием попробую.',
      },
    ],
  },
  // --- Phrases: Top Phrasal Verbs ---
  {
    lemma: 'figure out',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'figured out', correctedForm: 'figured out', kind: WordAliasKind.FORM },
      { rawInput: 'figuring out', correctedForm: 'figuring out', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_figure_out',
        word: 'figure out',
        translation: 'разобраться, понять, найти решение',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Everyday phrasal verb for solving a problem or understanding something after thinking about it.',
        explanationTranslation:
          'Повседневный фразовый глагол для ситуации, когда удаётся разобраться в задаче или понять причину.',
        synonyms: ['work out', 'solve'],
        example: 'We will figure out the best route once we arrive.',
        exampleTranslation: 'Мы разберёмся с лучшим маршрутом, как только приедем.',
      },
    ],
  },
  {
    lemma: 'look forward to',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'looking forward to', correctedForm: 'looking forward to', kind: WordAliasKind.FORM },
      { rawInput: 'looked forward to', correctedForm: 'looked forward to', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_look_forward_to',
        word: 'look forward to',
        translation: 'с нетерпением ждать',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used to express excitement about a future event. Always followed by a noun or -ing verb.',
        explanationTranslation:
          'Выражает радостное ожидание будущего события. После "to" идёт существительное или глагол с -ing.',
        synonyms: ['anticipate', 'cannot wait for'],
        example: 'I am really looking forward to seeing you this weekend.',
        exampleTranslation: 'Я очень жду нашей встречи в эти выходные.',
      },
    ],
  },
  {
    lemma: 'run out of',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'ran out of', correctedForm: 'ran out of', kind: WordAliasKind.FORM },
      { rawInput: 'running out of', correctedForm: 'running out of', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_run_out_of',
        word: 'run out of',
        translation: 'закончиться (о запасах, времени, идеях)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used when you have none left of something you need, such as coffee, battery, or time.',
        explanationTranslation:
          'Используется, когда что-то нужное полностью закончилось: кофе, заряд батареи или время.',
        synonyms: ['use up', 'be out of'],
        example: 'We ran out of milk, so I stopped by the corner shop.',
        exampleTranslation: 'У нас закончилось молоко, поэтому я зашёл в магазин за углом.',
      },
    ],
  },
  {
    lemma: 'come up with',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'came up with', correctedForm: 'came up with', kind: WordAliasKind.FORM },
      { rawInput: 'coming up with', correctedForm: 'coming up with', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_come_up_with',
        word: 'come up with',
        translation: 'придумать (идею, план, ответ)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Common phrasal verb for inventing or suggesting a creative idea, solution, or excuse.',
        explanationTranslation:
          'Частый фразовый глагол, когда нужно придумать идею, решение задачи или отговорку.',
        synonyms: ['think of', 'invent'],
        example: 'She came up with a clever way to cut loading time in half.',
        exampleTranslation: 'Она придумала остроумный способ сократить время загрузки вдвое.',
      },
    ],
  },
  {
    lemma: 'put off',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'putting off', correctedForm: 'putting off', kind: WordAliasKind.FORM },
      { rawInput: 'puts off', correctedForm: 'puts off', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_put_off',
        word: 'put off',
        translation: 'откладывать на потом',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Everyday phrasal verb for delaying a task or appointment to a later time.',
        explanationTranslation:
          'Разговорный фразовый глагол для переноса дела или встречи на более поздний срок.',
        synonyms: ['postpone', 'delay'],
        example: 'Stop putting off that dentist appointment.',
        exampleTranslation: 'Хватит откладывать этот визит к стоматологу.',
      },
    ],
  },
  {
    lemma: 'turn out',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'turned out', correctedForm: 'turned out', kind: WordAliasKind.FORM },
      { rawInput: 'turning out', correctedForm: 'turning out', kind: WordAliasKind.FORM },
      { rawInput: 'turns out', correctedForm: 'turns out', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'phrase_turn_out',
        word: 'turn out',
        translation: 'оказаться (в итоге)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used when the final result or truth is different from what was first expected.',
        explanationTranslation:
          'Используется, когда итоговый результат или правда отличаются от первоначальных ожиданий.',
        synonyms: ['prove to be', 'end up'],
        example: 'It turned out that we lived on the same street.',
        exampleTranslation: 'Оказалось, что мы жили на одной улице.',
      },
    ],
  },
  // --- Live Speech, Media & Phrasal Momentum ---
  {
    lemma: 'break the ice',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'broke the ice', correctedForm: 'broke the ice', kind: WordAliasKind.FORM },
      { rawInput: 'breaking the ice', correctedForm: 'breaking the ice', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'break_the_ice',
        word: 'break the ice',
        translation: 'разрядить обстановку при знакомстве',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Said when starting a friendly conversation to make people feel relaxed in a new group.',
        explanationTranslation:
          'Начать непринуждённый разговор, чтобы убрать неловкость при первом знакомстве.',
        synonyms: ['start talking', 'warm up'],
        example: 'A simple joke helped break the ice at the dinner table.',
        exampleTranslation: 'Простая шутка помогла разрядить обстановку за ужином.',
      },
    ],
  },
  {
    lemma: 'by the way',
    frequency: WordFrequency.EVERYDAY,
    aliases: [{ rawInput: 'btw', correctedForm: 'by the way', kind: WordAliasKind.FORM }],
    meanings: [
      {
        key: 'by_the_way',
        word: 'by the way',
        translation: 'кстати, между прочим',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Natural discourse marker used to introduce an extra thought or shift the topic smoothly.',
        explanationTranslation:
          'Разговорная связка, чтобы плавно добавить деталь к беседе или сменить тему.',
        synonyms: ['incidentally'],
        example: 'By the way, did you hear back from Anna?',
        exampleTranslation: 'Кстати, Анна тебе уже ответила?',
      },
    ],
  },
  {
    lemma: 'relieved',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'relieved_adj',
        word: 'relieved',
        translation: 'испытавший облегчение',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Describes the calm, happy feeling when something stressful turns out fine.',
        explanationTranslation:
          'Чувство спокойствия и выдоха, когда тревожная ситуация закончилась хорошо.',
        synonyms: ['reassured', 'thankful'],
        example: 'I felt so relieved when I found my passport in my coat pocket.',
        exampleTranslation: 'Я испытал огромное облегчение, когда нашёл паспорт в кармане пальто.',
      },
    ],
  },
  {
    lemma: 'thrilled',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'thrilled_adj',
        word: 'thrilled',
        translation: 'в восторге, очень рад',
        partOfSpeech: PartOfSpeech.adjective,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Stronger and warmer than "happy", used when genuinely excited about good news.',
        explanationTranslation:
          'Сильнее и эмоциональнее, чем просто happy — искренний восторг от хороших новостей.',
        synonyms: ['delighted', 'overjoyed'],
        example: 'She was thrilled to get an invitation to the studio.',
        exampleTranslation: 'Она была в восторге, получив приглашение в студию.',
      },
    ],
  },
  {
    lemma: 'hang out',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'hung out', correctedForm: 'hung out', kind: WordAliasKind.FORM },
      { rawInput: 'hanging out', correctedForm: 'hanging out', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'hang_out_phrase',
        word: 'hang out',
        translation: 'проводить время вместе, тусоваться',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.A2,
        explanation:
          'Everyday casual phrasal verb for relaxing with friends without a strict plan.',
        explanationTranslation:
          'Неформальный фразовый глагол: спокойно проводить время с друзьями без особого плана.',
        synonyms: ['chill', 'spend time'],
        example: 'We usually hang out at the park on Sunday afternoons.',
        exampleTranslation: 'По воскресеньям днём мы обычно зависаем в парке.',
      },
    ],
  },
  {
    lemma: 'no big deal',
    frequency: WordFrequency.EVERYDAY,
    meanings: [
      {
        key: 'no_big_deal_phrase',
        word: 'no big deal',
        translation: 'ничего страшного, пустяки',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Casual spoken phrase to reassure someone that a mistake or favor is minor.',
        explanationTranslation:
          'Живая разговорная фраза, чтобы успокоить собеседника: «не страшно, ерунда».',
        synonyms: ['no worries', 'not a problem'],
        example: 'If you are five minutes late, it is really no big deal.',
        exampleTranslation: 'Если опоздаешь на пять минут — вообще ничего страшного.',
      },
    ],
  },
  {
    lemma: 'catch up',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'caught up', correctedForm: 'caught up', kind: WordAliasKind.FORM },
      { rawInput: 'catching up', correctedForm: 'catching up', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'catch_up_phrase',
        word: 'catch up',
        translation: 'поболтать и обменяться новостями',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Very common phrase for meeting a friend you have not seen in a while to share life updates.',
        explanationTranslation:
          'Очень частая фраза о встрече со старым другом, чтобы рассказать друг другу новости.',
        synonyms: ['reconnect', 'chat'],
        example: 'Let us grab coffee this week and catch up properly.',
        exampleTranslation: 'Давай выпьем кофе на этой неделе и нормально поболтаем.',
      },
    ],
  },
  {
    lemma: 'carry on',
    frequency: WordFrequency.COMMON,
    aliases: [
      { rawInput: 'carried on', correctedForm: 'carried on', kind: WordAliasKind.FORM },
      { rawInput: 'carrying on', correctedForm: 'carrying on', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'carry_on_phrase',
        word: 'carry on',
        translation: 'продолжать (несмотря ни на что)',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Phrasal verb meaning to continue doing something even after an interruption or difficulty.',
        explanationTranslation:
          'Продолжать начатое дело после паузы или вопреки трудностям.',
        synonyms: ['continue', 'keep going'],
        example: 'Sorry for interrupting—please carry on with your story.',
        exampleTranslation: 'Извини, что перебил — пожалуйста, продолжай рассказ.',
      },
    ],
  },
  {
    lemma: 'end up',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'ended up', correctedForm: 'ended up', kind: WordAliasKind.FORM },
      { rawInput: 'ending up', correctedForm: 'ending up', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'end_up_phrase',
        word: 'end up',
        translation: 'в итоге оказаться / закончить чем-то',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Describes an unplanned final situation or decision, often followed by an -ing verb.',
        explanationTranslation:
          'Описывает неожиданный итог ситуации («в конце концов мы...»), часто с глаголом на -ing.',
        synonyms: ['wind up'],
        example: 'We missed the bus and ended up walking home along the river.',
        exampleTranslation: 'Мы пропустили автобус и в итоге пошли домой пешком вдоль реки.',
      },
    ],
  },
  {
    lemma: 'work out',
    frequency: WordFrequency.EVERYDAY,
    aliases: [
      { rawInput: 'worked out', correctedForm: 'worked out', kind: WordAliasKind.FORM },
      { rawInput: 'working out', correctedForm: 'working out', kind: WordAliasKind.FORM },
    ],
    meanings: [
      {
        key: 'work_out_phrase',
        word: 'work out',
        translation: 'сложиться удачно; сработать',
        partOfSpeech: PartOfSpeech.phrase,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Used when a plan, relationship, or situation develops successfully in the end.',
        explanationTranslation:
          'Употребляется, когда план или ситуация в итоге складываются благополучно.',
        synonyms: ['succeed', 'go well'],
        example: 'Everything worked out better than we expected.',
        exampleTranslation: 'Всё сложилось даже лучше, чем мы ожидали.',
      },
    ],
  },
  {
    lemma: 'plot twist',
    frequency: WordFrequency.COMMON,
    meanings: [
      {
        key: 'plot_twist_noun',
        word: 'plot twist',
        translation: 'неожиданный поворот сюжета',
        partOfSpeech: PartOfSpeech.noun,
        cefrLevel: CefrLevel.B1,
        explanation:
          'Sudden surprise in a movie, book, or real-life story that changes everything you assumed.',
        explanationTranslation:
          'Резкий поворот в книге, сериале или жизненной истории, меняющий всё представление о событиях.',
        synonyms: ['surprise turn'],
        example: 'Nobody saw that final plot twist coming.',
        exampleTranslation: 'Никто не ожидал такого финального поворота сюжета.',
      },
    ],
  },
];

const CARD_PACKS: readonly SeedCardPack[] = [
  // 1. Живое общение (live_speech)
  {
    key: 'en_live_small_talk_a2',
    level: 'A2',
    interestKey: 'relationships_family',
    categoryTag: 'live_speech',
    name: {
      en: 'First Meetings & Small Talk',
      ru: 'Знакомство и лёгкий разговор',
    },
    meaningKeys: [
      'break_the_ice',
      'by_the_way',
      'phrase_get_in_touch',
      'phrase_get_along_with',
      'age3_6_polite',
      'age6_12_curious',
    ],
  },
  {
    key: 'en_live_emotions_b1',
    level: 'B1',
    interestKey: 'psychology_self_development',
    categoryTag: 'live_speech',
    name: {
      en: 'Emotions & Honest Reactions',
      ru: 'Эмоции и живые реакции',
    },
    meaningKeys: [
      'relieved_adj',
      'thrilled_adj',
      'age12_16_overwhelmed',
      'age12_16_awkward',
      'age12_16_insecure',
      'age6_12_stubborn',
    ],
  },
  {
    key: 'en_live_casual_b1',
    level: 'B1',
    interestKey: 'culture_traditions',
    categoryTag: 'live_speech',
    name: {
      en: 'Casual Spoken English',
      ru: 'Разговорный язык с друзьями',
    },
    meaningKeys: [
      'hang_out_phrase',
      'no_big_deal_phrase',
      'catch_up_phrase',
      'age12_16_peer_pressure',
      'phrase_give_it_a_try',
    ],
  },

  // 2. Фразовые глаголы (phrasal_verbs)
  {
    key: 'en_phrasal_verbs_b1',
    level: 'B1',
    interestKey: 'daily_life_household',
    categoryTag: 'phrasal_verbs',
    name: {
      en: 'Top Everyday Phrasal Verbs',
      ru: 'Топ фразовых глаголов',
    },
    meaningKeys: [
      'phrase_figure_out',
      'phrase_look_forward_to',
      'phrase_run_out_of',
      'phrase_come_up_with',
      'phrase_put_off',
      'phrase_turn_out',
    ],
  },
  {
    key: 'en_phrases_get_b1',
    level: 'B1',
    interestKey: 'daily_life_household',
    categoryTag: 'phrasal_verbs',
    name: {
      en: 'Everyday Get Phrases',
      ru: 'Фразы с get на каждый день',
    },
    meaningKeys: [
      'phrase_get_rid_of',
      'phrase_get_along_with',
      'phrase_get_used_to',
      'phrase_get_over',
      'phrase_get_in_touch',
      'phrase_get_out_of_hand',
    ],
  },
  {
    key: 'en_phrasal_momentum_b1',
    level: 'B1',
    interestKey: 'psychology_self_development',
    categoryTag: 'phrasal_verbs',
    name: {
      en: 'Action & Momentum Phrasals',
      ru: 'Движение, планы и результат',
    },
    meaningKeys: [
      'phrase_give_up',
      'follow_up_phrase',
      'carry_on_phrase',
      'end_up_phrase',
      'work_out_phrase',
    ],
  },

  // 3. Глаголы и связки (collocations)
  {
    key: 'en_phrases_do_make_a2',
    level: 'A2',
    interestKey: 'daily_life_household',
    categoryTag: 'collocations',
    name: {
      en: 'Do vs Make: Essential Collocations',
      ru: 'Do vs Make: главные выражения',
    },
    meaningKeys: [
      'phrase_make_a_decision',
      'phrase_make_a_mistake',
      'phrase_make_sense',
      'phrase_do_a_favor',
      'phrase_do_your_best',
      'phrase_do_the_dishes',
    ],
  },
  {
    key: 'en_phrases_take_have_give_b1',
    level: 'B1',
    interestKey: 'daily_life_household',
    categoryTag: 'collocations',
    name: {
      en: 'Take, Have & Give Collocations',
      ru: 'Связки с take, have и give',
    },
    meaningKeys: [
      'phrase_take_care_of',
      'phrase_take_for_granted',
      'phrase_take_place',
      'phrase_have_a_point',
      'phrase_give_up',
      'phrase_give_it_a_try',
    ],
  },
  {
    key: 'en_everyday_polysemy_a2',
    level: 'A2',
    interestKey: 'daily_life_household',
    categoryTag: 'collocations',
    name: {
      en: 'Everyday Multi-Meaning Verbs',
      ru: 'Многозначные базовые глаголы',
    },
    meaningKeys: [
      'charge_power',
      'charge_accusation',
      'book_noun',
      'book_verb',
      'run_move',
    ],
  },

  // 4. Фильмы, книги и сериалы (media_books)
  {
    key: 'en_movies_series_b2',
    level: 'B2',
    interestKey: 'movies_tv_music',
    categoryTag: 'media_books',
    name: {
      en: 'Movies & TV Series',
      ru: 'Кино и сериалы в оригинале',
    },
    meaningKeys: [
      'cliffhanger_noun',
      'binge_watch_verb',
      'plot_twist_noun',
      'subtle_adj',
    ],
  },
  {
    key: 'en_books_story_b1',
    level: 'B1',
    interestKey: 'books_reading',
    categoryTag: 'media_books',
    name: {
      en: 'Plot & Characters',
      ru: 'Сюжет и персонажи',
    },
    meaningKeys: [
      'plot_twist_noun',
      'age6_12_adventure',
      'age3_6_pretend',
      'age3_6_whisper',
      'age16_18_perspective',
    ],
  },
  {
    key: 'en_media_dialogues_b1',
    level: 'B1',
    interestKey: 'movies_tv_music',
    categoryTag: 'media_books',
    name: {
      en: 'Screen Dialogues & Replies',
      ru: 'Живые диалоги и реплики',
    },
    meaningKeys: [
      'phrase_have_a_point',
      'phrase_make_sense',
      'phrase_take_for_granted',
      'phrase_turn_out',
      'by_the_way',
    ],
  },

  // 5. Экзамены и учёба (exams)
  {
    key: 'en_exams_base_a2',
    level: 'A2',
    interestKey: 'news_society',
    categoryTag: 'exams',
    name: {
      en: 'Exams: School & Daily Topics',
      ru: 'Экзамены: школа и базовые темы',
    },
    meaningKeys: [
      'phrase_make_a_decision',
      'phrase_make_a_mistake',
      'age6_12_borrow',
      'age6_12_chore',
      'phrase_do_your_best',
    ],
  },
  {
    key: 'en_exams_essays_b2',
    level: 'B2',
    interestKey: 'science_inventions',
    categoryTag: 'exams',
    name: {
      en: 'Essays & Argumentation',
      ru: 'Эссе и сильные аргументы',
    },
    meaningKeys: [
      'age16_18_consequence',
      'age16_18_perspective',
      'age16_18_articulate',
      'subtle_adj',
      'resilient_adj',
    ],
  },
  {
    key: 'en_exams_study_b1',
    level: 'B1',
    interestKey: 'psychology_self_development',
    categoryTag: 'exams',
    name: {
      en: 'Study & Focus Habits',
      ru: 'Учёба, фокус и дедлайны',
    },
    meaningKeys: [
      'age12_16_procrastinate',
      'age16_18_ambitious',
      'deadline_noun',
      'phrase_figure_out',
      'phrase_put_off',
    ],
  },

  // 6. Работа и IT (work_it)
  {
    key: 'en_it_essentials_b2',
    level: 'B2',
    interestKey: 'it_technology',
    categoryTag: 'work_it',
    name: {
      en: 'IT & Software Engineering',
      ru: 'Английский для IT и разработки',
    },
    meaningKeys: [
      'run_execute',
      'deploy_it',
      'bottleneck_it',
      'resilient_adj',
      'breakthrough_noun',
    ],
  },
  {
    key: 'en_work_meetings_b2',
    level: 'B2',
    interestKey: 'business_career',
    categoryTag: 'work_it',
    name: {
      en: 'Standups & Work Meetings',
      ru: 'Рабочие созвоны и стендапы',
    },
    meaningKeys: [
      'deadline_noun',
      'follow_up_phrase',
      'same_page_phrase',
      'run_manage',
    ],
  },
  {
    key: 'en_work_career_b1',
    level: 'B1',
    interestKey: 'business_career',
    categoryTag: 'work_it',
    name: {
      en: 'Career & Collaboration',
      ru: 'Карьера и договорённости',
    },
    meaningKeys: [
      'age16_18_ambitious',
      'age16_18_mindset',
      'phrase_make_a_decision',
      'phrase_take_care_of',
      'phrase_get_in_touch',
    ],
  },

  // 7. Путешествия и быт (travel_daily)
  {
    key: 'en_travel_airport_a2',
    level: 'A2',
    interestKey: 'travel',
    categoryTag: 'travel_daily',
    name: {
      en: 'Airport & Travel Survival',
      ru: 'В аэропорту и поездках',
    },
    meaningKeys: [
      'book_verb',
      'boarding_pass',
      'luggage_noun',
      'layover_noun',
      'charge_money',
    ],
  },
  {
    key: 'en_daily_home_a2',
    level: 'A2',
    interestKey: 'daily_life_household',
    categoryTag: 'travel_daily',
    name: {
      en: 'Cozy Home & Chores',
      ru: 'Дом и повседневные дела',
    },
    meaningKeys: [
      'phrase_do_the_dishes',
      'age6_12_chore',
      'age0_3_blanket',
      'charge_power',
      'phrase_get_rid_of',
      'phrase_run_out_of',
    ],
  },
  {
    key: 'en_daily_city_a2',
    level: 'A2',
    interestKey: 'food_cooking',
    categoryTag: 'travel_daily',
    name: {
      en: 'City Cafés & Errands',
      ru: 'Кафе, город и просьбы',
    },
    meaningKeys: [
      'book_verb',
      'charge_money',
      'age6_12_borrow',
      'age3_6_polite',
      'phrase_do_a_favor',
    ],
  },

  // 8. Речь носителя по возрастам (native_age)
  {
    key: 'en_age_0_3_a1',
    level: 'A1',
    interestKey: 'relationships_family',
    categoryTag: 'native_age',
    name: {
      en: 'Native Child Vocabulary: Ages 0–3',
      ru: 'Слова ребёнка 0–3 лет',
    },
    meaningKeys: [
      'age0_3_tummy',
      'age0_3_blanket',
      'age0_3_hug',
      'age0_3_thirsty',
      'age0_3_sleepy',
    ],
  },
  {
    key: 'en_age_3_6_a1',
    level: 'A1',
    interestKey: 'relationships_family',
    categoryTag: 'native_age',
    name: {
      en: 'Native Child Vocabulary: Ages 3–6',
      ru: 'Слова ребёнка 3–6 лет',
    },
    meaningKeys: [
      'age3_6_share',
      'age3_6_whisper',
      'age3_6_pretend',
      'age3_6_puddle',
      'age3_6_polite',
    ],
  },
  {
    key: 'en_age_6_12_a2',
    level: 'A2',
    interestKey: 'relationships_family',
    categoryTag: 'native_age',
    name: {
      en: 'Native Schoolkid Vocabulary: Ages 6–12',
      ru: 'Слова ребёнка 6–12 лет',
    },
    meaningKeys: [
      'age6_12_curious',
      'age6_12_chore',
      'age6_12_borrow',
      'age6_12_stubborn',
      'age6_12_adventure',
    ],
  },
  {
    key: 'en_age_12_16_b1',
    level: 'B1',
    interestKey: 'relationships_family',
    categoryTag: 'native_age',
    name: {
      en: 'Native Teen Vocabulary: Ages 12–16',
      ru: 'Слова подростка 12–16 лет',
    },
    meaningKeys: [
      'age12_16_awkward',
      'age12_16_overwhelmed',
      'age12_16_procrastinate',
      'age12_16_peer_pressure',
      'age12_16_insecure',
    ],
  },
  {
    key: 'en_age_16_18_b2',
    level: 'B2',
    interestKey: 'relationships_family',
    categoryTag: 'native_age',
    name: {
      en: 'Native Young Adult Vocabulary: Ages 16–18',
      ru: 'Слова выпускника 16–18 лет',
    },
    meaningKeys: [
      'age16_18_ambitious',
      'age16_18_mindset',
      'age16_18_consequence',
      'age16_18_perspective',
      'age16_18_articulate',
    ],
  },
];

async function upsertInterestGraph() {
  const interestIdByKey = new Map<string, string>();

  for (const cat of INTEREST_CATEGORIES) {
    let category = await prisma.interestCategory.findFirst({
      where: { key: cat.key },
    });

    if (category) {
      category = await prisma.interestCategory.update({
        where: { id: category.id },
        data: { name: cat.name },
      });
    } else {
      category = await prisma.interestCategory.create({
        data: { key: cat.key, name: cat.name },
      });
    }

    for (const item of cat.interests) {
      let interest = await prisma.interest.findFirst({
        where: { key: item.key },
      });

      if (interest) {
        interest = await prisma.interest.update({
          where: { id: interest.id },
          data: { name: item.name, interestCategoryId: category.id },
        });
      } else {
        interest = await prisma.interest.create({
          data: {
            key: item.key,
            name: item.name,
            interestCategoryId: category.id,
          },
        });
      }

      interestIdByKey.set(item.key, interest.id);
    }
  }

  return interestIdByKey;
}

async function cleanupObsoleteInterests() {
  const validCategoryKeys = INTEREST_CATEGORIES.map((cat) => cat.key);
  const validInterestKeys = INTEREST_CATEGORIES.flatMap((cat) =>
    cat.interests.map((item) => item.key),
  );

  const deletedInterests = await prisma.interest.deleteMany({
    where: { key: { notIn: validInterestKeys } },
  });
  const deletedCategories = await prisma.interestCategory.deleteMany({
    where: { key: { notIn: validCategoryKeys } },
  });

  if (deletedInterests.count > 0 || deletedCategories.count > 0) {
    console.log(
      `🧹 Removed ${deletedInterests.count} obsolete interests and ${deletedCategories.count} obsolete categories`,
    );
  }
}

async function upsertLexemes() {
  const meaningIdByKey = new Map<string, string>();

  for (const entry of LEXEMES_EN_RU) {
    const lexeme = await prisma.lexeme.upsert({
      where: {
        targetLanguageCode_nativeLanguageCode_lemma: {
          targetLanguageCode: 'en',
          nativeLanguageCode: 'ru',
          lemma: entry.lemma,
        },
      },
      update: {
        frequency: entry.frequency,
        meaningsComplete: true,
      },
      create: {
        lemma: entry.lemma,
        targetLanguageCode: 'en',
        nativeLanguageCode: 'ru',
        frequency: entry.frequency,
        meaningsComplete: true,
      },
    });

    const existingMeanings = await prisma.lexemeMeaning.findMany({
      where: { lexemeId: lexeme.id },
    });

    for (const [position, m] of entry.meanings.entries()) {
      const found = existingMeanings.find(
        (em) =>
          em.partOfSpeech === m.partOfSpeech &&
          em.translation.toLowerCase() === m.translation.toLowerCase(),
      );

      const saved = found
        ? await prisma.lexemeMeaning.update({
          where: { id: found.id },
          data: {
            word: m.word,
            cefrLevel: m.cefrLevel,
            explanation: m.explanation,
            explanationTranslation: m.explanationTranslation,
            synonyms: m.synonyms,
            example: m.example,
            exampleTranslation: m.exampleTranslation,
            position,
          },
        })
        : await prisma.lexemeMeaning.create({
          data: {
            lexemeId: lexeme.id,
            word: m.word,
            translation: m.translation,
            partOfSpeech: m.partOfSpeech,
            cefrLevel: m.cefrLevel,
            explanation: m.explanation,
            explanationTranslation: m.explanationTranslation,
            synonyms: m.synonyms,
            example: m.example,
            exampleTranslation: m.exampleTranslation,
            position,
          },
        });

      meaningIdByKey.set(m.key, saved.id);
    }

    const aliases = [
      {
        rawInput: entry.lemma,
        correctedForm: entry.lemma,
        kind: WordAliasKind.FORM,
      },
      ...(entry.aliases ?? []),
    ];

    for (const alias of aliases) {
      await prisma.lexemeAlias.upsert({
        where: {
          targetLanguageCode_nativeLanguageCode_rawInput: {
            targetLanguageCode: 'en',
            nativeLanguageCode: 'ru',
            rawInput: alias.rawInput,
          },
        },
        update: {
          kind: alias.kind,
          correctedForm: alias.correctedForm,
          lexemeId: lexeme.id,
        },
        create: {
          rawInput: alias.rawInput,
          targetLanguageCode: 'en',
          nativeLanguageCode: 'ru',
          kind: alias.kind,
          correctedForm: alias.correctedForm,
          lexemeId: lexeme.id,
        },
      });
    }
  }

  return meaningIdByKey;
}

async function main() {
  console.log('🌱 Seeding languages...');
  const languageIdByCode = new Map<string, string>();
  for (const lang of LANGUAGES) {
    const saved = await prisma.language.upsert({
      where: { code: lang.code },
      update: { name: lang.name },
      create: lang,
    });
    languageIdByCode.set(lang.code, saved.id);
  }

  console.log('🌱 Seeding interest categories & interests...');
  const interestIdByKey = await upsertInterestGraph();

  console.log('🌱 Seeding lexemes, meanings & aliases...');
  const meaningIdByKey = await upsertLexemes();

  console.log('🌱 Seeding card packs...');
  const englishId = languageIdByCode.get('en')!;
  const packIdByKey = new Map<string, string>();
  for (const pack of CARD_PACKS) {
    const interestId = interestIdByKey.get(pack.interestKey);
    if (!interestId) {
      throw new Error(`Interest "${pack.interestKey}" not found`);
    }

    const savedPack = await prisma.cardPack.upsert({
      where: { key: pack.key },
      update: {
        name: pack.name,
        level: pack.level,
        interestId,
        languageId: englishId,
        ...(pack.categoryTag ? { categoryTag: pack.categoryTag } : {}),
      },
      create: {
        key: pack.key,
        name: pack.name,
        level: pack.level,
        interestId,
        languageId: englishId,
        ...(pack.categoryTag ? { categoryTag: pack.categoryTag } : {}),
      },
    });
    packIdByKey.set(pack.key, savedPack.id);

    for (const meaningKey of pack.meaningKeys) {
      const lexemeMeaningId = meaningIdByKey.get(meaningKey);
      if (!lexemeMeaningId) {
        throw new Error(`Meaning "${meaningKey}" not found`);
      }

      await prisma.cardPackCard.upsert({
        where: {
          cardPackId_lexemeMeaningId: {
            cardPackId: savedPack.id,
            lexemeMeaningId,
          },
        },
        update: {},
        create: {
          cardPackId: savedPack.id,
          lexemeMeaningId,
        },
      });
    }
  }

  console.log('🧹 Cleaning up obsolete interests...');
  await cleanupObsoleteInterests();

  console.log(
    `✅ Seed completed: ${LANGUAGES.length} languages, ${LEXEMES_EN_RU.length} lexemes (${meaningIdByKey.size} card meanings), ${CARD_PACKS.length} card packs.`,
  );
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
