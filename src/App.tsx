
import React, { useEffect, useState } from "react";
import "./App.css";

type Tab = "home" | "tutor" | "yokdil" | "ales" | "bio";

type Message = {
  role: "tutor" | "student";
  text: string;
};

const vocabulary = [
  { en: "Gene expression", tr: "Gen ifadesi", ar: "التعبير الجيني", example: "Gene expression can be regulated by environmental factors." },
  { en: "Genetic engineering", tr: "Genetik mühendisliği", ar: "الهندسة الوراثية", example: "Genetic engineering allows scientists to modify DNA." },
  { en: "Stem cell", tr: "Kök hücre", ar: "خلية جذعية", example: "Stem cells can differentiate into specialized cells." },
  { en: "Mutation", tr: "Mutasyon", ar: "طفرة جينية", example: "A mutation may affect protein function." },
  { en: "Gene therapy", tr: "Gen tedavisi", ar: "العلاج الجيني", example: "Gene therapy aims to treat diseases by modifying genetic material." },
  { en: "Genome", tr: "Genom", ar: "الجينوم", example: "The human genome contains genetic information." },
];

const tasks = [
  "Review 10 academic English words",
  "Practice one YÖKDİL reading passage",
  "Learn 3 biotechnology terms",
  "Complete today's mini quiz",
];

function App() {
  useEffect(() => {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
}, []);
  const [tab, setTab] = useState<Tab>("home");
  const [name, setName] = useState(
    () => localStorage.getItem("bloom-name") || "Learner"
  );
  const [completed, setCompleted] = useState<string[]>(
    () => JSON.parse(localStorage.getItem("bloom-tasks") || "[]")
  );
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "tutor",
      text: "Merhaba! Welcome to Bloom Study 🌷 I'm your learning coach. Shall we improve your English together today?",
    },
  ]);
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("adaptive");
  const [vocabIndex, setVocabIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [streak] = useState(1);

  useEffect(() => {
    localStorage.setItem("bloom-name", name);
  }, [name]);

  useEffect(() => {
    localStorage.setItem("bloom-tasks", JSON.stringify(completed));
  }, [completed]);

  const progress = Math.round((completed.length / tasks.length) * 100);

  function toggleTask(task: string) {
    setCompleted(old =>
      old.includes(task)
        ? old.filter(item => item !== task)
        : [...old, task]
    );
  }

  function tutorReply(input: string) {
    const text = input.toLowerCase();

    if (language === "turkish") {
      return "Harika! Şimdi bunu birlikte inceleyelim. İngilizce bir cümle kurmayı dene. Sana adım adım yardımcı olacağım. 🌷";
    }

    if (language === "english") {
      return "Great effort! Let's improve your English step by step. Try to explain your idea in a complete sentence. I'll help you correct it.";
    }

    if (/gene|dna|cell|protein|genetic|mutation|stem/i.test(text)) {
      return "Excellent scientific topic! 🧬 Let's learn it in context. Try to explain this concept in English. سأساعدك بالمصطلحات العربية والتركية عند الحاجة.";
    }

    if (/hello|hi|merhaba|selam/i.test(text)) {
      return "Merhaba! 🌸 Bugün İngilizce pratiği yapalım mı? Let's practice together!";
    }

    if (/grammar|قاعد|gramer/i.test(text)) {
      return "Çok güzel! Let's study grammar with examples. First, write one sentence in English, and we'll analyze its structure together.";
    }

    return "Güzel bir deneme! 🌷 Let's work on your English together. Can you explain your idea in one more sentence? لا تخافي من الأخطاء، سنتعلم منها.";
  }

  function sendMessage() {
    if (!message.trim()) return;
    const current = message.trim();

    setMessages(old => [...old, { role: "student", text: current }]);
    setMessage("");

    window.setTimeout(() => {
      setMessages(old => [
        ...old,
        { role: "tutor", text: tutorReply(current) },
      ]);
    }, 500);
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      alert("Speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang =
      language === "turkish" ? "tr-TR" : "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function listen() {
    const SpeechRecognitionAPI = (
      window as Window & {
        SpeechRecognition?: new () => any;
        webkitSpeechRecognition?: new () => any;
      }
    ).SpeechRecognition ||
      (window as Window & {
        webkitSpeechRecognition?: new () => any;
      }).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("Voice input is not supported here. Try Chrome on Android.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang =
      language === "turkish" ? "tr-TR" : "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      setMessage(event.results[0][0].transcript);
    };
    recognition.onerror = () => {
      alert("Voice recognition failed. Please try again.");
    };
    recognition.start();
  }

  const currentWord = vocabulary[vocabIndex];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">✿</span>
          <div>
            <h1>Shosho Study LAB</h1>
            <small>Your personal learning joureny</small>
          </div>
        </div>
        <div className="avatar">B</div>
      </header>

      <main>
        {tab === "home" && (
          <section className="page">
            <div className="welcome">
              <span className="eyebrow">YOUR PERSONAL LEARNING SPACE</span>
              <h2>Hello, {name || "Learner"}! 🌷</h2>
              <p>Small steps every day create great achievements.</p>
              <input
                className="name-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                aria-label="Your name"
              />
            </div>

            <div className="progress-card">
              <div className="progress-heading">
                <div>
                  <span className="eyebrow">DAILY GOAL</span>
                  <h3>Your learning journey</h3>
                </div>
                <span className="progress-number">{progress}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p>{completed.length} of {tasks.length} tasks completed</p>
            </div>

            <div className="section-heading">
              <h3>Today's Study Plan</h3>
              <span>Daily checklist</span>
            </div>

            <div className="task-list">
              {tasks.map(task => (
                <label className="task" key={task}>
                  <input
                    type="checkbox"
                    checked={completed.includes(task)}
                    onChange={() => toggleTask(task)}
                  />
                  <span>{task}</span>
                </label>
              ))}
            </div>

            <div className="stats-grid">
              <div className="stat-card pink">
                <span>🔥</span>
                <strong>{streak}</strong>
                <small>Study streak</small>
              </div>
              <div className="stat-card purple">
                <span>📚</span>
                <strong>{completed.length}</strong>
                <small>Tasks done</small>
              </div>
              <div className="stat-card green">
                <span>🧬</span>
                <strong>{vocabulary.length}</strong>
                <small>Bio terms</small>
              </div>
            </div>

            <button className="primary-button" onClick={() => setTab("tutor")}>
              Start learning with your tutor →
            </button>
          </section>
        )}

        {tab === "tutor" && (
          <section className="page">
            <div className="page-title">
              <span className="eyebrow">YOUR AI LEARNING COMPANION</span>
              <h2>Let's talk! 💬</h2>
              <p>Practice English, Turkish and Arabic.</p>
            </div>

            <div className="language-select">
              <label htmlFor="language">Tutor language</label>
              <select
                id="language"
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                <option value="adaptive">Adaptive / متعدد اللغات</option>
                <option value="turkish">Turkish</option>
                <option value="english">English</option>
              </select>
            </div>

            <div className="chat-box">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`chat-message ${msg.role}`}
                >
                  <span className="chat-label">
                    {msg.role === "tutor" ? "YOUR TUTOR 🌷" : "YOU"}
                  </span>
                  <p>{msg.text}</p>
                  {msg.role === "tutor" && (
                    <button
                      className="sound-button"
                      onClick={() => speak(msg.text)}
                      aria-label="Listen to tutor"
                    >
                      🔊 Listen
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="chat-input">
              <button className="voice-button" onClick={listen}>🎙️</button>
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="Write your message..."
              />
              <button className="send-button" onClick={sendMessage}>➤</button>
            </div>
            <p className="note">Demo tutor: responses are currently simulated, not AI-generated.</p>
          </section>
        )}

        {tab === "yokdil" && (
          <section className="page">
            <div className="page-title">
              <span className="eyebrow">ACADEMIC ENGLISH</span>
              <h2>YÖKDİL Preparation 📖</h2>
              <p>Build your academic vocabulary and reading skills.</p>
            </div>
            <div className="lesson-card">
              <span className="lesson-icon">📘</span>
              <h3>Academic Vocabulary</h3>
              <p>Learn useful academic words and practice them in context.</p>
              <button className="primary-button" onClick={() => setTab("bio")}>
                Explore scientific vocabulary →
              </button>
            </div>
            <div className="lesson-card">
              <span className="lesson-icon">📝</span>
              <h3>Reading Comprehension</h3>
              <p>Practice identifying the main idea and understanding academic texts.</p>
              <span className="coming-soon">Next module</span>
            </div>
            <div className="lesson-card">
              <span className="lesson-icon">🔤</span>
              <h3>Grammar & Sentence Structure</h3>
              <p>Work on tenses, clauses, connectors and academic sentence patterns.</p>
              <span className="coming-soon">Next module</span>
            </div>
          </section>
        )}

        {tab === "ales" && (
          <section className="page">
            <div className="page-title">
              <span className="eyebrow">TURKISH GRADUATE EXAM</span>
              <h2>ALES Preparation 🧠</h2>
              <p>Improve your quantitative and verbal reasoning.</p>
            </div>
            <div className="stats-grid">
              <div className="lesson-card">
                <span className="lesson-icon">🔢</span>
                <h3>Sayısal</h3>
                <p>Mathematics, numerical reasoning and problem solving.</p>
              </div>
              <div className="lesson-card">
                <span className="lesson-icon">📚</span>
                <h3>Sözel</h3>
                <p>Reading comprehension, logic and verbal reasoning.</p>
              </div>
            </div>
            <div className="info-box">
              ALES is a separate Turkish-language aptitude exam. Its preparation is independent of YÖKDİL.
            </div>
          </section>
        )}

        {tab === "bio" && (
          <section className="page">
            <div className="page-title">
              <span className="eyebrow">SCIENTIFIC ENGLISH LAB</span>
              <h2>Biotechnology 🧬</h2>
              <p>Learn scientific language through your field.</p>
            </div>

            <div className="vocab-card">
              <span className="eyebrow">SCIENTIFIC VOCABULARY</span>
              <span className="dna-icon">🧬</span>
              <h2>{currentWord.en}</h2>
              <button
                className="sound-button"
                onClick={() => speak(currentWord.en)}
              >
                🔊 Pronunciation
              </button>

              <div className="example-box">
                <span>EXAMPLE SENTENCE</span>
                <p>{currentWord.example}</p>
              </div>

              {showTranslation && (
                <div className="translation">
                  <p><strong>Türkçe:</strong> {currentWord.tr}</p>
                  <p><strong>العربية:</strong> {currentWord.ar}</p>
                </div>
              )}

              <button
                className="secondary-button"
                onClick={() => setShowTranslation(!showTranslation)}
              >
                {showTranslation ? "Hide translation" : "Show translation"}
              </button>

              <div className="word-navigation">
                <button
                  onClick={() => {
                    setVocabIndex((vocabIndex - 1 + vocabulary.length) % vocabulary.length);
                    setShowTranslation(false);
                  }}
                >
                  ← Previous
                </button>
                <span>{vocabIndex + 1} / {vocabulary.length}</span>
                <button
                  onClick={() => {
                    setVocabIndex((vocabIndex + 1) % vocabulary.length);
                    setShowTranslation(false);
                  }}
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="info-box">
              Scientific definitions and examples in this first version are introductory learning material. We will add verified scientific articles and video lessons in a later module.
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        {([
          ["home", "⌂", "Home"],
          ["tutor", "♡", "Tutor"],
          ["yokdil", "▤", "YÖKDİL"],
          ["ales", "✧", "ALES"],
          ["bio", "🧬", "Bio Lab"],
        ] as [Tab, string, string][]).map(([id, icon, label]) => (
          <button
            key={id}
            className={tab === id ? "nav-item active" : "nav-item"}
            onClick={() => setTab(id)}
          >
            <span>{icon}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
