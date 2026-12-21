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
    coverUrl: '/stories/small-habits.jpg',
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
    coverUrl: '/stories/quiet-cafe.jpg',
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
    coverUrl: '/stories/walking-ideas.jpg',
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
  {
    id: 'story-rainy-sunday-blanket',
    title: 'A Rainy Sunday Under the Blanket',
    teaser:
      'A soft drizzle keeps Maya indoors, turning a quiet afternoon with tea, a warm blanket, and an unexpected visit into the best kind of rest.',
    topic: 'Cozy Living',
    languageCode: 'en',
    level: 'A2',
    readingMinutes: 3,
    unknownWords: [
      'blanket',
      'hug',
      'thirsty',
      'cozy',
      'drizzle',
      'kettle',
      'nap',
    ],
    paragraphs: [
      'Outside the window, a soft drizzle falls quietly on the empty street. Maya watches the gray clouds move across the sky and decides to stay home. She puts her phone on silent and feels happy about having nowhere to go. Rainy Sundays like this are made for slowing down.',
      'Her living room feels especially warm and cozy on a cold morning. She turns on a small yellow lamp beside the sofa and picks up a novel from the wooden shelf. A soft wool blanket waits neatly folded over the armrest, ready for hours of quiet reading.',
      'After reading a few chapters, Maya stands up because she suddenly feels very thirsty. She walks slowly into the kitchen and fills the silver kettle with fresh water. While she waits for it to boil, she watches the wet trees in the garden and smiles peacefully.',
      'Soon the whistle rings through the flat, and she pours hot water over mint leaves and a slice of lemon. Holding the warm mug with both hands, she returns to the sofa. She wraps the blanket tightly around her shoulders and listens to the rain on the glass.',
      'Half an hour later, the front door opens with a soft click. Her younger brother Leo steps inside, shaking raindrops off his dark blue umbrella and laughing. Maya jumps up to give him a big warm hug right away. She is truly glad he came to visit on such a wet afternoon.',
      'Leo laughs and says he is thirsty too after walking all the way from the bus stop. Maya brings him a steaming mug of mint tea and a plate of sweet cookies. They sit together on the sofa, share the wide blanket, and talk about their week without checking the clock.',
      'When the rain finally stops, the warm afternoon light makes Maya sleepy. Leo picks up a magazine while she rests her head on a pillow for a short nap. Nothing special happens that Sunday, yet both of them feel calm, rested, and close to each other.',
    ],
    glossary: {
      blanket: {
        word: 'blanket',
        lemma: 'blanket',
        translation: 'одеяло, плед',
        partOfSpeech: 'noun',
        explanation:
          'A large, soft cover that you put over yourself to stay warm.',
        example: 'She pulled the wool blanket up to her chin on the sofa.',
      },
      hug: {
        word: 'hug',
        lemma: 'hug',
        translation: 'объятие',
        partOfSpeech: 'noun',
        explanation:
          'Holding someone closely in your arms to show love, warmth, or happiness.',
        example: 'He gave his friend a warm hug at the airport.',
      },
      thirsty: {
        word: 'thirsty',
        lemma: 'thirsty',
        translation: 'испытывающий жажду',
        partOfSpeech: 'adjective',
        explanation: 'Feeling that you want or need to drink something.',
        example: 'After the long walk, both of us were very thirsty.',
      },
      cozy: {
        word: 'cozy',
        lemma: 'cozy',
        translation: 'уютный',
        partOfSpeech: 'adjective',
        explanation:
          'Warm, comfortable, and safe, especially inside a small place.',
        example: 'We spent a cozy evening by the fire with hot chocolate.',
      },
      drizzle: {
        word: 'drizzle',
        lemma: 'drizzle',
        translation: 'мелкий дождь, морось',
        partOfSpeech: 'noun',
        explanation: 'Very light rain that falls in tiny, gentle drops.',
        example: 'There was a light drizzle all morning, so I took an umbrella.',
      },
      kettle: {
        word: 'kettle',
        lemma: 'kettle',
        translation: 'чайник',
        partOfSpeech: 'noun',
        explanation:
          'A container with a lid and handle used for boiling water.',
        example: 'Please put the kettle on so we can make some tea.',
      },
      nap: {
        word: 'nap',
        lemma: 'nap',
        translation: 'короткий дневной сон',
        partOfSpeech: 'noun',
        explanation:
          'A short sleep during the day, usually for twenty to sixty minutes.',
        example: 'My grandfather likes to take a short nap after lunch.',
      },
    },
    quiz: [
      {
        id: 'rainy-q1',
        question: 'Why does Maya go to the kitchen after reading a few chapters?',
        options: [
          'She wants to look for her phone.',
          'She suddenly feels very thirsty.',
          'She hears her brother at the door.',
          'She needs to close a wet window.',
        ],
        correctIndex: 1,
        explanation:
          'Maya stands up because she suddenly feels very thirsty and goes to boil water for mint tea.',
      },
      {
        id: 'rainy-q2',
        question: 'What does Maya do first when her brother Leo arrives?',
        options: [
          'She asks him to wash the mugs.',
          'She tells him to dry his umbrella outside.',
          'She gives him a big warm hug.',
          'She goes straight to her bedroom for a nap.',
        ],
        correctIndex: 2,
        explanation:
          'As soon as Leo steps inside, Maya jumps up to give him a big warm hug.',
      },
      {
        id: 'rainy-q3',
        question: 'How do Maya and Leo feel at the end of the story?',
        options: [
          'Bored and ready to go out.',
          'Worried about the gray clouds.',
          'Tired from cleaning the living room.',
          'Calm, rested, and close to each other.',
        ],
        correctIndex: 3,
        explanation:
          'Even though nothing special happens, both of them feel calm, rested, and close to each other.',
      },
    ],
    openPrompt: {
      question:
        'Describe your ideal rainy Sunday at home. What do you do to relax, and who would you like to spend it with?',
      targetWords: ['blanket', 'hug', 'thirsty', 'cozy', 'nap'],
      minWords: 20,
    },
  },
  {
    id: 'story-art-of-starting-small',
    title: 'The Art of Starting Small',
    teaser:
      'When a task feels too heavy to begin, shrinking the first step can quietly unlock steady progress.',
    topic: 'Productivity',
    languageCode: 'en',
    level: 'B1',
    readingMinutes: 4,
    unknownWords: [
      'procrastinate',
      'overwhelmed',
      'go hand in hand',
      'momentum',
      'deadline',
      'distraction',
      'consistent',
    ],
    paragraphs: [
      'Every Sunday evening, Jonas stared at a long to-do list on his kitchen table. One item stood out like a heavy stone: a report with a tight deadline on Wednesday morning. Even before opening his laptop, he felt completely overwhelmed by how much research, writing, and editing lay ahead.',
      'For years, he had believed that people procrastinate simply because they are lazy. Yet when he paid closer attention, he noticed a different pattern. Whenever a task looked huge and unclear, his brain tried to protect him from frustration by pushing the work to tomorrow.',
      'So he made another cup of tea, reorganized the books on his shelf, and checked the same messages three times. Every tiny distraction felt strangely productive because it kept him busy. Still, the blank document waited quietly on the screen, growing heavier with each passing hour.',
      'One evening, a friend gave him a simple rule: shrink the task until it feels almost too easy to skip. Instead of telling himself to finish the whole report, Jonas promised to write just three rough sentences. To his surprise, calm focus and small steps seemed to go hand in hand.',
      'Once those first lines appeared on the page, the task stopped feeling like a mountain. He noticed a quiet shift in his energy and wrote another paragraph without forcing it. That tiny win created natural momentum, carrying him forward far more reliably than willpower alone.',
      'He started applying the same approach outside of work. He practiced the piano for ten minutes before dinner instead of waiting for a free weekend. Even on exhausting days, tidying one corner of the room proved easier than reorganizing the entire apartment from top to bottom.',
      'Before long, Jonas realized that big results rarely come from one heroic burst of effort. They grow from being consistent with modest habits that survive busy weeks. Missing a single day did not ruin his progress, as long as he returned to a small step the next morning.',
      'Now, when a difficult project appears on his calendar, he no longer waits for perfect motivation to arrive. He lowers the bar for getting started, opens the file, and writes the very first line. Starting small does not limit what you can build; it simply makes beginning possible.',
    ],
    glossary: {
      procrastinate: {
        word: 'procrastinate',
        lemma: 'procrastinate',
        translation: 'откладывать на потом',
        partOfSpeech: 'verb',
        explanation:
          'To delay or postpone doing something that needs to be done, often because it feels hard or stressful.',
        example: 'I always procrastinate before answering difficult emails.',
      },
      overwhelmed: {
        word: 'overwhelmed',
        lemma: 'overwhelmed',
        translation: 'подавленный, перегруженный',
        partOfSpeech: 'adjective',
        explanation:
          'Feeling unable to cope because there is too much to do or think about at the same time.',
        example:
          'She felt overwhelmed by the number of exams scheduled in one week.',
      },
      'go hand in hand': {
        word: 'go hand in hand',
        lemma: 'go hand in hand',
        translation: 'идти рука об руку',
        partOfSpeech: 'phrase',
        explanation: 'To be closely connected and happen together naturally.',
        example: 'Good sleep and clear thinking often go hand in hand.',
      },
      momentum: {
        word: 'momentum',
        lemma: 'momentum',
        translation: 'инерция, импульс движения',
        partOfSpeech: 'noun',
        explanation:
          'The force or energy that helps something keep moving forward once it has started.',
        example:
          'After finishing the introduction, the writing gained real momentum.',
      },
      deadline: {
        word: 'deadline',
        lemma: 'deadline',
        translation: 'крайний срок',
        partOfSpeech: 'noun',
        explanation:
          'The latest time or date by which a task must be completed.',
        example: 'We worked late on Thursday to meet the Friday deadline.',
      },
      distraction: {
        word: 'distraction',
        lemma: 'distraction',
        translation: 'отвлечение',
        partOfSpeech: 'noun',
        explanation:
          'Something that takes your attention away from what you are trying to do.',
        example:
          'Turning off notifications removes a major distraction while studying.',
      },
      consistent: {
        word: 'consistent',
        lemma: 'consistent',
        translation: 'последовательный, регулярный',
        partOfSpeech: 'adjective',
        explanation:
          'Doing something regularly in the same steady way over a period of time.',
        example:
          'Consistent daily practice beats studying for five hours once a month.',
      },
    },
    quiz: [
      {
        id: 'start-q1',
        question:
          'According to the story, why did Jonas actually procrastinate on big tasks?',
        options: [
          'He wanted to spend more time learning to play the piano.',
          'His brain tried to avoid frustration when a task felt huge and unclear.',
          'He did not know how to use his laptop properly.',
          'His friend advised him to wait until the last evening.',
        ],
        correctIndex: 1,
        explanation:
          'The second paragraph explains that Jonas noticed his brain pushed work to tomorrow to protect him from frustration when a task looked huge and unclear.',
      },
      {
        id: 'start-q2',
        question: 'What simple rule helped Jonas break through his hesitation?',
        options: [
          'Turn off the internet for an entire weekend.',
          'Finish the hardest section before eating dinner.',
          'Shrink the task until it feels almost too easy to skip.',
          'Reorganize his desk and books before opening the laptop.',
        ],
        correctIndex: 2,
        explanation:
          'A friend told him to shrink the task, so he started by promising to write just three rough sentences instead of the whole report.',
      },
      {
        id: 'start-q3',
        question: 'What does Jonas believe creates big results over time?',
        options: [
          'One heroic burst of effort before a deadline.',
          'Waiting patiently until perfect motivation arrives.',
          'Being consistent with modest habits that survive busy weeks.',
          'Never missing a single day of practice under any condition.',
        ],
        correctIndex: 2,
        explanation:
          'In paragraph seven, Jonas concludes that big results grow from being consistent with small habits, and even missing one day does not ruin progress.',
      },
    ],
    openPrompt: {
      question:
        'Describe a task you often put off and explain one tiny first step you could take today to make starting easier.',
      targetWords: [
        'procrastinate',
        'overwhelmed',
        'momentum',
        'distraction',
        'consistent',
      ],
      minWords: 25,
    },
  },
  {
    id: 'story-quiet-confidence',
    title: 'The Art of Quiet Confidence',
    teaser:
      'After a stressful first week at a new design studio, Maya discovers why real confidence rarely looks like the loudest person in the room.',
    topic: 'Psychology',
    languageCode: 'en',
    level: 'B2',
    readingMinutes: 4,
    unknownWords: [
      'insecure',
      'peer pressure',
      'overwhelmed',
      'self-conscious',
      'reassurance',
      'conform',
      'resilient',
    ],
    paragraphs: [
      'Maya spent the first week at her new design studio feeling quietly insecure. Every morning, she walked past glass meeting rooms filled with colleagues who spoke effortlessly, tossed out bold ideas, and laughed as if they had known each other for years. She kept her sketchbook closed during stand-up meetings, convinced that her questions sounded naive.',
      'It did not help that the team culture carried a subtle form of peer pressure. After work, everyone stayed late to polish mockups or grabbed expensive cocktails to keep networking. Maya hated admitting she wanted to go home and read, yet skipping those outings made her feel like she was already falling behind the group.',
      'By Thursday afternoon, her inbox held forty unread messages and three shifting client briefs. She sat staring at her monitor, completely overwhelmed by the noise of notifications and competing deadlines. Her chest tightened, and she caught herself rewriting a simple email four times just to avoid sounding uncertain.',
      'During a brief coffee break, Elena, a senior strategist, noticed Maya gripping her mug with pale knuckles. "I used to be terribly self-conscious in those morning meetings," Elena said softly. "I thought everyone else had some secret manual for sounding smart, while I was just improvising every single sentence."',
      'Maya blinked in surprise, because Elena always seemed calm even when clients changed their minds at the last minute. Listening to her colleague admit that doubt was ordinary offered a wave of unexpected reassurance. For the first time since Monday, Maya realized she did not need to hide every hesitant thought behind forced enthusiasm.',
      'Elena explained that loud certainty often hides anxiety rather than solving it. When people feel pressured to conform to the loudest opinion in the room, good ideas disappear before anyone tests them. Quietly pausing to ask one clear question, she argued, usually earns more respect than rushing to fill every silence.',
      'The next morning, Maya walked into the weekly critique with a smaller notebook and a steadier breath. When a director proposed a flashy layout that ignored accessibility, she did not try to sound dramatic. She simply asked how older readers would navigate the menu, and three people around the table immediately nodded in agreement.',
      'Nothing changed overnight, and Maya still felt nervous before big presentations. Yet she stopped treating every moment of discomfort as proof that she did not belong. Confidence, she was learning, is not the absence of doubt—it is the resilient habit of staying curious, speaking honestly, and letting your work speak at a calm volume.',
    ],
    glossary: {
      insecure: {
        word: 'insecure',
        lemma: 'insecure',
        translation: 'неуверенный в себе',
        partOfSpeech: 'adjective',
        explanation:
          'Lacking confidence and feeling uncertain about your abilities, worth, or acceptance.',
        example:
          'He felt insecure about presenting his project in front of senior managers.',
      },
      'peer pressure': {
        word: 'peer pressure',
        lemma: 'peer pressure',
        translation: 'давление сверстников / коллег',
        partOfSpeech: 'phrase',
        explanation:
          'Social influence from people of a similar age or group encouraging you to act like them.',
        example:
          'Many teenagers buy trendy clothes mainly because of peer pressure.',
      },
      overwhelmed: {
        word: 'overwhelmed',
        lemma: 'overwhelmed',
        translation: 'перегруженный, подавленный',
        partOfSpeech: 'adjective',
        explanation:
          'Feeling unable to cope because there is too much to manage emotionally or mentally.',
        example:
          'She felt overwhelmed by the sudden increase in deadlines during launch week.',
      },
      'self-conscious': {
        word: 'self-conscious',
        lemma: 'self-conscious',
        translation: 'застенчивый, скованный',
        partOfSpeech: 'adjective',
        explanation:
          'Uncomfortably aware of yourself and worried about how other people see or judge you.',
        example:
          'He became self-conscious when everyone stopped talking to watch him speak.',
      },
      reassurance: {
        word: 'reassurance',
        lemma: 'reassurance',
        translation: 'утешение, поддержка',
        partOfSpeech: 'noun',
        explanation:
          'Words or actions that help remove someone’s doubts, fears, or worries.',
        example:
          'A quick message from her mentor gave her the reassurance she needed before the interview.',
      },
      conform: {
        word: 'conform',
        lemma: 'conform',
        translation: 'подстраиваться, подчиняться нормам',
        partOfSpeech: 'verb',
        explanation:
          'To behave according to accepted rules, expectations, or the habits of a group.',
        example:
          'Creative teams often suffer when everyone feels forced to conform to one opinion.',
      },
      resilient: {
        word: 'resilient',
        lemma: 'resilient',
        translation: 'устойчивый, жизнестойкий',
        partOfSpeech: 'adjective',
        explanation:
          'Able to recover quickly from stress, setbacks, or difficult situations.',
        example:
          'Resilient learners treat mistakes as useful feedback rather than personal failure.',
      },
    },
    quiz: [
      {
        id: 'conf-q1',
        question: 'Why did Maya stay silent during her first stand-up meetings?',
        options: [
          'She was instructed to only listen during her first month.',
          'She felt insecure and worried her questions would sound naive.',
          'She disagreed strongly with the studio’s design direction.',
          'She was too busy replying to forty client emails.',
        ],
        correctIndex: 1,
        explanation:
          'Maya felt quietly insecure around confident colleagues and kept her sketchbook closed because she thought her questions sounded naive.',
      },
      {
        id: 'conf-q2',
        question:
          'What made Elena’s coffee-break confession reassuring to Maya?',
        options: [
          'Elena promised to cancel the Friday critique meeting.',
          'Elena revealed that the director disliked loud presenters.',
          'Elena admitted she had also felt self-conscious and doubtful before.',
          'Elena offered to answer Maya’s unread client messages.',
        ],
        correctIndex: 2,
        explanation:
          'Seeing a calm senior strategist openly admit past self-consciousness helped Maya realize that doubt is normal.',
      },
      {
        id: 'conf-q3',
        question: 'How does Maya define confidence by the end of the story?',
        options: [
          'Never feeling nervous before a major presentation.',
          'Speaking louder than everyone else to win approval.',
          'Conforming to the group’s schedule to avoid standing out.',
          'Staying curious and speaking honestly even when doubt is present.',
        ],
        correctIndex: 3,
        explanation:
          'The final paragraph states that confidence is not the absence of doubt, but the resilient habit of staying curious and speaking honestly.',
      },
    ],
    openPrompt: {
      question:
        'Think about a time you felt nervous in a new group, class, or job. How did you handle the situation, and what helped you build quiet confidence?',
      targetWords: [
        'insecure',
        'peer pressure',
        'overwhelmed',
        'reassurance',
        'resilient',
      ],
      minWords: 30,
    },
  },
  {
    id: 'story-architecture-of-attention',
    title: 'The Architecture of Attention',
    teaser:
      'Why deep focus depends less on heroic willpower than on the quiet design of the spaces we inhabit.',
    topic: 'Essays & Ideas',
    languageCode: 'en',
    level: 'C1',
    readingMinutes: 5,
    unknownWords: [
      'ubiquitous',
      'salience',
      'inadvertently',
      'attenuation',
      'ephemeral',
      'discerning',
    ],
    paragraphs: [
      'Walk through any quiet library or sunlit café and you will notice an unspoken truce between posture and glow. Heads tilt downward toward ubiquitous glass rectangles, each one promising urgency where only novelty exists. We rarely choose to surrender an afternoon in a single sweeping gesture; instead, we trade it away in increments so small they escape notice until dusk arrives.',
      'It is tempting to treat distraction as a personal flaw—a failure of willpower waiting to be corrected by stricter schedules. Yet modern interfaces are engineered with exquisite sensitivity to human impulse, turning every pause into an invitation to check something else. When a reader feels overwhelmed by dozens of open tabs and silent alerts, the strain is rarely laziness; it is the predictable outcome of an environment designed without resting places.',
      'At the core of this design lies the concept of salience: the visual or emotional signal that tells the brain what deserves immediate priority. Bright badges, subtle vibrations, and infinite feeds hijack this ancient filter by lending trivial updates the weight of genuine news. Once everything announces itself as vital, the mind loses its intuitive sense of proportion and begins to mistake motion for meaning.',
      'Curiously, the habits we form around these signals often disguise themselves as preparation. We procrastinate on difficult drafts by reorganizing folders, scanning headlines, or refining tools that already work well enough. These busy detours soften the discomfort of starting while inadvertently strengthening the reflex to step away the moment a thought grows demanding.',
      'What suffers most in this cycle is not simply speed or output, but the quiet continuity required for original thought. Deep comprehension unfolds slowly, accumulating connections across minutes that have not been sliced apart by alerts. With every interruption comes a subtle attenuation of memory and resolve, leaving us with impressions that feel vivid in passing yet thin upon reflection.',
      'Contrast that pace with the ephemeral pleasures of a scrolling timeline, where each image or remark is calibrated to reward a glance and vanish. There is nothing inherently wrong with light diversion after a long day, just as there is nothing wrong with conversation over coffee. Trouble begins only when fleeting impressions crowd out the slower works—essays, melodies, long friendships—that refuse to yield their value on demand.',
      'Architects have long understood that rooms shape behavior long before rules do. A wide staircase invites lingering; a narrow doorway encourages brisk passage; a deep window seat silently proposes a book. Digital spaces operate by the same principle, meaning that focus is less a feat of heroic discipline than a question of arranging our surroundings so the right choice requires less resistance.',
      'Reclaiming those surroundings need not entail a dramatic exile from modern life. Small, deliberate adjustments restore surprising clarity: keeping a single window open while writing, leaving a phone across the room, or reserving mornings for reading before messages arrive. Over time, a more discerning eye develops—one that recognizes the difference between genuine curiosity and engineered restlessness.',
      'Perhaps the truest measure of freedom today is not how quickly we can respond, but what we allow to dwell inside our minds unhurried. Attention is finite, tender, and remarkably faithful to the patterns we repeat. Treat it as a public corridor and it will echo with every passing noise; treat it as a well-lit study, and ideas will finally have room to arrive and stay.',
    ],
    glossary: {
      ubiquitous: {
        word: 'ubiquitous',
        lemma: 'ubiquitous',
        translation: 'повсеместный, вездесущий',
        partOfSpeech: 'adjective',
        explanation:
          'Present, appearing, or found everywhere at once, especially in everyday surroundings.',
        example:
          'Wireless headphones have become so ubiquitous on city trains that silence now feels rare.',
      },
      salience: {
        word: 'salience',
        lemma: 'salience',
        translation: 'заметность, значимость',
        partOfSpeech: 'noun',
        explanation:
          'The quality by which something stands out as particularly noticeable, urgent, or important to the mind.',
        example:
          'Editors adjust headline phrasing to increase the salience of a complex policy story.',
      },
      inadvertently: {
        word: 'inadvertently',
        lemma: 'inadvertently',
        translation: 'непреднамеренно, невольно',
        partOfSpeech: 'adverb',
        explanation:
          'Without intention, foresight, or conscious planning; accidentally while aiming to do something else.',
        example:
          'By simplifying the warning label, the team inadvertently hid an important safety detail.',
      },
      attenuation: {
        word: 'attenuation',
        lemma: 'attenuation',
        translation: 'ослабление, снижение',
        partOfSpeech: 'noun',
        explanation:
          'A gradual reduction in the strength, force, clarity, or effect of something.',
        example:
          'Constant task-switching leads to a noticeable attenuation of long-term recall.',
      },
      ephemeral: {
        word: 'ephemeral',
        lemma: 'ephemeral',
        translation: 'мимолётный, недолговечный',
        partOfSpeech: 'adjective',
        explanation:
          'Lasting for only a very brief period of time before fading or disappearing.',
        example:
          'Online trends are often ephemeral, dominating discussion for a week and vanishing the next.',
      },
      discerning: {
        word: 'discerning',
        lemma: 'discerning',
        translation: 'разборчивый, проницательный',
        partOfSpeech: 'adjective',
        explanation:
          'Showing careful judgment and refined ability to recognize quality or subtle distinctions.',
        example:
          'A discerning reader quickly notices when an argument relies on emotion rather than evidence.',
      },
    },
    quiz: [
      {
        id: 'attn-q1',
        question:
          'According to the essay, why do trivial notifications compete so effectively for our focus?',
        options: [
          'They require advanced technical skills to disable on most modern devices.',
          'They exploit the brain’s salience filter by presenting minor updates as urgent.',
          'They replace long-form reading with faster and more accurate summaries.',
          'They appear only when people are already tired from physical exercise.',
        ],
        correctIndex: 1,
        explanation:
          'The essay explains that badges, vibrations, and infinite feeds hijack salience, lending minor updates the emotional weight of genuinely important news.',
      },
      {
        id: 'attn-q2',
        question:
          'What does the author suggest about reorganizing folders or refining tools before starting a difficult draft?',
        options: [
          'It is the most reliable way to build deep comprehension before writing.',
          'It proves that modern software offers too few customization features.',
          'It acts as a disguised form of procrastination that weakens sustained focus.',
          'It helps eliminate the attenuation of memory caused by digital alerts.',
        ],
        correctIndex: 2,
        explanation:
          'Paragraph 4 notes that these seemingly productive habits soften the discomfort of starting while inadvertently reinforcing the reflex to avoid demanding thought.',
      },
      {
        id: 'attn-q3',
        question:
          'Why does the author compare digital environments to physical architecture?',
        options: [
          'To argue that spatial design quietly steers behavior before conscious discipline does.',
          'To suggest that libraries should ban all electronic devices permanently.',
          'To show that physical rooms are less effective than software at shaping habits.',
          'To emphasize that building modern websites requires traditional carpentry principles.',
        ],
        correctIndex: 0,
        explanation:
          'Just as staircases, doorways, and window seats shape movement in buildings, digital layouts make either distraction or focus the path of least resistance.',
      },
    ],
    openPrompt: {
      question:
        'Describe one practical change you could make to your daily digital environment to protect deep focus, and explain why it matters.',
      targetWords: [
        'ubiquitous',
        'salience',
        'inadvertently',
        'ephemeral',
        'discerning',
      ],
      minWords: 35,
    },
  },
];
