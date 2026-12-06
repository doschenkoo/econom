import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { QUESTIONS, TERMS, SITUATIONS } from './data/examData';
import {
  BookOpen,
  GraduationCap,
  Search,
  ArrowLeft,
  LogOut,
  Sparkles,
  Brain,
  Gamepad2,
  Layers,
  CheckCircle2,
  RotateCcw,
  ChevronDown,
  FileText,
  Eye,
  EyeOff,
  User,
  Camera,
  Lock,
  AtSign,
  Shuffle,
  Trophy,
  MessageSquareCheck,
} from 'lucide-react';

const STORAGE_KEY = 'econ_user_v3';
const LEGACY_STORAGE_KEY = 'econ_user';

const AVATAR_PRESETS = [
  { id: 'av-lavender', label: 'Лаванда', emoji: '🎓', bg: 'bg-indigo-100 text-indigo-800' },
  { id: 'av-mint', label: 'М’ята', emoji: '🌿', bg: 'bg-emerald-100 text-emerald-800' },
  { id: 'av-peach', label: 'Персик', emoji: '🍑', bg: 'bg-amber-100 text-amber-800' },
  { id: 'av-rose', label: 'Півонія', emoji: '🌸', bg: 'bg-rose-100 text-rose-800' },
  { id: 'av-sky', label: 'Небо', emoji: '💎', bg: 'bg-sky-100 text-sky-800' },
  { id: 'av-sun', label: 'Сонечко', emoji: '✨', bg: 'bg-yellow-100 text-yellow-800' },
];

// Базові дані з посібника (використовуються, якщо examData порожній або частковий)
const GUIDE_QUESTIONS = [
  {
    id: 1,
    title: 'Амортизація: визначення та основні методи амортизації',
    textbook:
      'Амортизація — це процес поступового перенесення вартості основного капіталу в міру його фізичного та морального зносу на вартість виробленої продукції з метою подальшого відтворення основних фондів. Основні методи: прямолінійний (рівномірне списання вартості протягом строку служби), прискореної амортизації (зменшення залишкової вартості, кумулятивний — більша частина списується в перші роки), виробничий (залежно від обсягу виробленої продукції).',
    simple:
      'Це «відкладання грошей у скарбничку» з кожного проданого товару, щоб коли старий верстат зламається або застаріє, у фірми були гроші купити новий.',
    keyPoint:
      'Амортизація формує амортизаційний фонд і включається у витрати виробництва. Знос буває фізичний (ламається) і моральний (застаріває технологічно).',
  },
  {
    id: 2,
    title: 'Види недосконалої конкуренції: визначення, характеристика',
    textbook:
      'Недосконала конкуренція — це ринкова структура, за якої окремі виробники або покупці здатні впливати на ринкову ціну. Основні види: 1. Чиста монополія — один продавець унікального товару, непереборні бар’єри входу, повний контроль над ціною. 2. Олігополія — кілька великих фірм (2–10) контролюють ринок, високі бар’єри входу, взаємозалежність рішень, переважає нецінова конкуренція. 3. Монополістична конкуренція — багато продавців, диференційований товар (бренди, якість), низькі бар’єри входу, обмежений вплив на ціну.',
    simple:
      'Це реальний ринок, де фірми можуть диктувати ціни. Або одна компанія-гігант (монополія), або кілька гігантів ділять ринок (олігополія — мобільні оператори), або багато різних брендів схожих товарів (монополістична — кав’ярні, одяг).',
    keyPoint:
      'Головна ознака недосконалої конкуренції — здатність фірми впливати на ціну та наявність бар’єрів входу на ринок.',
  },
  {
    id: 3,
    title: 'Виробництво: визначення та структура суспільного виробництва',
    textbook:
      'Суспільне виробництво — це сукупна організована діяльність людей із перетворювання речовин і сил природи з метою створення матеріальних і нематеріальних благ, необхідних для їх існування та розвитку. Структура поділяється на матеріальне виробництво (промисловість, сільське господарство, будівництво, транспорт, зв’язок, торгівля) та нематеріальне виробництво (освіта, медицина, наука, культура, спорт, туризм).',
    simple:
      'Виробництво — це створення всього, що потрібно людям. Воно ділиться на те, що можна пощупати (телефон, хліб — матеріальне), і те, що не можна пощупати, але воно корисне (урок, лікування, фільм — нематеріальне).',
    keyPoint:
      'Основні елементи процесу виробництва: праця, предмети праці, засоби праці. У розвинених країнах понад 60–70% ВВП створює сфера нематеріального виробництва (послуг).',
  },
  {
    id: 4,
    title: 'Виробництво: визначення, його основні фактори та чинники',
    textbook:
      'Фактори виробництва — це всі необхідні елементи (реально залучені ресурси), які використовуються для виробництва матеріальних і духовних благ. Класична 4-факторна класифікація: праця, капітал, земля, підприємницькі здібності. Сучасна наука додає ще три: наука, інформація, екологічний фактор.',
    simple:
      'Ресурси — це те, що просто лежить і чекає, а фактори виробництва — це «працюючі ресурси». Щоб відкрити бізнес, потрібні люди (праця), гроші/обладнання (капітал), приміщення/природа (земля), ідея та організатор (підприємництво), а сьогодні ще й дані та технології.',
    keyPoint:
      'Відмінність ресурсів від факторів: фактори — це вже задіяні ресурси. Кожен фактор приносить власнику свій дохід (праця — зарплату, капітал — процент, земля — ренту, підприємництво — прибуток).',
  },
  {
    id: 5,
    title: 'Витрати виробництва: сутність та класифікація',
    textbook:
      'Витрати виробництва — це грошовий вираз затрат усіх факторів виробництва, необхідних для виготовлення та реалізації продукції. Бухгалтерські (явні) — реальні грошові платежі зовнішнім постачальникам; Економічні = явні + неявні (альтернативні витрати власних ресурсів). Постійні (FC) не залежать від обсягу випуску; Змінні (VC) змінюються з обсягом; Загальні (TC = FC + VC); також середні (ATC, AFC, AVC) та граничні (MC).',
    simple:
      'Це все, що фірма витрачає на створення товару. Постійні витрати платиш, навіть якщо нічого не виробляєш (оренда); змінні — чим більше робиш, тим більше платиш (борошно для піци).',
    keyPoint:
      'Економічні витрати завжди більші за бухгалтерські на величину неявних (альтернативних) витрат.',
  },
  {
    id: 8,
    title: 'Гроші: визначення та функції грошей, еволюція форм та функцій грошей',
    textbook:
      'Гроші — це особливий товар, який виконує роль загального еквівалента, виступає посередником в обміні товарів і має абсолютну ліквідність. 5 класичних функцій: міра вартості, засіб обігу, засіб платежу, засіб утворення скарбів / нагромадження, світові гроші. Еволюція форм: товарні → металеві → паперові → кредитні → електронні.',
    simple:
      'Гроші — це те, на що можна обміняти будь-що. Вони пройшли шлях від мушель і золота до цифр на картці.',
    keyPoint:
      'Головна тенденція еволюції форм грошей — перехід від повноцінних грошей (з власною вартістю) до неповноцінних і дематеріалізованих (електронних).',
  },
  {
    id: 21,
    title: 'Інфляція: сутність, причини, види, наслідки',
    textbook:
      'Інфляція — це процес переповнення каналів грошового обігу надлишковою масою грошей, що призводить до їх знецінення та стійкого зростання загального рівня цін. Види за темпами: повзуча, галопуюча, гіперінфляція; за причинами: інфляція попиту та інфляція витрат; за формою: відкрита і прихована.',
    simple:
      'Це коли гроші дешевшають, а ціни в магазинах постійно ростуть.',
    keyPoint:
      'Розрізняти інфляцію попиту («забагато грошей полює за замалою кількістю товарів») та інфляцію витрат (дорожчає сировина/паливо → ростуть ціни).',
  },
  {
    id: 47,
    title: 'Суть попиту і фактори, що його визначають, графічне зображення',
    textbook:
      'Попит (D) — це платоспроможна потреба, тобто кількість товару, яку споживачі бажають і здатні купити за різними цінами в певний час. Закон попиту показує обернену залежність між ціною (P) і величиною попиту (Qd). Нецінові фактори зсувають криву вправо/вліво: доходи споживачів, смаки і мода, кількість покупців, ціни на товари-замінники та доповнювачі, очікування.',
    simple:
      'Чим дешевший товар, тим більше його купують. Але якщо у людей зросла зарплата або товар став модним, його купуватимуть більше навіть за тією самою ціною (крива зсувається вправо).',
    keyPoint:
      'Попит — це НЕ просто бажання, а бажання, підкріплене грошима.',
  },
  {
    id: 62,
    title: 'Ідеї економічного лібералізму Адама Сміта. Роль держави в економіці за Смітом',
    textbook:
      'А. Сміт («Багатство народів», 1776) обґрунтував концепцію «економічної людини» та принцип «невидимої руки» ринку. Роль держави («нічний сторож») зводиться до захисту від зовнішнього ворога, захисту приватної власності й правосуддя та утримання громадських робіт і установ, невигідних приватному бізнесу.',
    simple:
      'Сміт сказав: «Дайте людям свободу заробляти гроші, і ринок сам усе відрегулює, як невидима рука. А держава хай тільки охороняє кордони, судить злодіїв і будує дороги».',
    keyPoint:
      '«Невидима рука» + держава як «нічний сторож» = основа класичного економічного лібералізму.',
  },
  {
    id: 80,
    title: 'Теорія ефективного попиту і макроекономічна модель управління попитом Дж. М. Кейнса',
    textbook:
      'Дж. М. Кейнс («Загальна теорія зайнятості, процента і грошей», 1936) довів, що ринок не завжди сам забезпечує повну зайнятість через брак ефективного (сукупного) попиту. Під час спаду держава стимулює попит та інвестиції через фіскальну політику, держвитрати, ефект мультиплікатора та дешеві гроші.',
    simple:
      'Кейнс сказав: «Під час кризи люди бояться витрачати гроші і ховають їх. Тому держава має сама позичити гроші, дати людям роботу, вони отримають зарплату, підуть в магазини — і економіка оживе».',
    keyPoint:
      'Спростування закону Сея (попит створює пропозицію, а не навпаки), основний психологічний закон, мультиплікатор інвестицій.',
  },
];

const GUIDE_TERMS = [
  {
    term: 'Амортизація',
    simple: 'Відкладання грошей на заміну зношеного обладнання.',
    definition:
      'Щоперіодні відрахування на списання вартості основного капіталу (поступове перенесення його вартості на продукцію в міру зносу).',
  },
  {
    term: 'Акція',
    simple: 'Папір, що підтверджує твою частку в компанії і дає дивіденди.',
    definition:
      'Цінний папір без установленого строку обігу, що засвідчує пайову участь у статутному фонді АТ, право на управління та одержання частини прибутку (дивіденду).',
  },
  {
    term: 'Акциз',
    simple: 'Спеціальний податок у ціні «шкідливих» або люксових товарів (алкоголь, тютюн, бензин).',
    definition:
      'Державний непрямий податок на певні продукти масового попиту (предмети розкоші, тютюн, алкоголь тощо), який стягують з виробників чи продавців.',
  },
  {
    term: 'Валовий внутрішній продукт (ВВП)',
    simple: 'Вартість усіх кінцевих товарів і послуг, вироблених у країні за рік.',
    definition:
      'Ринкова вартість усіх кінцевих товарів і послуг, вироблених резидентами на території країни протягом року.',
  },
  {
    term: 'Гранична корисність',
    simple: 'Додаткове задоволення від ще однієї (останньої) одиниці товару.',
    definition:
      'Додаткова корисність або задоволення, одержане від споживання додаткової одиниці товару.',
  },
  {
    term: 'Інфляція',
    simple: 'Знецінення грошей і загальне зростання цін.',
    definition:
      'Процес переповнення каналів грошового обігу масою надлишкових грошей, що веде до їх знецінення та зростання загального рівня цін.',
  },
  {
    term: 'Ліквідність',
    simple: 'Наскільки швидко актив можна перетворити на готівку без втрати ціни.',
    definition:
      'Здатність фінансового активу перетворюватися на готівку якнайшвидше та без втрати номінальної вартості.',
  },
  {
    term: 'Олігополія',
    simple: 'Кілька великих фірм ділять між собою весь ринок.',
    definition:
      'Тип ринкової структури, коли декілька великих фірм монополізують виробництво та збут основної маси продукції і ведуть нецінову конкуренцію.',
  },
];

const GUIDE_SITUATIONS = [
  {
    id: 'sit-1',
    title: 'На ринку зросла ціна на борошно та електроенергію — що з ціною і кількістю хліба?',
    description:
      'У пекарні зросли витрати на сировину та енергоносії. Визнач, яка крива зсувається і куди.',
    solution:
      'Зростання витрат виробництва зменшує пропозицію (S ↓, крива зсувається вліво). За незмінного попиту рівноважна ціна на хліб зростає (P ↑), а рівноважна кількість зменшується (Q ↓).',
  },
  {
    id: 'sit-2',
    title: 'Фірма продає товар із нееластичним попитом і хоче підняти ціну на 15%. Як зміниться виручка?',
    description:
      'Покупці слабо реагують на зміну ціни (|Ed| < 1). Оціни вплив підвищення ціни на загальну виручку.',
    solution:
      'За нееластичного попиту частка падіння кількості продажів менша за частку зростання ціни, тому загальна виручка фірми (TR = P × Q) зросте.',
  },
  {
    id: 'sit-3',
    title: 'В економіці спад і зростає безробіття — які кроки пропонує кейнсіанство?',
    description:
      'Сукупний попит слабкий, бізнес скорочує інвестиції. Які інструменти доречні?',
    solution:
      'Стимулююча фіскальна політика: збільшення державних витрат (інфраструктурні проєкти, держзамовлення) та/або зниження податків для пожвавлення сукупного попиту через ефект мультиплікатора.',
  },
  {
    id: 'sit-4',
    title: 'Відбулася несподівана інфляція — хто виграє, а хто програє?',
    description:
      'Порівняй становище позичальника, банку-кредитора та отримувача фіксованої пенсії.',
    solution:
      'Виграють боржники (повертають борг грошима з меншою купівельною спроможністю). Програють кредитори та власники фіксованих доходів (пенсіонери, бюджетники), оскільки реальна вартість їхніх коштів падає.',
  },
];

function normalizeText(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'"«»…—–?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkSimilarity(userText, targetText) {
  const clean = (str) =>
    normalizeText(str)
      .split(' ')
      .filter((w) => w.length > 2);

  const targetWords = clean(targetText);
  const userWords = clean(userText);

  if (!targetWords.length || !userWords.length) return 0;

  let matches = 0;
  for (const tw of targetWords) {
    const prefix = tw.slice(0, Math.min(5, tw.length));
    const found = userWords.some(
      (uw) =>
        uw === tw ||
        uw.startsWith(prefix) ||
        tw.startsWith(uw.slice(0, Math.min(5, uw.length)))
    );
    if (found) matches += 1;
  }

  const denominator = Math.max(1, Math.ceil(targetWords.length * 0.45));
  return Math.min(100, Math.round((matches / denominator) * 100));
}

function buildDefaultProgress() {
  return {
    learnedIds: [],
    masteredIds: [],
    exploredSimpleIds: [],
    checkedIds: [],
    gameScore: 0,
    notes: {},
  };
}

function getSimpleExplanation(q) {
  if (!q) return '';
  if (q.simple) return q.simple;
  if (q.keyPoint) return `Простими словами: ${q.keyPoint}`;
  return 'Пояснення простими словами доповнюється.';
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);

  // 'home' | 'prep' | 'exam' | 'situations' | 'terms' | 'cheat' | 'profile'
  const [screen, setScreen] = useState('home');
  // 'menu' | 'quiz' | 'flashcards' | 'match'
  const [prepTab, setPrepTab] = useState('menu');
  const [simpleMode, setSimpleMode] = useState(false);

  const [progress, setProgress] = useState(buildDefaultProgress);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);

  // Повноекранне розгортання питання:
  // step 1 = визначення (за підручником), step 2 = простими словами (+ найголовніше), step 3 = поле самоперевірки (свайп вправо)
  const [activeQ, setActiveQ] = useState(null);
  const [fullScreenStep, setFullScreenStep] = useState(1);
  const [swipeCheckText, setSwipeCheckText] = useState('');
  const [swipeCheckResult, setSwipeCheckResult] = useState(null);
  const fullScreenTouchStartX = useRef(null);

  // Профіль: нік, пароль, аватарка
  const [editNickname, setEditNickname] = useState('');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('av-lavender');
  const [customAvatarDataUrl, setCustomAvatarDataUrl] = useState('');
  const [profileMessage, setProfileMessage] = useState('');

  // Шпаргалка
  const [revealedAnswers, setRevealedAnswers] = useState({});

  // Квіз (варіанти пояснення простими словами + власна відповідь)
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [selectedMcqOption, setSelectedMcqOption] = useState(null);
  const [showQuizModel, setShowQuizModel] = useState(false);

  // Картки (flashcards)
  const [cardIndex, setCardIndex] = useState(0);
  const [cardSide, setCardSide] = useState('front'); // 'front' | 'textbook' | 'simple'

  // Гра на поєднання (match game: термін <-> простими словами)
  const [matchRoundPairs, setMatchRoundPairs] = useState([]);
  const [selectedMatchTerm, setSelectedMatchTerm] = useState(null);
  const [selectedMatchMeaning, setSelectedMatchMeaning] = useState(null);
  const [matchedPairIds, setMatchedPairIds] = useState([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(null);
  const [matchStatusText, setMatchStatusText] = useState('');

  // Іспит (exam)
  const [examQuestions, setExamQuestions] = useState([]);
  const [examIndex, setExamIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState({});
  const [examFinished, setExamFinished] = useState(false);

  // Ситуації (situations)
  const [openSituationId, setOpenSituationId] = useState(null);
  const [revealedSituations, setRevealedSituations] = useState({});

  // Терміни (terms)
  const [termQuery, setTermQuery] = useState('');

  const mainContainerRef = useRef(null);

  const safeQuestions = useMemo(() => {
    if (Array.isArray(QUESTIONS) && QUESTIONS.length >= 20) return QUESTIONS;
    if (Array.isArray(QUESTIONS) && QUESTIONS.length > 0) {
      const existingIds = new Set(QUESTIONS.map((q) => q.id));
      return [...QUESTIONS, ...GUIDE_QUESTIONS.filter((g) => !existingIds.has(g.id))];
    }
    return GUIDE_QUESTIONS;
  }, []);

  const safeTerms = useMemo(() => {
    if (Array.isArray(TERMS) && TERMS.length > 0) {
      return TERMS.map((t, idx) => {
        const fallback = GUIDE_TERMS[idx % GUIDE_TERMS.length];
        return {
          ...t,
          simple: t.simple || fallback?.simple || 'Коротке пояснення простими словами.',
          definition:
            t.definition ||
            t.meaning ||
            fallback?.definition ||
            'Визначення за підручником.',
        };
      });
    }
    return GUIDE_TERMS;
  }, []);

  const safeSituations = useMemo(() => {
    if (Array.isArray(SITUATIONS) && SITUATIONS.length > 0) return SITUATIONS;
    return GUIDE_SITUATIONS;
  }, []);

  useEffect(() => {
    if (mainContainerRef.current) {
      mainContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen, prepTab, activeQ]);

  const syncProfileFields = (u) => {
    if (!u) return;
    setEditNickname(u.username || '');
    setSelectedAvatarId(u.avatar_id || 'av-lavender');
    setCustomAvatarDataUrl(u.custom_avatar || '');
  };

  const persistProgress = async (nextProgress, currentUser = user) => {
    setProgress(nextProgress);

    if (currentUser?.id && !currentUser.localOnly) {
      try {
        await supabase
          .from('profiles')
          .update({
            learned_ids: nextProgress.learnedIds,
            mastered_ids: nextProgress.masteredIds,
            notes: nextProgress.notes,
          })
          .eq('id', currentUser.id);
      } catch (err) {
        console.error('Supabase sync error:', err);
      }
    }

    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        learned_ids: nextProgress.learnedIds,
        mastered_ids: nextProgress.masteredIds,
        explored_simple_ids: nextProgress.exploredSimpleIds,
        checked_ids: nextProgress.checkedIds,
        game_score: nextProgress.gameScore,
        notes: nextProgress.notes,
      };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    }
  };

  const loadProfileById = async (id, fallbackUser = null) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        const merged = {
          ...fallbackUser,
          ...data,
          learned_ids: Array.isArray(data.learned_ids) ? data.learned_ids : [],
          mastered_ids: Array.isArray(data.mastered_ids) ? data.mastered_ids : [],
          explored_simple_ids: Array.isArray(fallbackUser?.explored_simple_ids)
            ? fallbackUser.explored_simple_ids
            : [],
          checked_ids: Array.isArray(fallbackUser?.checked_ids)
            ? fallbackUser.checked_ids
            : [],
          game_score: typeof fallbackUser?.game_score === 'number' ? fallbackUser.game_score : 0,
          notes: data.notes && typeof data.notes === 'object' ? data.notes : {},
        };
        setUser(merged);
        syncProfileFields(merged);
        setProgress({
          learnedIds: merged.learned_ids,
          masteredIds: merged.mastered_ids,
          exploredSimpleIds: merged.explored_simple_ids,
          checkedIds: merged.checked_ids,
          gameScore: merged.game_score,
          notes: merged.notes,
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }

    if (fallbackUser) {
      setUser(fallbackUser);
      syncProfileFields(fallbackUser);
      setProgress({
        learnedIds: Array.isArray(fallbackUser.learned_ids) ? fallbackUser.learned_ids : [],
        masteredIds: Array.isArray(fallbackUser.mastered_ids) ? fallbackUser.mastered_ids : [],
        exploredSimpleIds: Array.isArray(fallbackUser.explored_simple_ids)
          ? fallbackUser.explored_simple_ids
          : [],
        checkedIds: Array.isArray(fallbackUser.checked_ids) ? fallbackUser.checked_ids : [],
        gameScore: typeof fallbackUser.game_score === 'number' ? fallbackUser.game_score : 0,
        notes: fallbackUser.notes && typeof fallbackUser.notes === 'object' ? fallbackUser.notes : {},
      });
    }
    return fallbackUser;
  };

  useEffect(() => {
    const rawSaved =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawSaved) {
      try {
        const parsed = JSON.parse(rawSaved);
        if (parsed && parsed.username) {
          const nextProg = {
            learnedIds: Array.isArray(parsed.learned_ids) ? parsed.learned_ids : [],
            masteredIds: Array.isArray(parsed.mastered_ids) ? parsed.mastered_ids : [],
            exploredSimpleIds: Array.isArray(parsed.explored_simple_ids)
              ? parsed.explored_simple_ids
              : [],
            checkedIds: Array.isArray(parsed.checked_ids) ? parsed.checked_ids : [],
            gameScore: typeof parsed.game_score === 'number' ? parsed.game_score : 0,
            notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
          };
          setProgress(nextProg);
          setUser(parsed);
          syncProfileFields(parsed);
          if (parsed.id && !parsed.localOnly) {
            loadProfileById(parsed.id, parsed);
          }
        }
      } catch (e) {
        console.error('Error parsing saved session:', e);
      }
    }
  }, []);

  const setupMatchGame = () => {
    const sourceTerms = safeTerms.filter((t) => t.term && t.simple);
    const pool = [...sourceTerms].sort(() => Math.random() - 0.5).slice(0, 4);
    const pairs = pool.map((item, idx) => ({
      id: `match-${idx}-${item.term}`,
      term: item.term,
      simple: item.simple,
      shuffledIndex: idx,
    }));
    const shuffledMeanings = [...pairs].sort(() => Math.random() - 0.5);
    setMatchRoundPairs({ terms: pairs, meanings: shuffledMeanings });
    setSelectedMatchTerm(null);
    setSelectedMatchMeaning(null);
    setMatchedPairIds([]);
    setWrongPairFlash(null);
    setMatchStatusText('Обери термін зліва та його пояснення простими словами справа.');
  };

  useEffect(() => {
    setupMatchGame();
  }, [safeTerms]);

  const handleSelectMatchItem = (side, pairId) => {
    if (matchedPairIds.includes(pairId)) return;
    setWrongPairFlash(null);

    const nextTerm = side === 'term' ? pairId : selectedMatchTerm;
    const nextMeaning = side === 'meaning' ? pairId : selectedMatchMeaning;

    setSelectedMatchTerm(nextTerm);
    setSelectedMatchMeaning(nextMeaning);

    if (nextTerm && nextMeaning) {
      if (nextTerm === nextMeaning) {
        const nextMatched = [...matchedPairIds, nextTerm];
        setMatchedPairIds(nextMatched);
        const nextScore = (progress.gameScore || 0) + 10;
        persistProgress({ ...progress, gameScore: nextScore });
        setMatchStatusText(
          nextMatched.length === matchRoundPairs.terms.length
            ? 'Чудово! Усі пари з’єднано! Натисни «Новий раунд» для продовження.'
            : 'Правильна пара! +10 балів до ігрового рахунку.'
        );
      } else {
        setWrongPairFlash({ term: nextTerm, meaning: nextMeaning });
        setMatchStatusText('Ця пара не збігається — спробуй ще раз.');
      }
      setTimeout(() => {
        setSelectedMatchTerm(null);
        setSelectedMatchMeaning(null);
        setWrongPairFlash(null);
      }, 450);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanPassword) {
      setAuthError('Введіть логін та пароль.');
      return;
    }

    setLoadingAuth(true);

    try {
      if (authMode === 'register') {
        const { data: existing, error: findErr } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', cleanUsername)
          .maybeSingle();

        if (findErr) throw findErr;
        if (existing) {
          setAuthError('Користувач з таким логіном уже існує.');
          setLoadingAuth(false);
          return;
        }

        const { data: created, error: insertErr } = await supabase
          .from('profiles')
          .insert([
            {
              username: cleanUsername,
              password: cleanPassword,
              learned_ids: [],
              mastered_ids: [],
              notes: {},
            },
          ])
          .select()
          .single();

        if (insertErr) throw insertErr;

        const sessionUser = {
          ...created,
          learned_ids: [],
          mastered_ids: [],
          explored_simple_ids: [],
          checked_ids: [],
          game_score: 0,
          notes: {},
        };
        setUser(sessionUser);
        syncProfileFields(sessionUser);
        setProgress(buildDefaultProgress());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      } else {
        const { data: found, error: loginErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('username', cleanUsername)
          .eq('password', cleanPassword)
          .maybeSingle();

        if (loginErr) throw loginErr;
        if (!found) {
          setAuthError('Невірний логін або пароль.');
          setLoadingAuth(false);
          return;
        }

        const sessionUser = {
          ...found,
          learned_ids: Array.isArray(found.learned_ids) ? found.learned_ids : [],
          mastered_ids: Array.isArray(found.mastered_ids) ? found.mastered_ids : [],
          explored_simple_ids: [],
          checked_ids: [],
          game_score: 0,
          notes: found.notes && typeof found.notes === 'object' ? found.notes : {},
        };
        setUser(sessionUser);
        syncProfileFields(sessionUser);
        setProgress({
          learnedIds: sessionUser.learned_ids,
          masteredIds: sessionUser.mastered_ids,
          exploredSimpleIds: [],
          checkedIds: [],
          gameScore: 0,
          notes: sessionUser.notes,
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      }
    } catch (err) {
      console.error('Auth error:', err);
      const localUser = {
        id: `local_${cleanUsername.toLowerCase()}`,
        username: cleanUsername,
        password: cleanPassword,
        localOnly: true,
        learned_ids: progress.learnedIds,
        mastered_ids: progress.masteredIds,
        explored_simple_ids: progress.exploredSimpleIds,
        checked_ids: progress.checkedIds,
        game_score: progress.gameScore,
        notes: progress.notes,
      };
      setUser(localUser);
      syncProfileFields(localUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localUser));
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setScreen('home');
    setPrepTab('menu');
    setActiveQ(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  };

  const handleSaveProfileSettings = async (e) => {
    e.preventDefault();
    setProfileMessage('');
    const trimmedNick = editNickname.trim();
    if (!trimmedNick) {
      setProfileMessage('Нік не може бути порожнім.');
      return;
    }

    let nextPassword = user?.password;
    if (newPasswordInput.trim()) {
      if (newPasswordInput.trim().length < 4) {
        setProfileMessage('Новий пароль має містити щонайменше 4 символи.');
        return;
      }
      if (
        user?.password &&
        !user.localOnly &&
        currentPasswordInput.trim() &&
        currentPasswordInput.trim() !== user.password
      ) {
        setProfileMessage('Поточний пароль введено невірно.');
        return;
      }
      nextPassword = newPasswordInput.trim();
    }

    const updatedUser = {
      ...user,
      username: trimmedNick,
      password: nextPassword,
      avatar_id: selectedAvatarId,
      custom_avatar: customAvatarDataUrl,
    };

    if (user?.id && !user.localOnly) {
      try {
        const updatePayload = { username: trimmedNick };
        if (newPasswordInput.trim()) {
          updatePayload.password = nextPassword;
        }
        await supabase.from('profiles').update(updatePayload).eq('id', user.id);
      } catch (err) {
        console.error('Failed to update profile in Supabase:', err);
      }
    }

    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setProfileMessage('Збережено: нік, пароль та аватарку оновлено.');
  };

  const handleCustomAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarDataUrl(reader.result);
        setProfileMessage('Власну аватарку завантажено. Натисни «Зберегти зміни».');
      }
    };
    reader.readAsDataURL(file);
  };

  const openFullScreenQuestion = (q) => {
    setActiveQ(q);
    setFullScreenStep(1);
    setSwipeCheckText(progress.notes?.[q.id] || '');
    setSwipeCheckResult(null);
  };

  const handleFullScreenTap = () => {
    if (!activeQ) return;
    if (fullScreenStep === 1) {
      setFullScreenStep(2);
      if (!progress.exploredSimpleIds.includes(activeQ.id)) {
        persistProgress({
          ...progress,
          exploredSimpleIds: [...progress.exploredSimpleIds, activeQ.id],
        });
      }
    } else if (fullScreenStep === 2) {
      setFullScreenStep(1);
    }
  };

  const handleActivateSwipeCheck = () => {
    if (!activeQ) return;
    setFullScreenStep(3);
    if (!progress.exploredSimpleIds.includes(activeQ.id)) {
      persistProgress({
        ...progress,
        exploredSimpleIds: [...progress.exploredSimpleIds, activeQ.id],
      });
    }
  };

  const handleCheckSwipeExplanation = () => {
    if (!activeQ) return;
    const reference = `${activeQ.keyPoint || ''} ${activeQ.simple || ''} ${activeQ.textbook || ''}`;
    const score = checkSimilarity(swipeCheckText, reference);
    const passed = score >= 45 && swipeCheckText.trim().length >= 8;

    setSwipeCheckResult({
      score,
      passed,
      verdict: passed
        ? 'Чудово! Ти правильно зрозумів(-ла) головний сенс.'
        : 'Сенс частково схоплено — спробуй додати ще 1–2 ключові слова з визначення.',
    });

    const nextChecked =
      passed && !progress.checkedIds.includes(activeQ.id)
        ? [...progress.checkedIds, activeQ.id]
        : progress.checkedIds;

    const nextLearned =
      passed && !progress.learnedIds.includes(activeQ.id)
        ? [...progress.learnedIds, activeQ.id]
        : progress.learnedIds;

    persistProgress({
      ...progress,
      checkedIds: nextChecked,
      learnedIds: nextLearned,
      gameScore: passed ? (progress.gameScore || 0) + 15 : progress.gameScore || 0,
      notes: {
        ...progress.notes,
        [activeQ.id]: swipeCheckText,
      },
    });
  };

  const toggleLearned = async (qId) => {
    const exists = progress.learnedIds.includes(qId);
    const nextLearned = exists
      ? progress.learnedIds.filter((id) => id !== qId)
      : [...progress.learnedIds, qId];

    await persistProgress({
      ...progress,
      learnedIds: nextLearned,
    });
  };

  const handleNoteChange = async (qId, value) => {
    const nextNotes = {
      ...progress.notes,
      [qId]: value,
    };
    await persistProgress({
      ...progress,
      notes: nextNotes,
    });
  };

  const startExam = () => {
    const pool = [...safeQuestions];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = pool.slice(0, Math.min(10, pool.length));
    setExamQuestions(selected);
    setExamIndex(0);
    setExamAnswers({});
    setExamFinished(false);
    setScreen('exam');
  };

  const quizMcqData = useMemo(() => {
    const currentQ = safeQuestions[quizIndex];
    if (!currentQ) return null;
    const correctSimple = getSimpleExplanation(currentQ);
    const distractors = safeQuestions
      .filter((_, idx) => idx !== quizIndex)
      .slice(0, 3)
      .map((item) => getSimpleExplanation(item));
    const options = [correctSimple, ...distractors].sort((a, b) =>
      a.localeCompare(b, 'uk')
    );
    return { correctSimple, options };
  }, [safeQuestions, quizIndex]);

  const handleSelectMcqOption = (opt) => {
    if (!quizMcqData || selectedMcqOption !== null) return;
    setSelectedMcqOption(opt);
    const currentQ = safeQuestions[quizIndex];
    if (opt === quizMcqData.correctSimple) {
      const nextLearned =
        currentQ && !progress.learnedIds.includes(currentQ.id)
          ? [...progress.learnedIds, currentQ.id]
          : progress.learnedIds;
      persistProgress({
        ...progress,
        learnedIds: nextLearned,
        gameScore: (progress.gameScore || 0) + 10,
      });
    }
  };

  const handleCheckQuizAnswer = () => {
    const currentQ = safeQuestions[quizIndex];
    if (!currentQ) return;
    const referenceText = `${currentQ.keyPoint || ''} ${currentQ.simple || ''} ${currentQ.textbook || ''}`;
    const score = checkSimilarity(quizAnswer, referenceText);
    setQuizFeedback(score);

    if (score >= 50 && !progress.learnedIds.includes(currentQ.id)) {
      persistProgress({
        ...progress,
        learnedIds: [...progress.learnedIds, currentQ.id],
      });
    }
  };

  const nextQuizQuestion = () => {
    if (!safeQuestions.length) return;
    setQuizIndex((prev) => (prev + 1) % safeQuestions.length);
    setQuizAnswer('');
    setQuizFeedback(null);
    setSelectedMcqOption(null);
    setShowQuizModel(false);
  };

  const filteredQuestions = safeQuestions.filter((q) => {
    const matchesSearch =
      !searchQuery.trim() ||
      String(q.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.textbook || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.simple || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.keyPoint || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.id || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLearned = !onlyUnlearned || !progress.learnedIds.includes(q.id);
    return matchesSearch && matchesLearned;
  });

  const filteredTerms = safeTerms.filter((t) => {
    if (!termQuery.trim()) return true;
    const q = termQuery.toLowerCase();
    return (
      String(t.term || '').toLowerCase().includes(q) ||
      String(t.simple || '').toLowerCase().includes(q) ||
      String(t.definition || t.meaning || '').toLowerCase().includes(q)
    );
  });

  const activeAvatarPreset =
    AVATAR_PRESETS.find((a) => a.id === (user?.avatar_id || selectedAvatarId)) ||
    AVATAR_PRESETS[0];

  const renderAvatarBadge = (sizeClass = 'w-10 h-10 text-lg') => {
    const avatarUrl = user?.custom_avatar || customAvatarDataUrl;
    return (
      <div
        className={`${sizeClass} rounded-2xl ${activeAvatarPreset.bg} flex items-center justify-center font-bold overflow-hidden border border-slate-200/80 shrink-0`}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Аватар користувача" className="w-full h-full object-cover" />
        ) : (
          <span>{activeAvatarPreset.emoji}</span>
        )}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg border border-slate-200/80 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
                Економічний тренажер
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                {authMode === 'login' ? 'Вхід до кабінету' : 'Реєстрація'}
              </h1>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            Увійдіть, щоб зберігати прогрес вивчення ({safeQuestions.length} питань), ігрові бали, нотатки та налаштування профілю.
          </p>

          {authError && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Логін</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Наприклад: student_01"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loadingAuth}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
            >
              {loadingAuth
                ? 'Зачекайте...'
                : authMode === 'login'
                ? 'Увійти'
                : 'Створити акаунт'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">
              {authMode === 'login' ? 'Ще немає акаунту?' : 'Вже є акаунт?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthError('');
              }}
              className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              {authMode === 'login' ? 'Зареєструватися' : 'Увійти'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Зрозуміла формула прогресу:
  // 40% — позначені як вивчені, 35% — відкриті пояснення простими словами, 25% — пройдена самоперевірка
  const learnedCount = progress.learnedIds.length;
  const exploredSimpleCount = progress.exploredSimpleIds.length;
  const checkedCount = progress.checkedIds.length;
  const totalCount = safeQuestions.length;

  const progressPercent =
    totalCount > 0
      ? Math.min(
          100,
          Math.round(
            ((learnedCount / totalCount) * 0.4 +
              (exploredSimpleCount / totalCount) * 0.35 +
              (checkedCount / totalCount) * 0.25) *
              100
          )
        )
      : 0;

  return (
    <div
      ref={mainContainerRef}
      className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex flex-col"
    >
      {/* ПОВНОЕКРАННЕ РОЗГОРТАННЯ ПИТАННЯ (1-й клік = визначення, 2-й клік = простими словами, свайп вправо = перевірка) */}
      {activeQ && (
        <div
          onTouchStart={(e) => {
            fullScreenTouchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (fullScreenTouchStartX.current === null) return;
            const deltaX = e.changedTouches[0].clientX - fullScreenTouchStartX.current;
            fullScreenTouchStartX.current = null;
            if (deltaX > 60) {
              handleActivateSwipeCheck();
            }
          }}
          className="fixed inset-0 z-50 bg-gradient-to-br from-[#F7F5FF] via-[#FFF9FC] to-[#EEFBF5] overflow-y-auto p-4 sm:p-8 flex flex-col justify-between"
        >
          <div className="max-w-4xl w-full mx-auto space-y-6">
            {/* Верхня панель повноекранного режиму */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur border border-slate-200 rounded-2xl p-4 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveQ(null);
                  setSwipeCheckResult(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 text-sm font-semibold transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Закрити</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold">
                <span
                  className={`px-3 py-1.5 rounded-full ${
                    fullScreenStep === 1
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  1. Визначення
                </span>
                <span
                  className={`px-3 py-1.5 rounded-full ${
                    fullScreenStep === 2
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  2. Простими словами
                </span>
                <span
                  className={`px-3 py-1.5 rounded-full ${
                    fullScreenStep === 3
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  3. Перевірка (свайп →)
                </span>
              </div>
            </div>

            {/* Основна картка питання на весь екран (клік перемикає між визначенням і простими словами) */}
            <div
              onClick={handleFullScreenTap}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-md cursor-pointer select-none space-y-6 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3.5 py-1 rounded-full">
                  Питання #{activeQ.id}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {fullScreenStep === 1 && 'Натисни на картку ще раз → побачиш простими словами'}
                  {fullScreenStep === 2 && 'Натисни на картку → повернешся до визначення'}
                  {fullScreenStep === 3 && 'Натисни на картку → повернутися до пояснення'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {activeQ.title}
              </h1>

              {/* КРОК 1: ВИЗНАЧЕННЯ */}
              {fullScreenStep === 1 && (
                <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-6 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    Визначення (за підручником)
                  </div>
                  <p className="text-base sm:text-lg text-slate-900 leading-relaxed whitespace-pre-line">
                    {activeQ.textbook || activeQ.keyPoint || 'Визначення відсутнє.'}
                  </p>
                </div>
              )}

              {/* КРОК 2: ПРОСТИМИ СЛОВАМИ */}
              {fullScreenStep === 2 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-6 space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      Пояснення простими словами
                    </div>
                    <p className="text-base sm:text-xl font-semibold text-emerald-950 leading-relaxed whitespace-pre-line">
                      {getSimpleExplanation(activeQ)}
                    </p>
                  </div>

                  {activeQ.keyPoint && (
                    <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 space-y-1">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                        Найголовніше для іспиту
                      </div>
                      <p className="text-sm sm:text-base text-amber-950 leading-relaxed">
                        {activeQ.keyPoint}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* КРОК 3: СВАЙП ВПРАВО АБО КНОПКА -> ПЕРЕВІРКА ЯК ЗАПАМ'ЯТАВ */}
            <div className="bg-white rounded-3xl border border-rose-200/90 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-800">
                  <MessageSquareCheck className="w-5 h-5 text-rose-600" />
                  <span>Свайпни вправо або натисни, щоб перевірити, як ти запам’ятав(-ла)</span>
                </div>
                {fullScreenStep !== 3 && (
                  <button
                    type="button"
                    onClick={handleActivateSwipeCheck}
                    className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition cursor-pointer"
                  >
                    Відкрити поле перевірки →
                  </button>
                )}
              </div>

              {fullScreenStep === 3 && (
                <div className="space-y-3 pt-1">
                  <textarea
                    rows={4}
                    value={swipeCheckText}
                    onChange={(e) => setSwipeCheckText(e.target.value)}
                    placeholder="Напиши своїми словами, як ти запам’ятав(-ла) це питання..."
                    className="w-full rounded-2xl border border-rose-200 bg-rose-50/30 p-4 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleCheckSwipeExplanation}
                      className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
                    >
                      Перевірити чи правильно зрозумів(-ла)
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLearned(activeQ.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                        progress.learnedIds.includes(activeQ.id)
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {progress.learnedIds.includes(activeQ.id) ? 'Вивчено' : 'Позначити вивченим'}
                      </span>
                    </button>
                  </div>

                  {swipeCheckResult && (
                    <div
                      className={`rounded-2xl border p-4 text-sm space-y-1 ${
                        swipeCheckResult.passed
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      <div className="font-bold">
                        Рівень збігу з ключовим змістом: {swipeCheckResult.score}%
                      </div>
                      <p>{swipeCheckResult.verdict}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Верхня панель навігації */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {screen !== 'home' ? (
              <button
                type="button"
                onClick={() => {
                  if (screen === 'prep' && prepTab !== 'menu') {
                    setPrepTab('menu');
                  } else {
                    setScreen('home');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-sm font-medium transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setScreen('profile')}
                className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
                title="Налаштування профілю"
              >
                {renderAvatarBadge('w-10 h-10 text-lg')}
              </button>
            )}

            <div className="truncate">
              <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
                Економіка — Підготовка до іспиту
              </div>
              <div className="text-xs text-slate-500 truncate">
                <button
                  type="button"
                  onClick={() => setScreen('profile')}
                  className="font-semibold text-slate-700 hover:text-indigo-600 cursor-pointer"
                >
                  {user.username}
                </button>{' '}
                •{' '}
                <span className="font-semibold text-indigo-600">
                  Прогрес {progressPercent}% ({learnedCount}/{totalCount} вивчено)
                </span>{' '}
                • <span className="font-semibold text-emerald-700">{progress.gameScore || 0} балів</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Профіль</span>
            </button>

            <button
              type="button"
              onClick={() => setSimpleMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium border transition cursor-pointer ${
                simpleMode
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              title="Короткий конспект для швидкого повторення"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden md:inline">
                {simpleMode ? 'Спрощений: УВІМК' : 'Спрощений'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Вийти</span>
            </button>
          </div>
        </div>
      </header>

      {/* Основний контент */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ГОЛОВНИЙ ЕКРАН */}
        {screen === 'home' && (
          <div className="space-y-8">
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    Повна база матеріалів • {totalCount} питань • {safeTerms.length} термінів
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Готуємося до іспиту через ігри та покрокові картки
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base">
                    Відповіді на питання приховані, доки не натиснеш: 1-й клік — визначення, 2-й клік — простими словами, свайп вправо — самоперевірка. Обирай ігри, картки, квізи або словник.
                  </p>
                </div>

                {/* Зрозумілий прогрес */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 min-w-[260px] space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                    <span>Як рахується прогрес</span>
                    <span className="text-indigo-600">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• 40% — позначено вивченими ({learnedCount}/{totalCount})</li>
                    <li>• 35% — відкрито простими словами ({exploredSimpleCount}/{totalCount})</li>
                    <li>• 25% — пройдено самоперевірку ({checkedCount}/{totalCount})</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Швидкі ігрові та навчальні вкладки */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => {
                  setPrepTab('menu');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-indigo-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Питання (повний екран)
                  </h3>
                  <p className="text-sm text-slate-600">
                    Відповідь прихована до натискання: визначення → простими словами → свайп на перевірку.
                  </p>
                </div>
                <span className="text-sm font-semibold text-indigo-600">Відкрити питання →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('match');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-emerald-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <Gamepad2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Гра: поєднай пари
                  </h3>
                  <p className="text-sm text-slate-600">
                    З’єднуй економічний термін із його поясненням простими словами та заробляй бали.
                  </p>
                </div>
                <span className="text-sm font-semibold text-emerald-600">Грати в пари →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('quiz');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-amber-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Квіз та тренажер
                  </h3>
                  <p className="text-sm text-slate-600">
                    Швидкий вибір пояснення простими словами або перевірка власного формулювання.
                  </p>
                </div>
                <span className="text-sm font-semibold text-amber-600">Пройти квіз →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('flashcards');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-purple-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Картки пам’яті
                  </h3>
                  <p className="text-sm text-slate-600">
                    Перемикання між питанням, визначенням і поясненням простими словами.
                  </p>
                </div>
                <span className="text-sm font-semibold text-purple-600">Відкрити картки →</span>
              </button>
            </section>

            {/* Додаткові розділи */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Словник термінів ({safeTerms.length})
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Кожен термін подано і простими словами, і точним визначенням.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScreen('terms')}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer w-fit"
                >
                  Відкрити словник
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Шпаргалка та ситуації
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Шпаргалка до іспиту та розбір типових ситуаційних задач.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen('cheat')}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 transition cursor-pointer"
                  >
                    Шпаргалка
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('situations')}
                    className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 transition cursor-pointer"
                  >
                    Ситуації
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Симуляція іспиту
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    10 випадкових питань із самоперевіркою перед іспитом.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startExam}
                  className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer w-fit"
                >
                  Почати іспит
                </button>
              </div>
            </section>
          </div>
        )}

        {/* РОЗДІЛ ПІДГОТОВКИ: ПИТАННЯ / КВІЗ / КАРТКИ / ГРА НА ПОЄДНАННЯ */}
        {screen === 'prep' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200">
              {[
                { id: 'menu', label: `Питання (${totalCount})`, icon: BookOpen },
                { id: 'match', label: 'Гра: Пари', icon: Gamepad2 },
                { id: 'quiz', label: 'Квіз', icon: Trophy },
                { id: 'flashcards', label: 'Картки', icon: Layers },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = prepTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPrepTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* СПИСОК ПИТАНЬ (відповідь прихована до натискання; при кліку відкривається на весь екран) */}
            {prepTab === 'menu' && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Пошук за номером, назвою або текстом питання..."
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none px-2">
                    <input
                      type="checkbox"
                      checked={onlyUnlearned}
                      onChange={(e) => setOnlyUnlearned(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Лише невивчені</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredQuestions.map((q, idx) => {
                    const isLearned = progress.learnedIds.includes(q.id);
                    const isChecked = progress.checkedIds.includes(q.id);
                    return (
                      <div
                        key={q.id ?? idx}
                        onClick={() => openFullScreenQuestion(q)}
                        className="bg-white hover:border-indigo-300 hover:shadow-sm rounded-2xl border border-slate-200 p-5 transition cursor-pointer flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                              Питання #{q.id ?? idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isChecked && (
                                <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                                  Перевірено
                                </span>
                              )}
                              {isLearned && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Вивчено
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="text-base font-bold text-slate-900 leading-snug">
                            {q.title}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 pt-1 border-t border-slate-100">
                          <span>Відповідь прихована — натисни для розгортання</span>
                          <span>На весь екран →</span>
                        </div>
                      </div>
                    );
                  })}

                  {filteredQuestions.length === 0 && (
                    <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
                      За вашим запитом питань не знайдено.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ГРА НА ПОЄДНАННЯ: ТЕРМІН <-> ПРОСТИМИ СЛОВАМИ */}
            {prepTab === 'match' && matchRoundPairs?.terms && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Гра на поєднання: термін і пояснення простими словами
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">{matchStatusText}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      З’єднано: {matchedPairIds.length} / {matchRoundPairs.terms.length}
                    </span>
                    <button
                      type="button"
                      onClick={setupMatchGame}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" />
                      <span>Новий раунд</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      1. Економічний термін
                    </div>
                    {matchRoundPairs.terms.map((item) => {
                      const isDone = matchedPairIds.includes(item.id);
                      const isSelected = selectedMatchTerm === item.id;
                      const isWrong = wrongPairFlash?.term === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={isDone}
                          onClick={() => handleSelectMatchItem('term', item.id)}
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-bold transition cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80'
                              : isWrong
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : isSelected
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-2 ring-indigo-200'
                              : 'bg-slate-50/70 hover:bg-slate-100 border-slate-200 text-slate-900'
                          }`}
                        >
                          {item.term}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      2. Пояснення простими словами
                    </div>
                    {matchRoundPairs.meanings.map((item) => {
                      const isDone = matchedPairIds.includes(item.id);
                      const isSelected = selectedMatchMeaning === item.id;
                      const isWrong = wrongPairFlash?.meaning === item.id;

                      return (
                        <button
                          key={`meaning-${item.id}`}
                          type="button"
                          disabled={isDone}
                          onClick={() => handleSelectMatchItem('meaning', item.id)}
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-medium leading-relaxed transition cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80'
                              : isWrong
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : isSelected
                              ? 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-200'
                              : 'bg-slate-50/70 hover:bg-slate-100 border-slate-200 text-slate-800'
                          }`}
                        >
                          {item.simple}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* КВІЗ (вибір пояснення простими словами + власна відповідь) */}
            {prepTab === 'quiz' && safeQuestions.length > 0 && quizMcqData && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Квіз {quizIndex + 1} з {safeQuestions.length} (#{safeQuestions[quizIndex].id})
                  </span>
                  <span>Ігрові бали: {progress.gameScore || 0}</span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Яке пояснення простими словами відповідає питанню: «{safeQuestions[quizIndex].title}»?
                </h2>

                <div className="grid grid-cols-1 gap-2.5">
                  {quizMcqData.options.map((opt, i) => {
                    const isPicked = selectedMcqOption === opt;
                    const isRight = opt === quizMcqData.correctSimple;

                    let boxClass =
                      'bg-slate-50 hover:bg-indigo-50/60 border-slate-200 text-slate-800';
                    if (selectedMcqOption !== null) {
                      if (isRight) {
                        boxClass = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                      } else if (isPicked) {
                        boxClass = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    }

                    return (
                      <button
                        key={`${i}-${opt.slice(0, 20)}`}
                        type="button"
                        onClick={() => handleSelectMcqOption(opt)}
                        className={`w-full text-left p-4 rounded-2xl border text-sm transition cursor-pointer ${boxClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {selectedMcqOption !== null && (
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 text-sm text-slate-800">
                    {selectedMcqOption === quizMcqData.correctSimple
                      ? 'Правильно! +10 балів до твого рахунку.'
                      : 'Підсвічено правильне пояснення простими словами.'}
                  </div>
                )}

                {/* Додаткова перевірка своїми словами */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Або перевір себе своїми словами
                  </div>
                  <textarea
                    rows={3}
                    value={quizAnswer}
                    onChange={(e) => setQuizAnswer(e.target.value)}
                    placeholder="Напиши ключові тези своїми словами..."
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCheckQuizAnswer}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      Перевірити текст
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowQuizModel((v) => !v)}
                      className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      {showQuizModel ? 'Сховати визначення' : 'Показати визначення'}
                    </button>
                    <button
                      type="button"
                      onClick={nextQuizQuestion}
                      className="ml-auto rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 transition cursor-pointer"
                    >
                      Наступне →
                    </button>
                  </div>

                  {quizFeedback !== null && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-950">
                      Збіг за ключовими поняттями: <strong>{quizFeedback}%</strong>.
                    </div>
                  )}

                  {showQuizModel && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-sm">
                      <div className="font-bold text-slate-900">Визначення:</div>
                      <p className="text-slate-700 whitespace-pre-line">
                        {safeQuestions[quizIndex].textbook || safeQuestions[quizIndex].keyPoint}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* КАРТКИ ПАМ'ЯТІ */}
            {prepTab === 'flashcards' && safeQuestions.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Картка {cardIndex + 1} з {safeQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCardSide((s) =>
                        s === 'front' ? 'textbook' : s === 'textbook' ? 'simple' : 'front'
                      )
                    }
                    className="text-indigo-600 font-semibold cursor-pointer"
                  >
                    Перемкнути шар картки
                  </button>
                </div>

                <div
                  onClick={() =>
                    setCardSide((s) =>
                      s === 'front' ? 'textbook' : s === 'textbook' ? 'simple' : 'front'
                    )
                  }
                  className="min-h-[230px] rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-6 sm:p-8 flex flex-col justify-center cursor-pointer transition"
                >
                  {cardSide === 'front' && (
                    <>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
                        Питання #{safeQuestions[cardIndex].id} (клікни для визначення)
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                        {safeQuestions[cardIndex].title}
                      </h3>
                    </>
                  )}

                  {cardSide === 'textbook' && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                        Визначення (клікни для пояснення простими словами)
                      </span>
                      <p className="text-base sm:text-lg text-slate-900 whitespace-pre-line">
                        {safeQuestions[cardIndex].textbook || safeQuestions[cardIndex].keyPoint}
                      </p>
                    </div>
                  )}

                  {cardSide === 'simple' && (
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Простими словами (клікни, щоб повернутися до питання)
                      </span>
                      <p className="text-base sm:text-xl font-semibold text-emerald-950 whitespace-pre-line">
                        {getSimpleExplanation(safeQuestions[cardIndex])}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCardSide('front');
                      setCardIndex(
                        (prev) => (prev - 1 + safeQuestions.length) % safeQuestions.length
                      );
                    }}
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    ← Попередня
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardSide('front');
                      setCardIndex((prev) => (prev + 1) % safeQuestions.length);
                    }}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    Наступна →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* СЛОВНИК ТЕРМІНІВ: ПРОСТИМИ СЛОВАМИ + ПРАВИЛЬНЕ ВИЗНАЧЕННЯ */}
        {screen === 'terms' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Словник термінів ({safeTerms.length})
                </h2>
                <p className="text-sm text-slate-600">
                  Для кожного терміна подано пояснення простими словами та точне визначення.
                </p>
              </div>
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={termQuery}
                  onChange={(e) => setTermQuery(e.target.value)}
                  placeholder="Знайти термін..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTerms.map((item, idx) => (
                <div
                  key={item.id ?? `${item.term}-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                >
                  <h3 className="text-base font-extrabold text-slate-900">{item.term}</h3>

                  <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3 text-sm text-emerald-950">
                    <span className="font-bold">Простими словами: </span>
                    {item.simple}
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-sm text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900">Визначення: </span>
                    {item.definition}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ПРОФІЛЬ: НІК, ПАРОЛЬ ТА АВАТАРКИ */}
        {screen === 'profile' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              {renderAvatarBadge('w-16 h-16 text-3xl')}
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{user.username}</h2>
                <p className="text-sm text-slate-500">
                  Прогрес: {progressPercent}% • Ігрові бали: {progress.gameScore || 0}
                </p>
              </div>
            </div>

            {/* Вибір аватарки */}
            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-800">Оберіть аватарку</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AVATAR_PRESETS.map((av) => {
                  const active = !customAvatarDataUrl && selectedAvatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        setCustomAvatarDataUrl('');
                        setSelectedAvatarId(av.id);
                      }}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border text-sm font-semibold transition cursor-pointer ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-950'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <span className="text-xl">{av.emoji}</span>
                      <span>{av.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold px-4 py-2.5 cursor-pointer transition">
                <Camera className="w-4 h-4" />
                <span>Завантажити своє фото як аватарку</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Зміна ніку та пароля */}
            <form onSubmit={handleSaveProfileSettings} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  <AtSign className="w-4 h-4 inline mr-1" />
                  Новий нік
                </label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    <Lock className="w-4 h-4 inline mr-1" />
                    Поточний пароль
                  </label>
                  <input
                    type="password"
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    placeholder="Введіть поточний пароль"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">
                    Новий пароль
                  </label>
                  <input
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Мінімум 4 символи"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
              >
                Зберегти зміни профілю
              </button>

              {profileMessage && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-medium text-emerald-900">
                  {profileMessage}
                </div>
              )}
            </form>
          </div>
        )}

        {/* ШПАРГАЛКА ДО ІСПИТУ */}
        {screen === 'cheat' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Шпаргалка до іспиту ({totalCount} питань)
                </h2>
                <p className="text-sm text-slate-600">
                  Стислі тези та пояснення простими словами для швидкого повторення.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Фільтр шпаргалки..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredQuestions.map((q, idx) => {
                const isRevealed = Boolean(revealedAnswers[q.id ?? idx]);
                return (
                  <div
                    key={q.id ?? idx}
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {q.id ?? idx + 1}. {q.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAnswers((prev) => ({
                            ...prev,
                            [q.id ?? idx]: !prev[q.id ?? idx],
                          }))
                        }
                        className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                        title={isRevealed ? 'Приховати повний текст' : 'Показати повний текст'}
                      >
                        {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    <p className="text-sm font-medium text-emerald-950 bg-emerald-50/80 border border-emerald-100 rounded-xl p-3">
                      <span className="font-bold">Простими словами: </span>
                      {getSimpleExplanation(q)}
                    </p>

                    {isRevealed && q.textbook && (
                      <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line pt-1">
                        <span className="font-bold text-slate-900">Визначення: </span>
                        {q.textbook}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ПРАКТИЧНІ СИТУАЦІЇ */}
        {screen === 'situations' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-extrabold text-slate-900">
                Практичні ситуації та кейси ({safeSituations.length})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Натисніть на кейс, щоб розгорнути умову та перевірити розв'язання.
              </p>
            </div>

            {safeSituations.map((sit, idx) => {
              const id = sit.id ?? idx;
              const isOpen = openSituationId === id;
              const isSolutionShown = Boolean(revealedSituations[id]);

              return (
                <div
                  key={id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenSituationId(isOpen ? null : id)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      Кейс #{idx + 1}: {sit.title || sit.question || 'Ситуаційне завдання'}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                      {sit.description && (
                        <p className="text-sm text-slate-700 whitespace-pre-line">
                          {sit.description}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSituations((prev) => ({
                            ...prev,
                            [id]: !prev[id],
                          }))
                        }
                        className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 transition cursor-pointer"
                      >
                        {isSolutionShown ? 'Сховати пояснення' : 'Показати пояснення'}
                      </button>

                      {isSolutionShown && (
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 text-sm text-slate-800 whitespace-pre-line">
                          {sit.solution || sit.answer || 'Пояснення відсутнє.'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* СИМУЛЯЦІЯ ІСПИТУ */}
        {screen === 'exam' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            {!examFinished && examQuestions[examIndex] ? (
              <>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Екзаменаційне питання {examIndex + 1} з {examQuestions.length}
                  </span>
                  <span>ID #{examQuestions[examIndex].id}</span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {examQuestions[examIndex].title}
                </h2>

                <textarea
                  rows={6}
                  value={examAnswers[examIndex] || ''}
                  onChange={(e) =>
                    setExamAnswers((prev) => ({
                      ...prev,
                      [examIndex]: e.target.value,
                    }))
                  }
                  placeholder="Напишіть відповідь на екзаменаційне питання..."
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={examIndex === 0}
                    onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    ← Назад
                  </button>

                  {examIndex < examQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setExamIndex((i) => i + 1)}
                      className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
                    >
                      Далі →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setExamFinished(true)}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
                    >
                      Завершити іспит
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Результати самоперевірки іспиту
                    </h2>
                    <p className="text-sm text-slate-600">
                      Порівняйте ваші відповіді з еталонними тезами.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={startExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Пройти ще раз</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {examQuestions.map((q, idx) => {
                    const userAns = examAnswers[idx] || '';
                    const refText = `${q.keyPoint || ''} ${q.textbook || ''}`;
                    const score = checkSimilarity(userAns, refText);

                    return (
                      <div
                        key={q.id ?? idx}
                        className="rounded-2xl border border-slate-200 p-5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                            {idx + 1}. {q.title}
                          </h3>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
                            Збіг: {score}%
                          </span>
                        </div>

                        <div className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3">
                          <span className="font-semibold text-slate-900">Ваша відповідь: </span>
                          {userAns.trim() ? userAns : 'Відповідь не введено'}
                        </div>

                        <div className="text-sm text-emerald-950 bg-emerald-50/80 border border-emerald-100 rounded-xl p-3">
                          <span className="font-semibold text-emerald-900">Опорна теза: </span>
                          {q.keyPoint || q.textbook}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
