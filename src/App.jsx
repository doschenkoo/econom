import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { QUESTIONS, TERMS, SITUATIONS } from './data/examData';
import {
  BookOpen, GraduationCap, Search, ArrowLeft, LogOut,
  Sparkles, Brain, Gamepad2, Layers, CheckCircle2, RotateCcw, ChevronDown
} from 'lucide-react';

function checkSimilarity(userText, targetText) {
  const clean = (str) =>
    str.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»—]/g, '').split(/\s+/).filter(w => w.length > 3);
  const targetWords = clean(targetText);
  const userWords = clean(userText);
  if (!userWords.length) return 0;
  const matches = targetWords.filter(w => userWords.some(uw => uw.includes(w.slice(0, 5))));
  return Math.min(100, Math.round((matches.length / Math.max(1, targetWords.length * 0.45)) * 100));
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [screen, setScreen] = useState('home');
  const [prepTab, setPrepTab] = useState('menu');

  useEffect(() => {
    const saved = localStorage.getItem('econ_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      refreshUser(parsed.id);
    }
  }, []);

  const refreshUser = async (id) => {
    const { data } = await supabase.from('app_users').select('*').eq('id', id).single();
    if (data) {
      setUser(data);
      localStorage.setItem('econ_user', JSON.stringify(data));
    }
  };

  const updateProgress = async (newProgress) => {
    if (!user) return;
    const merged = { ...user.progress, ...newProgress };
    setUser({ ...user, progress: merged });
    localStorage.setItem('econ_user', JSON.stringify({ ...user, progress: merged }));
    await supabase.from('app_users').update({ progress: merged }).eq('id', user.id);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!username.trim() || !password.trim()) return setAuthError('Введи логін та пароль');
    setLoading(true);

    if (authMode === 'register') {
      const { data: existing, error: checkError } = await supabase
        .from('app_users')
        .select('id')
        .eq('username', username.trim())
        .maybeSingle();

      if (checkError) {
        setLoading(false);
        return setAuthError(`Помилка перевірки: ${checkError.message}`);
      }
      if (existing) {
        setLoading(false);
        return setAuthError('Такий логін вже зайнятий');
      }

      const { data, error } = await supabase
        .from('app_users')
        .insert([{ username: username.trim(), password: password.trim() }])
        .select()
        .single();

      if (error) {
        setAuthError(`Помилка реєстрації: ${error.message}`);
      } else {
        setUser(data);
        localStorage.setItem('econ_user', JSON.stringify(data));
      }
    } else {
      const { data } = await supabase
        .from('app_users')
        .select('*')
        .eq('username', username.trim())
        .eq('password', password.trim())
        .single();
      if (!data) setAuthError('Невірний логін або пароль');
      else {
        setUser(data);
        localStorage.setItem('econ_user', JSON.stringify(data));
      }
    }
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('econ_user');
    setUser(null);
    setScreen('home');
  };

  if (!user) {
    return (
      <div className="app-shell">
        <div className="auth-screen">
          <div className="auth-hero">
            <div className="auth-mascot">🎓</div>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>EconPrep</h1>
            <p style={{ opacity: 0.9, marginTop: 6, fontSize: 15 }}>
              Економічна теорія та Історія економічної думки
            </p>
          </div>

          <form className="auth-card" onSubmit={handleAuth}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                style={{
                  flex: 1, padding: 10, borderRadius: 14, border: 'none', fontWeight: 700,
                  background: authMode === 'login' ? 'var(--lavender-light)' : 'transparent',
                  color: authMode === 'login' ? 'var(--dark)' : 'var(--gray)'
                }}
              >
                Вхід
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                style={{
                  flex: 1, padding: 10, borderRadius: 14, border: 'none', fontWeight: 700,
                  background: authMode === 'register' ? 'var(--lavender-light)' : 'transparent',
                  color: authMode === 'register' ? 'var(--dark)' : 'var(--gray)'
                }}
              >
                Реєстрація
              </button>
            </div>

            <input
              className="input-field"
              placeholder="Твій логін"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              className="input-field"
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {authError && <p style={{ color: '#E03131', fontSize: 13, marginBottom: 10 }}>{authError}</p>}

            <button className="btn-primary" disabled={loading}>
              {loading ? 'Завантаження...' : authMode === 'login' ? 'Увійти' : 'Зареєструватися'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="header">
        <div>
          <p style={{ fontSize: 13, color: 'var(--gray)' }}>Привіт 👋</p>
          <h2 style={{ fontSize: 22, fontWeight: 800 }}>{user.username}</h2>
        </div>
        <button
          onClick={logout}
          style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 14, padding: 10, cursor: 'pointer' }}
        >
          <LogOut size={18} />
        </button>
      </div>

      <div style={{ margin: '0 20px 20px', background: 'white', borderRadius: 24, padding: 18, border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
          <span>Прогрес</span>
          <span style={{ color: 'var(--lavender)' }}>
            {user.progress?.learnedQuestions?.length || 0} / {QUESTIONS.length} питань
          </span>
        </div>
        <div style={{ height: 10, background: 'var(--bg)', borderRadius: 99, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${Math.round(((user.progress?.learnedQuestions?.length || 0) / QUESTIONS.length) * 100)}%`,
              background: 'var(--lavender)',
              borderRadius: 99
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 12, fontSize: 12, color: 'var(--gray)' }}>
          <span>🏆 Ігор виграно: <b>{user.progress?.gamesWon || 0}</b></span>
          <span>⚡ Практика: <b>{user.progress?.practiceScore || 0}</b> балів</span>
        </div>
      </div>

      {screen === 'home' && (
        <div>
          <div className="card-big card-lavender" onClick={() => { setScreen('prep'); setPrepTab('menu'); }}>
            <GraduationCap size={34} style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: 21, fontWeight: 800 }}>Готування до екзамену</h3>
            <p style={{ fontSize: 14, opacity: 0.9, marginTop: 6 }}>
              Головні терміни, питання і відповіді, практика, ігри та флеш-картки
            </p>
          </div>

          <div className="card-big card-pink" onClick={() => setScreen('answers')}>
            <BookOpen size={34} style={{ marginBottom: 12, color: '#C2255C' }} />
            <h3 style={{ fontSize: 21, fontWeight: 800 }}>Відповіді до екзамену</h3>
            <p style={{ fontSize: 14, color: 'var(--gray)', marginTop: 6 }}>
              Список усіх питань, пошук та свайп «Простими словами»
            </p>
          </div>
        </div>
      )}

      {screen === 'prep' && (
        <PrepSection
          prepTab={prepTab}
          setPrepTab={setPrepTab}
          goBack={() => (prepTab === 'menu' ? setScreen('home') : setPrepTab('menu'))}
          user={user}
          updateProgress={updateProgress}
        />
      )}

      {screen === 'answers' && (
        <AnswersSection
          goBack={() => setScreen('home')}
          user={user}
          updateProgress={updateProgress}
        />
      )}
    </div>
  );
}

function PrepSection({ prepTab, setPrepTab, goBack, user, updateProgress }) {
  return (
    <div style={{ padding: '0 20px 30px' }}>
      <button
        onClick={goBack}
        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontWeight: 700, marginBottom: 16, cursor: 'pointer' }}
      >
        <ArrowLeft size={18} /> Назад
      </button>

      {prepTab === 'menu' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <MenuTile icon={<Sparkles />} color="#ECEAFF" title="Головні терміни" desc="Натисни на термін — з'явиться опис" onClick={() => setPrepTab('terms')} />
          <MenuTile icon={<BookOpen />} color="#FFF0F5" title="Питання і відповіді" desc="Натисни на питання — з'явиться відповідь" onClick={() => setPrepTab('qa')} />
          <MenuTile icon={<Brain />} color="#F1FBE9" title="Практика" desc="Ситуаційні задачі, поле відповіді, тренажер пам'яті" onClick={() => setPrepTab('practice')} />
          <MenuTile icon={<Gamepad2 />} color="#FFF9DB" title="Ігри" desc="4 терміни і 4 визначення — з'єднай пари" onClick={() => setPrepTab('game')} />
          <MenuTile icon={<Layers />} color="#E7F5FF" title="Флеш-картки" desc="1. Терміни  2. Питання" onClick={() => setPrepTab('flashcards')} />
        </div>
      )}

      {prepTab === 'terms' && <AccordionTerms />}
      {prepTab === 'qa' && <AccordionQA />}
      {prepTab === 'practice' && <RandomPractice user={user} updateProgress={updateProgress} />}
      {prepTab === 'game' && <MatchingGame user={user} updateProgress={updateProgress} />}
      {prepTab === 'flashcards' && <FlashcardsMode />}
    </div>
  );
}

function MenuTile({ icon, color, title, desc, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{ background: 'white', padding: 16, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 14, border: '1px solid var(--border)', cursor: 'pointer' }}
    >
      <div style={{ width: 48, height: 48, borderRadius: 16, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <div>
        <h4 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h4>
        <p style={{ fontSize: 12, color: 'var(--gray)', marginTop: 2 }}>{desc}</p>
      </div>
    </div>
  );
}

function AccordionTerms() {
  const [openId, setOpenId] = useState(null);
  return (
    <div>
      <h3 style={{ marginBottom: 12 }}>Головні терміни</h3>
      {TERMS.map((t) => (
        <div key={t.id} className="accordion-item" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>{t.term}</span>
            <ChevronDown size={18} />
          </div>
          {openId === t.id && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 14, lineHeight: 1.5 }}>
              <p style={{ color: '#5F3DC4', fontWeight: 600, marginBottom: 4 }}>💡 Простими словами: {t.simple}</p>
              <p style={{ color: 'var(--gray)' }}>📖 Визначення: {t.official}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AccordionQA() {
  const [openId, setOpenId] = useState(null);
  return (
    <div>
      <h3 style={{ marginBottom: 12 }}>Питання і відповіді</h3>
      {QUESTIONS.map((q) => (
        <div key={q.id} className="accordion-item" onClick={() => setOpenId(openId === q.id ? null : q.id)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontWeight: 700, fontSize: 14 }}>
            <span>{q.id}. {q.title}</span>
            <ChevronDown size={18} style={{ flexShrink: 0 }} />
          </div>
          {openId === q.id && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 14, lineHeight: 1.5 }}>
              <p style={{ marginBottom: 8 }}>{q.textbook}</p>
              <p style={{ background: 'var(--lavender-light)', padding: 10, borderRadius: 12, fontSize: 13 }}>
                <b>Простими словами:</b> {q.simple}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function RandomPractice({ user, updateProgress }) {
  const [mode, setMode] = useState(1);
  const [item, setItem] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [hiddenAnswer, setHiddenAnswer] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState(null);

  const nextRandom = () => {
    const randomMode = Math.floor(Math.random() * 3) + 1;
    setMode(randomMode);
    setFlipped(false);
    setHiddenAnswer(false);
    setUserInput('');
    setResult(null);

    if (randomMode === 1) {
      setItem(SITUATIONS[Math.floor(Math.random() * SITUATIONS.length)]);
    } else {
      setItem(QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]);
    }
  };

  useEffect(() => { nextRandom(); }, []);

  if (!item) return null;

  const handleCheck = () => {
    const score = checkSimilarity(userInput, item.textbook + ' ' + item.simple);
    setResult(score);
    if (score >= 40) {
      updateProgress({ practiceScore: (user.progress?.practiceScore || 0) + 10 });
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 700, background: 'var(--lavender-light)', padding: '6px 12px', borderRadius: 12 }}>
          {mode === 1 && '1. Ситуаційна задача'}
          {mode === 2 && '2. Питання і самостійна відповідь'}
          {mode === 3 && '3. Прочитай → сховай → напиши напамʼять'}
        </span>
        <button onClick={nextRandom} style={{ background: 'none', border: 'none', fontWeight: 700, color: 'var(--lavender)', cursor: 'pointer' }}>
          Рандом →
        </button>
      </div>

      {mode === 1 && (
        <div className="flashcard" onClick={() => setFlipped(!flipped)}>
          {!flipped ? (
            <>
              <span style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 8 }}>{item.topic}</span>
              <h4 style={{ fontSize: 16, lineHeight: 1.5 }}>{item.task}</h4>
              <p style={{ marginTop: 20, fontSize: 12, color: 'var(--lavender)' }}>Натисни, щоб побачити відповідь на звороті ↻</p>
            </>
          ) : (
            <div style={{ textAlign: 'left', width: '100%' }}>
              <h4 style={{ color: '#2B8A3E', marginBottom: 10 }}>Відповідь:</h4>
              <p style={{ fontSize: 14, lineHeight: 1.6 }}>{item.answer}</p>
            </div>
          )}
        </div>
      )}

      {mode === 2 && (
        <div style={{ background: 'white', padding: 20, borderRadius: 24 }}>
          <h4 style={{ marginBottom: 12 }}>{item.title}</h4>
          <textarea
            className="input-field"
            rows={4}
            placeholder="Напиши свою відповідь..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
          />
          <button className="btn-primary" onClick={handleCheck}>Перевірити</button>
          {result !== null && (
            <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: result >= 40 ? 'var(--mint-light)' : 'var(--pink-light)' }}>
              <b>Збіг ключових слів: {result}%</b>
              <p style={{ fontSize: 13, marginTop: 6 }}><b>Відповідь:</b> {item.simple}</p>
            </div>
          )}
        </div>
      )}

      {mode === 3 && (
        <div style={{ background: 'white', padding: 20, borderRadius: 24 }}>
          <h4 style={{ marginBottom: 10 }}>{item.title}</h4>
          {!hiddenAnswer ? (
            <div
              onClick={() => setHiddenAnswer(true)}
              style={{ background: 'var(--lavender-light)', padding: 16, borderRadius: 18, cursor: 'pointer' }}
            >
              <p style={{ fontSize: 14, lineHeight: 1.5 }}>{item.simple}</p>
              <p style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: '#5F3DC4' }}>
                👆 Натисни на блок, щоб відповідь зникла
              </p>
            </div>
          ) : (
            <div>
              <textarea
                className="input-field"
                rows={4}
                placeholder="Напиши напам'ять те, що запам'ятав..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
              />
              <button className="btn-primary" onClick={handleCheck}>Перевірити</button>
              {result !== null && (
                <div style={{ marginTop: 14, padding: 14, borderRadius: 16, background: 'var(--bg)' }}>
                  <b>Результат: {result}%</b>
                  <p style={{ fontSize: 13, marginTop: 6 }}><b>Оригінал:</b> {item.simple}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MatchingGame({ user, updateProgress }) {
  const [roundTerms, setRoundTerms] = useState([]);
  const [shuffledDefs, setShuffledDefs] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [selectedDef, setSelectedDef] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPair, setWrongPair] = useState(false);

  const startNewRound = () => {
    const picked = [...TERMS].sort(() => 0.5 - Math.random()).slice(0, 4);
    setRoundTerms(picked);
    setShuffledDefs([...picked].sort(() => 0.5 - Math.random()));
    setMatchedIds([]);
    setSelectedTerm(null);
    setSelectedDef(null);
  };

  useEffect(() => { startNewRound(); }, []);

  useEffect(() => {
    if (selectedTerm && selectedDef) {
      if (selectedTerm === selectedDef) {
        const nextMatched = [...matchedIds, selectedTerm];
        setMatchedIds(nextMatched);
        setSelectedTerm(null);
        setSelectedDef(null);
        if (nextMatched.length === 4) {
          updateProgress({ gamesWon: (user.progress?.gamesWon || 0) + 1 });
        }
      } else {
        setWrongPair(true);
        setTimeout(() => {
          setWrongPair(false);
          setSelectedTerm(null);
          setSelectedDef(null);
        }, 600);
      }
    }
  }, [selectedTerm, selectedDef]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <h3>З'єднай пари ({matchedIds.length}/4)</h3>
        <button onClick={startNewRound} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <RotateCcw size={18} />
        </button>
      </div>

      <div className="match-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {roundTerms.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTerm(t.id)}
              className={`match-card ${matchedIds.includes(t.id) ? 'matched' : ''} ${selectedTerm === t.id ? (wrongPair ? 'wrong' : 'selected') : ''}`}
            >
              <b>{t.term}</b>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {shuffledDefs.map((d) => (
            <div
              key={d.id}
              onClick={() => setSelectedDef(d.id)}
              className={`match-card ${matchedIds.includes(d.id) ? 'matched' : ''} ${selectedDef === d.id ? (wrongPair ? 'wrong' : 'selected') : ''}`}
            >
              {d.simple}
            </div>
          ))}
        </div>
      </div>

      {matchedIds.length === 4 && (
        <div style={{ marginTop: 20, textAlign: 'center', background: 'var(--mint-light)', padding: 18, borderRadius: 20 }}>
          <h4>🎉 Усі пари з'єднані правильно!</h4>
          <button className="btn-primary" style={{ marginTop: 12 }} onClick={startNewRound}>Ще раунд</button>
        </div>
      )}
    </div>
  );
}

function FlashcardsMode() {
  const [type, setType] = useState('terms');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const list = type === 'terms' ? TERMS : QUESTIONS;
  const current = list[index % list.length];

  return (
    <div>
      <div className="swipe-pill">
        <div className={`swipe-tab ${type === 'terms' ? 'active' : ''}`} onClick={() => { setType('terms'); setIndex(0); setFlipped(false); }}>
          1. Терміни
        </div>
        <div className={`swipe-tab ${type === 'questions' ? 'active' : ''}`} onClick={() => { setType('questions'); setIndex(0); setFlipped(false); }}>
          2. Питання
        </div>
      </div>

      <div className="flashcard" onClick={() => setFlipped(!flipped)}>
        {!flipped ? (
          <>
            <span style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 10 }}>
              {(index % list.length) + 1} / {list.length}
            </span>
            <h3 style={{ fontSize: 20 }}>{type === 'terms' ? current.term : current.title}</h3>
            <p style={{ marginTop: 20, fontSize: 12, color: 'var(--lavender)' }}>Натисни, щоб перевернути ↻</p>
          </>
        ) : (
          <p style={{ fontSize: 15, lineHeight: 1.6 }}>
            {type === 'terms' ? current.simple : current.simple}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button className="btn-primary" style={{ background: 'white', color: 'var(--dark)' }} onClick={() => { setIndex((i) => (i - 1 + list.length) % list.length); setFlipped(false); }}>
          ← Назад
        </button>
        <button className="btn-primary" onClick={() => { setIndex((i) => (i + 1) % list.length); setFlipped(false); }}>
          Далі →
        </button>
      </div>
    </div>
  );
}

function AnswersSection({ goBack, user, updateProgress }) {
  const [query, setQuery] = useState('');
  const [activeQ, setActiveQ] = useState(null);
  const [simpleMode, setSimpleMode] = useState(false);
  const touchStartX = useRef(0);

  const filtered = QUESTIONS.filter(
    (q) =>
      q.title.toLowerCase().includes(query.toLowerCase()) ||
      String(q.id).includes(query.trim())
  );

  const toggleLearned = (id) => {
    const current = user.progress?.learnedQuestions || [];
    const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    updateProgress({ learnedQuestions: updated });
  };

  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff > 50) setSimpleMode(true);
    if (diff < -50) setSimpleMode(false);
  };

  return (
    <div style={{ padding: '0 20px 30px' }}>
      <button onClick={goBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontWeight: 700, marginBottom: 14, cursor: 'pointer' }}>
        <ArrowLeft size={18} /> На головну
      </button>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={18} style={{ position: 'absolute', left: 16, top: 16, color: 'var(--gray)' }} />
        <input
          className="input-field"
          style={{ paddingLeft: 44 }}
          placeholder="Пошук за номером або назвою..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.map((q) => {
        const isLearned = user.progress?.learnedQuestions?.includes(q.id);
        return (
          <div
            key={q.id}
            className="accordion-item"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
            onClick={() => { setActiveQ(q); setSimpleMode(false); }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--lavender)' }}>#{q.id} • {q.category}</span>
              <h4 style={{ fontSize: 14, marginTop: 3 }}>{q.title}</h4>
            </div>
            {isLearned && <CheckCircle2 size={20} color="#40C057" style={{ flexShrink: 0 }} />}
          </div>
        );
      })}

      {activeQ && (
        <div className="fullscreen-modal" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => setActiveQ(null)} style={{ background: 'var(--bg)', border: 'none', padding: '10px 14px', borderRadius: 14, fontWeight: 700, cursor: 'pointer' }}>
              ← Закрити
            </button>
            <button
              onClick={() => toggleLearned(activeQ.id)}
              style={{
                background: user.progress?.learnedQuestions?.includes(activeQ.id) ? '#40C057' : 'var(--lavender-light)',
                color: user.progress?.learnedQuestions?.includes(activeQ.id) ? 'white' : 'var(--dark)',
                border: 'none', padding: '10px 14px', borderRadius: 14, fontWeight: 700, cursor: 'pointer'
              }}
            >
              {user.progress?.learnedQuestions?.includes(activeQ.id) ? '✓ Вивчено' : 'Вивчено'}
            </button>
          </div>

          <h2 style={{ fontSize: 20, marginTop: 18 }}>{activeQ.id}. {activeQ.title}</h2>

          <div className="swipe-pill">
            <div className={`swipe-tab ${!simpleMode ? 'active' : ''}`} onClick={() => setSimpleMode(false)}>
              За підручником
            </div>
            <div className={`swipe-tab ${simpleMode ? 'active' : ''}`} onClick={() => setSimpleMode(true)}>
              Простими словами (свайп →)
            </div>
          </div>

          <div style={{ flex: 1, background: simpleMode ? 'var(--pink-light)' : 'var(--bg)', padding: 20, borderRadius: 24, fontSize: 16, lineHeight: 1.7 }}>
            {!simpleMode ? (
              <>
                <p>{activeQ.textbook}</p>
                <div style={{ marginTop: 16, padding: 14, background: 'white', borderRadius: 16, fontSize: 14 }}>
                  <b>Найголовніше:</b> {activeQ.keyPoint}
                </div>
              </>
            ) : (
              <p>{activeQ.simple}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
