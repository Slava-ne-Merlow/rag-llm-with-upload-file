// Lumen — Mobile frames

function Phone({ children, theme = "light", label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div className="lumen phone" data-theme={theme}>
        <div className="notch" />
        <div className="status">
          <span>9:41</span>
          <span style={{ display: "inline-flex", gap: 4, alignItems: "center", fontSize: 11 }}>
            <span style={{ width: 14, height: 8, borderRadius: 2, border: "1.5px solid var(--ink)", display: "inline-block", position: "relative" }}>
              <span style={{ position: "absolute", inset: 1, background: "var(--ink)", borderRadius: 1 }}/>
            </span>
          </span>
        </div>
        <div style={{ position: "absolute", inset: "44px 0 0", display: "flex", flexDirection: "column" }}>
          {children}
        </div>
      </div>
      {label && <div style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--font-mono)" }}>{label}</div>}
    </div>
  );
}

function MobileTabBar({ active = "home" }) {
  const items = [
    { id: "home", icon: "spark", label: "Главная" },
    { id: "chats", icon: "chat", label: "Чаты" },
    { id: "docs", icon: "doc", label: "Документы" },
    { id: "voice", icon: "mic", label: "Голос" },
  ];
  return (
    <nav style={{ flexShrink: 0, padding: "8px 10px 22px", borderTop: "1px solid var(--line)", background: "var(--bg-warm)", display: "flex", justifyContent: "space-around" }}>
      {items.map(it => (
        <button key={it.id} style={{
          background: "transparent", border: 0, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "6px 8px",
          color: active === it.id ? "var(--ink)" : "var(--ink-4)"
        }}>
          <Icon name={it.icon} size={18}/>
          <span style={{ fontSize: 10 }}>{it.label}</span>
        </button>
      ))}
    </nav>
  );
}

function MobileWelcome() {
  return (
    <Phone label="01 · Welcome">
      <div className="aurora" style={{ position: "absolute", inset: 0 }}><div className="blob3"/></div>
      <div style={{ position: "relative", zIndex: 2, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo size={16} />
        <button className="icon-btn" style={{ width: 32, height: 32 }}><Icon name="menu" size={16}/></button>
      </div>

      <div className="scroll" style={{ flex: 1, position: "relative", zIndex: 2, padding: "8px 20px 20px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 6 }}>
          <Mira size="lg" hue="lavender" />
        </div>

        <div style={{ textAlign: "center" }}>
          <div className="display" style={{ fontSize: 32, lineHeight: 1.05, color: "var(--ink)" }}>Спросите свои документы</div>
          <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 10, lineHeight: 1.5 }}>
            Загрузите файл или откройте готового эксперта.
          </p>
        </div>

        <div className="card-glass" style={{ padding: 16, background: "linear-gradient(160deg, rgba(222,242,233,0.92), rgba(229,228,251,0.85))" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
              <Mira size={36} hue="mint" />
            </div>
            <div style={{ flex: 1 }}>
              <span className="tu-pill"><span style={{ width: 5, height: 5, borderRadius: "50%", background: "#1f8a5b" }} />Готов к диалогу</span>
              <div className="display" style={{ fontSize: 17, marginTop: 4 }}>Эксперт по ЦУ</div>
              <p style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 4 }}>
                Поступление, олимпиады, гранты, ЕГЭ, общежитие.
              </p>
            </div>
          </div>
          <button className="btn" style={{ width: "100%", marginTop: 12, height: 38, fontSize: 13 }}>Открыть эксперта</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <button className="btn btn-ghost" style={{ height: 56, flexDirection: "column", gap: 4, fontSize: 12, borderRadius: 14 }}>
            <Icon name="upload" size={16}/> Загрузить файл
          </button>
          <button className="btn btn-ghost" style={{ height: 56, flexDirection: "column", gap: 4, fontSize: 12, borderRadius: 14 }}>
            <Icon name="chat" size={16}/> Мои чаты
          </button>
        </div>
      </div>

      <MobileTabBar active="home" />
    </Phone>
  );
}

function MobileChat() {
  return (
    <Phone label="02 · ЦУ чат">
      <header style={{ padding: "12px 16px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 10, background: "linear-gradient(180deg, var(--mint-soft), transparent)" }}>
        <button className="icon-btn" style={{ width: 30, height: 30 }}><Icon name="back" size={15}/></button>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: "var(--surface-strong)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
          <Mira size={24} hue="mint" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, display: "flex", gap: 6, alignItems: "center" }}>Эксперт по ЦУ <Icon name="lock" size={10} color="var(--ink-3)"/></div>
          <div style={{ fontSize: 10.5, color: "var(--ink-3)" }}>1 247 документов</div>
        </div>
        <button className="icon-btn" style={{ width: 30, height: 30 }}><Icon name="more" size={15}/></button>
      </header>

      <div className="scroll" style={{ flex: 1, padding: "16px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="bubble bubble-user" style={{ fontSize: 13, padding: "10px 12px" }}>Сроки на бюджет в магистратуру ИИ?</div>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <Mira size={24} hue="mint" />
          <div style={{ flex: 1 }}>
            <div className="bubble bubble-ai" style={{ fontSize: 13, padding: "10px 12px" }}>
              С <b>15 июня по 25 июля 2026</b>. Очно, 2 года, экзамен — собеседование + письменное.
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              {[1,2,3].map(n => (
                <span key={n} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px 3px 4px", borderRadius: 999, background: "var(--surface-strong)", border: "1px solid var(--line)", fontSize: 11, color: "var(--ink-2)" }}>
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: "var(--lavender-soft)", color: "var(--indigo)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700 }}>{n}</span>
                  Источник
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "10px 14px 16px", borderTop: "1px solid var(--line)" }}>
        <div className="input-wrap" style={{ padding: "6px 6px 6px 14px" }}>
          <textarea placeholder="Спросите эксперта…" rows={1} style={{ fontSize: 13 }}/>
          <button className="icon-btn" style={{ width: 30, height: 30 }}><Icon name="mic" size={14}/></button>
          <button className="icon-btn send" style={{ width: 30, height: 30 }}><Icon name="send" size={13}/></button>
        </div>
      </div>
    </Phone>
  );
}

function MobileVoice() {
  return (
    <Phone label="03 · Voice" theme="dark">
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 25%, rgba(201,199,243,0.3), transparent 50%), radial-gradient(circle at 70% 75%, rgba(184,232,214,0.2), transparent 50%), #0F1015" }} />
      <div style={{ position: "relative", zIndex: 2, height: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", color: "#ECECF2" }}>
          <button className="icon-btn" style={{ color: "rgba(255,255,255,.7)" }}><Icon name="x" size={16}/></button>
          <span className="chip" style={{ background: "rgba(255,255,255,.1)", color: "#ECECF2", borderColor: "rgba(255,255,255,.15)" }}>
            <span className="chip-dot" style={{ background: "#E16F4D" }} /> 00:14
          </span>
          <button className="icon-btn" style={{ color: "rgba(255,255,255,.7)" }}><Icon name="sound" size={16}/></button>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: "0 20px" }}>
          <div className="voice-ring active" style={{ width: 240, height: 240 }}>
            <div className="ring" style={{ borderColor: "rgba(255,255,255,.18)" }}/>
            <div className="ring r2" style={{ borderColor: "rgba(255,255,255,.12)" }}/>
            <div style={{ width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFFFFF, var(--lavender) 60%, var(--indigo) 130%)", boxShadow: "0 16px 60px rgba(100,90,200,0.6)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 2 }}>
              <Mira size={104} hue="mint" state="listening"/>
            </div>
          </div>
          <div style={{ textAlign: "center", color: "#ECECF2" }}>
            <div className="display" style={{ fontSize: 20, lineHeight: 1.2 }}>«Расскажи про общежития для магистрантов»</div>
            <div style={{ marginTop: 8, fontSize: 11, color: "rgba(255,255,255,.5)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Слушаю · ru-RU</div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 20, padding: "20px 20px 30px" }}>
          <button className="icon-btn" style={{ width: 48, height: 48, background: "rgba(255,255,255,.1)", color: "#ECECF2" }}><Icon name="x" size={18}/></button>
          <button style={{ width: 70, height: 70, borderRadius: "50%", border: 0, cursor: "pointer", background: "linear-gradient(160deg, #E16F4D, #C44A2A)", color: "#fff", boxShadow: "0 12px 28px rgba(196,74,42,.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="stop" size={22} color="currentColor"/>
          </button>
          <button className="icon-btn" style={{ width: 48, height: 48, background: "rgba(255,255,255,.1)", color: "#ECECF2" }}><Icon name="chat" size={18}/></button>
        </div>
      </div>
    </Phone>
  );
}

function MobileSources() {
  return (
    <Phone label="04 · Источники (drawer)">
      <div style={{ flex: 1, position: "relative", overflow: "hidden", background: "rgba(0,0,0,.35)" }}>
        {/* faded chat behind */}
        <div style={{ position: "absolute", inset: 0, padding: "16px 14px", filter: "blur(2px)", opacity: .35 }}>
          <div className="bubble bubble-user" style={{ fontSize: 12 }}>Сколько мест на ИИ?</div>
        </div>
        {/* drawer */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "var(--bg)", borderRadius: "20px 20px 0 0", padding: "10px 16px 16px", boxShadow: "0 -10px 30px rgba(0,0,0,.2)", maxHeight: "78%", display: "flex", flexDirection: "column" }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: "var(--line-2)", margin: "4px auto 12px" }}/>
          <div className="tabs" style={{ alignSelf: "center", marginBottom: 12 }}>
            <button className="active">Источники <span style={{ color: "var(--ink-4)" }}>3</span></button>
            <button>Документ</button>
          </div>
          <div className="scroll" style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { n: 1, t: "Правила приёма · §4.2", q: "Приём с 15 июня по 25 июля включительно.", rel: 94 },
              { n: 2, t: "Магистратура ИИ", q: "Программа 2 года очно, экзамен — собеседование.", rel: 88 },
              { n: 3, t: "Календарь кампании", q: "Зачисление 9 августа.", rel: 71 },
            ].map(s => (
              <div key={s.n} className="src-card" style={{ padding: "10px 12px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className="src-num" style={{ width: 18, height: 18, fontSize: 10 }}>{s.n}</span>
                    <span style={{ fontSize: 12.5, fontWeight: 500 }}>{s.t}</span>
                  </div>
                  <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--ink-3)" }}>{s.rel}%</span>
                </div>
                <div className="src-quote" style={{ fontSize: 11.5, marginTop: 6, paddingLeft: 8 }}>«{s.q}»</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Phone>
  );
}

function MobileUpload() {
  return (
    <Phone label="05 · Upload + список">
      <header style={{ padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div className="display" style={{ fontSize: 22 }}>Документы</div>
        <button className="icon-btn"><Icon name="plus" size={16}/></button>
      </header>
      <div className="scroll" style={{ flex: 1, padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="upload" style={{ padding: 18, borderRadius: 16 }}>
          <div className="ic"><Icon name="upload" size={20} color="var(--indigo)"/></div>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: "var(--ink)" }}>Загрузить файл</div>
          <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}>.txt · .md · .pdf · до 25 МБ</div>
        </div>

        <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-4)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "6px 4px" }}>Последние</div>
        {TU_CHATS.map((c, i) => (
          <div key={i} style={{ background: "var(--surface-strong)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--lavender-soft)", color: "var(--indigo)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="doc" size={16}/>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{c.title}</div>
              <div style={{ fontSize: 11, color: "var(--ink-3)" }}>обновлён {c.when} · 14 фрагментов</div>
            </div>
            <Icon name="back" size={14} color="var(--ink-4)" style={{ transform: "rotate(180deg)" }}/>
          </div>
        ))}
      </div>
      <MobileTabBar active="docs"/>
    </Phone>
  );
}

window.MobileWelcome = MobileWelcome;
window.MobileChat = MobileChat;
window.MobileVoice = MobileVoice;
window.MobileSources = MobileSources;
window.MobileUpload = MobileUpload;
