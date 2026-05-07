// Lumen — Desktop artboards
// Welcome, ЦУ assistant chat, custom chat with sources, document viewer, voice mode

const FRAME_W = 1280;
const FRAME_H = 820;

function Frame({ children, padding = 0, theme = "light", style = {} }) {
  return (
    <div className="lumen" data-theme={theme} style={{
      width: FRAME_W, height: FRAME_H, position: "relative",
      overflow: "hidden", background: "var(--bg)",
      borderRadius: 14, ...style
    }}>
      <div style={{ position: "absolute", inset: 0, padding, display: "flex", flexDirection: "column" }}>
        {children}
      </div>
    </div>
  );
}

/* ============ Sidebar (used in app screens) ============ */
function AppSidebar({ active = "tu", chats = [] }) {
  return (
    <aside style={{
      width: 268, height: "100%", padding: "20px 14px",
      borderRight: "1px solid var(--line)", background: "var(--bg-warm)",
      display: "flex", flexDirection: "column", gap: 18, flexShrink: 0
    }}>
      <div style={{ padding: "0 6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo size={18} />
        <button className="icon-btn" style={{ width: 30, height: 30 }}>
          <Icon name="settings" size={15} />
        </button>
      </div>

      {/* ЦУ — its own block */}
      <div>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-4)", letterSpacing: "0.08em", padding: "0 8px 8px", textTransform: "uppercase" }}>
          Эксперт
        </div>
        <div className={"side-item " + (active === "tu" ? "active" : "")} style={{
          padding: "12px 12px",
          background: active === "tu" ? "linear-gradient(135deg, var(--mint-soft), var(--lavender-soft))" : undefined,
          border: active === "tu" ? "1px solid rgba(31,107,77,0.2)" : "1px solid transparent",
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
            <Mira size={26} hue="mint" state="idle" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)", display: "flex", alignItems: "center", gap: 6 }}>
              Центральный университет
            </div>
            <div style={{ fontSize: 11.5, color: "var(--ink-3)", marginTop: 2 }}>
              Готов к диалогу · 1 247 источников
            </div>
          </div>
        </div>
      </div>

      {/* User chats */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px 8px" }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--ink-4)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Мои документы
          </div>
          <button className="icon-btn" style={{ width: 24, height: 24, color: "var(--ink-3)" }}>
            <Icon name="plus" size={14} />
          </button>
        </div>
        <div className="scroll" style={{ display: "flex", flexDirection: "column", gap: 2, paddingRight: 2, flex: 1 }}>
          {chats.map((c, i) => (
            <div key={i} className={"side-item " + (active === `c${i}` ? "active" : "")}>
              <span className="dot" style={{ background: c.dot || "var(--ink-4)" }} />
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {c.title}
              </span>
              <span style={{ fontSize: 10.5, color: "var(--ink-4)" }}>{c.when}</span>
            </div>
          ))}
        </div>
        <button style={{
          marginTop: 10, display: "flex", alignItems: "center", gap: 8,
          padding: "10px 12px", borderRadius: 12, background: "transparent",
          border: "1px dashed var(--line-2)", color: "var(--ink-2)", fontSize: 13,
          cursor: "pointer", fontFamily: "inherit"
        }}>
          <Icon name="upload" size={15} />
          Загрузить документ
        </button>
      </div>

      {/* Bottom user */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 8px", borderTop: "1px solid var(--line)" }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--peach)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: "var(--ink)" }}>А</div>
        <div style={{ flex: 1, fontSize: 12.5 }}>
          <div style={{ color: "var(--ink)", fontWeight: 500 }}>Анна К.</div>
          <div style={{ color: "var(--ink-3)", fontSize: 11 }}>буткемп · участник</div>
        </div>
      </div>
    </aside>
  );
}
window.AppSidebar = AppSidebar;

/* ============ 1. WELCOME ============ */
function ScreenWelcome({ theme = "light" }) {
  return (
    <Frame theme={theme}>
      <div className="aurora"><div className="blob3" /></div>

      {/* Top nav */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 32px" }}>
        <Logo size={20} />
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="chip"><span className="chip-dot" />бета · v0.4</span>
          <button className="btn btn-ghost" style={{ height: 36, fontSize: 13 }}>Войти</button>
        </div>
      </div>

      {/* Hero */}
      <div style={{ flex: 1, position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1.05fr 1fr", gap: 40, padding: "0 56px 40px", alignItems: "center" }}>
        <div>
          <div style={{ display: "inline-flex", gap: 6, alignItems: "center", padding: "6px 12px", borderRadius: 999, background: "var(--surface-strong)", border: "1px solid var(--line)", fontSize: 12, color: "var(--ink-2)", marginBottom: 22 }}>
            <Icon name="spark" size={13} color="var(--indigo)" /> Понимаем смысл, не просто слова
          </div>
          <h1 className="display" style={{ fontSize: 68, lineHeight: 1.02, marginBottom: 18, color: "var(--ink)" }}>
            Спросите свои<br/>документы.
          </h1>
          <p style={{ fontSize: 17, color: "var(--ink-2)", lineHeight: 1.55, maxWidth: 460, marginBottom: 28 }}>
            Lumen читает за вас. Загрузите файл или откройте готового эксперта — и получите ответ со ссылкой на источник.
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button className="btn btn-lg">Начать <Icon name="back" size={15} color="currentColor" style={{ transform: "rotate(180deg)" }} /></button>
            <button className="btn btn-ghost btn-lg">
              <Icon name="upload" size={15} /> Загрузить файл
            </button>
          </div>

          {/* tiny meta */}
          <div style={{ display: "flex", gap: 22, marginTop: 36, fontSize: 12, color: "var(--ink-3)" }}>
            <span><span style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>.txt</span> · <span style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>.md</span> · <span style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>.pdf</span></span>
            <span>до 25 МБ</span>
            <span>ваш файл не уходит из браузера</span>
          </div>
        </div>

        {/* Right column: ЦУ card + Mira */}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
          <div style={{ position: "absolute", top: -40, right: 20, zIndex: 1 }}>
            <Mira size="xl" hue="lavender" state="idle" />
          </div>

          <div className="card-glass" style={{
            width: 420, padding: 22, marginTop: 230, position: "relative",
            background: "linear-gradient(160deg, rgba(222,242,233,0.85), rgba(229,228,251,0.7))",
            border: "1px solid rgba(255,255,255,0.7)",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)", flexShrink: 0 }}>
                <Mira size={42} hue="mint" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span className="tu-pill"><span style={{ width: 5, height: 5, borderRadius: "50%", background: "#1f8a5b" }} />Готов к диалогу</span>
                </div>
                <div className="display" style={{ fontSize: 22, lineHeight: 1.2, color: "var(--ink)" }}>
                  Эксперт по Центральному университету
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 6, lineHeight: 1.5 }}>
                  Поступление, олимпиады, гранты, ЕГЭ, общежитие, программы.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
              {["Поступление 2026","Олимпиады","Гранты","ЕГЭ","Общежитие","Программы"].map(t => (
                <span key={t} className="chip" style={{ background: "rgba(255,255,255,0.65)" }}>{t}</span>
              ))}
            </div>

            <button className="btn" style={{ width: "100%", marginTop: 16, background: "var(--ink)", color: "var(--bg)" }}>
              Открыть эксперта <Icon name="back" size={14} color="currentColor" style={{ transform: "rotate(180deg)" }} />
            </button>
          </div>

          <div style={{ fontSize: 11.5, color: "var(--ink-3)", display: "flex", gap: 8, alignItems: "center" }}>
            <Icon name="lock" size={12} /> read-only · отвечает только по официальным материалам университета
          </div>
        </div>
      </div>
    </Frame>
  );
}
window.ScreenWelcome = ScreenWelcome;
