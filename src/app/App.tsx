import { useState } from "react";
import {
  ChevronLeft, Power, Wind, Flame, Droplets, Snowflake,
  Lightbulb, Minus, Plus, ChevronRight, Sun,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────────

type Screen = "main" | "light" | "accent" | "accent-item" | "ac";
type AccentKey = "strip" | "pendant" | "desk" | "floor";
type ACMode = "fan" | "cool" | "heat" | "dry";
type ACSpeed = "auto" | "1" | "2" | "3";

// ── Constants ──────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  "#ffffff", "#ffd6a5", "#ffb347", "#ff6b6b", "#ff9ff3",
  "#a29bfe", "#74b9ff", "#00d2d3", "#55efc4", "#fd79a8",
];

const ACCENT_DEFS: { key: AccentKey; label: string; sub: string; hasColor: boolean }[] = [
  { key: "strip",   label: "Лента",      sub: "LED лента",            hasColor: false },
  { key: "pendant", label: "Подвесные",  sub: "Лампы над столом",     hasColor: true  },
  { key: "desk",    label: "Настольная", sub: "Лампа на столе",       hasColor: true  },
  { key: "floor",   label: "Торшер",     sub: "Напольный светильник", hasColor: true  },
];

// ── Helpers ────────────────────────────────────────────────────────────────────

function tempToColor(t: number): string {
  const p = (t - 2700) / (6500 - 2700);
  return `rgb(${Math.round(255 - p * 55)},${Math.round(210 - p * 10)},${Math.round(150 + p * 105)})`;
}

function trackStyle(value: number, min: number, max: number, color: string, enabled: boolean) {
  const pct = ((value - min) / (max - min)) * 100;
  return {
    background: enabled
      ? `linear-gradient(to right, ${color} ${pct}%, rgba(255,255,255,0.08) ${pct}%)`
      : "rgba(255,255,255,0.06)",
  };
}

// ── Shared UI ──────────────────────────────────────────────────────────────────

function ArcDisplay({ value, on, color }: { value: number; on: boolean; color: string }) {
  const r = 70, cx = 100, cy = 100;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * 0.75;
  const prog = on ? (value / 100) * arcLen : 0;
  return (
    <svg width={200} height={200} viewBox="0 0 200 200">
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke="rgba(255,255,255,0.06)" strokeWidth={10} strokeLinecap="round"
        strokeDasharray={`${arcLen} ${circ - arcLen}`}
        transform={`rotate(135, ${cx}, ${cy})`} />
      <circle cx={cx} cy={cy} r={r} fill="none"
        stroke={on ? color : "#1f2937"} strokeWidth={10} strokeLinecap="round"
        strokeDasharray={`${prog} ${circ - prog}`}
        transform={`rotate(135, ${cx}, ${cy})`}
        style={{
          transition: "stroke-dasharray 0.1s ease, stroke 0.3s ease",
          filter: on ? `drop-shadow(0 0 8px ${color}99)` : "none",
        }} />
      <text x={cx} y={cy - 5} textAnchor="middle" fontFamily="Inter, sans-serif"
        fontSize={32} fontWeight={300} fill={on ? "#e2e8f0" : "#374151"}>{value}</text>
      <text x={cx} y={cy + 17} textAnchor="middle" fontFamily="Inter, sans-serif"
        fontSize={11} fill="#6b7280">%</text>
    </svg>
  );
}

function Toggle({ on, onChange, color = "#fbbf24" }: {
  on: boolean; onChange: (v: boolean) => void; color?: string;
}) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="relative w-11 h-6 rounded-full flex-shrink-0 transition-all duration-300"
      style={{ background: on ? color : "rgba(255,255,255,0.12)" }}
    >
      <div
        className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300"
        style={{ left: on ? "22px" : "2px" }}
      />
    </button>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
      style={{ background: "rgba(255,255,255,0.06)" }}
    >
      <ChevronLeft size={16} color="#d1d5db" />
    </button>
  );
}

function PowerCircle({ on, onChange, color }: { on: boolean; onChange: (v: boolean) => void; color: string }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300"
      style={{
        background: on ? `${color}22` : "rgba(255,255,255,0.06)",
        border: `1px solid ${on ? color + "55" : "rgba(255,255,255,0.1)"}`,
        color: on ? color : "#6b7280",
        boxShadow: on ? `0 0 14px ${color}44` : "none",
      }}
    >
      <Power size={15} />
    </button>
  );
}

function BrightnessSlider({ value, onChange, color, on }: {
  value: number; onChange: (v: number) => void; color: string; on: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Яркость</span>
        <span className="text-[11px] text-gray-400" style={{ fontFamily: "JetBrains Mono, monospace" }}>{value}%</span>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden" style={trackStyle(value, 1, 100, color, on)}>
        <input type="range" min={1} max={100} value={value}
          onChange={e => onChange(Number(e.target.value))}
          disabled={!on}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default" />
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────────

export default function App() {
  const [stack, setStack] = useState<Array<{ id: Screen; key?: AccentKey }>>([{ id: "main" }]);
  const cur = stack[stack.length - 1];
  const go = (id: Screen, key?: AccentKey) => setStack(s => [...s, { id, key }]);
  const back = () => setStack(s => s.length > 1 ? s.slice(0, -1) : s);

  const [light, setLight] = useState({ on: true, brightness: 70, colorTemp: 3500 });
  const [accent, setAccent] = useState<Record<AccentKey, { on: boolean; brightness: number; color: string }>>({
    strip:   { on: true,  brightness: 60, color: "#a78bfa" },
    pendant: { on: false, brightness: 80, color: "#ffd6a5" },
    desk:    { on: true,  brightness: 50, color: "#74b9ff" },
    floor:   { on: false, brightness: 70, color: "#a29bfe" },
  });
  const [ac, setAc] = useState({ on: false, mode: "fan" as ACMode, speed: "auto" as ACSpeed, temp: 22 });

  const lightColor = light.on ? tempToColor(light.colorTemp) : "#374151";
  const accentOnCount = Object.values(accent).filter(a => a.on).length;

  return (
    <div className="size-full flex items-center justify-center" style={{ background: "#05060b" }}>
      <div
        className="relative overflow-hidden rounded-3xl"
        style={{
          width: 480, height: 480,
          background: "#0a0c14",
          fontFamily: "Inter, sans-serif",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.07), 0 32px 80px rgba(0,0,0,0.75)",
        }}
      >

        {/* ────────────────────── MAIN ────────────────────── */}
        {cur.id === "main" && (
          <div className="flex flex-col h-full px-5 pt-5 pb-5">
            {/* Header */}
            <div className="flex justify-between items-start mb-5">
              <div>
                <p className="text-[10px] text-gray-600 tracking-[0.2em] uppercase mb-0.5">Smart Home</p>
                <h1 className="text-[19px] font-semibold text-gray-100 leading-tight">Гостиная</h1>
              </div>
              <div className="text-right mt-1">
                <p className="text-[22px] font-light text-gray-200 leading-none" style={{ fontFamily: "JetBrains Mono, monospace", fontVariantNumeric: "tabular-nums" }}>14:32</p>
                <p className="text-[10px] text-gray-600 mt-1">Сб, 12 июл</p>
              </div>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-3 flex-1">
              {/* Light */}
              <button
                onClick={() => go("light")}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl w-full text-left active:scale-[0.98] transition-transform"
                style={{
                  background: light.on ? "rgba(251,191,36,0.07)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${light.on ? "rgba(251,191,36,0.18)" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: light.on ? "0 0 28px rgba(251,191,36,0.08)" : "none",
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: light.on ? "rgba(251,191,36,0.16)" : "rgba(255,255,255,0.06)" }}>
                  <Lightbulb size={18} color={light.on ? "#fbbf24" : "#4b5563"} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200">Свет</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {light.on ? `Яркость ${light.brightness}% · ${light.colorTemp}K` : "Выключен"}
                  </p>
                </div>
                <div onClick={e => e.stopPropagation()}>
                  <Toggle on={light.on} onChange={v => setLight(s => ({ ...s, on: v }))} color="#fbbf24" />
                </div>
                <ChevronRight size={13} color="#374151" className="flex-shrink-0 ml-1" />
              </button>

              {/* Accent */}
              <button
                onClick={() => go("accent")}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl w-full text-left active:scale-[0.98] transition-transform"
                style={{
                  background: accentOnCount > 0 ? "rgba(167,139,250,0.07)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${accentOnCount > 0 ? "rgba(167,139,250,0.18)" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: accentOnCount > 0 ? "0 0 28px rgba(167,139,250,0.08)" : "none",
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: accentOnCount > 0 ? "rgba(167,139,250,0.16)" : "rgba(255,255,255,0.06)" }}>
                  <Sun size={18} color={accentOnCount > 0 ? "#a78bfa" : "#4b5563"} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200">Подсветка</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {accentOnCount > 0 ? `${accentOnCount} из 4 активно` : "Все выключены"}
                  </p>
                </div>
                {accentOnCount > 0 && (
                  <div className="flex gap-1.5 mr-1">
                    {ACCENT_DEFS.filter(d => accent[d.key].on).map(d => (
                      <div key={d.key} className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: d.hasColor ? accent[d.key].color : "#a78bfa", boxShadow: `0 0 5px ${d.hasColor ? accent[d.key].color : "#a78bfa"}99` }} />
                    ))}
                  </div>
                )}
                <ChevronRight size={13} color="#374151" className="flex-shrink-0" />
              </button>

              {/* AC */}
              <button
                onClick={() => go("ac")}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl w-full text-left active:scale-[0.98] transition-transform"
                style={{
                  background: ac.on ? "rgba(96,165,250,0.07)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${ac.on ? "rgba(96,165,250,0.18)" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: ac.on ? "0 0 28px rgba(96,165,250,0.08)" : "none",
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: ac.on ? "rgba(96,165,250,0.16)" : "rgba(255,255,255,0.06)" }}>
                  <Wind size={18} color={ac.on ? "#60a5fa" : "#4b5563"} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200">Кондиционер</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {ac.on
                      ? `${ac.temp}°C · ${{ fan: "Вентилятор", cool: "Охлаждение", heat: "Обогрев", dry: "Осушение" }[ac.mode]}`
                      : "Выключен"}
                  </p>
                </div>
                <div onClick={e => e.stopPropagation()}>
                  <Toggle on={ac.on} onChange={v => setAc(s => ({ ...s, on: v }))} color="#60a5fa" />
                </div>
                <ChevronRight size={13} color="#374151" className="flex-shrink-0 ml-1" />
              </button>
            </div>

            {/* Status dots */}
            <div className="flex justify-center gap-5 mt-3">
              {[
                { label: "Свет", active: light.on, color: "#fbbf24" },
                { label: "Подсветка", active: accentOnCount > 0, color: "#a78bfa" },
                { label: "Кондиционер", active: ac.on, color: "#60a5fa" },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full transition-all duration-500"
                    style={{
                      background: item.active ? item.color : "#374151",
                      boxShadow: item.active ? `0 0 5px ${item.color}` : "none",
                    }} />
                  <span className="text-[10px] text-gray-600">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ────────────────────── LIGHT ────────────────────── */}
        {cur.id === "light" && (
          <div className="flex flex-col h-full px-5 pt-4 pb-5">
            <div className="flex items-center gap-2.5 mb-2">
              <BackBtn onClick={back} />
              <div className="flex-1">
                <h2 className="text-base font-semibold text-gray-100">Свет</h2>
                <p className="text-[11px] text-gray-600">Потолочный светильник</p>
              </div>
              <PowerCircle on={light.on} onChange={v => setLight(s => ({ ...s, on: v }))} color="#fbbf24" />
            </div>

            <div className="flex justify-center">
              <ArcDisplay value={light.brightness} on={light.on} color={lightColor} />
            </div>

            <div className="flex flex-col gap-4">
              <BrightnessSlider
                value={light.brightness}
                onChange={v => setLight(s => ({ ...s, brightness: v }))}
                color="#fbbf24"
                on={light.on}
              />

              {/* Color temperature */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Цветовая температура</span>
                  <span className="text-[11px] text-gray-400" style={{ fontFamily: "JetBrains Mono, monospace" }}>{light.colorTemp}K</span>
                </div>
                <div className="relative h-2 rounded-full overflow-hidden"
                  style={{ background: light.on ? "linear-gradient(to right, #ffb347, #fff5e0, #cce8ff)" : "rgba(255,255,255,0.06)" }}>
                  <div className="absolute top-0 bottom-0 w-0.5 bg-white/70 rounded-full pointer-events-none"
                    style={{ left: `${((light.colorTemp - 2700) / (6500 - 2700)) * 100}%`, transform: "translateX(-50%)", transition: "left 0.05s" }} />
                  <input type="range" min={2700} max={6500} value={light.colorTemp}
                    onChange={e => setLight(s => ({ ...s, colorTemp: Number(e.target.value) }))}
                    disabled={!light.on}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default" />
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] text-gray-600">2700K тёплый</span>
                  <span className="text-[10px] text-gray-600">6500K холодный</span>
                </div>
              </div>

              {/* Color preview swatch */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="w-6 h-6 rounded-full flex-shrink-0 transition-all duration-300"
                  style={{
                    background: light.on ? lightColor : "#1f2937",
                    boxShadow: light.on ? `0 0 10px ${lightColor}88` : "none",
                  }} />
                <div>
                  <p className="text-xs text-gray-400">{light.on ? "Активный оттенок" : "Выключен"}</p>
                  <p className="text-[10px] text-gray-600">
                    {light.colorTemp < 3500 ? "Тёплый белый" : light.colorTemp < 5000 ? "Нейтральный белый" : "Холодный белый"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ────────────────────── ACCENT LIST ────────────────────── */}
        {cur.id === "accent" && (
          <div className="flex flex-col h-full px-5 pt-4 pb-5">
            <div className="flex items-center gap-2.5 mb-5">
              <BackBtn onClick={back} />
              <h2 className="text-base font-semibold text-gray-100">Подсветка</h2>
              <span className="ml-auto text-[11px] text-gray-600 px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)" }}>
                {accentOnCount} / 4
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {ACCENT_DEFS.map(def => {
                const item = accent[def.key];
                const dotColor = def.hasColor ? item.color : "#a78bfa";
                return (
                  <div key={def.key}
                    className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300"
                    style={{
                      background: item.on ? `${dotColor}0e` : "rgba(255,255,255,0.03)",
                      border: `1px solid ${item.on ? dotColor + "22" : "rgba(255,255,255,0.06)"}`,
                    }}
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: item.on ? `${dotColor}22` : "rgba(255,255,255,0.05)" }}>
                      <Lightbulb size={16} color={item.on ? dotColor : "#4b5563"} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-200">{def.label}</p>
                      <p className="text-xs text-gray-500 truncate">{def.sub}</p>
                    </div>
                    {def.hasColor && item.on && (
                      <div className="w-3.5 h-3.5 rounded-full border border-white/10 flex-shrink-0"
                        style={{ background: item.color, boxShadow: `0 0 7px ${item.color}aa` }} />
                    )}
                    <div onClick={e => e.stopPropagation()}>
                      <Toggle on={item.on}
                        onChange={v => setAccent(s => ({ ...s, [def.key]: { ...s[def.key], on: v } }))}
                        color={dotColor} />
                    </div>
                    <button
                      onClick={() => go("accent-item", def.key)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{ background: "rgba(255,255,255,0.05)" }}
                    >
                      <ChevronRight size={12} color="#6b7280" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ────────────────────── ACCENT ITEM ────────────────────── */}
        {cur.id === "accent-item" && cur.key && (() => {
          const def = ACCENT_DEFS.find(d => d.key === cur.key)!;
          const item = accent[cur.key as AccentKey];
          const acColor = def.hasColor ? item.color : "#a78bfa";
          const updateItem = (patch: Partial<typeof item>) =>
            setAccent(s => ({ ...s, [cur.key as AccentKey]: { ...s[cur.key as AccentKey], ...patch } }));

          return (
            <div className="flex flex-col h-full px-5 pt-4 pb-5">
              <div className="flex items-center gap-2.5 mb-2">
                <BackBtn onClick={back} />
                <div className="flex-1">
                  <h2 className="text-base font-semibold text-gray-100">{def.label}</h2>
                  <p className="text-[11px] text-gray-600">{def.sub}</p>
                </div>
                <PowerCircle on={item.on} onChange={v => updateItem({ on: v })} color={acColor} />
              </div>

              <div className="flex justify-center">
                <ArcDisplay value={item.brightness} on={item.on} color={acColor} />
              </div>

              <div className="flex flex-col gap-4">
                <BrightnessSlider
                  value={item.brightness}
                  onChange={v => updateItem({ brightness: v })}
                  color={acColor}
                  on={item.on}
                />

                {def.hasColor && (
                  <div className="flex flex-col gap-3">
                    <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Цвет</span>
                    <div className="grid grid-cols-5 gap-3 px-1">
                      {PRESET_COLORS.map(c => (
                        <button
                          key={c}
                          onClick={() => updateItem({ color: c })}
                          disabled={!item.on}
                          className="w-10 h-10 rounded-full transition-all duration-200 disabled:opacity-25"
                          style={{
                            background: c,
                            outline: item.color === c ? `2px solid ${c}` : "2px solid transparent",
                            outlineOffset: "3px",
                            boxShadow: item.color === c ? `0 0 14px ${c}99` : "none",
                            transform: item.color === c ? "scale(1.18)" : "scale(1)",
                            border: c === "#ffffff" ? "1px solid rgba(255,255,255,0.2)" : "none",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {!def.hasColor && (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="w-6 h-6 rounded-full flex-shrink-0"
                      style={{ background: item.on ? "#a78bfa" : "#1f2937", boxShadow: item.on ? "0 0 10px #a78bfa66" : "none" }} />
                    <p className="text-xs text-gray-500">LED лента — только яркость</p>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ────────────────────── AC ────────────────────── */}
        {cur.id === "ac" && (
          <div className="flex flex-col h-full px-5 pt-4 pb-5">
            <div className="flex items-center gap-2.5 mb-3">
              <BackBtn onClick={back} />
              <h2 className="flex-1 text-base font-semibold text-gray-100">Кондиционер</h2>
              <PowerCircle on={ac.on} onChange={v => setAc(s => ({ ...s, on: v }))} color="#60a5fa" />
            </div>

            {/* Temp display */}
            <div className="flex items-center justify-center gap-8 py-3">
              <button
                onClick={() => setAc(s => ({ ...s, temp: Math.max(16, s.temp - 1) }))}
                disabled={!ac.on}
                className="w-12 h-12 rounded-full flex items-center justify-center transition-all disabled:opacity-25 active:scale-95"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)" }}
              >
                <Minus size={18} color="#d1d5db" />
              </button>

              <div className="text-center" style={{ minWidth: 110 }}>
                <div className="flex items-start justify-center leading-none">
                  <span className="text-[58px] font-light leading-none transition-all duration-200"
                    style={{ color: ac.on ? "#e2e8f0" : "#374151", fontVariantNumeric: "tabular-nums" }}>{ac.temp}</span>
                  <span className="text-xl text-gray-500 mt-2.5">°C</span>
                </div>
                <p className="text-[10px] text-gray-600 mt-1.5">Целевая температура</p>
              </div>

              <button
                onClick={() => setAc(s => ({ ...s, temp: Math.min(30, s.temp + 1) }))}
                disabled={!ac.on}
                className="w-12 h-12 rounded-full flex items-center justify-center transition-all disabled:opacity-25 active:scale-95"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)" }}
              >
                <Plus size={18} color="#d1d5db" />
              </button>
            </div>

            {/* Mode */}
            <div className="flex flex-col gap-2 mb-3">
              <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Режим</span>
              <div className="grid grid-cols-4 gap-2">
                {([
                  { id: "fan",  label: "Вент.",      Icon: Wind,      color: "#60a5fa" },
                  { id: "cool", label: "Холод.",     Icon: Snowflake,  color: "#818cf8" },
                  { id: "heat", label: "Обогрев",    Icon: Flame,     color: "#fb923c" },
                  { id: "dry",  label: "Осушение",   Icon: Droplets,  color: "#34d399" },
                ] as const).map(({ id, label, Icon, color }) => {
                  const active = ac.mode === id && ac.on;
                  return (
                    <button key={id}
                      onClick={() => setAc(s => ({ ...s, mode: id }))}
                      disabled={!ac.on}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all duration-200 disabled:opacity-25"
                      style={{
                        background: active ? `${color}18` : "rgba(255,255,255,0.04)",
                        border: `1px solid ${active ? color + "33" : "rgba(255,255,255,0.06)"}`,
                        color: active ? color : "#6b7280",
                        boxShadow: active ? `0 0 18px ${color}22` : "none",
                      }}
                    >
                      <Icon size={18} />
                      <span className="text-[11px]">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speed */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Скорость вентилятора</span>
              <div className="grid grid-cols-4 gap-2">
                {([
                  { id: "auto", label: "Авто" },
                  { id: "1",    label: "1" },
                  { id: "2",    label: "2" },
                  { id: "3",    label: "3" },
                ] as const).map(({ id, label }) => {
                  const active = ac.speed === id && ac.on;
                  return (
                    <button key={id}
                      onClick={() => setAc(s => ({ ...s, speed: id }))}
                      disabled={!ac.on}
                      className="py-2.5 rounded-xl text-xs transition-all duration-200 disabled:opacity-25"
                      style={{
                        background: active ? "rgba(96,165,250,0.15)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${active ? "rgba(96,165,250,0.35)" : "rgba(255,255,255,0.06)"}`,
                        color: active ? "#60a5fa" : "#6b7280",
                        fontFamily: id === "auto" ? "Inter, sans-serif" : "JetBrains Mono, monospace",
                        boxShadow: active ? "0 0 12px rgba(96,165,250,0.2)" : "none",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
