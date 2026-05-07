// Mira — soft 3D-ish mascot built in SVG. Friendly drop with one eye.
// Sizes: xs (28), sm (48), md (96), lg (180), xl (280)

const MIRA_SIZES = { xs: 28, sm: 48, md: 96, lg: 180, xl: 280 };

function Mira({ size = "md", state = "idle", hue = "lavender", className = "", style = {} }) {
  const px = typeof size === "number" ? size : MIRA_SIZES[size] || 96;

  // Colors per "hue" — palette options that match Lumen tokens
  const palettes = {
    lavender: { a: "#E5E4FB", b: "#C9C7F3", c: "#9D9BE6", outline: "#6B68C7" },
    mint:     { a: "#DEF2E9", b: "#B8E8D6", c: "#7FCDB0", outline: "#3A8C6E" },
    peach:    { a: "#FBE9DD", b: "#F4D5C0", c: "#E0AB8A", outline: "#A6694B" },
  };
  const p = palettes[hue] || palettes.lavender;

  const eyeY = state === "thinking" ? 50 : state === "listening" ? 48 : 52;
  const lidH = state === "blink" ? 14 : 0;
  const mouthD =
    state === "speaking" ? "M85 75 Q100 88 115 75" :
    state === "listening" ? "M88 78 Q100 82 112 78" :
    "M88 76 Q100 80 112 76";

  const wrapClass =
    "mira-wrap " +
    (state === "listening" ? "listen " : state === "idle" ? "float " : "") +
    className;

  return (
    <span className={wrapClass} style={{ width: px, height: px, ...style }}>
      <svg viewBox="0 0 200 200" width={px} height={px} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <radialGradient id={`mira-body-${hue}`} cx="40%" cy="35%" r="80%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="35%" stopColor={p.a} />
            <stop offset="75%" stopColor={p.b} />
            <stop offset="100%" stopColor={p.c} />
          </radialGradient>
          <radialGradient id={`mira-shine-${hue}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <filter id={`mira-soft-${hue}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>

        {/* shadow */}
        <ellipse cx="100" cy="178" rx="46" ry="6" fill="rgba(0,0,0,0.12)" />

        {/* body — droplet/cloud shape */}
        <path
          d="M100 18
             C 138 18, 168 56, 168 102
             C 168 146, 138 178, 100 178
             C 62 178, 32 146, 32 102
             C 32 56, 62 18, 100 18 Z"
          fill={`url(#mira-body-${hue})`}
          stroke={p.outline}
          strokeOpacity="0.18"
          strokeWidth="1.2"
        />

        {/* highlight */}
        <ellipse cx="78" cy="60" rx="26" ry="18" fill={`url(#mira-shine-${hue})`} />
        <ellipse cx="68" cy="50" rx="8" ry="5" fill="#FFFFFF" opacity="0.7" />

        {/* cheek blush */}
        <ellipse cx="58" cy="98" rx="10" ry="6" fill={p.c} opacity="0.35" filter={`url(#mira-soft-${hue})`} />
        <ellipse cx="142" cy="98" rx="10" ry="6" fill={p.c} opacity="0.35" filter={`url(#mira-soft-${hue})`} />

        {/* eye — single, attentive */}
        <g>
          <ellipse cx="100" cy={eyeY} rx="11" ry="13" fill="#1A1B23" />
          <circle cx="103" cy={eyeY - 3} r="3.5" fill="#FFFFFF" />
          <circle cx="97" cy={eyeY + 4} r="1.5" fill="#FFFFFF" opacity="0.7" />
          {/* eyelid for blink/thinking */}
          {lidH > 0 && (
            <rect x="89" y={eyeY - 13} width="22" height={lidH} fill={p.b} />
          )}
        </g>

        {/* mouth — small, soft */}
        <path d={mouthD} stroke="#1A1B23" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.85" />

        {/* tiny sparkle */}
        {state !== "thinking" && (
          <g opacity="0.9">
            <path d="M158 38 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z" fill={p.c} />
          </g>
        )}
      </svg>
    </span>
  );
}

window.Mira = Mira;
