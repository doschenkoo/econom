import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Layers,
  Gamepad2,
  HelpCircle,
  User,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Search,
  Camera,
  Lock,
  AtSign,
  Award,
  Shuffle,
} from 'lucide-react';

const STORAGE_KEY = 'econprep_pastel_state_v1';

const AVATARS = [
  { id: 'av1', label: 'Лаванда', bg: 'bg-[#E9E5FF]', emoji: '🎓' },
  { id: 'av2', label: 'М’ята', bg: 'bg-[#DFF5EC]', emoji: '🌿' },
  { id: 'av3', label: 'Персик', bg: 'bg-[#FFE7DC]', emoji: '🍑' },
  { id: 'av4', label: 'Рожевий', bg: 'bg-[#FFE3EE]', emoji: '🌸' },
  { id: 'av5', label: 'Небо', bg: 'bg-[#E0F2FE]', emoji: '💎' },
  { id: 'av6', label: 'Сонячний', bg: 'bg-[#FEF3C7]', emoji: '✨' },
];

const CORE_QUESTIONS = [
  {
    id: 1,
    number: 1,
    section: 'Економічна теорія',
    title: 'Амортизація: визначення та основні методи амортизації',
    definition:
      'Амортизація — процес поступового перенесення вартості основного капіталу в міру фізичного та морального зносу на вартість продукції для подальшого відтворення основних фондів. Основні методи: прямолінійний, прискореної амортизації (зменшення залишкової вартості, кумулятивний) та виробничий.',
    simple:
      'Фірма щомісяця відкладає частину грошей з продажів «у скарбничку», щоб коли старий верстат або ноутбук зноситься чи морально застаріє, вистачило коштів купити новий.',
    keywords: ['основний капітал', 'знос', 'відтворення', 'прямолінійний', 'прискорена', 'виробничий'],
  },
  {
    id: 2,
    number: 2,
    section: 'Економічна теорія',
    title: 'Види недосконалої конкуренції: визначення, характеристика',
    definition:
      'Недосконала конкуренція — ринкова структура, де окремі продавці або покупці здатні впливати на ціну. Основні види: чиста монополія (один продавець, високі бар’єри), олігополія (кілька великих фірм, взаємозалежність, нецінова конкуренція) та монополістична конкуренція (багато продавців, диференційований товар).',
    simple:
      'Це реальний ринок, де ціни не однакові для всіх: або один монополіст диктує умови, або кілька гігантів ділять ринок (як мобільні оператори), або багато брендів конкурують за рахунок стилю й сервісу (як кав’ярні).',
    keywords: ['монополія', 'олігополія', 'монополістична', 'ціну', 'бар’єри'],
  },
  {
    id: 3,
    number: 3,
    section: 'Економічна теорія',
    title: 'Виробництво: визначення та структура суспільного виробництва',
    definition:
      'Суспільне виробництво — організована діяльність людей із перетворення речовин і сил природи для створення матеріальних і нематеріальних благ. Поділяється на матеріальне виробництво (промисловість, сільське господарство, будівництво, транспорт, торгівля) та нематеріальне (освіта, медицина, наука, культура, послуги).',
    simple:
      'Виробництво — це створення всього корисного для людей: фізичних речей і товарів (хліб, авто) та послуг і цінностей (освіта, лікування, дизайн).',
    keywords: ['матеріальне', 'нематеріальне', 'благ', 'послуги', 'праця'],
  },
  {
    id: 5,
    number: 5,
    section: 'Економічна теорія',
    title: 'Витрати виробництва: сутність та класифікація',
    definition:
      'Витрати виробництва — грошовий вираз затрат факторів виробництва на виготовлення та збут продукції. Поділяються на бухгалтерські (явні) та економічні (явні + неявні альтернативні), а також постійні (FC), змінні (VC), загальні (TC), середні (ATC, AFC, AVC) і граничні (MC).',
    simple:
      'Це всі гроші, що йдуть на створення товару: оренда йде завжди (постійні), борошно чи упаковка ростуть разом із кількістю замовлень (змінні), а альтернативні витрати — це те, від чого ти відмовився.',
    keywords: ['бухгалтерські', 'економічні', 'постійні', 'змінні', 'альтернативні'],
  },
  {
    id: 8,
    number: 8,
    section: 'Економічна теорія',
    title: 'Гроші: визначення та функції грошей, еволюція форм та функцій грошей',
    definition:
      'Гроші — особливий товар, що виконує роль загального еквівалента та має абсолютну ліквідність. Класичні функції: міра вартості, засіб обігу, засіб платежу, засіб утворення скарбів, світові гроші. Еволюція форм іде від товарних і металевих до паперових, кредитних та електронних.',
    simple:
      'Гроші — це зручний посередник для обміну, за яким вимірюють ціну, платять за покупки й борги та зберігають заощадження — від мушель і золота до безготівкових переказів.',
    keywords: ['еквівалент', 'обігу', 'платежу', 'вартості', 'нагромадження', 'електронні'],
  },
  {
    id: 21,
    number: 21,
    section: 'Економічна теорія',
    title: 'Інфляція: сутність, причини, види, наслідки',
    definition:
      'Інфляція — переповнення каналів грошового обігу надлишковою грошовою масою, що веде до знецінення грошей і стійкого зростання загального рівня цін. Виділяють інфляцію попиту та витрат, а за темпами — повзучу, галопуючу і гіперінфляцію.',
    simple:
      'Це коли гроші знецінюються, і на ту саму суму можна купити менше товарів, ніж раніше — або через надлишок грошей/попит, або через зростання витрат виробників.',
    keywords: ['зростання цін', 'знецінення', 'попиту', 'витрат', 'грошової маси'],
  },
  {
    id: 47,
    number: 47,
    section: 'Економічна теорія',
    title: 'Суть попиту і фактори, що його визначають, графічне зображення',
    definition:
      'Попит (D) — платоспроможна потреба, тобто кількість товару, яку покупці готові й здатні придбати за різними цінами. Закон попиту показує обернену залежність між ціною та величиною попиту; нецінові фактори (доходи, смаки, ціни замінників/доповнювачів, очікування) зсувають криву.',
    simple:
      'Попит — це не просто «хочу», а «хочу і можу оплатити». Зазвичай чим нижча ціна — тим більше купують, а якщо ростуть доходи чи мода на товар — купують більше за тієї ж ціни.',
    keywords: ['платоспроможна', 'ціною', 'обернена', 'доходи', 'замінники'],
  },
  {
    id: 62,
    number: 62,
    section: 'Історія економічної думки',
    title: 'Ідеї економічного лібералізму Адама Сміта. Роль держави в економіці за Смітом',
    definition:
      'Адам Сміт («Багатство народів», 1776) обґрунтував дію «невидимої руки» ринку та власного інтересу за умов конкуренції. Роль держави обмежується функціями «нічного сторожа»: оборона, правосуддя й захист власності, суспільні роботи та базові інституції.',
    simple:
      'Сміт вважав, що ринок сам добре регулюється через конкуренцію та особисту вигоду, а держава не має заважати бізнесу — їй достатньо охороняти порядок, суд і базову інфраструктуру.',
    keywords: ['невидимої руки', 'нічний сторож', 'конкуренції', 'власності', 'сміт'],
  },
  {
    id: 80,
    number: 80,
    section: 'Історія економічної думки',
    title: 'Теорія ефективного попиту і макроекономічна модель управління попитом Дж. М. Кейнса',
    definition:
      'Дж. М. Кейнс («Загальна теорія...», 1936) довів, що ринок не завжди сам забезпечує повну зайнятість через нестачу ефективного (сукупного) попиту. Під час спаду держава стимулює попит та інвестиції через фіскальну політику, держвитрати й мультиплікатор.',
    simple:
      'Коли в економіці криза і люди менше витрачають, Кейнс пропонує державі підтримати попит — наприклад, через держзамовлення, інфраструктуру та податкові стимули, щоб запустити рух грошей і зайнятість.',
    keywords: ['ефективного попиту', 'кейне', 'держава', 'інвестиції', 'мультиплікатор'],
  },
  {
    id: 84,
    number: 84,
    section: 'Історія економічної думки',
    title: 'Філософія економічної свободи та теорія спонтанного порядку Фрідріха фон Гайєка',
    definition:
      'Фрідріх фон Гайєк («Шлях до рабства», 1944) обґрунтовував, що централізоване планування підриває економічну та політичну свободу. Ринок виступає спонтанним порядком, а ціни передають розпорошене між мільйонами людей знання.',
    simple:
      'Гайєк пояснював, що жоден центр не знає всіх потреб краще за мільйони людей: саме ринкові ціни працюють як сигнали, які показують, де чого бракує чи забагато.',
    keywords: ['спонтанного порядку', 'ціни', 'розпорошене', 'свободу', 'гайєк'],
  },
];

const CORE_TERMS = [
  {
    term: 'Амортизація',
    simple: 'Відкладання коштів у міру зносу обладнання, щоб згодом оновити його без шокових витрат.',
    definition: 'Поступове перенесення вартості основного капіталу на вартість продукції в міру фізичного та морального зносу.',
  },
  {
    term: 'Акція',
    simple: 'Частка власності компанії у вигляді цінного папера, яка може давати дивіденди та право голосу.',
    definition: 'Цінний папір, що засвідчує пайову участь у статутному капіталі акціонерного товариства і право на отримання дивідендів.',
  },
  {
    term: 'Акциз',
    simple: 'Додатковий непрямий податок у ціні товарів на кшталт пального, алкоголю чи тютюну.',
    definition: 'Непрямий податок на окремі види товарів масового споживання або підакцизної продукції, включений у ціну.',
  },
  {
    term: 'Валовий внутрішній продукт (ВВП)',
    simple: 'Загальна вартість усіх кінцевих товарів і послуг, створених у країні за рік.',
    definition: 'Ринкова вартість усіх кінцевих товарів і послуг, вироблених резидентами на території країни за певний період (зазвичай рік).',
  },
  {
    term: 'Гранична корисність',
    simple: 'Наскільки корисною або приємною є ще одна, додаткова одиниця товару саме зараз.',
    definition: 'Приріст загальної корисності від споживання додаткової одиниці блага за незмінного споживання інших благ.',
  },
  {
    term: 'Інфляція',
    simple: 'Стійке зростання цін у країні, через яке гроші втрачають купівельну спроможність.',
    definition: 'Процес знецінення грошей, що проявляється у стійкому зростанні загального рівня цін в економіці.',
  },
  {
    term: 'Ліквідність',
    simple: 'Наскільки швидко і без втрати ціни можна перетворити майно чи актив на живі гроші.',
    definition: 'Здатність активу бути швидко реалізованим та перетвореним на готівкові кошти без суттєвої втрати вартості.',
  },
  {
    term: 'Олігополія',
    simple: 'Ринок, де панують кілька великих гравців, і кожен зважає на кроки конкурентів.',
    definition: 'Ринкова структура, за якою на ринку діє кілька великих фірм із високими бар’єрами входу та взаємозалежними рішеннями.',
  },
];

function evaluateUserExplanation(text, question) {
  const clean = (text || '').toLowerCase().trim();
  if (clean.length < 12) {
    return {
      score: 15,
      verdict: 'Занадто коротко — додай 1–2 речення своїми словами.',
      matched: [],
    };
  }
  const kw = question.keywords || [];
  const matched = kw.filter((k) => clean.includes(k.toLowerCase()));
  const ratio = kw.length ? matched.length / kw.length : 0.5;
  const score = Math.min(100, Math.max(35, Math.round(40 + ratio * 60)));

  let verdict = 'Добре! Ти передала головний сенс своїми словами.';
  if (score >= 75) {
    verdict = 'Чудово! Ключові ідеї теми розкрито влучно і зрозуміло.';
  } else if (matched.length === 0) {
    verdict = 'Сенс частково зрозумілий, але варто згадати головні поняття з теми.';
  }

  return { score, verdict, matched };
}

export default function App() {
  const [tab, setTab] = useState('questions'); // questions | cards | quiz | match | terms | profile
  const [questionFilter, setQuestionFilter] = useState('all'); // all | Економічна теорія | Історія економічної думки
  const [searchTerm, setSearchTerm] = useState('');

  // Для кожного питання зберігаємо крок розкриття: 0 = лише питання, 1 = визначення, 2 = простими словами, 3 = режим самоперевірки
  const [revealStepById, setRevealStepById] = useState({});
  const [userChecks, setUserChecks] = useState({});
  const [draftCheckText, setDraftCheckText] = useState({});

  // Прогрес та профіль
  const [profile, setProfile] = useState({
    nickname: 'Студентка ЕТ',
    password: '••••••••',
    avatarId: 'av1',
    customAvatarUrl: '',
  });
  const [newNickname, setNewNickname] = useState('Студентка ЕТ');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [profileNotice, setProfileNotice] = useState('');

  // Картки (Flashcards)
  const [cardIndex, setCardIndex] = useState(0);
  const [cardSide, setCardSide] = useState('front'); // front | definition | simple

  // Квіз
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);

  // Гра на поєднання (Match game)
  const [matchPairs, setMatchPairs] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [matchFeedback, setMatchFeedback] = useState('');

  // Свайп-трекер для карток питань
  const touchStartX = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) {
          setProfile(parsed.profile);
          setNewNickname(parsed.profile.nickname || 'Студентка ЕТ');
        }
        if (parsed.revealStepById) setRevealStepById(parsed.revealStepById);
        if (parsed.userChecks) setUserChecks(parsed.userChecks);
      }
    } catch {
      // ігноруємо помилки сховища
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          revealStepById,
          userChecks,
        })
      );
    } catch {
      // ігноруємо помилки сховища
    }
  }, [profile, revealStepById, userChecks]);

  const initMatchGame = () => {
    const sample = CORE_TERMS.slice(0, 4);
    const leftItems = sample.map((item, idx) => ({
      id: `p-${idx}`,
      label: item.term,
    }));
    const rightItems = [...sample]
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({
        id: `p-${sample.findIndex((s) => s.term === item.term)}`,
        label: item.simple,
        key: `r-${idx}-${item.term}`,
      }));
    setMatchPairs({ left: leftItems, right: rightItems });
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setMatchFeedback('Обери термін зліва та пояснення простими словами справа.');
  };

  useEffect(() => {
    initMatchGame();
  }, []);

  const handleSelectMatch = (side, id) => {
    if (matchedIds.includes(id)) return;
    const nextLeft = side === 'left' ? id : selectedLeft;
    const nextRight = side === 'right' ? id : selectedRight;
    setSelectedLeft(nextLeft);
    setSelectedRight(nextRight);

    if (nextLeft && nextRight) {
      if (nextLeft === nextRight) {
        const updated = [...matchedIds, nextLeft];
        setMatchedIds(updated);
        setMatchFeedback(
          updated.length === 4
            ? 'Супер! Усі пари з’єднано правильно!'
            : 'Правильна пара! Продовжуй далі.'
        );
      } else {
        setMatchFeedback('Ця пара не збігається — спробуй ще раз.');
      }
      setTimeout(() => {
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 450);
    }
  };

  const filteredQuestions = useMemo(() => {
    return CORE_QUESTIONS.filter((q) => {
      const matchesSection =
        questionFilter === 'all' || q.section === questionFilter;
      const matchesQuery =
        !searchTerm.trim() ||
        q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(q.number).includes(searchTerm.trim());
      return matchesSection && matchesQuery;
    });
  }, [questionFilter, searchTerm]);

  const cycleQuestionStep = (id) => {
    setRevealStepById((prev) => {
      const current = prev[id] || 0;
      const next = current === 0 ? 1 : current === 1 ? 2 : current;
      return { ...prev, [id]: next };
    });
  };

  const openSwipeCheck = (id) => {
    setRevealStepById((prev) => ({ ...prev, [id]: 3 }));
  };

  const handleCheckSubmit = (question) => {
    const text = draftCheckText[question.id] || '';
    const result = evaluateUserExplanation(text, question);
    setUserChecks((prev) => ({
      ...prev,
      [question.id]: {
        text,
        ...result,
        passed: result.score >= 50,
      },
    }));
  };

  const quizQuestions = useMemo(() => {
    return CORE_QUESTIONS.slice(0, 6).map((q, idx) => {
      const distractors = CORE_QUESTIONS.filter((_, i) => i !== idx)
        .slice(0, 3)
        .map((d) => d.simple);
      const options = [q.simple, ...distractors].sort((a, b) =>
        a.localeCompare(b, 'uk')
      );
      return {
        id: q.id,
        prompt: `Яке пояснення простими словами відповідає питанню #${q.number}: «${q.title}»`,
        options,
        correct: q.simple,
      };
    });
  }, []);

  const currentQuiz = quizQuestions[quizIdx] || quizQuestions[0];

  const handleAnswerQuiz = (option) => {
    if (quizSelected !== null) return;
    setQuizSelected(option);
    if (option === currentQuiz.correct) {
      setQuizCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuiz = () => {
    setQuizSelected(null);
    setQuizIdx((i) => (i + 1) % quizQuestions.length);
  };

  // Зрозумілий прогрес: враховуємо відкриті пояснення (крок >= 2) та успішні самоперевірки
  const exploredCount = Object.values(revealStepById).filter((s) => s >= 2).length;
  const checkedCount = Object.values(userChecks).filter((c) => c.passed).length;
  const totalTracked = CORE_QUESTIONS.length;
  const progressPercent = Math.round(
    ((exploredCount * 0.5 + checkedCount * 0.5) / totalTracked) * 100
  );

  const activeAvatar =
    AVATARS.find((a) => a.id === profile.avatarId) || AVATARS[0];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!newNickname.trim()) {
      setProfileNotice('Нік не може бути порожнім.');
      return;
    }
    let updatedPassword = profile.password;
    if (newPasswordInput.trim()) {
      if (newPasswordInput.trim().length < 4) {
        setProfileNotice('Новий пароль має містити щонайменше 4 символи.');
        return;
      }
      updatedPassword = '•'.repeat(newPasswordInput.trim().length);
    }
    setProfile((prev) => ({
      ...prev,
      nickname: newNickname.trim(),
      password: updatedPassword,
    }));
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setProfileNotice('Профіль оновлено: нік, пароль та аватарку збережено.');
  };

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile((prev) => ({ ...prev, customAvatarUrl: reader.result }));
        setProfileNotice('Власну аватарку завантажено.');
      }
    };
    reader.readAsDataURL(file);
  };

  const activeFlashcard = CORE_QUESTIONS[cardIndex] || CORE_QUESTIONS[0];

  return (
    <div className="min-h-screen bg-[#F7F5FF] text-[#1E1B3A] pb-24">
      {/* Верхня пастельна шапка */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-[#E9E4FF]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className="flex items-center gap-3 text-left group"
          >
            <div
              className={`w-11 h-11 rounded-2xl ${activeAvatar.bg} flex items-center justify-center text-xl shadow-sm overflow-hidden border border-[#E2DCFF]`}
            >
              {profile.customAvatarUrl ? (
                <img
                  src={profile.customAvatarUrl}
                  alt="Аватар"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{activeAvatar.emoji}</span>
              )}
            </div>
            <div>
              <div className="text-xs font-medium text-[#6F689D]">
                EconPrep • Підготовка до іспиту
              </div>
              <div className="font-bold text-sm text-[#1E1B3A] group-hover:text-[#6D5DF6] transition">
                {profile.nickname}
              </div>
            </div>
          </button>

          {/* Зрозумілий прогрес */}
          <div className="flex-1 max-w-[210px]">
            <div className="flex justify-between text-[11px] font-semibold text-[#5C548A] mb-1">
              <span>Прогрес: {progressPercent}%</span>
              <span>
                {checkedCount}/{totalTracked} перевірено
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#ECE8FF] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B7CFF] to-[#F48FB1] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {/* Пояснення як працює прогрес */}
        <div className="rounded-3xl bg-white border border-[#EAE5FF] p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EFEAFF] text-[#5B4CE0]">
              <Sparkles className="w-3.5 h-3.5" />
              Як рахується прогрес
            </div>
            <p className="text-xs text-[#56507A]">
              50% за відкриття пояснення простими словами + 50% за проходження самоперевірки (свайп вправо на питанні).
            </p>
          </div>
          <div className="text-right text-xs font-semibold text-[#5B4CE0]">
            Відкрито тем: {exploredCount}/{totalTracked}
          </div>
        </div>

        {/* ВКЛАДКА 1: ПИТАННЯ (прихована відповідь до натискання + 1 клік визначення + 2 клік простими словами + свайп вправо на перевірку) */}
        {tab === 'questions' && (
          <section className="space-y-4">
            <div className="rounded-3xl bg-white border border-[#EAE5FF] p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-lg font-bold">
                  Питання до іспиту (відповідь прихована до натискання)
                </h1>
                <span className="text-xs px-3 py-1 rounded-full bg-[#E3F9F0] text-[#176B4B] font-semibold">
                  Клік → Визначення → Простими словами • Свайп → Перевірка
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {['all', 'Економічна теорія', 'Історія економічної думки'].map(
                  (sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setQuestionFilter(sec)}
                      className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition ${
                        questionFilter === sec
                          ? 'bg-[#6D5DF6] text-white'
                          : 'bg-[#F3F0FF] text-[#4C457A] hover:bg-[#E7E2FF]'
                      }`}
                    >
                      {sec === 'all' ? 'Усі питання' : sec}
                    </button>
                  )
                )}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#7D75AD] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Пошук за номером або назвою питання..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F8F7FF] border border-[#E3DEFF] text-sm focus:outline-none focus:border-[#7B6CF6]"
                />
              </div>
            </div>

            {filteredQuestions.map((q) => {
              const step = revealStepById[q.id] || 0;
              const checkResult = userChecks[q.id];

              return (
                <article
                  key={q.id}
                  onTouchStart={(e) => {
                    touchStartX.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartX.current === null) return;
                    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
                    touchStartX.current = null;
                    if (deltaX > 55) {
                      openSwipeCheck(q.id);
                    }
                  }}
                  className="rounded-3xl bg-white border border-[#EAE5FF] p-5 shadow-sm transition hover:border-[#CFC6FF]"
                >
                  {/* Натискання на питання послідовно розкриває: 1) визначення -> 2) простими словами */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => cycleQuestionStep(q.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        cycleQuestionStep(q.id);
                      }
                    }}
                    className="cursor-pointer select-none"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5B4CE0]">
                        Питання #{q.number}
                      </span>
                      {checkResult?.passed && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Зараховано
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-[#1E1B3A] leading-snug">
                      {q.title}
                    </h2>

                    <p className="mt-2 text-xs text-[#6F689D]">
                      {step === 0 &&
                        'Натисни на питання, щоб побачити визначення (або свайпни вправо для перевірки себе).'}
                      {step === 1 &&
                        'Натисни ще раз, щоб побачити пояснення простими словами.'}
                      {step >= 2 &&
                        'Показано визначення та пояснення простими словами. Свайпни вправо, щоб перевірити себе.'}
                    </p>
                  </div>

                  {/* Крок 1: Визначення */}
                  {step >= 1 && (
                    <div className="mt-4 rounded-2xl bg-[#F5F2FF] border border-[#DFD8FF] p-4 space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#5B4CE0]">
                        1. Визначення
                      </div>
                      <p className="text-sm text-[#242042] leading-relaxed">
                        {q.definition}
                      </p>
                    </div>
                  )}

                  {/* Крок 2: Простими словами */}
                  {step >= 2 && (
                    <div className="mt-3 rounded-2xl bg-[#E8FBF3] border border-[#BCEFD9] p-4 space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#156B49]">
                        2. Простими словами
                      </div>
                      <p className="text-sm text-[#173B2D] leading-relaxed">
                        {q.simple}
                      </p>
                    </div>
                  )}

                  {/* Крок 3: Свайп вправо (або кнопка) -> поле «як ти запам'ятав» і перевірка */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openSwipeCheck(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#FFEAF2] text-[#A6265B] hover:bg-[#FFD8E8] transition"
                    >
                      Свайп вправо / Перевірити як запам’ятав
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    {step > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealStepById((prev) => ({ ...prev, [q.id]: 0 }))
                        }
                        className="text-xs font-medium text-[#756DA6] hover:text-[#1E1B3A]"
                      >
                        Згорнути
                      </button>
                    )}
                  </div>

                  {step >= 3 && (
                    <div className="mt-3 rounded-2xl bg-[#FFF6FA] border border-[#F9CFE0] p-4 space-y-3">
                      <div className="text-xs font-bold text-[#9D1E53]">
                        Напиши своїми словами, як ти запам’ятав(-ла) це питання:
                      </div>
                      <textarea
                        rows={3}
                        value={draftCheckText[q.id] ?? checkResult?.text ?? ''}
                        onChange={(e) =>
                          setDraftCheckText((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Наприклад: це процес, коли..."
                        className="w-full rounded-2xl bg-white border border-[#F3BED4] p-3 text-sm focus:outline-none focus:border-[#D44B84]"
                      />
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleCheckSubmit(q)}
                          className="px-4 py-2 rounded-2xl bg-[#D44B84] text-white text-xs font-bold hover:bg-[#BE3B72] transition"
                        >
                          Перевірити розуміння
                        </button>
                        {checkResult && (
                          <span className="text-xs font-bold text-[#1E1B3A]">
                            Оцінка розуміння: {checkResult.score}%
                          </span>
                        )}
                      </div>

                      {checkResult && (
                        <div className="rounded-xl bg-white p-3 border border-[#F3BED4] text-xs space-y-1">
                          <div className="font-semibold text-[#1E1B3A]">
                            {checkResult.verdict}
                          </div>
                          {checkResult.matched.length > 0 && (
                            <div className="text-[#4C457A]">
                              Враховані ключові сенси: {checkResult.matched.join(', ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* ВКЛАДКА 2: КАРТКИ */}
        {tab === 'cards' && (
          <section className="rounded-3xl bg-white border border-[#EAE5FF] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold">Картки для запам’ятовування</h1>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5B4CE0]">
                {cardIndex + 1} / {CORE_QUESTIONS.length}
              </span>
            </div>

            <div
              onClick={() =>
                setCardSide((s) =>
                  s === 'front' ? 'definition' : s === 'definition' ? 'simple' : 'front'
                )
              }
              className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#F4F0FF] to-[#FFF1F7] border border-[#E0D8FF] p-6 min-h-[210px] flex flex-col justify-between transition"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#6D5DF6]">
                {cardSide === 'front' && `Питання #${activeFlashcard.number}`}
                {cardSide === 'definition' && 'Визначення (клікни ще раз для простого пояснення)'}
                {cardSide === 'simple' && 'Простими словами (клікни ще раз для питання)'}
              </div>

              <div className="my-4 text-base font-semibold text-[#1E1B3A] leading-relaxed">
                {cardSide === 'front' && activeFlashcard.title}
                {cardSide === 'definition' && activeFlashcard.definition}
                {cardSide === 'simple' && activeFlashcard.simple}
              </div>

              <div className="text-xs text-[#6F689D]">
                Натисни на картку, щоб перегорнути шар.
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setCardSide('front');
                  setCardIndex((i) =>
                    i === 0 ? CORE_QUESTIONS.length - 1 : i - 1
                  );
                }}
                className="px-4 py-2.5 rounded-2xl bg-[#F3F0FF] text-xs font-bold text-[#4C457A]"
              >
                Попередня
              </button>
              <button
                type="button"
                onClick={() => {
                  setCardSide('front');
                  setCardIndex((i) => (i + 1) % CORE_QUESTIONS.length);
                }}
                className="px-4 py-2.5 rounded-2xl bg-[#6D5DF6] text-xs font-bold text-white"
              >
                Наступна картка
              </button>
            </div>
          </section>
        )}

        {/* ВКЛАДКА 3: КВІЗ */}
        {tab === 'quiz' && (
          <section className="rounded-3xl bg-white border border-[#EAE5FF] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold">Швидкий квіз</h1>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#E8FBF3] text-[#156B49]">
                Правильних: {quizCorrectCount}
              </span>
            </div>

            <p className="text-sm font-bold text-[#1E1B3A]">{currentQuiz.prompt}</p>

            <div className="space-y-2.5">
              {currentQuiz.options.map((opt) => {
                const isPicked = quizSelected === opt;
                const isRight = opt === currentQuiz.correct;
                let style = 'bg-[#F8F7FF] border-[#E3DEFF] text-[#1E1B3A]';
                if (quizSelected !== null) {
                  if (isRight) {
                    style = 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]';
                  } else if (isPicked) {
                    style = 'bg-[#FFE4E6] border-[#FDA4AF] text-[#881337]';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswerQuiz(opt)}
                    className={`w-full text-left p-3.5 rounded-2xl border text-xs sm:text-sm font-medium transition ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizSelected !== null && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-[#5C548A]">
                  {quizSelected === currentQuiz.correct
                    ? 'Вірно!'
                    : 'Підсвічено правильне пояснення простими словами.'}
                </span>
                <button
                  type="button"
                  onClick={handleNextQuiz}
                  className="px-4 py-2 rounded-2xl bg-[#6D5DF6] text-white text-xs font-bold"
                >
                  Наступне питання
                </button>
              </div>
            )}
          </section>
        )}

        {/* ВКЛАДКА 4: ГРА НА ПОЄДНАННЯ */}
        {tab === 'match' && matchPairs.left && (
          <section className="rounded-3xl bg-white border border-[#EAE5FF] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-lg font-bold">Гра: поєднай термін і сенс</h1>
              <button
                type="button"
                onClick={initMatchGame}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#F3F0FF] text-xs font-bold text-[#5B4CE0]"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Нова гра
              </button>
            </div>

            <p className="text-xs font-semibold text-[#5C548A]">{matchFeedback}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#6F689D]">Терміни</div>
                {matchPairs.left.map((item) => {
                  const done = matchedIds.includes(item.id);
                  const active = selectedLeft === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={done}
                      onClick={() => handleSelectMatch('left', item.id)}
                      className={`w-full text-left p-3 rounded-2xl border text-xs font-bold transition ${
                        done
                          ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] opacity-80'
                          : active
                          ? 'bg-[#EFEAFF] border-[#6D5DF6] text-[#4A3AD6]'
                          : 'bg-[#FAF9FF] border-[#E5E0FF] text-[#1E1B3A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#6F689D]">
                  Простими словами
                </div>
                {matchPairs.right.map((item) => {
                  const done = matchedIds.includes(item.id);
                  const active = selectedRight === item.id;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={done}
                      onClick={() => handleSelectMatch('right', item.id)}
                      className={`w-full text-left p-3 rounded-2xl border text-xs font-medium transition ${
                        done
                          ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] opacity-80'
                          : active
                          ? 'bg-[#FFEAF2] border-[#D44B84] text-[#9D1E53]'
                          : 'bg-[#FAF9FF] border-[#E5E0FF] text-[#1E1B3A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ВКЛАДКА 5: СЛОВНИК (і визначення, і простими словами) */}
        {tab === 'terms' && (
          <section className="space-y-3">
            <div className="rounded-3xl bg-white border border-[#EAE5FF] p-4 shadow-sm">
              <h1 className="text-lg font-bold">
                Словник термінів: визначення + простими словами
              </h1>
            </div>

            {CORE_TERMS.map((t) => (
              <div
                key={t.term}
                className="rounded-3xl bg-white border border-[#EAE5FF] p-4 shadow-sm space-y-2"
              >
                <div className="font-bold text-base text-[#1E1B3A]">{t.term}</div>
                <div className="rounded-2xl bg-[#E8FBF3] p-3 text-xs sm:text-sm text-[#173B2D]">
                  <span className="font-bold">Простими словами: </span>
                  {t.simple}
                </div>
                <div className="rounded-2xl bg-[#F5F2FF] p-3 text-xs sm:text-sm text-[#242042]">
                  <span className="font-bold">Визначення: </span>
                  {t.definition}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ВКЛАДКА 6: ПРОФІЛЬ (зміна ніку, пароля та аватарки) */}
        {tab === 'profile' && (
          <section className="rounded-3xl bg-white border border-[#EAE5FF] p-5 shadow-sm space-y-4">
            <h1 className="text-lg font-bold">Профіль та налаштування</h1>

            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-2xl ${activeAvatar.bg} flex items-center justify-center text-3xl overflow-hidden border border-[#E2DCFF]`}
              >
                {profile.customAvatarUrl ? (
                  <img
                    src={profile.customAvatarUrl}
                    alt="Аватар"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{activeAvatar.emoji}</span>
                )}
              </div>
              <div className="space-y-1">
                <div className="font-bold text-base">{profile.nickname}</div>
                <div className="text-xs text-[#6F689D]">
                  Пароль: {profile.password}
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D5DF6] cursor-pointer pt-1">
                  <Camera className="w-3.5 h-3.5" />
                  Завантажити своє фото як аватарку
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#5C548A] mb-2">
                Або обери готову аватарку:
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setProfile((prev) => ({
                        ...prev,
                        avatarId: av.id,
                        customAvatarUrl: '',
                      }));
                      setProfileNotice(`Обрано аватарку «${av.label}».`);
                    }}
                    className={`px-3 py-2 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 ${
                      !profile.customAvatarUrl && profile.avatarId === av.id
                        ? 'border-[#6D5DF6] bg-[#EFEAFF] text-[#4A3AD6]'
                        : 'border-[#E6E1FF] bg-[#FAF9FF] text-[#1E1B3A]'
                    }`}
                  >
                    <span>{av.emoji}</span>
                    <span>{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-[#5C548A] mb-1">
                  <AtSign className="w-3.5 h-3.5 inline mr-1" />
                  Новий нік
                </label>
                <input
                  type="text"
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  className="w-full rounded-2xl bg-[#F8F7FF] border border-[#E3DEFF] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#5C548A] mb-1">
                    <Lock className="w-3.5 h-3.5 inline mr-1" />
                    Поточний пароль
                  </label>
                  <input
                    type="password"
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    placeholder="Введи поточний пароль"
                    className="w-full rounded-2xl bg-[#F8F7FF] border border-[#E3DEFF] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C548A] mb-1">
                    Новий пароль
                  </label>
                  <input
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Мінімум 4 символи"
                    className="w-full rounded-2xl bg-[#F8F7FF] border border-[#E3DEFF] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-[#6D5DF6] text-white text-xs font-bold hover:bg-[#5B4CE0] transition"
              >
                Зберегти зміни профілю
              </button>

              {profileNotice && (
                <div className="rounded-2xl bg-[#E8FBF3] border border-[#BCEFD9] p-3 text-xs font-semibold text-[#156B49]">
                  {profileNotice}
                </div>
              )}
            </form>
          </section>
        )}
      </main>

      {/* Нижня панель навігації */}
      <nav className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-[#E9E4FF]">
        <div className="max-w-3xl mx-auto px-2 py-2 grid grid-cols-6 gap-1">
          {[
            { id: 'questions', label: 'Питання', icon: BookOpen },
            { id: 'cards', label: 'Картки', icon: Layers },
            { id: 'quiz', label: 'Квіз', icon: HelpCircle },
            { id: 'match', label: 'Пари', icon: Gamepad2 },
            { id: 'terms', label: 'Словник', icon: Award },
            { id: 'profile', label: 'Профіль', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[11px] font-bold transition ${
                  active
                    ? 'bg-[#EFEAFF] text-[#5B4CE0]'
                    : 'text-[#6F689D] hover:text-[#1E1B3A]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
