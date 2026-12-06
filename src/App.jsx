import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';

const STORAGE_KEY = 'econ_user_v2';
const LEGACY_STORAGE_KEY = 'econ_user';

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
      (uw) => uw === tw || uw.startsWith(prefix) || tw.startsWith(uw.slice(0, Math.min(5, uw.length)))
    );
    if (found) matches += 1;
  }

  const denominator = Math.max(1, Math.ceil(targetWords.length * 0.55));
  return Math.min(100, Math.round((matches / denominator) * 100));
}

function buildDefaultProgress() {
  return {
    learnedIds: [],
    masteredIds: [],
    notes: {},
  };
}

const fullScreenShellStyle = {
  width: '100%',
  maxWidth: '100%',
  minHeight: '100dvh',
  margin: 0,
  borderRadius: 0,
  boxSizing: 'border-box',
  paddingLeft: 'clamp(14px, 3vw, 40px)',
  paddingRight: 'clamp(14px, 3vw, 40px)',
  paddingBottom: 36
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [screen, setScreen] = useState('home'); // 'home' | 'prep' | 'exam' | 'situations' | 'terms' | 'cheat'
  const [prepTab, setPrepTab] = useState('menu'); // 'menu' | 'study' | 'quiz' | 'flashcards'
  const [simpleMode, setSimpleMode] = useState(false);

  const [progress, setProgress] = useState(buildDefaultProgress);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [activeQ, setActiveQ] = useState(null);

  // Режим вивчення / шпаргалки
  const [revealedAnswers, setRevealedAnswers] = useState({});

  // Режим тесту (quiz)
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [showQuizModel, setShowQuizModel] = useState(false);

  // Картки (flashcards)
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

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

  const safeQuestions = Array.isArray(QUESTIONS) ? QUESTIONS : [];
  const safeTerms = Array.isArray(TERMS) ? TERMS : [];
  const safeSituations = Array.isArray(SITUATIONS) ? SITUATIONS : [];

  useEffect(() => {
    if (mainContainerRef.current) {
      mainContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen, prepTab, activeQ]);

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
          notes: data.notes && typeof data.notes === 'object' ? data.notes : {},
        };
        setUser(merged);
        setProgress({
          learnedIds: merged.learned_ids,
          masteredIds: merged.mastered_ids,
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
      setProgress({
        learnedIds: Array.isArray(fallbackUser.learned_ids) ? fallbackUser.learned_ids : [],
        masteredIds: Array.isArray(fallbackUser.mastered_ids) ? fallbackUser.mastered_ids : [],
        notes: fallbackUser.notes && typeof fallbackUser.notes === 'object' ? fallbackUser.notes : {},
      });
    }
    return fallbackUser;
  };

  useEffect(() => {
    const rawSaved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawSaved) {
      try {
        const parsed = JSON.parse(rawSaved);
        if (parsed && parsed.username) {
          setProgress({
            learnedIds: Array.isArray(parsed.learned_ids) ? parsed.learned_ids : [],
            masteredIds: Array.isArray(parsed.mastered_ids) ? parsed.mastered_ids : [],
            notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
          });
          setUser(parsed);
          if (parsed.id && !parsed.localOnly) {
            loadProfileById(parsed.id, parsed);
          }
        }
      } catch (e) {
        console.error('Error parsing saved session:', e);
      }
    }
  }, []);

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
          notes: {},
        };
        setUser(sessionUser);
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
          notes: found.notes && typeof found.notes === 'object' ? found.notes : {},
        };
        setUser(sessionUser);
        setProgress({
          learnedIds: sessionUser.learned_ids,
          masteredIds: sessionUser.mastered_ids,
          notes: sessionUser.notes,
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      }
    } catch (err) {
      console.error('Auth error:', err);
      const localUser = {
        id: `local_${cleanUsername.toLowerCase()}`,
        username: cleanUsername,
        localOnly: true,
        learned_ids: progress.learnedIds,
        mastered_ids: progress.masteredIds,
        notes: progress.notes,
      };
      setUser(localUser);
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

  const handleCheckQuizAnswer = () => {
    const currentQ = safeQuestions[quizIndex];
    if (!currentQ) return;
    const referenceText = `${currentQ.keyPoint || ''} ${currentQ.textbook || ''}`;
    const score = checkSimilarity(quizAnswer, referenceText);
    setQuizFeedback(score);

    if (score >= 55 && !progress.learnedIds.includes(currentQ.id)) {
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
    setShowQuizModel(false);
  };

  const filteredQuestions = safeQuestions.filter((q) => {
    const matchesSearch =
      !searchQuery.trim() ||
      String(q.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.textbook || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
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
      String(t.definition || t.meaning || '').toLowerCase().includes(q)
    );
  });

  if (!user) {
    return (
      <div className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200/80 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
                Економічний тренажер
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                {authMode === 'login' ? 'Вхід до кабінету' : 'Реєстрація'}
              </h1>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            Увійдіть, щоб зберігати прогрес вивчення ({safeQuestions.length} питань), нотатки та результати іспитів.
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

  const learnedCount = progress.learnedIds.length;
  const totalCount = safeQuestions.length;
  const progressPercent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

  return (
    <div
      ref={mainContainerRef}
      className="min-h-screen w-full bg-[#F4F6F9] text-[#1E293B] flex flex-col"
    >
      {/* Верхня панель навігації */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {screen !== 'home' ? (
              <button
                type="button"
                onClick={() => {
                  if (activeQ) {
                    setActiveQ(null);
                  } else if (screen === 'prep' && prepTab !== 'menu') {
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
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
            )}

            <div className="truncate">
              <div className="text-sm sm:text-base font-bold text-slate-900 truncate">
                Економіка — Підготовка до іспиту
              </div>
              <div className="text-xs text-slate-500 truncate">
                Користувач: <span className="font-medium text-slate-700">{user.username}</span> •{' '}
                <span className="font-semibold text-indigo-600">
                  {learnedCount} / {totalCount} питань ({progressPercent}%)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
              <span className="hidden sm:inline">
                {simpleMode ? 'Спрощений режим: УВІМК' : 'Спрощений режим'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Вийти</span>
            </button>
          </div>
        </div>
      </header>

      {/* Основний контент у повній ширині контейнера */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ГОЛОВНИЙ ЕКРАН */}
        {screen === 'home' && (
          <div className="space-y-8">
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="max-w-2xl">
                  <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
                    Повна база матеріалів • {totalCount} екзаменаційних питань
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                    Готуємося до іспиту без зайвого стресу
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base">
                    Обирайте потрібний розділ: вивчайте питання з ключовими тезами, відкривайте шпаргалку для швидкого повторення, тренуйте формулювання або проходьте симуляцію іспиту.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 min-w-[240px]">
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-700 mb-2">
                    <span>Загальний прогрес</span>
                    <span className="text-indigo-600">{progressPercent}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500">
                    Вивчено {learnedCount} із {totalCount} питань
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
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
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Підготовка та тренажер</h3>
                  <p className="text-sm text-slate-600">
                    Усі {totalCount} питань, інтерактивний тест із перевіркою ключових слів та картки.
                  </p>
                </div>
                <span className="text-sm font-semibold text-indigo-600">Відкрити розділ →</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('cheat')}
                className="text-left bg-white hover:border-emerald-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Шпаргалка до іспиту</h3>
                  <p className="text-sm text-slate-600">
                    Стислі формули та головні тези по всіх {totalCount} питаннях на одній сторінці.
                  </p>
                </div>
                <span className="text-sm font-semibold text-emerald-600">Відкрити шпаргалку →</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('situations')}
                className="text-left bg-white hover:border-amber-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Практичні ситуації</h3>
                  <p className="text-sm text-slate-600">
                    Розбір кейсів і задач ({safeSituations.length}) з покроковими поясненнями.
                  </p>
                </div>
                <span className="text-sm font-semibold text-amber-600">Переглянути кейси →</span>
              </button>

              <button
                type="button"
                onClick={startExam}
                className="text-left bg-white hover:border-purple-300 hover:shadow-md rounded-2xl border border-slate-200 p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">Симуляція іспиту</h3>
                  <p className="text-sm text-slate-600">
                    10 випадкових питань із самоперевіркою та оцінкою готовності.
                  </p>
                </div>
                <span className="text-sm font-semibold text-purple-600">Почати іспит →</span>
              </button>
            </section>

            {/* Швидкий доступ до термінів */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Словник економічних термінів ({safeTerms.length})
                </h3>
                <p className="text-sm text-slate-600">
                  Швидкий пошук визначень, понять і показників.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('terms')}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer shrink-0"
              >
                Відкрити словник
              </button>
            </section>
          </div>
        )}

        {/* РОЗДІЛ ПІДГОТОВКИ */}
        {screen === 'prep' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200">
              {[
                { id: 'menu', label: `Усі питання (${totalCount})`, icon: BookOpen },
                { id: 'quiz', label: 'Тренажер відповідей', icon: Gamepad2 },
                { id: 'flashcards', label: 'Картки', icon: Layers },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = prepTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPrepTab(tab.id);
                      setActiveQ(null);
                    }}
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

            {/* Список питань або деталі вибраного питання */}
            {prepTab === 'menu' && !activeQ && (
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
                    return (
                      <div
                        key={q.id ?? idx}
                        onClick={() => setActiveQ(q)}
                        className="bg-white hover:border-indigo-300 hover:shadow-sm rounded-2xl border border-slate-200 p-5 transition cursor-pointer flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                              Питання #{q.id ?? idx + 1}
                            </span>
                            {isLearned && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Вивчено
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-900 mb-1.5">{q.title}</h3>
                          {q.keyPoint && (
                            <p className="text-sm text-slate-600 line-clamp-2">{q.keyPoint}</p>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-indigo-600">
                          Відкрити повний розбір →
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

            {/* Детальний перегляд одного питання */}
            {prepTab === 'menu' && activeQ && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Питання #{activeQ.id}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                      {activeQ.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLearned(activeQ.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                      progress.learnedIds.includes(activeQ.id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {progress.learnedIds.includes(activeQ.id) ? 'Позначено як вивчене' : 'Позначити вивченим'}
                    </span>
                  </button>
                </div>

                {activeQ.keyPoint && (
                  <div className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1">
                      Найголовніше (ключова теза)
                    </div>
                    <p className="text-sm sm:text-base font-medium text-slate-900">
                      {activeQ.keyPoint}
                    </p>
                  </div>
                )}

                {!simpleMode && activeQ.textbook && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Пояснення / Конспект
                    </h3>
                    <div className="text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                      {activeQ.textbook}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <label className="block text-sm font-bold text-slate-800">
                    Власні нотатки до питання
                  </label>
                  <textarea
                    rows={3}
                    value={progress.notes?.[activeQ.id] || ''}
                    onChange={(e) => handleNoteChange(activeQ.id, e.target.value)}
                    placeholder="Запишіть формулу, приклад або власне пояснення..."
                    className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* ТРЕНАЖЕР ВІДПОВІДЕЙ (QUIZ) */}
            {prepTab === 'quiz' && safeQuestions.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Питання {quizIndex + 1} з {safeQuestions.length} (#{safeQuestions[quizIndex].id})
                  </span>
                  <span>Самоперевірка за ключовими поняттями</span>
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {safeQuestions[quizIndex].title}
                </h2>

                <textarea
                  rows={5}
                  value={quizAnswer}
                  onChange={(e) => setQuizAnswer(e.target.value)}
                  placeholder="Сформулюйте відповідь своїми словами..."
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCheckQuizAnswer}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    Перевірити відповідь
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuizModel((v) => !v)}
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    {showQuizModel ? 'Сховати еталон' : 'Показати еталон'}
                  </button>
                  <button
                    type="button"
                    onClick={nextQuizQuestion}
                    className="ml-auto rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    Наступне питання →
                  </button>
                </div>

                {quizFeedback !== null && (
                  <div
                    className={`rounded-xl border p-4 text-sm ${
                      quizFeedback >= 55
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    Збіг за ключовими поняттями: <strong>{quizFeedback}%</strong>.{' '}
                    {quizFeedback >= 55
                      ? 'Чудово! Основні тези враховано.'
                      : 'Варто доповнити відповідь ключовими термінами з еталону.'}
                  </div>
                )}

                {showQuizModel && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Еталонна відповідь
                    </div>
                    {safeQuestions[quizIndex].keyPoint && (
                      <p className="text-sm font-semibold text-slate-900">
                        {safeQuestions[quizIndex].keyPoint}
                      </p>
                    )}
                    {safeQuestions[quizIndex].textbook && (
                      <p className="text-sm text-slate-700 whitespace-pre-line">
                        {safeQuestions[quizIndex].textbook}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* КАРТКИ (FLASHCARDS) */}
            {prepTab === 'flashcards' && safeQuestions.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    Картка {cardIndex + 1} з {safeQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardFlipped((f) => !f)}
                    className="text-indigo-600 font-semibold cursor-pointer"
                  >
                    {cardFlipped ? 'Показати питання' : 'Перевернути картку'}
                  </button>
                </div>

                <div
                  onClick={() => setCardFlipped((f) => !f)}
                  className="min-h-[220px] rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-6 sm:p-8 flex flex-col justify-center cursor-pointer transition"
                >
                  {!cardFlipped ? (
                    <>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
                        Питання #{safeQuestions[cardIndex].id}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                        {safeQuestions[cardIndex].title}
                      </h3>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Ключова відповідь
                      </span>
                      <p className="text-base sm:text-lg font-semibold text-slate-900">
                        {safeQuestions[cardIndex].keyPoint || safeQuestions[cardIndex].textbook}
                      </p>
                      {!simpleMode &&
                        safeQuestions[cardIndex].keyPoint &&
                        safeQuestions[cardIndex].textbook && (
                          <p className="text-sm text-slate-600 whitespace-pre-line">
                            {safeQuestions[cardIndex].textbook}
                          </p>
                        )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIndex((prev) => (prev - 1 + safeQuestions.length) % safeQuestions.length);
                    }}
                    className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
                  >
                    ← Попередня
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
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

        {/* ШПАРГАЛКА ДО ІСПИТУ */}
        {screen === 'cheat' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Шпаргалка до іспиту ({totalCount} питань)
                </h2>
                <p className="text-sm text-slate-600">
                  Стислі тези для швидкого повторення перед іспитом.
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

                    <p className="text-sm font-medium text-emerald-900 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                      {q.keyPoint || q.textbook}
                    </p>

                    {isRevealed && q.textbook && q.keyPoint && (
                      <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-line pt-1">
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
                        <p className="text-sm text-slate-700 whitespace-pre-line">{sit.description}</p>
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

        {/* СЛОВНИК ТЕРМІНІВ */}
        {screen === 'terms' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Словник термінів ({safeTerms.length})
                </h2>
                <p className="text-sm text-slate-600">
                  Швидкий пошук визначень за ключовим словом.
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
                  key={item.id ?? idx}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1.5"
                >
                  <h3 className="text-base font-bold text-slate-900">{item.term}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.definition || item.meaning}
                  </p>
                </div>
              ))}
            </div>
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
