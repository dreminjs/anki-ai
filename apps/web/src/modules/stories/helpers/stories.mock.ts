import type { StoryItem } from '../models/stories.interface';

export const SAMPLE_STORIES: StoryItem[] = [
  {
    id: 'story-small-habits',
    title: 'Why Small Habits Beat Big Goals Every Time',
    teaser:
      'Most people wait for motivation to strike, but tiny daily adjustments reshape how you act without draining willpower.',
    topic: 'Habits & Focus',
    languageCode: 'en',
    level: 'B2',
    readingMinutes: 4,
    isDaily: true,
    unknownWords: [
      'friction',
      'cue',
      'compound',
      'inevitable',
      'effortless',
      'momentum',
      'trigger',
    ],
    paragraphs: [
      'Most people believe big change requires a dramatic burst of motivation. They buy a new notebook, sign up for an ambitious course, and promise themselves that this time will be different. Yet when the first busy week arrives, those ambitious plans collapse under their own friction.',
      'The problem is rarely a lack of desire. It is that big goals ask for big decisions every single day — and decisions are tiring. By Thursday evening, choosing to study for an hour feels like climbing a hill after a long run.',
      'A reliable habit works differently. It starts with a clear cue — something already anchored in your day, like pouring morning coffee or closing your laptop after work. That tiny trigger removes the need to negotiate with yourself.',
      'Imagine you decide to review ten words every time the kettle boils. You do not need a plan, a timer, or a burst of inspiration. The kettle clicks, you open the app, and two minutes later the task is done.',
      'At first, the results look almost silly. Ten words? Two pages of a book? It is easy to dismiss such small actions as pointless, especially when you compare them with the dramatic transformations people post online.',
      'But modest actions quietly compound. Ten words a day becomes more than three hundred in a month. Two pages a night turns into several books a year. The effort stays almost effortless, while the results keep stacking on top of each other.',
      'There is also a psychological reward. Every time you keep a small promise, you collect a piece of evidence that you are the kind of person who shows up. That feeling builds momentum, and momentum makes the next step easier.',
      'Designing your environment helps even more. Leave your book on the pillow, keep your headphones next to your keys, and remove the apps that steal your attention. When the right choice is the easiest one, you stop relying on willpower.',
      'None of this means that big goals are useless. They give direction. Habits, however, are the engine that actually moves you forward on an ordinary Tuesday when nobody is watching.',
      'So instead of waiting for motivation, pick one tiny action and attach it to something you already do. Repeat it tomorrow, and the day after. Over time, progress stops feeling like a fight and starts feeling inevitable.',
    ],
    glossary: {
      friction: {
        word: 'friction',
        lemma: 'friction',
        translation: 'трение, лишнее сопротивление',
        partOfSpeech: 'noun',
        explanation:
          'Small obstacles or extra steps that make a task harder to start.',
        example: 'Reducing friction helps you open your notebook faster.',
      },
      cue: {
        word: 'cue',
        lemma: 'cue',
        translation: 'сигнал, подсказка к действию',
        partOfSpeech: 'noun',
        explanation:
          'A signal that reminds your brain to begin a specific routine.',
        example: 'Leaving running shoes by the door serves as a morning cue.',
      },
      trigger: {
        word: 'trigger',
        lemma: 'trigger',
        translation: 'триггер, пусковой момент',
        partOfSpeech: 'noun',
        explanation:
          'An event or detail that immediately sets off an action or habit.',
        example: 'Pouring tea became her trigger to read for ten minutes.',
      },
      compound: {
        word: 'compound',
        lemma: 'compound',
        translation: 'накапливаться с ускорением',
        partOfSpeech: 'verb',
        explanation:
          'To grow larger over time as small gains build on top of earlier gains.',
        example: 'Ten minutes of daily practice compound into real fluency.',
      },
      effortless: {
        word: 'effortless',
        lemma: 'effortless',
        translation: 'лёгкий, без усилий',
        partOfSpeech: 'adjective',
        explanation: 'Requiring very little mental or physical energy to do.',
        example: 'After a month, the short review felt almost effortless.',
      },
      momentum: {
        word: 'momentum',
        lemma: 'momentum',
        translation: 'инерция движения, набранный темп',
        partOfSpeech: 'noun',
        explanation:
          'The forward energy you build once you start moving consistently.',
        example: 'Finishing one easy task creates momentum for the next.',
      },
      inevitable: {
        word: 'inevitable',
        lemma: 'inevitable',
        translation: 'неизбежный, закономерный',
        partOfSpeech: 'adjective',
        explanation:
          'Certain to happen as a natural result of the conditions in place.',
        example: 'With daily exposure, steady improvement becomes inevitable.',
      },
    },
    quiz: [
      {
        id: 'habits-q1',
        question: 'According to the story, why do ambitious plans often fail?',
        options: [
          'People do not really want to change',
          'Big goals require tiring decisions every day',
          'Notebooks and courses are too expensive',
          'Motivation lasts only one day',
        ],
        correctIndex: 1,
        explanation:
          'The text says big goals ask for big decisions every single day — and decisions are tiring.',
      },
      {
        id: 'habits-q2',
        question: 'What is the cue in the example with the kettle?',
        options: [
          'The click of the kettle that starts the habit',
          'The ten words you review',
          'The app you open',
          'The timer you set',
        ],
        correctIndex: 0,
        explanation:
          'The kettle clicking is the signal already anchored in your day — that is the cue.',
      },
      {
        id: 'habits-q3',
        question: 'What does the author suggest doing with your environment?',
        options: [
          'Add more apps to track progress',
          'Make the right choice the easiest one',
          'Study only when you feel inspired',
          'Hide your goals from other people',
        ],
        correctIndex: 1,
        explanation:
          'When the right choice is the easiest one, you stop relying on willpower.',
      },
    ],
    openPrompt: {
      question:
        'Which tiny habit could you attach to something you already do every day? Describe the cue and the action.',
      targetWords: ['cue', 'trigger', 'momentum', 'effortless', 'friction'],
      minWords: 30,
    },
  },
  {
    id: 'story-quiet-cafe',
    title: 'The Quiet Corner Table at 8 AM',
    teaser:
      'Why a slight hum of conversation in a morning café often sharpens attention better than total silence.',
    topic: 'Everyday Life',
    languageCode: 'en',
    level: 'B1',
    readingMinutes: 3,
    unknownWords: ['hum', 'linger', 'unwind', 'crisp', 'distraction'],
    paragraphs: [
      'At eight in the morning, the neighborhood café has a gentle hum — ceramic cups touching saucers, low voices, and steam rising behind the counter. The barista already knows half of the customers by name.',
      'Maya comes here three times a week before work. She used to study at home, at her kitchen table, in complete silence. It sounded like the perfect setup, but somehow she always ended up washing dishes or scrolling through her phone.',
      "In an empty room, every small distraction feels loud. A notification, a neighbor's door, even the fridge suddenly becomes interesting. At the café, the soft background noise covers those little sounds and lets her mind settle into a calm rhythm.",
      'She always chooses the same corner table near the window. She opens a crisp notebook, orders a flat white, and writes three lines before her coffee cools. Some days it is a short diary entry in English; other days it is a list of new words from a podcast.',
      'There is no rush. Nobody expects her to leave quickly, so she allows herself to linger for twenty or thirty minutes without checking her phone. The people around her are busy with their own work, and strangely, that helps her focus too.',
      'Scientists say that a moderate level of noise can actually boost creative thinking. It keeps the brain slightly alert, but not overwhelmed. Maya does not care much about the research — she just knows that her best ideas appear here.',
      'When she finally walks to the office, she feels lighter. Those unhurried minutes help her unwind before the workday truly begins, and the notebook in her bag reminds her that she has already done something for herself today.',
    ],
    glossary: {
      hum: {
        word: 'hum',
        lemma: 'hum',
        translation: 'мягкий фоновый гул',
        partOfSpeech: 'noun',
        explanation: 'A low, steady, pleasant background sound.',
        example: 'The quiet hum of the café helped him concentrate.',
      },
      distraction: {
        word: 'distraction',
        lemma: 'distraction',
        translation: 'отвлечение, помеха',
        partOfSpeech: 'noun',
        explanation:
          'Something that pulls your attention away from what you are doing.',
        example: 'Turning off alerts removes the biggest distraction.',
      },
      crisp: {
        word: 'crisp',
        lemma: 'crisp',
        translation: 'свежий, чёткий, хрустящий',
        partOfSpeech: 'adjective',
        explanation: 'Fresh, clean, and pleasant to touch or experience.',
        example: 'She opened a crisp new page and began sketching.',
      },
      linger: {
        word: 'linger',
        lemma: 'linger',
        translation: 'задержаться, не спешить уходить',
        partOfSpeech: 'verb',
        explanation:
          'To stay in a pleasant place a little longer than necessary.',
        example: 'We decided to linger over a second cup of tea.',
      },
      unwind: {
        word: 'unwind',
        lemma: 'unwind',
        translation: 'расслабиться, выдохнуть',
        partOfSpeech: 'verb',
        explanation: 'To relax and let go of tension after work or stress.',
        example: 'A slow walk home helps me unwind in the evening.',
      },
    },
    quiz: [
      {
        id: 'cafe-q1',
        question: "Why didn't studying at home work well for Maya?",
        options: [
          'Her kitchen was too noisy',
          'She kept getting distracted by small things',
          'She did not have a table',
          'Her neighbors complained',
        ],
        correctIndex: 1,
        explanation:
          'In silence every small distraction felt loud, so she ended up washing dishes or scrolling.',
      },
      {
        id: 'cafe-q2',
        question: 'What does Maya usually do at the café?',
        options: [
          'Writes in her notebook before her coffee cools',
          'Talks to the barista for an hour',
          'Reads the news on her phone',
          'Works on her laptop all day',
        ],
        correctIndex: 0,
        explanation:
          'She opens a crisp notebook and writes three lines before her coffee cools.',
      },
      {
        id: 'cafe-q3',
        question:
          'According to the story, how does moderate noise affect the brain?',
        options: [
          'It makes people sleepy',
          'It keeps the brain alert but not overwhelmed',
          'It always stops creative thinking',
          'It has no effect at all',
        ],
        correctIndex: 1,
        explanation:
          'Moderate noise keeps the brain slightly alert, but not overwhelmed.',
      },
    ],
    openPrompt: {
      question:
        'Where do you concentrate best — at home, in a café, or somewhere else? Explain why.',
      targetWords: ['hum', 'distraction', 'linger', 'unwind', 'crisp'],
      minWords: 25,
    },
  },
  {
    id: 'story-walking-ideas',
    title: 'How a 15-Minute Walk Unlocks Stuck Ideas',
    teaser:
      'Stepping away from the screen lets your brain connect loose threads you could not see while staring at the problem.',
    topic: 'Creativity',
    languageCode: 'en',
    level: 'B2',
    readingMinutes: 3,
    unknownWords: ['stumbled', 'clarity', 'subconscious', 'pace', 'untangle'],
    paragraphs: [
      'When you stare at a stubborn problem for an hour, your thoughts start circling the same narrow track. You read the same lines again and again, hoping that the answer will suddenly jump out. Usually, it does not.',
      'Daniel, a software developer, knows this feeling well. Last spring he spent an entire afternoon trying to fix a bug that made the app crash only on certain phones. Every solution he tried created two new problems.',
      'Finally, frustrated, he closed his laptop and went outside for a short walk around the block. He did not plan to think about work. He just wanted to breathe some fresh air and stretch his legs.',
      'Walking at an easy pace gives your subconscious room to wander. Instead of forcing an answer, you let half-formed ideas drift and reconnect. Your attention moves from the screen to the trees, the traffic, the smell of bread from a bakery.',
      'Two blocks from home, Daniel stopped in the middle of the pavement. He had stumbled onto a simpler explanation: the crash had nothing to do with the code he was staring at — it was caused by an old setting he had forgotten about months ago.',
      'Psychologists call this the incubation effect. When we step away from a task, the brain keeps processing it in the background. The pause is not wasted time; it is part of the thinking process.',
      'By the time Daniel returned to his desk, the knot had begun to untangle with surprising clarity. Ten minutes later the bug was fixed. Now, whenever he gets stuck, he does not push harder. He puts on his shoes.',
    ],
    glossary: {
      pace: {
        word: 'pace',
        lemma: 'pace',
        translation: 'темп, шаг',
        partOfSpeech: 'noun',
        explanation: 'The speed at which you walk, move, or make progress.',
        example: 'We walked at a relaxed pace along the river.',
      },
      subconscious: {
        word: 'subconscious',
        lemma: 'subconscious',
        translation: 'подсознание',
        partOfSpeech: 'noun',
        explanation:
          'The part of your mind that processes ideas quietly in the background.',
        example: 'Your subconscious keeps working even when you take a break.',
      },
      stumbled: {
        word: 'stumbled',
        lemma: 'stumble',
        translation: 'случайно наткнуться',
        partOfSpeech: 'verb',
        explanation: 'To find or discover something unexpectedly by chance.',
        example: 'He stumbled onto the answer while making dinner.',
      },
      untangle: {
        word: 'untangle',
        lemma: 'untangle',
        translation: 'распутать, прояснить',
        partOfSpeech: 'verb',
        explanation:
          'To make a complicated or confusing situation clear and manageable.',
        example: 'Writing the steps down helped untangle the whole bug.',
      },
      clarity: {
        word: 'clarity',
        lemma: 'clarity',
        translation: 'ясность, чёткость',
        partOfSpeech: 'noun',
        explanation:
          'The quality of being easy to see, understand, or think through.',
        example: 'A good night of sleep brought fresh clarity to the plan.',
      },
    },
    quiz: [
      {
        id: 'walk-q1',
        question: 'What problem was Daniel trying to solve?',
        options: [
          'A bug that crashed the app on certain phones',
          'A slow internet connection',
          'A broken laptop screen',
          'A difficult email to his boss',
        ],
        correctIndex: 0,
        explanation:
          'He was fixing a bug that made the app crash only on certain phones.',
      },
      {
        id: 'walk-q2',
        question: 'What is the incubation effect?',
        options: [
          'Working faster under pressure',
          'The brain processing a task in the background during a break',
          'Forgetting old settings',
          'Walking at a fast pace every day',
        ],
        correctIndex: 1,
        explanation:
          'When we step away from a task, the brain keeps processing it in the background.',
      },
      {
        id: 'walk-q3',
        question: 'What does Daniel do now when he gets stuck?',
        options: [
          'Works late into the night',
          'Asks a colleague immediately',
          'Goes for a walk',
          'Restarts his computer',
        ],
        correctIndex: 2,
        explanation: 'He does not push harder — he puts on his shoes and walks.',
      },
    ],
    openPrompt: {
      question:
        'Describe a time when you found a solution after taking a break. What happened?',
      targetWords: ['stumble', 'clarity', 'untangle', 'pace', 'subconscious'],
      minWords: 30,
    },
  },
  {
    id: 'story-second-language-voice',
    title: 'Finding Your Voice in Another Language',
    teaser:
      'Speaking a new language feels awkward at first, until one ordinary phrase suddenly comes out on its own.',
    topic: 'Language',
    languageCode: 'en',
    level: 'A2',
    readingMinutes: 2,
    unknownWords: ['awkward', 'familiar', 'hesitate', 'natural'],
    paragraphs: [
      'At first, every sentence in a new language feels slightly awkward. You translate word by word in your head, and you hesitate before ordering a simple coffee.',
      'Anna moved to Dublin six months ago. In the first weeks, she practiced her order on the way to the café: "A small latte, please." Still, when the barista asked a question, she often froze.',
      'She did not give up. Every evening she listened to a short podcast and repeated the phrases out loud. Some words were difficult, but slowly they started to sound familiar.',
      'Then one afternoon, a stranger asked her for directions. Before she could think, she answered: "Go straight and turn left at the bank." The words came out on their own.',
      'Anna laughed. It was not a perfect sentence, but it felt natural — like her own voice. Little by little, the new language stopped feeling like homework and started feeling like home.',
    ],
    glossary: {
      awkward: {
        word: 'awkward',
        lemma: 'awkward',
        translation: 'неловкий, непривычный',
        partOfSpeech: 'adjective',
        explanation: 'Feeling uncomfortable or slightly clumsy at first.',
        example: 'My first conversation in English felt awkward, but helpful.',
      },
      hesitate: {
        word: 'hesitate',
        lemma: 'hesitate',
        translation: 'колебаться, медлить',
        partOfSpeech: 'verb',
        explanation:
          'To pause briefly before speaking or acting because you feel unsure.',
        example: 'Do not hesitate to ask when a phrase is unclear.',
      },
      familiar: {
        word: 'familiar',
        lemma: 'familiar',
        translation: 'знакомый, узнаваемый',
        partOfSpeech: 'adjective',
        explanation:
          'Well known to you because you have seen or heard it before.',
        example: 'That idiom sounded familiar from yesterday’s story.',
      },
      natural: {
        word: 'natural',
        lemma: 'natural',
        translation: 'естественный',
        partOfSpeech: 'adjective',
        explanation:
          'Happening easily and comfortably, without sounding forced.',
        example: 'With practice, short replies start feeling natural.',
      },
    },
    quiz: [
      {
        id: 'voice-q1',
        question: 'Why did Anna practice her order on the way to the café?',
        options: [
          'She felt nervous speaking English',
          'She wanted a free coffee',
          'The barista was her friend',
          'She was late for work',
        ],
        correctIndex: 0,
        explanation:
          'Speaking felt awkward, so she prepared the phrase in advance.',
      },
      {
        id: 'voice-q2',
        question: 'What did Anna do every evening?',
        options: [
          'Watched films without sound',
          'Listened to a podcast and repeated phrases',
          'Wrote long essays',
          'Called her family',
        ],
        correctIndex: 1,
        explanation:
          'She listened to a short podcast and repeated the phrases out loud.',
      },
      {
        id: 'voice-q3',
        question: 'How did Anna feel when she gave directions?',
        options: [
          'Angry',
          'Bored',
          'Happy, because it felt natural',
          'Confused and lost',
        ],
        correctIndex: 2,
        explanation: 'She laughed — the sentence felt natural, like her own voice.',
      },
    ],
    openPrompt: {
      question:
        'What was difficult for you when you started learning a new language?',
      targetWords: ['awkward', 'hesitate', 'familiar', 'natural'],
      minWords: 15,
    },
  },
];
