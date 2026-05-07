// Lumen — Voice mode (full screen) + Document viewer + States (empty/upload/loading/error)

/* ============ 4. Voice mode ============ */
function ScreenVoice({ theme = "light" }) {
  return (
    <Frame theme={theme}>
      <div className="aurora"><div className="blob3" /></div>

      {/* top bar */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 28px" }}>
        <button className="btn-glass btn" style={{ height: 36, fontSize: 13 }}>
          <Icon name="back" size={14}/> К чату
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-2)" }}>
          <span className="chip" style={{ background: "var(--surface-strong)" }}>
            <span className="chip-dot" style={{ background: "#E16F4D" }} /> Слушаю · 00:14
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="icon-btn btn-glass" style={{ width: 36, height: 36, borderRadius: "50%" }}><Icon name="sound" size={15}/></button>
          <button className="icon-btn btn-glass" style={{ width: 36, height: 36, borderRadius: "50%" }}><Icon name="settings" size={15}/></button>
        </div>
      </div>

      {/* center stage */}
      <div style={{ flex: 1, position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}>
        <div style={{ fontSize: 12.5, color: "var(--ink-3)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Голосовой режим · Эксперт ЦУ
        </div>

        <div className="voice-ring active">
          <div className="ring" />
          <div className="ring r2" />
          <div className="ring r3" />
          <div style={{ position: "relative", zIndex: 2, width: 220, height: 220, borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #FFFFFF, var(--lavender) 60%, var(--indigo) 130%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 30px 80px rgba(100,90,200,0.35), inset 0 2px 4px rgba(255,255,255,.7)"
          }}>
            <Mira size={140} hue="mint" state="listening" />
          </div>
        </div>

        {/* live transcript */}
        <div style={{ width: 520, textAlign: "center" }}>
          <div className="display" style={{ fontSize: 28, lineHeight: 1.25, color: "var(--ink)" }}>
            «Расскажи про общежития для<br/> магистрантов первого курса»
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: "var(--ink-3)", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Icon name="wave" size={12}/> распознавание речи · ru-RU
          </div>
        </div>

        {/* waveform */}
        <div style={{ display: "flex", gap: 4, alignItems: "center", height: 48 }}>
          {Array.from({ length: 48 }).map((_, i) => {
            const h = 6 + Math.abs(Math.sin(i * 0.6)) * 36 + (i % 4 === 0 ? 8 : 0);
            return <span key={i} style={{
              width: 3, height: h, borderRadius: 2,
              background: i < 32 ? "var(--indigo)" : "var(--ink-4)",
              opacity: i < 32 ? 0.85 : 0.3,
            }} />;
          })}
        </div>
      </div>

      {/* bottom controls */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "center", gap: 16, padding: "24px 28px 32px", alignItems: "center" }}>
        <button className="icon-btn btn-glass" style={{ width: 56, height: 56, borderRadius: "50%" }}>
          <Icon name="x" size={20}/>
        </button>
        <button style={{
          width: 84, height: 84, borderRadius: "50%", border: 0, cursor: "pointer",
          background: "linear-gradient(160deg, #E16F4D, #C44A2A)",
          color: "#fff", boxShadow: "0 12px 28px rgba(196, 74, 42, .45)",
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <Icon name="stop" size={26} color="currentColor"/>
        </button>
        <button className="icon-btn btn-glass" style={{ width: 56, height: 56, borderRadius: "50%" }}>
          <Icon name="chat" size={20}/>
        </button>
      </div>
    </Frame>
  );
}
window.ScreenVoice = ScreenVoice;

/* ============ 5. Document viewer (full) ============ */
function ScreenDoc({ theme = "light" }) {
  return (
    <Frame theme={theme}>
      <div style={{ display: "flex", height: "100%" }}>
        <AppSidebar active="c0" chats={TU_CHATS} />
        <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, background: "var(--bg-warm)" }}>
          <header style={{ padding: "14px 28px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button className="icon-btn"><Icon name="back" size={16}/></button>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>bp-2026.txt</div>
                <div style={{ fontSize: 11, color: "var(--ink-3)" }}>загружено 4 мая · 38 КБ · 14 фрагментов</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost" style={{ height: 34, fontSize: 12.5 }}><Icon name="search" size={13}/> Поиск</button>
              <button className="btn" style={{ height: 34, fontSize: 12.5 }}><Icon name="chat" size={13} color="currentColor"/> Спросить</button>
            </div>
          </header>

          <div className="scroll" style={{ flex: 1, display: "flex", justifyContent: "center", padding: "32px 28px" }}>
            <article style={{ width: 720, background: "var(--surface-strong)", border: "1px solid var(--line)", borderRadius: 18, padding: "44px 56px", fontSize: 14, lineHeight: 1.75, color: "var(--ink-2)", boxShadow: "var(--shadow-1)" }}>
              <div className="display" style={{ fontSize: 28, color: "var(--ink)", marginBottom: 6 }}>Бюджетные места — приёмная кампания 2026</div>
              <div style={{ fontSize: 12, color: "var(--ink-3)", marginBottom: 28, fontFamily: "var(--font-mono)" }}>centraluniv / admissions / 2026</div>

              <h3 style={{ fontSize: 16, color: "var(--ink)", marginBottom: 8, fontWeight: 500 }}>1. Распределение мест</h3>
              <p style={{ marginBottom: 16 }}>Центральный университет объявляет следующее распределение бюджетных мест на программы магистратуры в 2026 году.</p>

              <div style={{ background: "var(--lavender-soft)", borderRadius: 12, padding: "16px 20px", borderLeft: "3px solid var(--indigo)", margin: "0 0 18px", color: "var(--ink)" }}>
                <span style={{ fontSize: 11, color: "var(--indigo)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>ИСТОЧНИК №1 · 94%</span>
                <p style={{ marginTop: 6, fontSize: 14.5 }}>Искусственный интеллект — <b>120 мест</b>, из них <b>30 по БВИ</b>. Прикладная математика — 95 мест.</p>
              </div>

              <h3 style={{ fontSize: 16, color: "var(--ink)", margin: "20px 0 8px", fontWeight: 500 }}>2. Сроки и порядок</h3>
              <p style={{ marginBottom: 12 }}>Приём документов — с 15 июня по 25 июля включительно. Зачисление — 9 августа.</p>

              <h3 style={{ fontSize: 16, color: "var(--ink)", margin: "20px 0 8px", fontWeight: 500 }}>3. Вступительные испытания</h3>
              <p style={{ marginBottom: 12 }}>Программа испытаний включает собеседование с комиссией и письменное задание по профильному предмету.</p>

              <div style={{ background: "var(--mint-soft)", borderRadius: 12, padding: "16px 20px", borderLeft: "3px solid #1f8a5b", margin: "0 0 18px", color: "var(--ink)" }}>
                <span style={{ fontSize: 11, color: "#1f8a5b", fontFamily: "var(--font-mono)", fontWeight: 600 }}>ИСТОЧНИК №3 · 71%</span>
                <p style={{ marginTop: 6, fontSize: 14.5 }}>Проходной балл 2025: ИИ — <b>284</b>, ПМ — 271, Биоинформатика — 269.</p>
              </div>

              <h3 style={{ fontSize: 16, color: "var(--ink)", margin: "20px 0 8px", fontWeight: 500 }}>4. Дополнительно</h3>
              <p style={{ marginBottom: 12, color: "var(--ink-3)" }}>Иногородним студентам предоставляется общежитие. Подробнее — в регламенте общежитий.</p>
            </article>
          </div>
        </main>
      </div>
    </Frame>
  );
}
window.ScreenDoc = ScreenDoc;

/* ============ 6. STATES ============ */
function StateCard({ title, children, w = 620, h = 500 }) {
  return (
    <div className="lumen" data-theme="light" style={{
      width: w, height: h, position: "relative", overflow: "hidden",
      background: "var(--bg)", borderRadius: 14, padding: 22, display: "flex", flexDirection: "column"
    }}>
      <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12, fontFamily: "var(--font-mono)" }}>{title}</div>
      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </div>
  );
}

function StateEmptyChat() {
  return (
    <StateCard title="Empty chat · после загрузки">
      <div style={{ height: "100%", border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface-strong)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 32, textAlign: "center" }}>
        <Mira size="lg" hue="lavender" state="idle" />
        <div className="display" style={{ fontSize: 24 }}>Готов отвечать по bp-2026.txt</div>
        <p style={{ fontSize: 13, color: "var(--ink-3)", maxWidth: 320 }}>Я уже прочитал документ. Спросите что угодно — найду самые точные фрагменты.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", maxWidth: 380 }}>
          {["Сколько мест на ИИ?", "Когда сроки?", "Что по баллам прошлого года?", "Есть ли БВИ?"].map(q => (
            <span key={q} className="chip" style={{ cursor: "pointer", background: "var(--lavender-soft)", color: "var(--indigo)", borderColor: "transparent" }}>{q}</span>
          ))}
        </div>
      </div>
    </StateCard>
  );
}

function StateUpload() {
  return (
    <StateCard title="Upload · перетащить файл">
      <div className="upload" style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: 18, borderColor: "var(--indigo)", background: "var(--lavender-soft)" }}>
        <div className="ic" style={{ width: 64, height: 64, borderRadius: 18, background: "white" }}>
          <Icon name="upload" size={26} color="var(--indigo)" />
        </div>
        <div className="display" style={{ fontSize: 22, marginTop: 14 }}>Отпустите файл здесь</div>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 6 }}>.txt · .md · .pdf — до 25 МБ</p>
        <div style={{ marginTop: 20, fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--ink-3)" }}>файл не загружается на сервер</div>
      </div>
    </StateCard>
  );
}

function StateLoading() {
  return (
    <StateCard title="Loading · разбираем документ">
      <div style={{ height: "100%", border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface-strong)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: 32 }}>
        <Mira size="lg" hue="peach" state="thinking" />
        <div className="display" style={{ fontSize: 22 }}>Читаю bp-2026.txt</div>
        <div style={{ width: 280 }}>
          <div style={{ height: 6, background: "var(--lavender-soft)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ width: "62%", height: "100%", background: "linear-gradient(90deg, var(--lavender), var(--indigo))", borderRadius: 3 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--ink-3)" }}>
            <span>фрагмент 9 / 14</span><span>62%</span>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-3)", display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="check" size={12} color="#1f8a5b"/> разбит на чанки
          <span style={{ color: "var(--ink-4)" }}>·</span>
          <Icon name="check" size={12} color="#1f8a5b"/> построены эмбеддинги
          <span style={{ color: "var(--ink-4)" }}>·</span>
          индексирую…
        </div>
      </div>
    </StateCard>
  );
}

function StateError() {
  return (
    <StateCard title="Error · документ не прочитался">
      <div style={{ height: "100%", border: "1px solid #E16F4D", borderRadius: 18, background: "linear-gradient(180deg, #FBE9DD, #FFF)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 32, textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 18, background: "white", display: "flex", alignItems: "center", justifyContent: "center", color: "#C44A2A", border: "1px solid #E16F4D" }}>
          <Icon name="x" size={22}/>
        </div>
        <div className="display" style={{ fontSize: 22 }}>Не получилось прочитать файл</div>
        <p style={{ fontSize: 13, color: "var(--ink-2)", maxWidth: 360 }}>
          Похоже, файл зашифрован или повреждён. Попробуйте конвертировать в .txt и загрузить ещё раз.
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button className="btn btn-ghost" style={{ height: 36 }}>Подробнее</button>
          <button className="btn" style={{ height: 36 }}>Попробовать снова</button>
        </div>
      </div>
    </StateCard>
  );
}

function StateReadOnly() {
  return (
    <StateCard title="Read-only · ЦУ нельзя редактировать">
      <div style={{ height: "100%", border: "1px solid var(--line)", borderRadius: 18, background: "linear-gradient(160deg, var(--mint-soft), var(--lavender-soft))", padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "white", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
            <Mira size={36} hue="mint" />
          </div>
          <div>
            <div className="display" style={{ fontSize: 18 }}>Эксперт по ЦУ</div>
            <div style={{ fontSize: 12, color: "var(--ink-3)" }}>read-only · обновляется командой ЦУ</div>
          </div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.65)", padding: 14, borderRadius: 12, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.55, display: "flex", gap: 12 }}>
          <Icon name="lock" size={16} color="var(--ink-2)"/>
          <div>
            Этот ассистент уже настроен. Можно задавать вопросы и слушать ответы — но менять источники, инструкции или озвучку нельзя.
          </div>
        </div>
        <div style={{ flex: 1 }}/>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>1 247 документов · 94 темы</span>
          <button className="btn">Открыть чат</button>
        </div>
      </div>
    </StateCard>
  );
}

function StateListening() {
  return (
    <StateCard title="Listening · слушаю микрофон">
      <div style={{ height: "100%", borderRadius: 18, background: "linear-gradient(160deg, #1A1B23, #2A2A4A)", color: "#ECECF2", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: 32, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 30%, rgba(201,199,243,0.25), transparent 60%), radial-gradient(circle at 70% 80%, rgba(184,232,214,0.18), transparent 60%)" }} />
          <div className="voice-ring active" style={{ width: 200, height: 200 }}>
            <div className="ring" style={{ borderColor: "rgba(255,255,255,.18)" }}/>
            <div className="ring r2" style={{ borderColor: "rgba(255,255,255,.12)" }}/>
            <div style={{ width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFFFFF, var(--lavender) 60%, var(--indigo) 130%)", boxShadow: "0 16px 40px rgba(100,90,200,0.55)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 2 }}>
              <Mira size={84} hue="mint" state="listening"/>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Слушаю · 00:08</div>
          <div style={{ display: "flex", gap: 3, height: 28 }}>
            {Array.from({ length: 24 }).map((_, i) => {
              const h = 4 + Math.abs(Math.sin(i * 0.8)) * 24;
              return <span key={i} style={{ width: 3, height: h, borderRadius: 2, background: "var(--lavender)" }} />;
            })}
          </div>
      </div>
    </StateCard>
  );
}

window.StateEmptyChat = StateEmptyChat;
window.StateUpload = StateUpload;
window.StateLoading = StateLoading;
window.StateError = StateError;
window.StateReadOnly = StateReadOnly;
window.StateListening = StateListening;
