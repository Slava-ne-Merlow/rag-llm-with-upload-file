// Lumen — ЦУ assistant chat (read-only expert) + custom user chat with sources

const TU_CHATS = [
  { title: "Бюджетные места ИИ", when: "вчера", dot: "var(--lavender)" },
  { title: "Регламент общежитий.txt", when: "пн", dot: "var(--peach)" },
  { title: "Программа DS магистратуры", when: "23 апр", dot: "var(--mint)" },
  { title: "Стипендии и гранты", when: "21 апр" },
];

/* ============ 2. ЦУ — read-only expert chat ============ */
function ScreenTU({ theme = "light" }) {
  return (
    <Frame theme={theme}>
      <div style={{ display: "flex", height: "100%" }}>
        <AppSidebar active="tu" chats={TU_CHATS} />

        {/* Main */}
        <main style={{ flex: 1, display: "flex", minWidth: 0 }}>
          {/* Chat column */}
          <section style={{ flex: 1.4, display: "flex", flexDirection: "column", minWidth: 0 }}>
            {/* Header */}
            <header style={{
              padding: "16px 28px", borderBottom: "1px solid var(--line)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "linear-gradient(180deg, var(--mint-soft), transparent)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--surface-strong)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--line)" }}>
                  <Mira size={32} hue="mint" />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="display" style={{ fontSize: 18 }}>Эксперт по ЦУ</span>
                    <span className="tu-pill"><Icon name="lock" size={10} color="currentColor" /> read-only</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>
                    1 247 документов · обновлён 2 мая
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div className="tabs">
                  <button className="active">Чат</button>
                  <button>Диалог</button>
                </div>
                <button className="icon-btn"><Icon name="sound" size={16}/></button>
                <button className="icon-btn"><Icon name="more" size={16}/></button>
              </div>
            </header>

            {/* Messages */}
            <div className="scroll" style={{ flex: 1, padding: "26px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ alignSelf: "center", fontSize: 11.5, color: "var(--ink-4)", padding: "4px 10px", background: "var(--surface)", borderRadius: 999, border: "1px solid var(--line)" }}>
                сегодня · 14:02
              </div>

              <div className="bubble bubble-user">Какие сроки подачи на бюджет в магистратуру по ИИ?</div>

              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Mira size={32} hue="mint" />
                <div style={{ flex: 1, maxWidth: "78%" }}>
                  <div className="bubble bubble-ai">
                    Подача документов на бюджетные места магистратуры «Искусственный интеллект» в Центральном университете идёт с <b>15 июня по 25 июля 2026</b>. Вступительный экзамен — собеседование и письменное задание. Магистратура очная, продолжительность 2 года.
                  </div>
                  {/* sources inline */}
                  <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    {[
                      { n: 1, t: "Правила приёма 2026 · §4.2" },
                      { n: 2, t: "Магистратура ИИ — программа" },
                      { n: 3, t: "Календарь приёмной кампании" },
                    ].map(s => (
                      <div key={s.n} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 10px 5px 6px", borderRadius: 999, background: "var(--surface-strong)", border: "1px solid var(--line)", fontSize: 12, color: "var(--ink-2)", cursor: "pointer" }}>
                        <span style={{ width: 18, height: 18, borderRadius: 6, background: "var(--lavender-soft)", color: "var(--indigo)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, fontFamily: "var(--font-mono)" }}>{s.n}</span>
                          {s.t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bubble bubble-user">А какие нужны олимпиады для БВИ?</div>

              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Mira size={32} hue="mint" state="thinking" />
                <div className="bubble bubble-ai" style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ink-3)" }}>
                  <span style={{ display: "inline-flex", gap: 4 }}>
                    <span className="dot-anim" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "blink 1.4s infinite" }} />
                    <span className="dot-anim" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "blink 1.4s infinite .2s" }} />
                    <span className="dot-anim" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "blink 1.4s infinite .4s" }} />
                  </span>
                  ищу в 12 документах…
                </div>
              </div>
              <style>{`@keyframes blink { 0%,80%,100%{opacity:.25} 40%{opacity:1} }`}</style>
            </div>

            {/* Composer */}
            <div style={{ padding: "12px 28px 22px" }}>
              <div className="input-wrap">
                <textarea placeholder="Спросите Эксперта ЦУ — например: «Что нужно для гранта?»" rows={1} />
                <button className="icon-btn"><Icon name="mic" size={16}/></button>
                <button className="icon-btn send"><Icon name="send" size={15}/></button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "var(--ink-4)", padding: "0 4px" }}>
                <span><span className="kbd">⏎</span> отправить · <span className="kbd">⇧⏎</span> новая строка</span>
                <span>отвечает только по материалам ЦУ</span>
              </div>
            </div>
          </section>

          {/* Sources panel */}
          <aside style={{ width: 380, borderLeft: "1px solid var(--line)", background: "var(--bg-warm)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px 18px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="tabs">
                <button className="active">Источники <span style={{ marginLeft: 4, color: "var(--ink-4)" }}>3</span></button>
                <button>Документ</button>
              </div>
              <button className="icon-btn" style={{ width: 28, height: 28 }}><Icon name="x" size={14}/></button>
            </div>

            <div className="scroll" style={{ flex: 1, padding: "16px 18px 22px", display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { n: 1, t: "Правила приёма · §4.2", q: "Приём документов на бюджетные места магистратуры проводится с 15 июня по 25 июля включительно.", rel: 0.94, doc: "rules-2026.pdf" },
                { n: 2, t: "Магистратура ИИ — программа", q: "Программа рассчитана на 2 года очного обучения. Экзамен включает собеседование и письменное задание.", rel: 0.88, doc: "ai-master.md" },
                { n: 3, t: "Календарь приёмной кампании", q: "Конец приёма документов — 25 июля. Зачисление — 9 августа.", rel: 0.71, doc: "timeline.txt" },
              ].map(s => (
                <div key={s.n} className="src-card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="src-num">{s.n}</span>
                      <span style={{ fontSize: 13.5, fontWeight: 500 }}>{s.t}</span>
                    </div>
                    <span style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--ink-3)" }}>
                      {Math.round(s.rel*100)}%
                    </span>
                  </div>
                  <div className="src-quote">«{s.q}»</div>
                  <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "var(--ink-3)" }}>
                    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name="doc" size={12}/> {s.doc}</span>
                    <span style={{ color: "var(--indigo)", fontWeight: 500 }}>Открыть →</span>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 6, padding: 12, background: "var(--surface)", borderRadius: 12, border: "1px dashed var(--line-2)", fontSize: 12, color: "var(--ink-3)", lineHeight: 1.5 }}>
                Релевантность считается по семантической близости фрагмента к вопросу. Можно нажать на источник, чтобы увидеть его в контексте документа.
              </div>
            </div>
          </aside>
        </main>
      </div>
    </Frame>
  );
}
window.ScreenTU = ScreenTU;

/* ============ 3. User chat with sources ============ */
function ScreenUserChat({ theme = "light" }) {
  return (
    <Frame theme={theme}>
      <div style={{ display: "flex", height: "100%" }}>
        <AppSidebar active="c0" chats={TU_CHATS} />
        <main style={{ flex: 1, display: "flex", minWidth: 0 }}>
          <section style={{ flex: 1.4, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <header style={{ padding: "16px 28px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--lavender-soft)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--indigo)" }}>
                  <Icon name="doc" size={18}/>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>Бюджетные места ИИ</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-3)", display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="chip" style={{ height: 20, padding: "0 8px", fontSize: 10.5 }}><Icon name="check" size={11} color="#1f8a5b"/> bp-2026.txt · 38 КБ</span>
                    <span>14 фрагментов</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div className="tabs">
                  <button className="active">Чат</button>
                  <button>Диалог</button>
                </div>
                <button className="icon-btn"><Icon name="more" size={16}/></button>
              </div>
            </header>

            <div className="scroll" style={{ flex: 1, padding: "26px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
              <div className="bubble bubble-user">Сколько мест на ИИ-направление в этом году?</div>

              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Mira size={28} hue="lavender" />
                <div style={{ flex: 1, maxWidth: "78%" }}>
                  <div className="bubble bubble-ai">
                    В документе указано <b>120 бюджетных мест</b> на направление «Искусственный интеллект» в 2026 году. Из них 30 — для победителей и призёров олимпиад (БВИ).
                    <div style={{ display: "inline-flex", gap: 4, marginLeft: 4 }}>
                      <sup style={{ color: "var(--indigo)", fontWeight: 600, cursor: "pointer" }}>1</sup>
                      <sup style={{ color: "var(--indigo)", fontWeight: 600, cursor: "pointer" }}>2</sup>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bubble bubble-user">А что по проходному баллу прошлого года?</div>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Mira size={28} hue="lavender" />
                <div className="bubble bubble-ai">
                  Проходной балл 2025 — <b>284</b> по сумме трёх ЕГЭ + ИДО. По БВИ — без вступительных. <sup style={{ color: "var(--indigo)", fontWeight: 600 }}>3</sup>
                </div>
              </div>
            </div>

            <div style={{ padding: "12px 28px 22px" }}>
              <div className="input-wrap">
                <textarea placeholder="Спросите по документу bp-2026.txt…" rows={1} />
                <button className="icon-btn"><Icon name="mic" size={16}/></button>
                <button className="icon-btn send"><Icon name="send" size={15}/></button>
              </div>
            </div>
          </section>

          <aside style={{ width: 380, borderLeft: "1px solid var(--line)", background: "var(--bg-warm)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px 18px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div className="tabs">
                <button>Источники</button>
                <button className="active">Документ</button>
              </div>
              <button className="icon-btn" style={{ width: 28, height: 28 }}><Icon name="x" size={14}/></button>
            </div>

            <div className="scroll" style={{ flex: 1, padding: "16px 18px 22px" }}>
              <div style={{ background: "var(--surface-strong)", border: "1px solid var(--line)", borderRadius: 14, padding: 18, fontSize: 12.5, lineHeight: 1.65, color: "var(--ink-2)", fontFamily: "var(--font-mono)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--ink)", marginBottom: 10 }}>bp-2026.txt</div>
                <p style={{ marginBottom: 10 }}># Бюджетные места — приёмная кампания 2026</p>
                <p style={{ marginBottom: 10 }}>Центральный университет объявляет следующее распределение бюджетных мест на направления магистратуры…</p>
                <p style={{ marginBottom: 10, background: "var(--lavender-soft)", padding: "6px 8px", margin: "0 -8px 10px", borderLeft: "2px solid var(--indigo)" }}>
                  · Искусственный интеллект — <b>120 мест</b>, из них 30 по БВИ.
                </p>
                <p style={{ marginBottom: 10 }}>· Прикладная математика — 95 мест, из них 22 по БВИ.</p>
                <p style={{ marginBottom: 10, background: "var(--mint-soft)", padding: "6px 8px", margin: "0 -8px 10px", borderLeft: "2px solid #1f8a5b" }}>
                  Проходной балл 2025: ИИ — <b>284</b>, ПМ — 271, Биоинформатика — 269.
                </p>
                <p style={{ marginBottom: 10, color: "var(--ink-3)" }}>...</p>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </Frame>
  );
}
window.ScreenUserChat = ScreenUserChat;
