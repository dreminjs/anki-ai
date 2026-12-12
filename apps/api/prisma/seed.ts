import { loadEnvFile } from 'node:process';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  AchievementCategory,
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
    key: 'tech',
    name: 'Технологии и IT',
    interests: [
      { key: 'programming', name: 'Программирование и разработка' },
      { key: 'ai', name: 'Искусственный интеллект' },
    ],
  },
  {
    key: 'lifestyle',
    name: 'Жизнь и путешествия',
    interests: [
      { key: 'travel', name: 'Путешествия' },
      { key: 'daily_life', name: 'Повседневное общение' },
    ],
  },
  {
    key: 'career',
    name: 'Карьера и бизнес',
    interests: [{ key: 'work_meetings', name: 'Рабочие созвоны' }],
  },
  {
    key: 'culture',
    name: 'Кино и культура',
    interests: [{ key: 'movies', name: 'Кино и сериалы' }],
  },
  {
    key: 'milestones',
    name: 'Возрастные ступени словаря',
    interests: [
      { key: 'native_milestones', name: 'Словарь носителя по возрастам' },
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
];

const CARD_PACKS = [
  {
    key: 'en_it_essentials_b2',
    level: 'B2',
    interestKey: 'programming',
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
    key: 'en_travel_airport_a2',
    level: 'A2',
    interestKey: 'travel',
    name: {
      en: 'Airport & Travel Survival',
      ru: 'В аэропорту и путешествиях',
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
    key: 'en_work_meetings_b2',
    level: 'B2',
    interestKey: 'work_meetings',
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
    key: 'en_everyday_polysemy_a2',
    level: 'A2',
    interestKey: 'daily_life',
    name: {
      en: 'Everyday Multi-Meaning Words',
      ru: 'Многозначные слова на каждый день',
    },
    meaningKeys: [
      'charge_power',
      'charge_accusation',
      'book_noun',
      'book_verb',
      'run_move',
    ],
  },
  {
    key: 'en_movies_series_b2',
    level: 'B2',
    interestKey: 'movies',
    name: {
      en: 'Movies & TV Series',
      ru: 'Кино и сериалы в оригинале',
    },
    meaningKeys: ['cliffhanger_noun', 'binge_watch_verb', 'subtle_adj'],
  },
  {
    key: 'en_age_0_3_a1',
    level: 'A1',
    interestKey: 'native_milestones',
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
    interestKey: 'native_milestones',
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
    interestKey: 'native_milestones',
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
    interestKey: 'native_milestones',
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
    interestKey: 'native_milestones',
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
] as const;

const ACHIEVEMENTS = [
  {
    key: 'vocab_age_3',
    category: AchievementCategory.VOCABULARY_AGE,
    icon: '👶',
    targetAgeYears: 3,
    requiredWordsCount: 300,
    order: 1,
    cardPackKey: 'en_age_0_3_a1',
    title: {
      ru: 'Вокабуляр 3-летнего ребёнка',
      en: 'Vocabulary of a 3-Year-Old',
    },
    description: {
      ru: 'Твой словарный запас достиг уровня 3-летнего малыша-носителя: базовые желания, эмоции и мир вокруг.',
      en: 'Your vocabulary matches a 3-year-old native toddler: basic needs, feelings, and everyday surroundings.',
    },
  },
  {
    key: 'vocab_age_6',
    category: AchievementCategory.VOCABULARY_AGE,
    icon: '🧒',
    targetAgeYears: 6,
    requiredWordsCount: 1000,
    order: 2,
    cardPackKey: 'en_age_3_6_a1',
    title: {
      ru: 'Вокабуляр 6-летнего дошкольника',
      en: 'Vocabulary of a 6-Year-Old',
    },
    description: {
      ru: 'У тебя словарный запас как у 6-летнего ребёнка-носителя: игры, вежливость, простые истории и общение с друзьями.',
      en: 'Your vocabulary matches a 6-year-old native child: play, manners, simple stories, and talking with friends.',
    },
  },
  {
    key: 'vocab_age_12',
    category: AchievementCategory.VOCABULARY_AGE,
    icon: '🎒',
    targetAgeYears: 12,
    requiredWordsCount: 2500,
    order: 3,
    cardPackKey: 'en_age_6_12_a2',
    title: {
      ru: 'Вокабуляр 12-летнего школьника',
      en: 'Vocabulary of a 12-Year-Old',
    },
    description: {
      ru: 'У тебя словарный запас как у 12-летнего школьника-носителя: учёба, хобби, приключения и уверенные бытовые диалоги.',
      en: 'Your vocabulary matches a 12-year-old native schoolkid: school, hobbies, adventures, and confident daily conversations.',
    },
  },
  {
    key: 'vocab_age_16',
    category: AchievementCategory.VOCABULARY_AGE,
    icon: '🎧',
    targetAgeYears: 16,
    requiredWordsCount: 5000,
    order: 4,
    cardPackKey: 'en_age_12_16_b1',
    title: {
      ru: 'Вокабуляр 16-летнего подростка',
      en: 'Vocabulary of a 16-Year-Old',
    },
    description: {
      ru: 'Твой словарь на уровне 16-летнего подростка-носителя: тонкие эмоции, социальный контекст, сериалы и живой современный язык.',
      en: 'Your vocabulary matches a 16-year-old native teen: nuanced emotions, social context, shows, and modern speech.',
    },
  },
  {
    key: 'vocab_age_18',
    category: AchievementCategory.VOCABULARY_AGE,
    icon: '🎓',
    targetAgeYears: 18,
    requiredWordsCount: 8000,
    order: 5,
    cardPackKey: 'en_age_16_18_b2',
    title: {
      ru: 'Вокабуляр 18-летнего носителя',
      en: 'Vocabulary of an 18-Year-Old',
    },
    description: {
      ru: 'Взрослый словарный запас 18-летнего выпускника-носителя: абстрактные идеи, аргументация и свободное выражение мыслей.',
      en: 'Full young-adult vocabulary of an 18-year-old native graduate: abstract ideas, argumentation, and fluent expression.',
    },
  },
  {
    key: 'cards_first_10',
    category: AchievementCategory.CARDS_LEARNED,
    icon: '🌱',
    targetAgeYears: null,
    requiredWordsCount: 10,
    order: 10,
    cardPackKey: null,
    title: {
      ru: 'Первые 10 слов',
      en: 'First 10 Words',
    },
    description: {
      ru: 'Выучены первые 10 карточек — начало положено!',
      en: 'You learned your first 10 flashcards — great start!',
    },
  },
  {
    key: 'streak_7_days',
    category: AchievementCategory.STREAK,
    icon: '🔥',
    targetAgeYears: null,
    requiredWordsCount: null,
    order: 20,
    cardPackKey: null,
    title: {
      ru: 'Неделя без пропусков',
      en: '7-Day Streak',
    },
    description: {
      ru: 'Повторяй карточки 7 дней подряд.',
      en: 'Practice your flashcards 7 days in a row.',
    },
  },
] as const;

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
      },
      create: {
        key: pack.key,
        name: pack.name,
        level: pack.level,
        interestId,
        languageId: englishId,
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

  console.log('🌱 Seeding achievements...');
  for (const ach of ACHIEVEMENTS) {
    const cardPackId = ach.cardPackKey
      ? (packIdByKey.get(ach.cardPackKey) ?? null)
      : null;

    await prisma.achievement.upsert({
      where: { key: ach.key },
      update: {
        category: ach.category,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        targetAgeYears: ach.targetAgeYears,
        requiredWordsCount: ach.requiredWordsCount,
        order: ach.order,
        cardPackId,
      },
      create: {
        key: ach.key,
        category: ach.category,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        targetAgeYears: ach.targetAgeYears,
        requiredWordsCount: ach.requiredWordsCount,
        order: ach.order,
        cardPackId,
      },
    });
  }

  console.log(
    `✅ Seed completed: ${LANGUAGES.length} languages, ${LEXEMES_EN_RU.length} lexemes (${meaningIdByKey.size} card meanings), ${CARD_PACKS.length} card packs, ${ACHIEVEMENTS.length} achievements.`,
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
