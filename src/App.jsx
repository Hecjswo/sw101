import React, { useState, useEffect, useRef } from 'react';
import { 
  getConceptExplanation, 
  getQuizQuestion, 
  getExamSet, 
  getWeaknessDiagnosis 
} from './api';

export default function App() {
  // --- API and State Setup ---
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('cs_quiz_api_key') || '');
  const [apiInput, setApiInput] = useState('');
  const [isApiPanelOpen, setIsApiPanelOpen] = useState(false);

  // --- Session Configuration ---
  const [topic, setTopic] = useState('운영체제');
  const [level, setLevel] = useState('초급');
  const [mode, setMode] = useState('학습');
  const [isConfigured, setIsConfigured] = useState(false); // Initial setup screen blocker

  // --- Study Statistics ---
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('cs_study_stats');
    return saved ? JSON.parse(saved) : { totalSolved: 0, correctCount: 0 };
  });

  // --- Incorrect Answer Note ---
  const [incorrectNotes, setIncorrectNotes] = useState(() => {
    const saved = localStorage.getItem('cs_incorrect_notes');
    return saved ? JSON.parse(saved) : [];
  });

  // --- Loading and Message states ---
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // --- Learning Mode State ---
  const [conceptData, setConceptData] = useState(null);
  const [customConcept, setCustomConcept] = useState('');

  // --- Quiz Mode State ---
  const [quizData, setQuizData] = useState(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizUserChoice, setQuizUserChoice] = useState('');
  const [quizIsCorrect, setQuizIsCorrect] = useState(false);

  // --- Exam Mode State ---
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentExamIdx, setCurrentExamIdx] = useState(0);
  const [examAnswers, setExamAnswers] = useState([]); // Array of user choices
  const [examStarted, setExamStarted] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600); // 10 minutes
  const [examTimeLimit, setExamTimeLimit] = useState(10); // in minutes
  const [examElapsedTime, setExamElapsedTime] = useState(0);
  const [examResults, setExamResults] = useState(null); // final scorecard

  // --- Weakness Diagnosis State ---
  const [diagnosisData, setDiagnosisData] = useState(null);

  // --- Incorrect Note Retry State ---
  const [retryQuiz, setRetryQuiz] = useState(null);
  const [retryAnswered, setRetryAnswered] = useState(false);
  const [retryUserChoice, setRetryUserChoice] = useState('');
  const [retryIsCorrect, setRetryIsCorrect] = useState(false);

  // --- Timers ---
  const examTimerRef = useRef(null);

  // --- Local Persistence Sync ---
  useEffect(() => {
    localStorage.setItem('cs_study_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('cs_incorrect_notes', JSON.stringify(incorrectNotes));
  }, [incorrectNotes]);

  // Handle countdown for Exam Mode
  useEffect(() => {
    if (examStarted && !examCompleted) {
      examTimerRef.current = setInterval(() => {
        setExamSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(examTimerRef.current);
            finishExam();
            return 0;
          }
          return prev - 1;
        });
        setExamElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(examTimerRef.current);
    }

    return () => clearInterval(examTimerRef.current);
  }, [examStarted, examCompleted]);

  // Re-fetch concept or quiz whenever mode/topic/level changes and setup is complete
  useEffect(() => {
    if (isConfigured) {
      handleModeInitialization();
    }
  }, [mode, topic, level, isConfigured]);

  const handleModeInitialization = () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (mode === '학습') {
      fetchConcept();
    } else if (mode === '퀴즈') {
      fetchQuiz();
    } else if (mode === '시험') {
      resetExamState();
    } else if (mode === '오답노트') {
      // Nothing special, renders state directly
    } else if (mode === '취약점 진단') {
      fetchDiagnosis();
    }
  };

  // --- Core API Invocations ---

  const fetchConcept = async (conceptName = '') => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const result = await getConceptExplanation(apiKey, topic, level, conceptName);
      setConceptData(result);
    } catch (err) {
      setErrorMsg('개념 정보를 가져오는 도중 문제가 발생했습니다: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQuiz = async () => {
    setIsLoading(true);
    setErrorMsg('');
    setQuizAnswered(false);
    setQuizUserChoice('');
    setQuizData(null);
    try {
      const result = await getQuizQuestion(apiKey, topic, level);
      setQuizData(result);
    } catch (err) {
      setErrorMsg('퀴즈를 불러오는 도중 문제가 발생했습니다: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDiagnosis = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const result = await getWeaknessDiagnosis(apiKey, incorrectNotes);
      setDiagnosisData(result);
    } catch (err) {
      setErrorMsg('진단 분석을 구성하는 도중 문제가 발생했습니다: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Quiz Solving Logic ---

  const handleQuizAnswer = (choice) => {
    if (quizAnswered) return;
    setQuizUserChoice(choice);
    setQuizAnswered(true);

    const isCorrect = choice === quizData.answer;
    setQuizIsCorrect(isCorrect);

    // Update Overall Stats
    setStats(prev => ({
      totalSolved: prev.totalSolved + 1,
      correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount
    }));

    if (isCorrect) {
      setSuccessMsg('정답입니다.');
    } else {
      // Register into Incorrect Notes
      const newNote = {
        index: incorrectNotes.length + 1,
        id: quizData.id || `q_${Date.now()}`,
        topic: quizData.topic || topic,
        level: quizData.level || level,
        question: quizData.question,
        options: quizData.options,
        answer: quizData.answer,
        userIncorrectAnswer: choice,
        explanation: quizData.explanation,
        supplementary: quizData.supplementary,
        keyword: quizData.keyword || 'CS 기본 용어',
        failCount: 1
      };
      
      setIncorrectNotes(prev => {
        // Prevent duplicate questions from stacking up
        const exists = prev.some(note => note.question === quizData.question);
        if (exists) return prev;
        return [...prev, newNote];
      });
      setErrorMsg('틀렸습니다.');
    }
  };

  // --- Exam Logic ---

  const resetExamState = () => {
    setExamStarted(false);
    setExamCompleted(false);
    setExamQuestions([]);
    setCurrentExamIdx(0);
    setExamAnswers([]);
    setExamSecondsLeft(600);
    setExamElapsedTime(0);
    setExamResults(null);
  };

  const startExam = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const questions = await getExamSet(apiKey, topic, level);
      setExamQuestions(questions);
      setExamAnswers(new Array(questions.length).fill(''));
      setExamSecondsLeft(questions.length * 120); // 2 minutes per question
      setExamTimeLimit(questions.length * 2);
      setExamStarted(true);
      setExamCompleted(false);
      setCurrentExamIdx(0);
      setExamElapsedTime(0);
    } catch (err) {
      setErrorMsg('시험 패킷을 로드하지 못했습니다: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExamSelectAnswer = (choice) => {
    setExamAnswers(prev => {
      const updated = [...prev];
      updated[currentExamIdx] = choice;
      return updated;
    });
  };

  const nextExamQuestion = () => {
    if (currentExamIdx < examQuestions.length - 1) {
      setCurrentExamIdx(prev => prev + 1);
    } else {
      finishExam();
    }
  };

  const finishExam = () => {
    clearInterval(examTimerRef.current);
    setExamCompleted(true);

    // Calculate score
    let score = 0;
    let correctCount = 0;
    const itemsReview = [];

    examQuestions.forEach((q, idx) => {
      const userAns = examAnswers[idx];
      const isCorrect = userAns === q.answer;
      if (isCorrect) {
        correctCount++;
      } else {
        // Register to incorrect notes
        const newNote = {
          index: incorrectNotes.length + 1 + itemsReview.length,
          id: q.id || `q_ex_${Date.now()}_${idx}`,
          topic: q.topic || topic,
          level: q.level || level,
          question: q.question,
          options: q.options,
          answer: q.answer,
          userIncorrectAnswer: userAns || '미답변',
          explanation: q.explanation,
          supplementary: q.supplementary,
          keyword: q.keyword || '시험 약점',
          failCount: 1
        };
        setIncorrectNotes(prev => {
          const exists = prev.some(note => note.question === q.question);
          if (exists) return prev;
          return [...prev, newNote];
        });
      }

      itemsReview.push({
        question: q.question,
        userAns: userAns || '미답변',
        correctAns: q.answer,
        isCorrect: isCorrect,
        explanation: q.explanation
      });
    });

    const finalScore = Math.round((correctCount / examQuestions.length) * 100);

    setExamResults({
      score: finalScore,
      totalQuestions: examQuestions.length,
      correctCount: correctCount,
      elapsedTimeFormatted: formatSeconds(examElapsedTime),
      items: itemsReview
    });

    // Update global statistics
    setStats(prev => ({
      totalSolved: prev.totalSolved + examQuestions.length,
      correctCount: prev.correctCount + correctCount
    }));
  };

  // --- Incorrect Note Operations ---

  const openRetryModal = (note) => {
    setRetryQuiz(note);
    setRetryAnswered(false);
    setRetryUserChoice('');
    setRetryIsCorrect(false);
  };

  const closeRetryModal = () => {
    setRetryQuiz(null);
  };

  const handleRetryAnswer = (choice) => {
    if (retryAnswered) return;
    setRetryUserChoice(choice);
    setRetryAnswered(true);

    const isCorrect = choice === retryQuiz.answer;
    setRetryIsCorrect(isCorrect);

    if (isCorrect) {
      // Remove from incorrect note
      setIncorrectNotes(prev => prev.filter(note => note.question !== retryQuiz.question));
    } else {
      // Increment failure count
      setIncorrectNotes(prev => prev.map(note => {
        if (note.question === retryQuiz.question) {
          return { ...note, failCount: note.failCount + 1 };
        }
        return note;
      }));
    }
  };

  // --- Helper Helpers ---

  const formatSeconds = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}분 ${secs.toString().padStart(2, '0')}초`;
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('cs_quiz_api_key', apiInput);
    setApiKey(apiInput);
    setIsApiPanelOpen(false);
    setSuccessMsg('API 키가 안전하게 저장되었습니다.');
  };

  const handleResetSession = () => {
    setIsConfigured(false);
    setConceptData(null);
    setQuizData(null);
    resetExamState();
  };

  const handleApplyDiagnosisTopic = (targetTopic) => {
    setTopic(targetTopic);
    setMode('학습');
    setSuccessMsg(`${targetTopic} 주제에 대한 맞춤형 학습을 연계 개시합니다.`);
  };

  const renderActiveOptionBadge = (selected, current, onClick) => {
    const isActive = selected === current;
    return (
      <button
        onClick={onClick}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
          isActive 
            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
        }`}
      >
        {current}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-grid-pattern flex flex-col relative text-slate-100 font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* --- HEADER --- */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-lg text-white shadow-md shadow-indigo-600/30">
            CS
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-400 bg-clip-text text-transparent">
              CS 마스터 클래스
            </h1>
            <p className="text-xs text-slate-500 font-medium">AI 학습 분석 플랫폼</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* API Setup Badge */}
          <button
            onClick={() => setIsApiPanelOpen(!isApiPanelOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
              apiKey 
                ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400' 
                : 'bg-indigo-950/30 border-indigo-900 text-indigo-400 hover:bg-indigo-950/50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-emerald-400 animate-pulse' : 'bg-indigo-400'}`} />
            {apiKey ? 'API 연결 중' : '시뮬레이션 모드'}
          </button>

          {isConfigured && (
            <button
              onClick={handleResetSession}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all text-slate-300"
            >
              주제 재설정
            </button>
          )}
        </div>
      </header>

      {/* --- API CONFIG OVERLAY --- */}
      {isApiPanelOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-fade-in">
            <h3 className="text-lg font-bold text-white mb-2">Anthropic API 키 설정</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              본 플랫폼은 Anthropic Claude API를 활용한 동적 지능형 학습을 제공합니다. 
              키를 비워둘 시 엄선된 로컬 CS 커리큘럼 데이터베이스(시뮬레이션 모드)로 작동합니다.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">API Key</label>
                <input
                  type="password"
                  placeholder="sk-ant-..."
                  value={apiInput}
                  onChange={(e) => setApiInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  onClick={() => setIsApiPanelOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-750 transition"
                >
                  취소
                </button>
                <button
                  onClick={handleSaveApiKey}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30"
                >
                  저장 및 적용
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- NOTIFICATIONS BAR --- */}
      {(errorMsg || successMsg) && (
        <div className={`px-6 py-3 border-b text-center text-sm font-semibold transition-all duration-300 ${
          errorMsg 
            ? 'bg-rose-950/40 border-rose-900/60 text-rose-300' 
            : 'bg-emerald-950/40 border-emerald-900/60 text-emerald-300'
        }`}>
          {errorMsg ? `[오류] ${errorMsg}` : successMsg}
        </div>
      )}

      {/* --- ACTIVE CONTENT BODY --- */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* BLOCKER: INITIAL SESSION SELECTION SCREEN */}
        {!isConfigured ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-xl bg-slate-900/80 border border-slate-850 rounded-2xl p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
              
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <h2 className="text-2xl font-black text-white text-center tracking-tight mb-8">
                학습 세션 초기화
              </h2>

              <div className="space-y-6">
                {/* 1. CS Topic selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    1. 학습할 CS 주제를 선택해주세요
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['운영체제', '네트워크', '자료구조', '데이터베이스', '알고리즘', '기타'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTopic(t)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition border ${
                          topic === t 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Level selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    2. 학습 수준을 선택해주세요
                  </label>
                  <div className="flex gap-2">
                    {['초급', '중급', '고급'].map((l) => (
                      <button
                        key={l}
                        onClick={() => setLevel(l)}
                        className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition border ${
                          level === l 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Mode selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    3. 모드를 선택해주세요
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['학습', '퀴즈', '시험', '오답노트', '취약점 진단'].map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition border ${
                          mode === m 
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit action */}
                <div className="pt-4">
                  <button
                    onClick={() => setIsConfigured(true)}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-indigo-600/30 transition-all duration-200 transform active:scale-98"
                  >
                    학습 시작하기
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* --- DASHBOARD SIDEBAR (CONFIG & STATE) --- */}
            <aside className="w-full md:w-64 bg-slate-900/40 border-r border-slate-900 p-6 flex flex-col gap-6 shrink-0">
              
              {/* CURRENT CONFIG CARD */}
              <div className="bg-slate-900 border border-slate-850 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">설정된 정보</h3>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">학습 영역:</span>
                    <span className="font-semibold text-indigo-400">{topic}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">학습 수준:</span>
                    <span className="font-semibold text-indigo-400">{level}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">진행 모드:</span>
                    <span className="font-semibold text-indigo-400">{mode}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col gap-1.5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">주제 바로 변경</span>
                  <div className="grid grid-cols-3 gap-1">
                    {['운영체제', '네트워크', '자료구조', '데이터베이스', '알고리즘', '기타'].map(t => (
                      <button
                        key={t}
                        onClick={() => setTopic(t)}
                        className={`py-1 text-[10px] font-bold rounded ${
                          topic === t ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t.substring(0, 2)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* STUDY STATS CARD */}
              <div className="bg-slate-900 border border-slate-850 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">학습 통계</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">종합 정답률</span>
                      <span className="font-bold text-white">
                        {stats.totalSolved > 0 ? Math.round((stats.correctCount / stats.totalSolved) * 100) : 0}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500" 
                        style={{ width: `${stats.totalSolved > 0 ? Math.round((stats.correctCount / stats.totalSolved) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-slate-950/60 p-2 rounded-lg">
                      <span className="block text-[10px] text-slate-500 font-semibold">풀이 문제</span>
                      <span className="text-sm font-bold text-white">{stats.totalSolved}</span>
                    </div>
                    <div className="bg-slate-950/60 p-2 rounded-lg">
                      <span className="block text-[10px] text-slate-500 font-semibold">오답 노트</span>
                      <span className="text-sm font-bold text-rose-400">{incorrectNotes.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* MODE SELECTOR */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">모드 전환</span>
                {['학습', '퀴즈', '시험', '오답노트', '취약점 진단'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                      mode === m 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'bg-slate-900/50 text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    {m} 모드
                  </button>
                ))}
              </div>
            </aside>

            {/* --- CORE WORKSPACE VIEWPORT --- */}
            <main className="flex-1 p-6 overflow-y-auto max-w-5xl mx-auto w-full">
              
              {/* LOADING INDICATOR LAYER */}
              {isLoading ? (
                <div className="h-64 flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border-4 border-indigo-600/30 border-t-indigo-500 rounded-full animate-spin" />
                  <span className="text-xs text-slate-400 font-medium">데이터를 분석 및 로딩 중입니다...</span>
                </div>
              ) : (
                <div className="animate-slide-up">
                  
                  {/* ======================================= */}
                  {/* --- 1. LEARNING MODE --- */}
                  {/* ======================================= */}
                  {mode === '학습' && conceptData && (
                    <div className="space-y-6">
                      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                        
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-900 text-[10px] font-bold">
                              CS 핵심 이론
                            </span>
                            <h2 className="text-xl font-bold text-white mt-2 mb-1">{conceptData.concept}</h2>
                          </div>
                        </div>

                        {/* STEP 1: Core Definition */}
                        <div className="mb-6 bg-slate-950/50 border border-slate-850 rounded-xl p-4">
                          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                            1단계: 핵심 정의
                          </h3>
                          <p className="text-sm text-slate-200 leading-relaxed font-medium">
                            {conceptData.definition}
                          </p>
                        </div>

                        {/* STEP 2: Principle */}
                        <div className="mb-6">
                          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                            2단계: 동작 원리
                          </h3>
                          <div className="text-sm text-slate-300 leading-relaxed space-y-2 whitespace-pre-line bg-slate-950/20 p-4 rounded-xl border border-slate-900">
                            {conceptData.principle}
                          </div>
                        </div>

                        {/* STEP 3: Example / Code */}
                        <div className="mb-6">
                          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                            3단계: 코드 및 사례 실습
                          </h3>
                          <pre className="bg-slate-950 border border-slate-850 rounded-xl p-4 text-xs font-mono text-indigo-200 overflow-x-auto leading-relaxed">
                            <code>{conceptData.example}</code>
                          </pre>
                        </div>

                        {/* STEP 4: Related */}
                        <div className="mb-4">
                          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                            4단계: 연계 심화 안내
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {conceptData.related}
                          </p>
                        </div>
                      </div>

                      {/* CALL TO ACTION: Suggest Quiz */}
                      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 border border-indigo-900/60 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                          <h4 className="text-sm font-bold text-white mb-1">이 개념에 대해 퀴즈를 풀어볼까요?</h4>
                          <p className="text-xs text-slate-400">학습한 개념의 이론 구조를 확인하고 실력을 평가합니다.</p>
                        </div>
                        <button
                          onClick={() => setMode('퀴즈')}
                          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs tracking-wider transition shadow-md shadow-indigo-600/30"
                        >
                          퀴즈 풀기
                        </button>
                      </div>

                      {/* Concept search/jump */}
                      <div className="bg-slate-900 border border-slate-850 rounded-xl p-4">
                        <h4 className="text-xs font-bold text-slate-400 mb-2">원하는 개념 직접 검색 학습</h4>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="예: 가상 메모리, TCP 연결..."
                            value={customConcept}
                            onChange={(e) => setCustomConcept(e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                          />
                          <button
                            onClick={() => {
                              if (customConcept.trim()) {
                                fetchConcept(customConcept);
                              }
                            }}
                            className="px-4 py-1.5 rounded-lg bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold transition"
                          >
                            학습 요청
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ======================================= */}
                  {/* --- 2. QUIZ MODE --- */}
                  {/* ======================================= */}
                  {mode === '퀴즈' && quizData && (
                    <div className="space-y-6">
                      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />

                        <div className="flex justify-between items-center mb-4">
                          <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-900 text-[10px] font-bold">
                            난이도: {quizData.level} | 주제: {quizData.topic}
                          </span>
                        </div>

                        {/* Question Text */}
                        <div className="mb-6">
                          <p className="text-base font-bold text-white leading-relaxed">
                            {quizData.question}
                          </p>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                          {quizData.options.map((opt, idx) => {
                            const choiceLetter = String.fromCharCode(65 + idx); // A, B, C, D
                            const isSelected = quizUserChoice === choiceLetter;
                            const isCorrectAns = choiceLetter === quizData.answer;
                            
                            let btnStyle = 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-300';
                            
                            if (quizAnswered) {
                              if (isCorrectAns) {
                                btnStyle = 'bg-emerald-950/40 border-emerald-800 text-emerald-300';
                              } else if (isSelected) {
                                btnStyle = 'bg-rose-950/40 border-rose-800 text-rose-300';
                              } else {
                                btnStyle = 'bg-slate-950 border-slate-900 text-slate-600 opacity-60';
                              }
                            } else if (isSelected) {
                              btnStyle = 'bg-indigo-950 border-indigo-600 text-indigo-300';
                            }

                            return (
                              <button
                                key={idx}
                                disabled={quizAnswered}
                                onClick={() => handleQuizAnswer(choiceLetter)}
                                className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition-all duration-200 ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {/* FEEDBACK MODULE */}
                        {quizAnswered && (
                          <div className={`mt-6 rounded-xl border p-4 animate-fade-in ${
                            quizIsCorrect 
                              ? 'bg-emerald-950/20 border-emerald-900/60 text-slate-200' 
                              : 'bg-rose-950/20 border-rose-900/60 text-slate-200'
                          }`}>
                            <h4 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${quizIsCorrect ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                              {quizIsCorrect ? '정답 확인 (정답입니다)' : `틀렸습니다. 정답은 [${quizData.answer}]입니다.`}
                            </h4>
                            
                            <p className="text-sm font-bold text-slate-200 mb-2 leading-relaxed">
                              {quizData.explanation}
                            </p>
                            
                            <div className="pt-2 border-t border-slate-850 mt-2">
                              <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                                {quizData.supplementary}
                              </p>
                            </div>

                            {quizData.keyword && (
                              <div className="mt-3 flex gap-2 items-center">
                                <span className="text-[10px] text-slate-500 font-bold uppercase">핵심 키워드:</span>
                                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-400 text-[10px] font-bold">
                                  {quizData.keyword}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Load Another Button */}
                      {quizAnswered && (
                        <button
                          onClick={fetchQuiz}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 transition text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20"
                        >
                          다음 퀴즈로 진행하기
                        </button>
                      )}
                    </div>
                  )}

                  {/* ======================================= */}
                  {/* --- 3. EXAM MODE --- */}
                  {/* ======================================= */}
                  {mode === '시험' && (
                    <div className="space-y-6">
                      
                      {/* 3A. PRE-EXAM SCREEN */}
                      {!examStarted && !examCompleted && (
                        <div className="bg-slate-900 border border-slate-850 rounded-2xl p-8 text-center shadow-xl">
                          <h2 className="text-lg font-bold text-white mb-2">CS 평가 고사 개설</h2>
                          <p className="text-xs text-slate-400 mb-6 leading-relaxed max-w-md mx-auto">
                            선택하신 영역({topic}) 및 난이도({level})에 준수하여 종합 진단 5문항이 임의 출제됩니다.
                            시험 도중에는 해설 및 정오답 피드백이 제공되지 않습니다.
                          </p>

                          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 max-w-sm mx-auto mb-6 text-left space-y-2">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-500">총 출제 문항:</span>
                              <span className="text-white">5문제</span>
                            </div>
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-500">제한 시간:</span>
                              <span className="text-white">10분 (600초)</span>
                            </div>
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-500">주의사항:</span>
                              <span className="text-rose-400">도중 이탈 시 무효 처리됩니다.</span>
                            </div>
                          </div>

                          <button
                            onClick={startExam}
                            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 transition text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/20"
                          >
                            종합 시험 시작하기
                          </button>
                        </div>
                      )}

                      {/* 3B. ACTIVE EXAM IN-PROGRESS */}
                      {examStarted && !examCompleted && examQuestions.length > 0 && (
                        <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                          
                          {/* Timer & Progress */}
                          <div className="flex justify-between items-center border-b border-slate-850 pb-4 mb-6">
                            <div>
                              <span className="text-[10px] text-slate-500 font-bold uppercase block">진행 상황</span>
                              <span className="text-sm font-extrabold text-white">
                                {currentExamIdx + 1} / {examQuestions.length} 문항
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-500 font-bold uppercase block">남은 시간</span>
                              <span className={`text-sm font-extrabold font-mono ${examSecondsLeft < 60 ? 'text-rose-400 animate-pulse' : 'text-white'}`}>
                                {Math.floor(examSecondsLeft / 60).toString().padStart(2, '0')}:{(examSecondsLeft % 60).toString().padStart(2, '0')}
                              </span>
                            </div>
                          </div>

                          {/* Question */}
                          <div className="mb-6">
                            <h3 className="text-sm font-bold text-slate-200 leading-relaxed">
                              {examQuestions[currentExamIdx].question}
                            </h3>
                          </div>

                          {/* Options */}
                          <div className="grid grid-cols-1 gap-2.5 mb-8">
                            {examQuestions[currentExamIdx].options.map((opt, idx) => {
                              const choiceLetter = String.fromCharCode(65 + idx);
                              const isSelected = examAnswers[currentExamIdx] === choiceLetter;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => handleExamSelectAnswer(choiceLetter)}
                                  className={`w-full text-left p-4 rounded-xl border text-xs font-semibold transition-all ${
                                    isSelected 
                                      ? 'bg-indigo-950 border-indigo-600 text-indigo-300' 
                                      : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          {/* Action Button */}
                          <button
                            onClick={nextExamQuestion}
                            disabled={!examAnswers[currentExamIdx]}
                            className={`w-full py-3.5 rounded-xl font-bold text-xs tracking-wider transition ${
                              examAnswers[currentExamIdx]
                                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                                : 'bg-slate-950 text-slate-600 border border-slate-850 cursor-not-allowed'
                            }`}
                          >
                            {currentExamIdx === examQuestions.length - 1 ? '시험 종료 및 제출' : '다음 문제로 진행'}
                          </button>
                        </div>
                      )}

                      {/* 3C. EXAM SCORECARD RESULT */}
                      {examCompleted && examResults && (
                        <div className="space-y-6 animate-fade-in">
                          
                          {/* Main Score Box */}
                          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden text-center">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
                            
                            <h2 className="text-base font-bold text-white mb-6">종합 평가 성적표</h2>
                            
                            <div className="w-24 h-24 rounded-full border-4 border-indigo-600/30 border-t-indigo-500 flex items-center justify-center mx-auto mb-4">
                              <div className="text-center">
                                <span className="block text-2xl font-black text-white">{examResults.score}</span>
                                <span className="text-[10px] font-bold text-slate-500">점</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto mb-6">
                              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                                <span className="block text-[9px] text-slate-500 font-bold uppercase">정답률</span>
                                <span className="text-xs font-bold text-emerald-400">
                                  {Math.round((examResults.correctCount / examResults.totalQuestions) * 100)}%
                                </span>
                              </div>
                              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                                <span className="block text-[9px] text-slate-500 font-bold uppercase">정답 수</span>
                                <span className="text-xs font-bold text-white">
                                  {examResults.correctCount} / {examResults.totalQuestions}
                                </span>
                              </div>
                              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                                <span className="block text-[9px] text-slate-500 font-bold uppercase">소요 시간</span>
                                <span className="text-xs font-bold text-indigo-400">
                                  {examResults.elapsedTimeFormatted}
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={resetExamState}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition text-white text-xs font-bold rounded-lg"
                            >
                              재시험 신청
                            </button>
                          </div>

                          {/* Review Details */}
                          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
                            <h3 className="text-sm font-bold text-white mb-4">출제 문항 오답 분석 요약</h3>
                            
                            <div className="space-y-4">
                              {examResults.items.map((item, idx) => (
                                <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-850 text-xs">
                                  <div className="flex justify-between items-start gap-2 mb-2">
                                    <span className="font-extrabold text-slate-400">문제 {idx + 1}</span>
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                      item.isCorrect 
                                        ? 'bg-emerald-950 border border-emerald-900 text-emerald-400' 
                                        : 'bg-rose-950 border border-rose-905 text-rose-400'
                                    }`}>
                                      {item.isCorrect ? '정답' : '오답'}
                                    </span>
                                  </div>
                                  <p className="text-slate-200 font-semibold mb-2 leading-relaxed">{item.question}</p>
                                  <div className="grid grid-cols-2 gap-2 text-[10px] mb-2 font-mono">
                                    <span className="text-slate-400">제출 답안: <strong className="text-white">{item.userAns}</strong></span>
                                    <span className="text-slate-400">실제 정답: <strong className="text-indigo-400">{item.correctAns}</strong></span>
                                  </div>
                                  <p className="text-[11px] text-slate-450 border-t border-slate-900 pt-2 leading-relaxed">
                                    {item.explanation}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      )}

                    </div>
                  )}

                  {/* ======================================= */}
                  {/* --- 4. INCORRECT ANSWER NOTE MODE --- */}
                  {/* ======================================= */}
                  {mode === '오답노트' && (
                    <div className="space-y-6">
                      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
                        
                        <div className="flex justify-between items-center mb-6">
                          <div>
                            <h2 className="text-lg font-bold text-white">오답 관리 대장</h2>
                            <p className="text-xs text-slate-400">풀이 중 취약 오류로 축적된 문항들의 통계 보존 리스트입니다.</p>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-rose-950 border border-rose-900 text-rose-400 text-xs font-bold">
                            보관: {incorrectNotes.length}건
                          </span>
                        </div>

                        {incorrectNotes.length === 0 ? (
                          <div className="text-center py-12 bg-slate-950/40 border border-slate-900 rounded-xl">
                            <span className="block text-2xl mb-2">⭐</span>
                            <p className="text-xs text-slate-500">기록된 오답 문항이 존재하지 않습니다. 모든 CS 문제를 완벽 격파했습니다.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase">
                                  <th className="py-3 px-2">주제</th>
                                  <th className="py-3 px-2">문제 요약</th>
                                  <th className="py-3 px-2 text-center">오답</th>
                                  <th className="py-3 px-2 text-center">정답</th>
                                  <th className="py-3 px-2">핵심 키워드</th>
                                  <th className="py-3 px-2 text-center">작업</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-850">
                                {incorrectNotes.map((note) => {
                                  const needsFocus = note.failCount >= 2;
                                  return (
                                    <tr key={note.id || note.question} className="hover:bg-slate-900/60 transition">
                                      <td className="py-3 px-2">
                                        <div className="flex flex-col gap-0.5">
                                          <span className="font-bold text-slate-300">{note.topic}</span>
                                          <span className="text-[9px] text-indigo-400 font-semibold">{note.level}</span>
                                        </div>
                                      </td>
                                      <td className="py-3 px-2 max-w-xs truncate text-slate-200" title={note.question}>
                                        {note.question}
                                      </td>
                                      <td className="py-3 px-2 text-center font-bold text-rose-400 font-mono">
                                        {note.userIncorrectAnswer}
                                      </td>
                                      <td className="py-3 px-2 text-center font-bold text-emerald-400 font-mono">
                                        {note.answer}
                                      </td>
                                      <td className="py-3 px-2">
                                        <div className="flex flex-col gap-1 items-start">
                                          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-850 text-[10px] text-slate-400 font-bold">
                                            {note.keyword}
                                          </span>
                                          {needsFocus && (
                                            <span className="px-1.5 py-0.5 rounded bg-rose-950/40 border border-rose-900 text-[8px] text-rose-400 font-extrabold animate-pulse">
                                              집중 학습 필요
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                      <td className="py-3 px-2 text-center">
                                        <button
                                          onClick={() => openRetryModal(note)}
                                          className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition"
                                        >
                                          재도전
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ======================================= */}
                  {/* --- 5. WEAKNESS DIAGNOSIS MODE --- */}
                  {/* ======================================= */}
                  {mode === '취약점 진단' && diagnosisData && (
                    <div className="space-y-6">
                      
                      {/* Top 3 Weakness Table */}
                      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
                        <h2 className="text-base font-bold text-white mb-1">약점 분석 대시보드</h2>
                        <p className="text-xs text-slate-400 mb-6">오답 축적 패턴을 분석하여 규명한 핵심 보강 목록입니다.</p>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs mb-4">
                            <thead>
                              <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase">
                                <th className="py-3 px-2">취약 주제 순위</th>
                                <th className="py-3 px-2 text-center">진단 정답률</th>
                                <th className="py-3 px-2">핵심 집중 보완 키워드</th>
                                <th className="py-3 px-2 text-center">작업</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-850">
                              {diagnosisData.topWeaknesses.map((weak, idx) => (
                                <tr key={idx} className="hover:bg-slate-900/60 transition">
                                  <td className="py-3.5 px-2">
                                    <div className="flex items-center gap-2">
                                      <span className="w-5 h-5 rounded bg-rose-950/60 border border-rose-900 flex items-center justify-center text-[10px] font-black text-rose-400">
                                        0{idx + 1}
                                      </span>
                                      <span className="font-bold text-slate-200">{weak.topic}</span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-2 text-center font-mono font-bold text-rose-400">
                                    {weak.correctRate}%
                                  </td>
                                  <td className="py-3.5 px-2 text-slate-400 font-medium">
                                    {weak.keywords}
                                  </td>
                                  <td className="py-3.5 px-2 text-center">
                                    <button
                                      onClick={() => handleApplyDiagnosisTopic(weak.topic)}
                                      className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 font-bold transition"
                                    >
                                      학습 전환
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Learning Path */}
                      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
                        <h3 className="text-sm font-bold text-white mb-4">추천 보강 로드맵</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(diagnosisData.learningPath).map(([keyTopic, steps], index) => (
                            <div key={index} className="bg-slate-950 border border-slate-850 rounded-xl p-4">
                              <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block mb-2">
                                {keyTopic} 연계 코스
                              </span>
                              
                              <div className="space-y-3">
                                {steps.map((stepText, sIdx) => (
                                  <div key={sIdx} className="flex gap-3 text-xs leading-relaxed">
                                    <span className="font-mono text-slate-500 font-bold">{sIdx + 1}.</span>
                                    <p className="text-slate-350">{stepText}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Next Goal Prompt */}
                      <div className="bg-gradient-to-r from-rose-950/20 to-slate-900 border border-rose-900/60 rounded-xl p-5">
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest block mb-1">
                          차기 세션 추천 목표
                        </span>
                        <p className="text-sm font-bold text-slate-200 leading-relaxed">
                          {diagnosisData.nextGoal}
                        </p>
                      </div>

                    </div>
                  )}

                </div>
              )}
            </main>
          </>
        )}
      </div>

      {/* --- RETRY OVERLAY MODAL --- */}
      {retryQuiz && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-2xl animate-fade-in relative">
            
            <button
              onClick={closeRetryModal}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 font-bold text-sm"
            >
              닫기
            </button>

            <div className="mb-4">
              <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900 text-[10px] font-bold">
                오답 복습: {retryQuiz.topic}
              </span>
            </div>

            <p className="text-sm font-bold text-white mb-6 leading-relaxed">
              {retryQuiz.question}
            </p>

            <div className="grid grid-cols-1 gap-2.5 mb-6">
              {retryQuiz.options.map((opt, idx) => {
                const choiceLetter = String.fromCharCode(65 + idx);
                const isSelected = retryUserChoice === choiceLetter;
                const isCorrect = choiceLetter === retryQuiz.answer;

                let btnStyle = 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-300';
                if (retryAnswered) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-950/40 border-emerald-800 text-emerald-300';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-950/40 border-rose-800 text-rose-300';
                  } else {
                    btnStyle = 'bg-slate-950 border-slate-900 text-slate-600 opacity-60';
                  }
                } else if (isSelected) {
                  btnStyle = 'bg-indigo-950 border-indigo-650 text-indigo-300';
                }

                return (
                  <button
                    key={idx}
                    disabled={retryAnswered}
                    onClick={() => handleRetryAnswer(choiceLetter)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {retryAnswered && (
              <div className={`p-4 rounded-xl border ${
                retryIsCorrect 
                  ? 'bg-emerald-950/20 border-emerald-900/60 text-slate-200' 
                  : 'bg-rose-950/20 border-rose-900/60 text-slate-200'
              }`}>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-2">
                  {retryIsCorrect ? '오답 해결 완료' : '재시도 실패'}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed mb-2">
                  {retryQuiz.explanation}
                </p>
                <p className="text-[10px] text-slate-500 leading-relaxed whitespace-pre-line border-t border-slate-850 pt-2">
                  {retryQuiz.supplementary}
                </p>
              </div>
            )}

            {retryAnswered && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={closeRetryModal}
                  className="px-5 py-2 rounded-lg bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold transition"
                >
                  리스트로 복귀
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- FOOTER --- */}
      <footer className="py-6 border-t border-slate-900 text-center text-[10px] text-slate-600 font-medium">
        © 2026 CS 마스터 클래스. All Rights Reserved. 본 교육 과정은 엄격한 학술 가이드라인을 준수합니다.
      </footer>
    </div>
  );
}
