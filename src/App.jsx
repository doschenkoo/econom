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
  Eye,
  EyeOff,
  User,
  Camera,
  Lock,
  AtSign,
  Shuffle,
  Trophy,
  CheckSquare,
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

const GUIDE_QUESTIONS = [
  {
    id: 1,
    title: 'Амортизація: визначення та основні методи амортизації',
    textbook:
      'Амортизація — це процес поступового перенесення вартості основного капіталу в міру його фізичного та морального зносу на вартість виробленої продукції з метою подальшого відтворення основних фондів. Основні методи: прямолінійний, прискореної амортизації (зменшення залишкової вартості, кумулятивний), виробничий.',
    simple:
      'Це «відкладання грошей у скарбничку» з кожного проданого товару, щоб коли старий верстат зламається або застаріє, у фірми були гроші купити новий.',
    keyPoint:
      'Амортизація формує амортизаційний фонд і включається у витрати виробництва. Знос буває фізичний і моральний.',
  },
  {
    id: 2,
    title: 'Види недосконалої конкуренції: визначення, характеристика',
    textbook:
      'Недосконала конкуренція — це ринкова структура, за якої окремі виробники або покупці здатні впливати на ринкову ціну. Основні види: чиста монополія (один продавець унікального товару), олігополія (кілька великих фірм контролюють ринок), монополістична конкуренція (багато продавців диференційованого товару).',
    simple:
      'Реальний ринок, де фірми можуть диктувати ціни: одна компанія-гігант (монополія), кілька гігантів (олігополія) або багато брендів схожих товарів (монополістична конкуренція).',
    keyPoint:
      'Головна ознака — здатність фірми впливати на ціну та наявність бар’єрів входу на ринок.',
  },
  {
    id: 3,
    title: 'Виробництво: визначення та структура суспільного виробництва',
    textbook:
      'Суспільне виробництво — це сукупна організована діяльність людей із перетворювання речовин і сил природи з метою створення матеріальних і нематеріальних благ. Поділяється на матеріальне виробництво (промисловість, сільське господарство, будівництво, транспорт) та нематеріальне (освіта, медицина, наука, культура).',
    simple:
      'Створення всього, що потрібно людям: те, що можна пощупати (матеріальне), і корисні послуги (нематеріальне).',
    keyPoint:
      'У розвинених країнах понад 60–70% ВВП створює сфера нематеріального виробництва (послуг).',
  },
  {
    id: 4,
    title: 'Виробництво: визначення, його основні фактори та чинники',
    textbook:
      'Фактори виробництва — це реально залучені ресурси, які використовуються для виробництва благ. Класичні 4 фактори: праця, капітал, земля, підприємницькі здібності. Сучасні: наука, інформація, екологічний фактор.',
    simple:
      'Ресурси — те, що просто лежить, а фактори виробництва — «працюючі ресурси»: люди, обладнання, приміщення, ідея підприємця та технології.',
    keyPoint:
      'Кожен фактор приносить власнику свій дохід: праця — зарплату, капітал — процент, земля — ренту, підприємництво — прибуток.',
  },
  {
    id: 5,
    title: 'Витрати виробництва: сутність та класифікація',
    textbook:
      'Витрати виробництва — це грошовий вираз затрат усіх факторів виробництва. Бухгалтерські (явні) — реальні платежі; Економічні = явні + неявні. Постійні (FC) не залежать від обсягу випуску; Змінні (VC) змінюються з обсягом; Загальні (TC = FC + VC).',
    simple:
      'Усе, що фірма витрачає на створення товару: постійні витрати платиш навіть при нульовому випуску (оренда), змінні ростуть разом із виробництвом (сировина).',
    keyPoint:
      'Економічні витрати завжди більші за бухгалтерські на величину неявних (альтернативних) витрат.',
  },
];

const GUIDE_TERMS = [
  {
    term: 'Амортизація',
    simple: 'Відкладання грошей на заміну зношеного обладнання.',
    definition:
      'Щоперіодні відрахування на списання вартості основного капіталу в міру його зносу.',
  },
  {
    term: 'Акція',
    simple: 'Папір, що підтверджує частку в компанії і дає право на дивіденди.',
    definition:
      'Цінний папір без установленого строку обігу, що засвідчує пайову участь у статутному фонді АТ.',
  },
  {
    term: 'Валовий внутрішній продукт (ВВП)',
    simple: 'Вартість усіх кінцевих товарів і послуг, вироблених у країні за рік.',
    definition:
      'Ринкова вартість усіх кінцевих товарів і послуг, вироблених резидентами на території країни протягом року.',
  },
  {
    term: 'Інфляція',
    simple: 'Знецінення грошей і стійке загальне зростання цін.',
    definition:
      'Процес переповнення каналів грошового обігу надлишковою масою грошей, що веде до їх знецінення та зростання цін.',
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
      'Тип ринкової структури, коли декілька великих фірм контролюють виробництво та збут основної маси продукції.',
  },
];

const GUIDE_SITUATIONS = [
  {
    id: 'sit-1',
    title: 'На ринку зросла ціна на борошно та електроенергію — що з ціною і кількістю хліба?',
    description: 'У пекарні зросли витрати на сировину та енергоносії. Визнач, яка крива зсувається і куди.',
    solution:
      'Зростання витрат виробництва зменшує пропозицію (крива S зсувається вліво). За незмінного попиту рівноважна ціна зростає (P ↑), а кількість зменшується (Q ↓).',
  },
  {
    id: 'sit-2',
    title: 'Фірма продає товар із нееластичним попитом і піднімає ціну на 15%. Як зміниться виручка?',
    description: 'Покупці слабо реагують на зміну ціни (|Ed| < 1). Оціни вплив на загальну виручку.',
    solution:
      'За нееластичного попиту падіння кількості продажів менше за зростання ціни, тому загальна виручка фірми (TR = P × Q) зросте.',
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

  const [screen, setScreen] = useState('home');
  const [prepTab, setPrepTab] = useState('menu');
  const [simpleMode, setSimpleMode] = useState(false);

  const [progress, setProgress] = useState(buildDefaultProgress);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);

  const [activeQ, setActiveQ] = useState(null);
  const [fullScreenStep, setFullScreenStep] = useState(1);
  const [swipeCheckText, setSwipeCheckText] = useState('');
  const [swipeCheckResult, setSwipeCheckResult] = useState(null);
  const fullScreenTouchStartX = useRef(null);

  const [editNickname, setEditNickname] = useState('');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('av-lavender');
  const [customAvatarDataUrl, setCustomAvatarDataUrl] = useState('');
  const [profileMessage, setProfileMessage] = useState('');

  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [selectedMcqOption, setSelectedMcqOption] = useState(null);
  const [showQuizModel, setShowQuizModel] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [cardSide, setCardSide] = useState('front');

  const [matchRoundPairs, setMatchRoundPairs] = useState({ terms: [], meanings: [] });
  const [selectedMatchTerm, setSelectedMatchTerm] = useState(null);
  const [selectedMatchMeaning, setSelectedMatchMeaning] = useState(null);
  const [matchedPairIds, setMatchedPairIds] = useState([]);
  const [wrongPairFlash, setWrongPairFlash] = useState(null);
  const [matchStatusText, setMatchStatusText] = useState('');

  const [examQuestions, setExamQuestions] = useState([]);
  const [examIndex, setExamIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState({});
  const [examFinished, setExamFinished] = useState(false);

  const [openSituationId, setOpenSituationId] = useState(null);
  const [revealedSituations, setRevealedSituations] = useState({});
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
          definition: t.definition || t.meaning || fallback?.definition || 'Визначення за підручником.',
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

  useEffect(() => {
    const rawSaved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!rawSaved) return;
    try {
      const parsed = JSON.parse(rawSaved);
      if (parsed && parsed.username) {
        setProgress({
          learnedIds: Array.isArray(parsed.learned_ids) ? parsed.learned_ids : [],
          masteredIds: Array.isArray(parsed.mastered_ids) ? parsed.mastered_ids : [],
          exploredSimpleIds: Array.isArray(parsed.explored_simple_ids) ? parsed.explored_simple_ids : [],
          checkedIds: Array.isArray(parsed.checked_ids) ? parsed.checked_ids : [],
          gameScore: typeof parsed.game_score === 'number' ? parsed.game_score : 0,
          notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
        });
        setUser(parsed);
        syncProfileFields(parsed);
      }
    } catch (e) {
      console.error('Error parsing saved session:', e);
    }
  }, []);

  const setupMatchGame = () => {
    const sourceTerms = safeTerms.filter((t) => t.term && t.simple);
    const pool = [...sourceTerms].sort(() => Math.random() - 0.5).slice(0, 4);
    const pairs = pool.map((item, idx) => ({
      id: `match-${idx}-${item.term}`,
      term: item.term,
      simple: item.simple,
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
        persistProgress({ ...progress, gameScore: (progress.gameScore || 0) + 10 });
        setMatchStatusText(
          nextMatched.length === matchRoundPairs.terms.length
            ? 'Чудово! Усі пари з’єднано! Натисни «Новий раунд».'
            : 'Правильна пара! +10 балів.'
        );
      } else {
        setWrongPairFlash({ term: nextTerm, meaning: nextMeaning });
        setMatchStatusText('Не збігається — спробуй ще раз.');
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
        const { data: existing } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', cleanUsername)
          .maybeSingle();
        if (existing) {
          setAuthError('Користувач з таким логіном уже існує.');
          setLoadingAuth(false);
          return;
        }
        const { data: created, error: insertErr } = await supabase
          .from('profiles')
          .insert([{ username: cleanUsername, password: cleanPassword, learned_ids: [], mastered_ids: [], notes: {} }])
          .select()
          .single();
        if (insertErr) throw insertErr;
        const sessionUser = { ...created, learned_ids: [], mastered_ids: [], explored_simple_ids: [], checked_ids: [], game_score: 0, notes: {} };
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
      if (user?.password && !user.localOnly && currentPasswordInput.trim() && currentPasswordInput.trim() !== user.password) {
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
        const payload = { username: trimmedNick };
        if (newPasswordInput.trim()) payload.password = nextPassword;
        await supabase.from('profiles').update(payload).eq('id', user.id);
      } catch (err) {
        console.error(err);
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
        setProfileMessage('Аватарку завантажено. Натисни «Зберегти зміни профілю».');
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
        persistProgress({ ...progress, exploredSimpleIds: [...progress.exploredSimpleIds, activeQ.id] });
      }
    } else if (fullScreenStep === 2) {
      setFullScreenStep(1);
    }
  };

  const handleActivateSwipeCheck = () => {
    if (!activeQ) return;
    setFullScreenStep(3);
    if (!progress.exploredSimpleIds.includes(activeQ.id)) {
      persistProgress({ ...progress, exploredSimpleIds: [...progress.exploredSimpleIds, activeQ.id] });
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
        : 'Сенс частково схоплено — додай ще 1–2 ключові слова з визначення.',
    });

    const nextChecked = passed && !progress.checkedIds.includes(activeQ.id) ? [...progress.checkedIds, activeQ.id] : progress.checkedIds;
    const nextLearned = passed && !progress.learnedIds.includes(activeQ.id) ? [...progress.learnedIds, activeQ.id] : progress.learnedIds;

    persistProgress({
      ...progress,
      checkedIds: nextChecked,
      learnedIds: nextLearned,
      gameScore: passed ? (progress.gameScore || 0) + 15 : progress.gameScore || 0,
      notes: { ...progress.notes, [activeQ.id]: swipeCheckText },
    });
  };

  const toggleLearned = async (qId) => {
    const exists = progress.learnedIds.includes(qId);
    const nextLearned = exists ? progress.learnedIds.filter((id) => id !== qId) : [...progress.learnedIds, qId];
    await persistProgress({ ...progress, learnedIds: nextLearned });
  };

  const startExam = () => {
    const pool = [...safeQuestions].sort(() => Math.random() - 0.5);
    setExamQuestions(pool.slice(0, Math.min(10, pool.length)));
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
    const options = [correctSimple, ...distractors].sort((a, b) => a.localeCompare(b, 'uk'));
    return { correctSimple, options };
  }, [safeQuestions, quizIndex]);

  const handleSelectMcqOption = (opt) => {
    if (!quizMcqData || selectedMcqOption !== null) return;
    setSelectedMcqOption(opt);
    const currentQ = safeQuestions[quizIndex];
    if (opt === quizMcqData.correctSimple) {
      const nextLearned = currentQ && !progress.learnedIds.includes(currentQ.id) ? [...progress.learnedIds, currentQ.id] : progress.learnedIds;
      persistProgress({ ...progress, learnedIds: nextLearned, gameScore: (progress.gameScore || 0) + 10 });
    }
  };

  const handleCheckQuizAnswer = () => {
    const currentQ = safeQuestions[quizIndex];
    if (!currentQ) return;
    const score = checkSimilarity(quizAnswer, `${currentQ.keyPoint || ''} ${currentQ.simple || ''} ${currentQ.textbook || ''}`);
    setQuizFeedback(score);
    if (score >= 50 && !progress.learnedIds.includes(currentQ.id)) {
      persistProgress({ ...progress, learnedIds: [...progress.learnedIds, currentQ.id] });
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
    const qStr = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      String(q.title || '').toLowerCase().includes(qStr) ||
      String(q.textbook || '').toLowerCase().includes(qStr) ||
      String(q.simple || '').toLowerCase().includes(qStr) ||
      String(q.id || '').toLowerCase().includes(qStr);
    const matchesLearned = !onlyUnlearned || !progress.learnedIds.includes(q.id);
    return matchesSearch && matchesLearned;
  });

  const filteredTerms = safeTerms.filter((t) => {
    if (!termQuery.trim()) return true;
    const q = termQuery.toLowerCase();
    return (
      String(t.term || '').toLowerCase().includes(q) ||
      String(t.simple || '').toLowerCase().includes(q) ||
      String(t.definition || '').toLowerCase().includes(q)
    );
  });

  const activeAvatarPreset = AVATAR_PRESETS.find((a) => a.id === (user?.avatar_id || selectedAvatarId)) || AVATAR_PRESETS[0];

  const renderAvatarBadge = (sizeClass = 'w-10 h-10 text-lg') => {
    const avatarUrl = user?.custom_avatar || customAvatarDataUrl;
    return (
      <div className={`${sizeClass} rounded-2xl ${activeAvatarPreset.bg} flex items-center justify-center font-bold overflow-hidden border border-slate-200 shrink-0`}>
        {avatarUrl ? <img src={avatarUrl} alt="Аватар" className="w-full h-full object-cover" /> : <span>{activeAvatarPreset.emoji}</span>}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
                Економічний тренажер
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                {authMode === 'login' ? 'Вхід до кабінету' : 'Реєстрація'}
              </h1>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>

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
                placeholder="student_01"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingAuth}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 text-sm cursor-pointer"
            >
              {loadingAuth ? 'Зачекайте...' : authMode === 'login' ? 'Увійти' : 'Створити акаунт'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">{authMode === 'login' ? 'Немає акаунту?' : 'Вже є акаунт?'}</span>
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthError('');
              }}
              className="font-semibold text-indigo-600 cursor-pointer"
            >
              {authMode === 'login' ? 'Зареєструватися' : 'Увійти'}
            </button>
          </div>
        </div>
      </div>
    );
  }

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
    <div ref={mainContainerRef} className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex flex-col">
      {activeQ && (
        <div
          onTouchStart={(e) => {
            fullScreenTouchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (fullScreenTouchStartX.current === null) return;
            const deltaX = e.changedTouches[0].clientX - fullScreenTouchStartX.current;
            fullScreenTouchStartX.current = null;
            if (deltaX > 60) handleActivateSwipeCheck();
          }}
          className="fixed inset-0 z-50 bg-gradient-to-br from-[#F7F5FF] via-[#FFF9FC] to-[#EEFBF5] overflow-y-auto p-4 sm:p-8"
        >
          <div className="max-w-4xl w-full mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveQ(null);
                  setSwipeCheckResult(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 text-sm font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Закрити</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold">
                <span className={`px-3 py-1.5 rounded-full ${fullScreenStep === 1 ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-800'}`}>
                  1. Визначення
                </span>
                <span className={`px-3 py-1.5 rounded-full ${fullScreenStep === 2 ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                  2. Простими словами
                </span>
                <span className={`px-3 py-1.5 rounded-full ${fullScreenStep === 3 ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-800'}`}>
                  3. Перевірка (свайп →)
                </span>
              </div>
            </div>

            <div
              onClick={handleFullScreenTap}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-md cursor-pointer select-none space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3.5 py-1 rounded-full">
                  Питання #{activeQ.id}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {fullScreenStep === 1 ? 'Натисни ще раз → простими словами' : 'Натисни → визначення'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{activeQ.title}</h1>

              {fullScreenStep === 1 && (
                <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-6 space-y-2">
                  <div className="text-xs font-extrabold uppercase text-indigo-700">Визначення (за підручником)</div>
                  <p className="text-base sm:text-lg text-slate-900 whitespace-pre-line">
                    {activeQ.textbook || activeQ.keyPoint}
                  </p>
                </div>
              )}

              {fullScreenStep === 2 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-6 space-y-2">
                    <div className="text-xs font-extrabold uppercase text-emerald-800">Простими словами</div>
                    <p className="text-base sm:text-xl font-semibold text-emerald-950 whitespace-pre-line">
                      {getSimpleExplanation(activeQ)}
                    </p>
                  </div>
                  {activeQ.keyPoint && (
                    <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-5 space-y-1">
                      <div className="text-xs font-extrabold uppercase text-amber-800">Найголовніше</div>
                      <p className="text-sm sm:text-base text-amber-950">{activeQ.keyPoint}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-rose-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-800">
                  <CheckSquare className="w-5 h-5 text-rose-600" />
                  <span>Свайпни вправо або натисни, щоб перевірити, як ти запам’ятав(-ла)</span>
                </div>
                {fullScreenStep !== 3 && (
                  <button
                    type="button"
                    onClick={handleActivateSwipeCheck}
                    className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 cursor-pointer"
                  >
                    Відкрити поле перевірки →
                  </button>
                )}
              </div>

              {fullScreenStep === 3 && (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={swipeCheckText}
                    onChange={(e) => setSwipeCheckText(e.target.value)}
                    placeholder="Напиши своїми словами, як ти запам’ятав(-ла) це питання..."
                    className="w-full rounded-2xl border border-rose-200 bg-rose-50/30 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleCheckSwipeExplanation}
                      className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
                    >
                      Перевірити розуміння
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLearned(activeQ.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                        progress.learnedIds.includes(activeQ.id) ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{progress.learnedIds.includes(activeQ.id) ? 'Вивчено' : 'Позначити вивченим'}</span>
                    </button>
                  </div>

                  {swipeCheckResult && (
                    <div className={`rounded-2xl border p-4 text-sm ${swipeCheckResult.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-amber-50 border-amber-200 text-amber-950'}`}>
                      <div className="font-bold">Збіг: {swipeCheckResult.score}%</div>
                      <p>{swipeCheckResult.verdict}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {screen !== 'home' ? (
              <button
                type="button"
                onClick={() => (screen === 'prep' && prepTab !== 'menu' ? setPrepTab('menu') : setScreen('home'))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-sm font-medium cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Назад</span>
              </button>
            ) : (
              <button type="button" onClick={() => setScreen('profile')} className="cursor-pointer shrink-0">
                {renderAvatarBadge('w-10 h-10 text-lg')}
              </button>
            )}

            <div className="truncate">
              <div className="text-sm sm:text-base font-bold text-slate-900 truncate">Економіка — Підготовка до іспиту</div>
              <div className="text-xs text-slate-500 truncate">
                <button type="button" onClick={() => setScreen('profile')} className="font-semibold text-slate-700 hover:text-indigo-600 cursor-pointer">
                  {user.username}
                </button>{' '}
                • <span className="font-semibold text-indigo-600">Прогрес {progressPercent}% ({learnedCount}/{totalCount})</span> •{' '}
                <span className="font-semibold text-emerald-700">{progress.gameScore || 0} балів</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 px-3 py-2 text-xs sm:text-sm font-medium cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Профіль</span>
            </button>

            <button
              type="button"
              onClick={() => setSimpleMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium border cursor-pointer ${
                simpleMode ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden md:inline">{simpleMode ? 'Спрощений: УВІМК' : 'Спрощений'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 px-3 py-2 text-xs sm:text-sm font-medium cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Вийти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {screen === 'home' && (
          <div className="space-y-8">
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    {totalCount} питань • {safeTerms.length} термінів
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Готуємося до іспиту через ігри та покрокові картки
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base">
                    Відповіді приховані до натискання: 1-й клік — визначення, 2-й клік — простими словами, свайп вправо — самоперевірка.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 min-w-[260px] space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                    <span>Як рахується прогрес</span>
                    <span className="text-indigo-600">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full transition-all"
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

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => {
                  setPrepTab('menu');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-indigo-300 rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Питання (повний екран)</h3>
                  <p className="text-sm text-slate-600">Визначення → простими словами → свайп на перевірку.</p>
                </div>
                <span className="text-sm font-semibold text-indigo-600">Відкрити питання →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('match');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-emerald-300 rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <Gamepad2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Гра: поєднай пари</h3>
                  <p className="text-sm text-slate-600">З’єднуй термін із поясненням простими словами.</p>
                </div>
                <span className="text-sm font-semibold text-emerald-600">Грати в пари →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('quiz');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-amber-300 rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Квіз та тренажер</h3>
                  <p className="text-sm text-slate-600">Вибір пояснення простими словами або перевірка тексту.</p>
                </div>
                <span className="text-sm font-semibold text-amber-600">Пройти квіз →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrepTab('flashcards');
                  setScreen('prep');
                }}
                className="text-left bg-white hover:border-purple-300 rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Картки пам’яті</h3>
                  <p className="text-sm text-slate-600">Питання → визначення → простими словами.</p>
                </div>
                <span className="text-sm font-semibold text-purple-600">Відкрити картки →</span>
              </button>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Словник термінів ({safeTerms.length})</h3>
                  <p className="text-sm text-slate-600 mt-1">Простими словами + точне визначення.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setScreen('terms')}
                  className="rounded-xl bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 cursor-pointer w-fit"
                >
                  Відкрити словник
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Шпаргалка та ситуації</h3>
                  <p className="text-sm text-slate-600 mt-1">Швидке повторення та практичні кейси.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen('cheat')}
                    className="rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 cursor-pointer"
                  >
                    Шпаргалка
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('situations')}
                    className="rounded-xl bg-amber-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 cursor-pointer"
                  >
                    Ситуації
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Симуляція іспиту</h3>
                  <p className="text-sm text-slate-600 mt-1">10 випадкових питань із самоперевіркою.</p>
                </div>
                <button
                  type="button"
                  onClick={startExam}
                  className="rounded-xl bg-purple-600 text-white text-sm font-semibold px-4 py-2.5 cursor-pointer w-fit"
                >
                  Почати іспит
                </button>
              </div>
            </section>
          </div>
        )}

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
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPrepTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer ${
                      prepTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {prepTab === 'menu' && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Пошук за номером або назвою питання..."
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer px-2">
                    <input
                      type="checkbox"
                      checked={onlyUnlearned}
                      onChange={(e) => setOnlyUnlearned(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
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
                        className="bg-white hover:border-indigo-300 rounded-2xl border border-slate-200 p-5 transition cursor-pointer flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                              Питання #{q.id ?? idx + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {isChecked && <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">Перевірено</span>}
                              {isLearned && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">Вивчено</span>}
                            </div>
                          </div>
                          <h3 className="text-base font-bold text-slate-900">{q.title}</h3>
                        </div>
                        <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 pt-1 border-t border-slate-100">
                          <span>Відповідь прихована — натисни</span>
                          <span>На весь екран →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {prepTab === 'match' && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">Гра на поєднання: термін і простими словами</h2>
                    <p className="text-sm text-slate-600">{matchStatusText}</p>
                  </div>
                  <button
                    type="button"
                    onClick={setupMatchGame}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Новий раунд</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2.5">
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
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-bold cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80'
                              : isWrong
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : isSelected
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                              : 'bg-slate-50 border-slate-200 text-slate-900'
                          }`}
                        >
                          {item.term}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {matchRoundPairs.meanings.map((item) => {
                      const isDone = matchedPairIds.includes(item.id);
                      const isSelected = selectedMatchMeaning === item.id;
                      const isWrong = wrongPairFlash?.meaning === item.id;
                      return (
                        <button
                          key={`m-${item.id}`}
                          type="button"
                          disabled={isDone}
                          onClick={() => handleSelectMatchItem('meaning', item.id)}
                          className={`w-full text-left p-4 rounded-2xl border text-sm font-medium cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 opacity-80'
                              : isWrong
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : isSelected
                              ? 'bg-amber-50 border-amber-500 text-amber-950'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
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

            {prepTab === 'quiz' && safeQuestions.length > 0 && quizMcqData && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Квіз {quizIndex + 1} з {safeQuestions.length}</span>
                  <span>Бали: {progress.gameScore || 0}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Обери пояснення простими словами для: «{safeQuestions[quizIndex].title}»
                </h2>
                <div className="grid grid-cols-1 gap-2.5">
                  {quizMcqData.options.map((opt, i) => {
                    const isPicked = selectedMcqOption === opt;
                    const isRight = opt === quizMcqData.correctSimple;
                    let cls = 'bg-slate-50 hover:bg-indigo-50/60 border-slate-200 text-slate-800';
                    if (selectedMcqOption !== null) {
                      if (isRight) cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                      else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectMcqOption(opt)}
                        className={`w-full text-left p-4 rounded-2xl border text-sm cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <textarea
                    rows={3}
                    value={quizAnswer}
                    onChange={(e) => setQuizAnswer(e.target.value)}
                    placeholder="Або напиши своїми словами..."
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={handleCheckQuizAnswer} className="rounded-xl bg-indigo-600 text-white text-sm font-semibold px-4 py-2 cursor-pointer">
                      Перевірити текст
                    </button>
                    <button type="button" onClick={() => setShowQuizModel((v) => !v)} className="rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold px-4 py-2 cursor-pointer">
                      {showQuizModel ? 'Сховати визначення' : 'Показати визначення'}
                    </button>
                    <button type="button" onClick={nextQuizQuestion} className="ml-auto rounded-xl bg-slate-900 text-white text-sm font-semibold px-4 py-2 cursor-pointer">
                      Наступне →
                    </button>
                  </div>
                  {quizFeedback !== null && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm">Збіг: <strong>{quizFeedback}%</strong></div>
                  )}
                  {showQuizModel && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm whitespace-pre-line">
                      {safeQuestions[quizIndex].textbook || safeQuestions[quizIndex].keyPoint}
                    </div>
                  )}
                </div>
              </div>
            )}

            {prepTab === 'flashcards' && safeQuestions.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="text-xs font-semibold text-slate-500">Картка {cardIndex + 1} з {safeQuestions.length}</div>
                <div
                  onClick={() => setCardSide((s) => (s === 'front' ? 'textbook' : s === 'textbook' ? 'simple' : 'front'))}
                  className="min-h-[220px] rounded-2xl bg-slate-50 border border-slate-200 p-6 flex flex-col justify-center cursor-pointer"
                >
                  {cardSide === 'front' && <h3 className="text-xl font-bold text-slate-900">{safeQuestions[cardIndex].title}</h3>}
                  {cardSide === 'textbook' && <p className="text-base text-slate-900 whitespace-pre-line">{safeQuestions[cardIndex].textbook || safeQuestions[cardIndex].keyPoint}</p>}
                  {cardSide === 'simple' && <p className="text-lg font-semibold text-emerald-950 whitespace-pre-line">{getSimpleExplanation(safeQuestions[cardIndex])}</p>}
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setCardSide('front');
                      setCardIndex((prev) => (prev - 1 + safeQuestions.length) % safeQuestions.length);
                    }}
                    className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold cursor-pointer"
                  >
                    ← Попередня
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardSide('front');
                      setCardIndex((prev) => (prev + 1) % safeQuestions.length);
                    }}
                    className="rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold cursor-pointer"
                  >
                    Наступна →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === 'terms' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-xl font-extrabold text-slate-900">Словник термінів ({safeTerms.length})</h2>
              <input
                type="text"
                value={termQuery}
                onChange={(e) => setTermQuery(e.target.value)}
                placeholder="Знайти термін..."
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm w-full sm:w-72"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTerms.map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h3 className="text-base font-extrabold text-slate-900">{item.term}</h3>
                  <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3 text-sm text-emerald-950">
                    <span className="font-bold">Простими словами: </span>
                    <span>{item.simple}</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm text-slate-700">
                    <span className="font-bold text-slate-900">Визначення: </span>
                    <span>{item.definition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === 'profile' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              {renderAvatarBadge('w-16 h-16 text-3xl')}
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{user.username}</h2>
                <p className="text-sm text-slate-500">Прогрес: {progressPercent}% • Бали: {progress.gameScore || 0}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-800">Оберіть аватарку</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setCustomAvatarDataUrl('');
                      setSelectedAvatarId(av.id);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-sm font-semibold cursor-pointer ${
                      !customAvatarDataUrl && selectedAvatarId === av.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <span className="text-xl">{av.emoji}</span>
                    <span>{av.label}</span>
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold px-4 py-2.5 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Завантажити своє фото</span>
                <input type="file" accept="image/*" onChange={handleCustomAvatarUpload} className="hidden" />
              </label>
            </div>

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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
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
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Новий пароль</label>
                  <input
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-indigo-600 text-white text-sm font-semibold px-5 py-2.5 cursor-pointer">
                Зберегти зміни профілю
              </button>
              {profileMessage && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-900">
                  {profileMessage}
                </div>
              )}
            </form>
          </div>
        )}

        {screen === 'cheat' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h2 className="text-xl font-extrabold text-slate-900">Шпаргалка до іспиту ({totalCount})</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Фільтр шпаргалки..."
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm w-full sm:w-72"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredQuestions.map((q, idx) => {
                const isRevealed = Boolean(revealedAnswers[q.id ?? idx]);
                return (
                  <div key={q.id ?? idx} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">{q.id ?? idx + 1}. {q.title}</h3>
                      <button
                        type="button"
                        onClick={() => setRevealedAnswers((prev) => ({ ...prev, [q.id ?? idx]: !prev[q.id ?? idx] }))}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                      >
                        {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-sm font-medium text-emerald-950 bg-emerald-50/80 border border-emerald-100 rounded-xl p-3">
                      <span className="font-bold">Простими словами: </span>
                      <span>{getSimpleExplanation(q)}</span>
                    </p>
                    {isRevealed && q.textbook && (
                      <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                        <span className="font-bold text-slate-900">Визначення: </span>
                        <span>{q.textbook}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {screen === 'situations' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-extrabold text-slate-900">Практичні ситуації ({safeSituations.length})</h2>
            </div>
            {safeSituations.map((sit, idx) => {
              const id = sit.id ?? idx;
              const isOpen = openSituationId === id;
              const isSolutionShown = Boolean(revealedSituations[id]);
              return (
                <div key={id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenSituationId(isOpen ? null : id)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      Кейс #{idx + 1}: {sit.title || sit.question}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                      {sit.description && <p className="text-sm text-slate-700">{sit.description}</p>}
                      <button
                        type="button"
                        onClick={() => setRevealedSituations((prev) => ({ ...prev, [id]: !prev[id] }))}
                        className="rounded-xl bg-amber-600 text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                      >
                        {isSolutionShown ? 'Сховати пояснення' : 'Показати пояснення'}
                      </button>
                      {isSolutionShown && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-slate-800">
                          {sit.solution || sit.answer}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {screen === 'exam' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            {!examFinished && examQuestions[examIndex] ? (
              <>
                <div className="text-xs font-semibold text-slate-500">
                  Питання {examIndex + 1} з {examQuestions.length}
                </div>
                <h2 className="text-xl font-bold text-slate-900">{examQuestions[examIndex].title}</h2>
                <textarea
                  rows={5}
                  value={examAnswers[examIndex] || ''}
                  onChange={(e) => setExamAnswers((prev) => ({ ...prev, [examIndex]: e.target.value }))}
                  placeholder="Напишіть відповідь..."
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm"
                />
                <div className="flex justify-between">
                  <button
                    type="button"
                    disabled={examIndex === 0}
                    onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                    className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold cursor-pointer"
                  >
                    ← Назад
                  </button>
                  {examIndex < examQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setExamIndex((i) => i + 1)}
                      className="rounded-xl bg-purple-600 text-white px-5 py-2 text-sm font-semibold cursor-pointer"
                    >
                      Далі →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setExamFinished(true)}
                      className="rounded-xl bg-emerald-600 text-white px-5 py-2 text-sm font-semibold cursor-pointer"
                    >
                      Завершити іспит
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-extrabold text-slate-900">Результати іспиту</h2>
                  <button
                    type="button"
                    onClick={startExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-purple-600 text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Пройти ще раз</span>
                  </button>
                </div>
                <div className="space-y-4">
                  {examQuestions.map((q, idx) => {
                    const userAns = examAnswers[idx] || '';
                    const score = checkSimilarity(userAns, `${q.keyPoint || ''} ${q.textbook || ''}`);
                    return (
                      <div key={idx} className="rounded-2xl border border-slate-200 p-5 space-y-2">
                        <div className="flex justify-between font-bold text-sm">
                          <span>{idx + 1}. {q.title}</span>
                          <span>Збіг: {score}%</span>
                        </div>
                        <div className="text-sm bg-slate-50 rounded-xl p-3">{userAns.trim() || 'Не введено'}</div>
                        <div className="text-sm bg-emerald-50 rounded-xl p-3">{q.keyPoint || q.textbook}</div>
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
// END_OF_APP_JSX
