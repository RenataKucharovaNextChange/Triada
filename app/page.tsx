'use client'

import { useState, useEffect } from 'react'

// ── Data ──────────────────────────────────────────────────────────────────────

interface Question {
  text: string
  desc?: string
  lo: string
  hi: string
}

const SECTIONS = [
  {
    title: 'Co tvoříš',
    subtitle: 'Jaký podíl pracovní doby tvoří tyto aktivity?',
    start: 0,
    end: 3,
  },
  {
    title: 'Jak pracuješ',
    subtitle: 'Jak moc jsou tyto charakteristiky součástí každodenní práce?',
    start: 4,
    end: 7,
  },
  {
    title: 'Prostředí rozhodování',
    subtitle: 'Jakých parametrů nabývají rozhodnutí, kde tvoje výstupy hrají roli?',
    start: 8,
    end: 11,
  },
]

const QUESTIONS: Question[] = [
  {
    text: 'Pravidelné, opakující se úkoly',
    desc: 'Reporty, dashboardy, fixní výstupy se stejnou strukturou každý týden/měsíc',
    lo: 'Téměř nic',
    hi: 'Dominuje mé práci',
  },
  {
    text: 'Příprava a čištění dat',
    desc: 'ETL, SQL transformace, data wrangling, oprava datové kvality',
    lo: 'Téměř nic',
    hi: 'Dominuje mé práci',
  },
  {
    text: 'Vizualizace a distribuce výstupů',
    desc: 'Tvorba grafů, dashboardů, prezentací – produkce výstupů, ne jejich interpretace',
    lo: 'Téměř nic',
    hi: 'Dominuje mé práci',
  },
  {
    text: 'Statistické modelování a prediktivní analýzy',
    desc: 'Regrese, ML modely, forecasting, A/B testy s formálním statistickým vyhodnocením',
    lo: 'Vůbec nedělám',
    hi: 'Tvoří páteř práce',
  },
  {
    text: 'Volná explorace dat bez předem dané hypotézy',
    desc: 'Průzkum nových datasetů, hledání vzorců, EDA bez zadaného cíle',
    lo: 'Nikdy',
    hi: 'Klíčová část práce',
  },
  {
    text: 'Závislost analýzy na kontextu mimo data',
    desc: 'Politika firmy, stakeholdeři, minulá rozhodnutí – bez nich analýza nedává smysl',
    lo: 'Data mluví sama',
    hi: 'Bez kontextu nefunguji',
  },
  {
    text: 'Formulování doporučení „co dělat dál"',
    desc: 'Nejen popis situace v datech, ale konkrétní strategický nebo operativní závěr',
    lo: 'Pouze popisuji',
    hi: 'Vždy s doporučením',
  },
  {
    text: 'Přesvědčování a prosazování závěrů',
    desc: 'Prezentace vedení, vyjednávání o prioritách, advocacy za vlastní interpretaci výsledků',
    lo: 'Výstupy hovoří samy',
    hi: 'Klíčová část práce',
  },
  {
    text: 'Za jak dlouho se dozvíš, že byl výstup chybný?',
    lo: 'Hodiny – okamžitě',
    hi: 'Měsíce nebo nikdy',
  },
  {
    text: 'Závažnost důsledků chybného výstupu',
    lo: 'Minimální – drobná korekce',
    hi: 'Kritické – byznys nebo kariéra',
  },
  {
    text: 'Váha rozhodnutí, kde tvoje práce hraje roli',
    lo: 'Operativní – denní provoz',
    hi: 'Strategická – víceleté dopady',
  },
  {
    text: 'Jak unikátní je každá tvoje analýza?',
    lo: 'Vždy rutinní postup',
    hi: 'Vždy nový přístup',
  },
]

// ── Scoring ───────────────────────────────────────────────────────────────────

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max)
}

interface Results {
  pA: number; pB: number; pC: number
  riskA: number; riskB: number; riskC: number
  overallRisk: number
  exposureA: number; exposureB: number; exposureC: number
  archetype: string
  archetypeDesc: string
}

function calculateResults(ans: number[]): Results {
  const [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12] = ans

  const rawA = (q1 + q2 + q3) / 3
  const rawB = (q4 + q5) / 2
  const rawC = (q6 + q7 + q8) / 3
  const total = rawA + rawB + rawC

  const pA = rawA / total
  const pB = rawB / total
  const pC = rawC / total

  const fp             = (q9  - 1) / 4
  const stakes         = (q10 - 1) / 4
  const decisionWeight = (q11 - 1) / 4
  const uniqueness     = (q12 - 1) / 4
  const protection = fp * 0.30 + stakes * 0.25 + decisionWeight * 0.25 + uniqueness * 0.20

  const riskA = clamp(0.82 - protection * 0.24, 0.38, 0.92)
  const riskB = clamp(0.52 - protection * 0.18, 0.20, 0.80)
  const riskC = clamp(0.20 - protection * 0.13, 0.06, 0.42)

  const overallRisk = (pA * riskA + pB * riskB + pC * riskC) * 100

  const exposureA = Math.round(pA * riskA * 100)
  const exposureB = Math.round(pB * riskB * 100)
  const exposureC = Math.round(pC * riskC * 100)

  let archetype: string
  let archetypeDesc: string

  if (overallRisk > 68) {
    archetype     = 'Technický exekutor'
    archetypeDesc = 'Převážná část tvé práce leží v nejzranitelnější zóně. AI nástroje jsou přímou substitucí. Otázka není zda, ale kdy.'
  } else if (pC > 0.48 && overallRisk < 38) {
    archetype     = 'Domain advisor'
    archetypeDesc = 'Tvoje práce závisí na kontextu a strategickém úsudku. Nejodolnější profil.'
  } else if (pB > 0.40) {
    archetype     = 'Analytický specialista'
    archetypeDesc = 'Modelování zatím chrání, ale hodnota se přesouvá: od „umím napsat model" k „vím jakou otázku model zodpoví".'
  } else if (pA > 0.40 && pC > 0.28 && overallRisk > 48) {
    archetype     = 'Analytik na rozcestí'
    archetypeDesc = 'Rozdělená práce. Vědomé přesunování kapacity do C-profilu je strategické rozhodnutí.'
  } else if (overallRisk < 45) {
    archetype     = 'Analytik s chráněným profilem'
    archetypeDesc = 'Prostředí (stakes, zpětná vazba) tě chrání. Transformace přijde pomalu.'
  } else {
    archetype     = 'Smíšený profil'
    archetypeDesc = 'Různorodá práce. I 15% přesun do C-profilu mění skóre.'
  }

  return { pA, pB, pC, riskA, riskB, riskC, overallRisk, exposureA, exposureB, exposureC, archetype, archetypeDesc }
}

// ── Visual helpers ────────────────────────────────────────────────────────────

const PROFILE_COLORS = { A: '#E24B4A', B: '#BA7517', C: '#1D9E75' } as const
const PROFILE_LABELS = { A: 'Rutinní & technická práce', B: 'Analytické modelování', C: 'Kontext & strategický úsudek' } as const

function scoreColor(v: number) {
  if (v > 68) return '#E24B4A'
  if (v > 45) return '#eab308'
  return '#1D9E75'
}

// SVG gauge — 270° arc, gap at bottom
function ScoreGauge({ value }: { value: number }) {
  const r    = 56
  const circ = 2 * Math.PI * r          // ≈ 351.86
  const arc  = circ * 0.75              // 270° ≈ 263.89
  const fill = arc * clamp(value / 100, 0, 1)
  const col  = scoreColor(value)

  return (
    <div className="relative inline-flex items-center justify-center w-40 h-40">
      <svg width="160" height="160" viewBox="0 0 160 160" className="absolute inset-0">
        {/* Track */}
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          stroke="#2a3340"
          strokeWidth="14"
          strokeDasharray={`${arc} ${circ}`}
          transform="rotate(135 80 80)"
          strokeLinecap="round"
        />
        {/* Value */}
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          stroke={col}
          strokeWidth="14"
          strokeDasharray={`${fill} ${circ}`}
          transform="rotate(135 80 80)"
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="relative flex flex-col items-center leading-none">
        <span className="text-4xl font-bold text-white tabular-nums">{Math.round(value)}</span>
        <span className="text-xs text-[#6c727b] mt-1">/ 100</span>
      </div>
    </div>
  )
}

// Thick bar (time %) + thin bar (risk %) per profile
function ProfileBar({ profile, pct, risk }: { profile: 'A' | 'B' | 'C'; pct: number; risk: number }) {
  const col = PROFILE_COLORS[profile]
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2.5">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ backgroundColor: col }}
          >
            {profile}
          </span>
          <span className="text-white/80 text-sm">{PROFILE_LABELS[profile]}</span>
        </div>
        <span className="text-white font-semibold tabular-nums ml-3">{Math.round(pct * 100)}&nbsp;%</span>
      </div>
      {/* Time bar — thick */}
      <div className="h-3.5 rounded-full bg-[#2a3340] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct * 100}%`,
            backgroundColor: col,
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
      {/* Risk bar — thin */}
      <div className="h-1.5 rounded-full bg-[#2a3340] overflow-hidden">
        <div
          className="h-full rounded-full opacity-60"
          style={{
            width: `${risk * 100}%`,
            backgroundColor: col,
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1) 0.1s',
          }}
        />
      </div>
      <div className="flex justify-between text-xs text-[#6c727b]">
        <span>Podíl práce: <strong className="text-white/60">{Math.round(pct * 100)} %</strong></span>
        <span>Riziko profilu: <strong className="text-white/60">{Math.round(risk * 100)} %</strong></span>
      </div>
    </div>
  )
}

function ExposureCard({
  profile,
  exposure,
  pct,
  risk,
}: {
  profile: 'A' | 'B' | 'C'
  exposure: number
  pct: number
  risk: number
}) {
  const col = PROFILE_COLORS[profile]
  return (
    <div
      className="rounded-xl border p-4 text-center flex flex-col items-center gap-1.5"
      style={{ borderColor: `${col}40`, backgroundColor: `${col}12` }}
    >
      <span
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
        style={{ backgroundColor: col }}
      >
        {profile}
      </span>
      <span className="text-3xl font-bold text-white tabular-nums">{exposure}</span>
      <span className="text-[10px] text-[#6c727b] uppercase tracking-wide font-medium">
        {PROFILE_LABELS[profile]}
      </span>
      <span className="text-[11px] text-[#6c727b]">
        {Math.round(pct * 100)}&nbsp;%&nbsp;×&nbsp;{Math.round(risk * 100)}&nbsp;%
      </span>
    </div>
  )
}

// ── Question card ─────────────────────────────────────────────────────────────

function QuestionCard({
  index,
  q,
  answer,
  onAnswer,
}: {
  index: number
  q: Question
  answer: number | null
  onAnswer: (v: number) => void
}) {
  return (
    <div
      className={`rounded-xl border p-5 space-y-4 transition-colors duration-150 ${
        answer !== null
          ? 'bg-[#222a34] border-[#eab308]/20'
          : 'bg-[#222a34] border-white/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#eab308]/15 text-[#eab308] text-sm font-bold flex items-center justify-center mt-0.5">
          {index + 1}
        </span>
        <div>
          <p className="text-white font-semibold leading-snug">{q.text}</p>
          {q.desc && (
            <p className="text-sm text-[#6c727b] mt-1 leading-relaxed">{q.desc}</p>
          )}
        </div>
      </div>

      <div className="pl-10 space-y-2">
        <div className="flex gap-2">
          {([1, 2, 3, 4, 5] as const).map((v) => (
            <button
              key={v}
              onClick={() => onAnswer(v)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                answer === v
                  ? 'bg-[#eab308] text-[#1b222b] shadow-md'
                  : 'bg-[#2a3340] text-[#6c727b] hover:bg-[#333e4e] hover:text-white'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-[11px] text-[#6c727b]/80 px-0.5">
          <span>{q.lo}</span>
          <span className="text-right">{q.hi}</span>
        </div>
      </div>
    </div>
  )
}

// ── Screens ───────────────────────────────────────────────────────────────────

function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-[#1b222b] flex items-center justify-center p-4">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Badge */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#eab308]/12 border border-[#eab308]/30 text-[#eab308] text-sm font-medium">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Sebehodnocení analytika
          </span>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight">
            Triáda AI adaptace
          </h1>
          <p className="text-[#6c727b] text-lg leading-relaxed max-w-sm mx-auto">
            Zjisti, jak moc je tvoje práce datového analytika zranitelná vůči&nbsp;AI substituci.
          </p>
        </div>

        {/* Section pills */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Co tvoříš', color: '#E24B4A', q: 'Ot. 1–4', desc: 'Rutina & technika' },
            { label: 'Jak pracuješ', color: '#BA7517', q: 'Ot. 5–8', desc: 'Metody & proces' },
            { label: 'Prostředí', color: '#1D9E75', q: 'Ot. 9–12', desc: 'Riziko & kontext' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-[#222a34] border border-white/5 p-4 text-center">
              <div className="w-8 h-1.5 rounded-full mx-auto mb-3" style={{ backgroundColor: s.color }} />
              <p className="text-white text-xs font-semibold">{s.label}</p>
              <p className="text-[#6c727b] text-[11px] mt-0.5">{s.q}</p>
              <p className="text-[#6c727b] text-[10px] mt-0.5">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="space-y-3">
          <button
            onClick={onStart}
            className="w-full py-4 rounded-xl bg-[#eab308] hover:bg-[#d4a006] active:scale-[0.98] text-[#1b222b] font-bold text-lg transition-all duration-150 shadow-lg shadow-yellow-900/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1b222b]"
          >
            Spustit hodnocení →
          </button>
          <p className="text-xs text-[#6c727b]">
            Žádná data se nikam neodesílají · Výpočet probíhá v prohlížeči · cca 4 minuty
          </p>
        </div>
      </div>
    </div>
  )
}

function QuestionsScreen({
  answers,
  onAnswer,
  onSubmit,
}: {
  answers: (number | null)[]
  onAnswer: (i: number, v: number) => void
  onSubmit: () => void
}) {
  const answered = answers.filter((a) => a !== null).length
  const complete = answered === 12

  return (
    <div className="min-h-screen bg-[#1b222b]">
      {/* Sticky header with progress */}
      <div className="sticky top-0 z-20 bg-[#1b222b]/95 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-white">Triáda AI adaptace</span>
            <span className="text-sm text-[#6c727b]">
              <span className="text-[#eab308] font-bold tabular-nums">{answered}</span>
              <span> / 12 zodpovězeno</span>
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#2a3340] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#eab308] transition-all duration-300"
              style={{ width: `${(answered / 12) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Questions body */}
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-12">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-1 h-5 rounded-full"
                  style={{
                    backgroundColor:
                      section.start === 0 ? '#E24B4A' : section.start === 4 ? '#BA7517' : '#1D9E75',
                  }}
                />
                <h2 className="text-xl font-bold text-white">{section.title}</h2>
              </div>
              <p className="text-sm text-[#6c727b] pl-3">{section.subtitle}</p>
            </div>

            <div className="space-y-3">
              {QUESTIONS.slice(section.start, section.end + 1).map((q, qi) => {
                const i = section.start + qi
                return (
                  <QuestionCard
                    key={i}
                    index={i}
                    q={q}
                    answer={answers[i]}
                    onAnswer={(v) => onAnswer(i, v)}
                  />
                )
              })}
            </div>
          </div>
        ))}

        {/* Submit */}
        <div className="pb-8">
          <button
            onClick={onSubmit}
            disabled={!complete}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
              complete
                ? 'bg-[#eab308] hover:bg-[#d4a006] active:scale-[0.98] text-[#1b222b] shadow-lg shadow-yellow-900/25 cursor-pointer'
                : 'bg-[#2a3340] text-[#6c727b] cursor-not-allowed'
            }`}
          >
            {complete
              ? 'Zobrazit výsledky →'
              : `Zbývá zodpovědět ${12 - answered} ${12 - answered === 1 ? 'otázku' : 12 - answered < 5 ? 'otázky' : 'otázek'}`}
          </button>
          {!complete && (
            <p className="text-center text-xs text-[#6c727b] mt-2">
              Odpověz na všechny otázky pro odemknutí výsledků
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function ResultsScreen({
  answers,
  onBack,
}: {
  answers: number[]
  onBack: () => void
}) {
  const r = calculateResults(answers)
  const { pA, pB, pC, riskA, riskB, riskC, overallRisk, exposureA, exposureB, exposureC, archetype, archetypeDesc } = r
  const col = scoreColor(overallRisk)

  const [copied, setCopied] = useState(false)

  const handleShare = () => {
    const encoded = btoa(answers.join(','))
    const url = `${window.location.origin}${window.location.pathname}?a=${encoded}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }).catch(() => {
      // fallback for browsers that block clipboard
      const el = document.createElement('textarea')
      el.value = url
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div className="min-h-screen bg-[#1b222b] print:bg-white">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5 print:py-4 print:space-y-4">

        {/* Nav */}
        <div className="flex items-center justify-between print:hidden">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-[#6c727b] hover:text-white transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Upravit odpovědi
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#222a34] hover:bg-[#2a3340] text-sm transition-all duration-150"
              style={{ color: copied ? '#1D9E75' : '#6c727b' }}
            >
              {copied ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Zkopírováno
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  Sdílet
                </>
              )}
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#222a34] hover:bg-[#2a3340] text-sm text-[#6c727b] hover:text-white transition-all duration-150"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Tisk / PDF
            </button>
          </div>
        </div>

        {/* ── Score card ── */}
        <div className="rounded-2xl bg-[#222a34] border border-white/5 p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-shrink-0">
              <ScoreGauge value={overallRisk} />
            </div>
            <div className="text-center sm:text-left flex-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6c727b] mb-1.5">
                Celkové skóre AI zranitelnosti
              </p>
              <h2 className="text-2xl font-bold leading-tight" style={{ color: col }}>
                {archetype}
              </h2>
              <p className="text-[#6c727b] leading-relaxed text-sm mt-2">
                {archetypeDesc}
              </p>
              <div
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: `${col}1a`, color: col }}
              >
                Skóre: {Math.round(overallRisk)} / 100
              </div>
            </div>
          </div>
        </div>

        {/* ── Profile distribution ── */}
        <div className="rounded-2xl bg-[#222a34] border border-white/5 p-6 space-y-5">
          <div>
            <h3 className="text-white font-semibold">Rozložení práce podle profilů</h3>
            <p className="text-xs text-[#6c727b] mt-0.5">
              Tučná linka = podíl práce&nbsp;&nbsp;·&nbsp;&nbsp;Tenká linka = výchozí riziko profilu
            </p>
          </div>
          <ProfileBar profile="A" pct={pA} risk={riskA} />
          <ProfileBar profile="B" pct={pB} risk={riskB} />
          <ProfileBar profile="C" pct={pC} risk={riskC} />
        </div>

        {/* ── Exposure breakdown ── */}
        <div className="rounded-2xl bg-[#222a34] border border-white/5 p-6 space-y-4">
          <div>
            <h3 className="text-white font-semibold">Efektivní expozice dle profilu</h3>
            <p className="text-xs text-[#6c727b] mt-0.5">
              Podíl práce × riziko profilu = příspěvek ke skóre
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <ExposureCard profile="A" exposure={exposureA} pct={pA} risk={riskA} />
            <ExposureCard profile="B" exposure={exposureB} pct={pB} risk={riskB} />
            <ExposureCard profile="C" exposure={exposureC} pct={pC} risk={riskC} />
          </div>
          <p className="text-xs text-[#6c727b]">
            Součet = celkové skóre&nbsp;
            <strong className="text-white/70">{Math.round(overallRisk)}</strong>
          </p>
        </div>

        {/* ── Scoring key ── */}
        <div className="rounded-xl bg-[#1e2530] border border-white/5 p-4">
          <p className="text-xs text-[#6c727b] leading-relaxed">
            <span className="text-white/50 font-semibold">Metodika: </span>
            Ot.&nbsp;1–8 = rozložení práce. Ot.&nbsp;9–12 = modifikátory prostředí.
            Výchozí rizika: A&nbsp;=&nbsp;82&nbsp;%, B&nbsp;=&nbsp;52&nbsp;%, C&nbsp;=&nbsp;20&nbsp;%.
            Skóre prostředí (zpětná vazba, důsledky, váha, unikátnost) snižuje riziko každého profilu.
          </p>
        </div>

        {/* Print footer */}
        <div className="hidden print:block text-center text-xs text-gray-400 pt-4 border-t border-gray-200">
          Triáda AI adaptace · nextchange.cz ·{' '}
          {new Date().toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────

type Screen = 'intro' | 'questions' | 'results'

export default function TriadaApp() {
  const [screen, setScreen]   = useState<Screen>('intro')
  const [answers, setAnswers] = useState<(number | null)[]>(Array(12).fill(null))

  // Decode shared URL on first load
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params  = new URLSearchParams(window.location.search)
    const encoded = params.get('a')
    if (!encoded) return
    try {
      const decoded = atob(encoded).split(',').map(Number)
      if (decoded.length === 12 && decoded.every((n) => n >= 1 && n <= 5)) {
        setAnswers(decoded)
        setScreen('results')
      }
    } catch {
      // ignore malformed param
    }
  }, [])

  const handleAnswer = (i: number, v: number) =>
    setAnswers((prev) => {
      const next = [...prev]
      next[i] = v
      return next
    })

  if (screen === 'intro') {
    return <IntroScreen onStart={() => setScreen('questions')} />
  }

  if (screen === 'questions') {
    return (
      <QuestionsScreen
        answers={answers}
        onAnswer={handleAnswer}
        onSubmit={() => setScreen('results')}
      />
    )
  }

  return (
    <ResultsScreen
      answers={answers as number[]}
      onBack={() => setScreen('questions')}
    />
  )
}
