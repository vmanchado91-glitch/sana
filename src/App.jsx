import { useState, useEffect, useRef } from 'react'
import './index.css'

// ─── DATA ────────────────────────────────────────────────
const MOODS = [
  { id: 'great',   label: 'Great',   emoji: '🌟', color: '#ffd97d', textColor: '#7a5c00', exercise: 'The Achievement Tree',  desc: 'Draw your roots (strengths) and fruits (achievements).' },
  { id: 'good',    label: 'Good',    emoji: '🌿', color: '#a8d5ba', textColor: '#1a5c35', exercise: 'Inspired Doodle',        desc: 'Let flowing shapes emerge. Find hidden figures in the chaos.' },
  { id: 'okay',    label: 'Okay',    emoji: '🌥', color: '#c8c8d4', textColor: '#3a3a50', exercise: 'Center Mandala',         desc: 'Draw outward from the center. Find symmetry in the ordinary.' },
  { id: 'low',     label: 'Low',     emoji: '🫧', color: '#c9b8e8', textColor: '#3a1f6e', exercise: 'Watercolor of Light',    desc: 'Paint from darkness into light. Each stroke a step forward.' },
  { id: 'anxious', label: 'Anxious', emoji: '🌀', color: '#ffb347', textColor: '#6b3800', exercise: 'Breathing Stroke',       desc: 'Inhale as you draw up. Exhale as you draw down.' },
  { id: 'angry',   label: 'Angry',   emoji: '⚡', color: '#f4a0a0', textColor: '#6b1a1a', exercise: 'Tension Lines',          desc: 'Release energy through fast, strong strokes. No rules here.' },
  { id: 'tired',   label: 'Tired',   emoji: '🌙', color: '#a0b8cc', textColor: '#1a3a50', exercise: 'Soft Pointillism',       desc: 'Gentle dots, gentle touch. Low energy, high presence.' },
  { id: 'bad',     label: 'Bad',     emoji: '🫂', color: '#f4a0a0', textColor: '#6b1a1a', exercise: 'The Safe Space',         desc: 'Draw a shelter. Fill it with everything that comforts you.' },
]

const THEORY = {
  great:   'Achievement visualization reinforces positive self-perception. Mapping your strengths activates the brain\'s reward circuits and builds lasting self-efficacy.',
  good:    'Free-form drawing activates the right hemisphere, fostering creative thinking and positive affect. Noticing hidden shapes develops flexible, open awareness.',
  okay:    'Mandala drawing is a well-documented mindfulness practice. The repetitive motion creates a meditative state, reducing cortisol levels significantly.',
  low:     'Moving from darkness to light through color is a metaphor your nervous system understands. Warm colors can genuinely shift mood physiology.',
  anxious: 'Synchronized breathwork activates the parasympathetic nervous system, reducing heart rate and cortisol — the physiological basis of the relaxation response.',
  angry:   'Externalizing anger through physical expression is a core cathartic technique in art therapy. It gives emotion a form, making it manageable.',
  tired:   'Pointillism requires minimal energy but sustained gentle attention. This balance of low effort and mindful presence is deeply restorative.',
  bad:     'Drawing a safe space activates the same neural regions as actually being in one. Visualization and creative expression both engage safety-processing circuits.',
}

const INSPIRATION = [
  { id: 'i1', type: 'quote',   emoji: '🎨', color: '#c9b8e8', title: 'Art washes away from the soul the dust of everyday life.',          author: 'Pablo Picasso' },
  { id: 'i2', type: 'quote',   emoji: '✏️', color: '#a8d5ba', title: 'The act of drawing is the act of putting a line around your thoughts.', author: 'Unknown' },
  { id: 'i3', type: 'quote',   emoji: '💡', color: '#ffd97d', title: 'Creativity is intelligence having fun.',                              author: 'Albert Einstein' },
  { id: 'i4', type: 'article', emoji: '🧠', color: '#a0b8cc', title: 'What art therapy does is give you a language when words fail.',       author: 'Dr. Cathy Malchiodi',
    body: 'Art therapy is a form of expressive therapy that uses the creative process of making art to improve physical, mental, and emotional well-being.\n\nWhen we create art, we access different parts of the brain than when we use language. This is why art therapy can be especially helpful for people who have difficulty expressing themselves verbally, or who have experienced trauma.\n\nResearch shows that even 45 minutes of creative activity can significantly reduce cortisol levels — the stress hormone. Art-making activates the reward center of the brain, releasing dopamine and promoting feelings of well-being.' },
  { id: 'i5', type: 'tip',     emoji: '🌿', color: '#ffb347', title: 'The 5-4-3-2-1 Grounding Technique',
    body: '5 — Name 5 things you can SEE\n4 — Name 4 things you can TOUCH\n3 — Name 3 things you can HEAR\n2 — Name 2 things you can SMELL\n1 — Name 1 thing you can TASTE\n\nThis technique interrupts the anxiety spiral and anchors you in the present moment.' },
  { id: 'i6', type: 'article', emoji: '⭕', color: '#c8c8d4', title: 'Understanding the Mandala as a Therapeutic Tool',
    body: 'The mandala — from Sanskrit meaning "circle" — has been used across cultures for centuries as a meditative and healing tool.\n\nStarting from the center and working outward mirrors our psychological process of moving from core self outward to the world. The circular boundary creates a sense of safety and containment.\n\nCarl Jung used mandalas extensively, noting that patients spontaneously drew circular images during periods of psychological growth and integration.' },
]

const AFFIRMATIONS = [
  'You showed up for yourself today.',
  'Every mark you made was meaningful.',
  'Healing happens one session at a time.',
  'You are more resilient than you know.',
  'This moment of care matters deeply.',
]

const ONBOARDING_SLIDES = [
  { emoji: '🎨', title: 'Express yourself',    body: 'Choose how you feel and get a personalized creative exercise designed to support your emotional state.' },
  { emoji: '📓', title: 'Your private journal', body: 'Every session is saved in your personal journal. Track your emotional journey and celebrate your growth.' },
  { emoji: '✨', title: 'Learn and grow',       body: 'Explore art therapy theory, inspirational quotes, and practical tips curated just for you.' },
]

// ─── HELPERS ─────────────────────────────────────────────
function getJournal() { return JSON.parse(localStorage.getItem('sana_journal') || '[]') }
function saveJournal(entries) { localStorage.setItem('sana_journal', JSON.stringify(entries)) }
function getStreak() {
  const entries = getJournal()
  if (!entries.length) return 0
  const dates = [...new Set(entries.map(e => e.date))].sort().reverse()
  let streak = 0
  for (let i = 0; i < dates.length; i++) {
    const expected = new Date()
    expected.setDate(expected.getDate() - i)
    if (dates[i] === expected.toDateString()) streak++
    else break
  }
  return streak
}

// ─── APP ─────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]           = useState('splash')
  const [tab, setTab]                 = useState('home')
  const [selectedMood, setSelectedMood] = useState(null)
  const [postMood, setPostMood]       = useState(null)
  const [note, setNote]               = useState('')
  const [slide, setSlide]             = useState(0)
  const [canvasData, setCanvasData]   = useState('')
  const [viewEntry, setViewEntry]     = useState(null)
  const [viewInspo, setViewInspo]     = useState(null)
  const [favorites, setFavorites]     = useState(() => JSON.parse(localStorage.getItem('sana_favorites') || '[]'))

  const navigate = (s, t) => { setScreen(s); if (t) setTab(t) }

  const handleBegin = () => {
    const seen = localStorage.getItem('sana_onboarded')
    navigate(seen ? 'home' : 'onboarding')
  }

  const handleFinishOnboard = () => {
    localStorage.setItem('sana_onboarded', '1')
    navigate('home')
    setTab('home')
  }

  const handleSaveEntry = () => {
    const entries = getJournal()
    const now = new Date()
    entries.unshift({
      id: Date.now(),
      date: now.toDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mood: selectedMood,
      postMood,
      note,
      exercise: selectedMood?.exercise,
      canvas: canvasData,
    })
    saveJournal(entries)
    setNote('')
    setPostMood(null)
    navigate('confirm')
  }

  const toggleFav = (id) => {
    const next = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id]
    setFavorites(next)
    localStorage.setItem('sana_favorites', JSON.stringify(next))
  }

  const MAIN_TABS = ['home', 'journal', 'inspiration']
  const showNav = MAIN_TABS.includes(screen)

  return (
    <div style={{ maxWidth: 430, margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>

      {/* SCREENS */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {screen === 'splash'         && <Splash onBegin={handleBegin} />}
        {screen === 'onboarding'     && <Onboarding slide={slide} setSlide={setSlide} onFinish={handleFinishOnboard} />}
        {screen === 'home'           && <Home selectedMood={selectedMood} setSelectedMood={setSelectedMood} onStart={() => navigate('exercise')} />}
        {screen === 'exercise'       && <Exercise mood={selectedMood} onFinish={(data) => { setCanvasData(data); navigate('reflection') }} onExit={() => navigate('home')} />}
        {screen === 'reflection'     && <Reflection mood={selectedMood} postMood={postMood} setPostMood={setPostMood} note={note} setNote={setNote} onSave={handleSaveEntry} />}
        {screen === 'confirm'        && <Confirm onHome={() => { navigate('home'); setTab('home') }} onJournal={() => { navigate('journal'); setTab('journal') }} />}
        {screen === 'journal'        && <Journal onView={(e) => { setViewEntry(e); navigate('journal-detail') }} />}
        {screen === 'journal-detail' && <JournalDetail entry={viewEntry} onBack={() => navigate('journal')} />}
        {screen === 'inspiration'    && <Inspiration onView={(i) => { setViewInspo(i); navigate('inspo-detail') }} favorites={favorites} />}
        {screen === 'inspo-detail'   && <InspoDetail item={viewInspo} favorites={favorites} toggleFav={toggleFav} onBack={() => navigate('inspiration')} onStart={() => { navigate('home'); setTab('home') }} />}
      </div>

      {/* BOTTOM NAV */}
      {showNav && (
        <nav style={{ display: 'flex', borderTop: '1.5px solid var(--color-border)', background: 'var(--color-card)' }} aria-label="Main navigation">
          {[
            { id: 'home',        label: 'Home',    emoji: '🏠' },
            { id: 'journal',     label: 'Journal', emoji: '📓' },
            { id: 'inspiration', label: 'Inspire', emoji: '✨' },
          ].map(({ id, label, emoji }) => (
            <button key={id} onClick={() => { setTab(id); setScreen(id) }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, color: tab === id ? 'var(--color-primary)' : 'var(--color-text-secondary)', fontWeight: tab === id ? 700 : 400 }}
              aria-label={label} aria-pressed={tab === id}>
              <span style={{ fontSize: 22 }}>{emoji}</span>
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

// ─── SCREEN: SPLASH ───────────────────────────────────────
function Splash({ onBegin }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '40px 24px', gap: 40 }}>
      <div style={{ width: 100, height: 100, borderRadius: '50%', background: '#c9b8e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }} role="img" aria-label="Sana logo">🌸</div>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 52, fontWeight: 700, color: 'var(--color-text)', letterSpacing: -2, marginBottom: 12 }}>Sana</h1>
        <p style={{ fontSize: 18, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>Your space to feel, express and heal.</p>
      </div>
      <button onClick={onBegin} style={{ padding: '16px 48px', borderRadius: 'var(--radius-btn)', border: 'none', background: 'var(--color-primary)', color: '#fff', fontSize: 16, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' }} aria-label="Begin your journey">Begin</button>
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Art therapy · Emotional regulation · Journaling</p>
    </div>
  )
}

// ─── SCREEN: ONBOARDING ───────────────────────────────────
function Onboarding({ slide, setSlide, onFinish }) {
  const s = ONBOARDING_SLIDES[slide]
  const isLast = slide === ONBOARDING_SLIDES.length - 1
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '40px 24px', gap: 32 }}>
      <span style={{ fontSize: 72 }}>{s.emoji}</span>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12, color: 'var(--color-text)' }}>{s.title}</h2>
        <p style={{ fontSize: 16, color: 'var(--color-text-secondary)', lineHeight: 1.7, maxWidth: 280 }}>{s.body}</p>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {ONBOARDING_SLIDES.map((_, i) => (
          <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i === slide ? 'var(--color-primary)' : 'var(--color-border)' }} />
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
        {isLast
          ? <button onClick={onFinish} style={btnPrimary}>Start my journey</button>
          : <button onClick={() => setSlide(slide + 1)} style={btnPrimary}>Got it</button>
        }
        {!isLast && <button onClick={onFinish} style={btnGhost}>Skip</button>}
      </div>
    </div>
  )
}

// ─── SCREEN: HOME ─────────────────────────────────────────
function Home({ selectedMood, setSelectedMood, onStart }) {
  return (
    <div style={{ padding: '24px 24px 40px' }}>
      <div style={{ paddingTop: 16, marginBottom: 24 }}>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 700, letterSpacing: .5, textTransform: 'uppercase', marginBottom: 4 }}>How are you feeling?</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>Check in with yourself</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
        {MOODS.map(m => (
          <button key={m.id} onClick={() => setSelectedMood(m)}
            aria-pressed={selectedMood?.id === m.id} aria-label={`${m.label} mood`}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '20px 12px', borderRadius: 'var(--radius-card)', border: `2.5px solid ${selectedMood?.id === m.id ? m.color : 'transparent'}`, background: `${m.color}22`, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s', boxShadow: selectedMood?.id === m.id ? `0 0 0 4px ${m.color}33` : 'none' }}>
            <span style={{ fontSize: 32 }}>{m.emoji}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: m.textColor }}>{m.label}</span>
          </button>
        ))}
      </div>

      {selectedMood && (
        <div style={{ ...card, borderLeft: `4px solid ${selectedMood.color}`, marginBottom: 24 }}>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>Your exercise</p>
          <p style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-text)', marginBottom: 4 }}>{selectedMood.exercise}</p>
          <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>{selectedMood.desc}</p>
        </div>
      )}

      <button onClick={onStart} disabled={!selectedMood} style={{ ...btnPrimary, width: '100%', opacity: selectedMood ? 1 : .4 }} aria-label="Begin creative session">
        Begin session {selectedMood ? '→' : ''}
      </button>
    </div>
  )
}

// ─── SCREEN: EXERCISE ─────────────────────────────────────
function Exercise({ mood, onFinish, onExit }) {
  const canvasRef  = useRef(null)
  const [secs, setSecs]       = useState(120)
  const [ready, setReady]     = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [color, setColor]     = useState('#8b75b8')
  const [size, setSize]       = useState(12)
  const [breathPhase, setBreathPhase] = useState('ready')
  const [breathActive, setBActive]    = useState(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const isBreath = mood?.id === 'anxious'
  const isDot    = mood?.id === 'tired'

  useEffect(() => {
    const t = setInterval(() => setSecs(s => {
      if (s <= 1) { clearInterval(t); setReady(true); return 0 }
      return s - 1
    }), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!canvasRef.current || isBreath) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width  = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    if (mood?.id === 'okay') drawMandalaGuide(ctx, canvas)
    if (mood?.id === 'low')  drawLightGuide(ctx, canvas)
  }, [])

  const getPos = (e, canvas) => {
    const r = canvas.getBoundingClientRect()
    const src = e.touches ? e.touches[0] : e
    return { x: (src.clientX - r.left) * (canvas.width / r.width), y: (src.clientY - r.top) * (canvas.height / r.height) }
  }

  const startDraw = (e) => {
    setDrawing(true)
    const p = getPos(e, canvasRef.current)
    lastPos.current = p
    if (isDot) drawDot(p)
  }
  const moveDraw = (e) => {
    if (!drawing) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const p = getPos(e, canvas)
    ctx.strokeStyle = color; ctx.lineWidth = size; ctx.globalAlpha = .85
    if (isDot) { drawDot(p) } else {
      ctx.beginPath(); ctx.moveTo(lastPos.current.x, lastPos.current.y); ctx.lineTo(p.x, p.y); ctx.stroke()
    }
    lastPos.current = p
  }
  const drawDot = (p) => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.beginPath(); ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill()
  }
  const endDraw = () => setDrawing(false)

  const handleFinish = () => {
    const data = isBreath ? '' : (canvasRef.current?.toDataURL() || '')
    onFinish(data)
  }

  const handleExit = () => {
    if (window.confirm('Discard session? Your work will not be saved.')) onExit()
  }

  const mins = Math.floor(secs / 60)
  const ss   = String(secs % 60).padStart(2, '0')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--color-border)', background: 'var(--color-card)' }}>
        <button onClick={handleExit} style={btnGhost} aria-label="Exit session">←</button>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: .5 }}>{mood?.label} · {mood?.exercise}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div role="timer" aria-live="polite" style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)' }}>{mins}:{ss}</div>
          <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>remaining</div>
        </div>
      </div>

      {/* Canvas or Breathing */}
      <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column' }}>
        {isBreath
          ? <BreathingExercise active={breathActive} phase={breathPhase} setPhase={setBreathPhase} onToggle={() => setBActive(a => !a)} />
          : <canvas ref={canvasRef} role="img" aria-label={`${mood?.exercise} canvas`}
              style={{ flex: 1, width: '100%', background: '#fff', borderRadius: 16, border: '1.5px solid var(--color-border)', touchAction: 'none', cursor: 'crosshair' }}
              onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={endDraw} onMouseLeave={endDraw}
              onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={endDraw} />
        }
      </div>

      {/* Toolbar + Finish */}
      <div style={{ padding: '12px 24px 24px', background: 'var(--color-card)', borderTop: '1px solid var(--color-border)' }}>
        {!isBreath && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
            {['#8b75b8','#f4a0a0','#a8d5ba','#ffd97d','#a0b8cc','#2d1f4a','#ffffff','#000000'].map(c => (
              <button key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`}
                style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: `2.5px solid ${color === c ? 'var(--color-primary)' : 'var(--color-border)'}`, cursor: 'pointer' }} />
            ))}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, minWidth: 100 }}>
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Size</span>
              <input type="range" min={3} max={30} value={size} onChange={e => setSize(+e.target.value)} style={{ flex: 1 }} aria-label="Brush size" />
            </div>
            <button onClick={() => { const c = canvasRef.current; c.getContext('2d').clearRect(0,0,c.width,c.height) }}
              style={{ ...btnGhost, fontSize: 12, padding: '4px 12px' }} aria-label="Clear canvas">Clear</button>
          </div>
        )}
        <button onClick={handleFinish} disabled={!ready}
          style={{ ...btnPrimary, width: '100%', opacity: ready ? 1 : .4 }} aria-label="Finish session">
          {ready ? 'Finish session →' : `Wait ${mins}:${ss}`}
        </button>
      </div>
    </div>
  )
}

function drawMandalaGuide(ctx, canvas) {
  const cx = canvas.width / 2, cy = canvas.height / 2
  ctx.globalAlpha = .07; ctx.strokeStyle = '#8b75b8'; ctx.lineWidth = 1
  for (let r = 20; r < 200; r += 40) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke() }
  for (let a = 0; a < 12; a++) {
    const angle = (a / 12) * Math.PI * 2
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angle) * 200, cy + Math.sin(angle) * 200); ctx.stroke()
  }
  ctx.globalAlpha = .85
}

function drawLightGuide(ctx, canvas) {
  const g = ctx.createLinearGradient(0, canvas.height, canvas.width, 0)
  g.addColorStop(0, '#2d1f4a'); g.addColorStop(.5, '#8b75b8'); g.addColorStop(1, '#ffd97d')
  ctx.globalAlpha = .1; ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalAlpha = .85
}

// ─── BREATHING EXERCISE ───────────────────────────────────
function BreathingExercise({ active, phase, setPhase, onToggle }) {
  const phases = [
    { label: 'Breathe in', dur: 4000, scale: 1.4 },
    { label: 'Hold',        dur: 2000, scale: 1.4 },
    { label: 'Breathe out', dur: 6000, scale: .6  },
    { label: 'Rest',        dur: 2000, scale: .6  },
  ]
  const [scale, setScale]   = useState(.6)
  const [phaseI, setPhaseI] = useState(0)

  useEffect(() => {
    if (!active) return
    let i = phaseI
    const run = () => {
      const p = phases[i % 4]
      setPhase(p.label); setScale(p.scale)
      i++
      setTimeout(run, p.dur)
    }
    run()
  }, [active])

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
      <div aria-live="polite" aria-label={`Breathing phase: ${phase}`}
        style={{ width: 200, height: 200, borderRadius: '50%', border: '3px solid var(--color-primary)', background: 'rgba(139,117,184,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', transition: `transform ${active ? 4 : .3}s ease-in-out`, transform: `scale(${scale})` }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-primary)' }}>{phase}</span>
      </div>
      <button onClick={onToggle} style={btnSecondary}>{active ? 'Pause' : 'Start breathing'}</button>
    </div>
  )
}

// ─── SCREEN: REFLECTION ───────────────────────────────────
function Reflection({ mood, postMood, setPostMood, note, setNote, onSave }) {
  return (
    <div style={{ padding: '24px 24px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>How do you feel now?</h2>
        <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>Reflect on your experience. Your note is optional.</p>
      </div>

      <div style={card}>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 12 }}>Your mood now</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {MOODS.slice(0, 4).map(m => (
            <button key={m.id} onClick={() => setPostMood(m)} aria-label={m.label} aria-pressed={postMood?.id === m.id}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 8px', borderRadius: 16, border: `2px solid ${postMood?.id === m.id ? m.color : 'transparent'}`, background: `${m.color}22`, cursor: 'pointer', fontFamily: 'inherit' }}>
              <span style={{ fontSize: 20 }}>{m.emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: m.textColor }}>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="note" style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text)', display: 'block', marginBottom: 8 }}>Reflection note (optional)</label>
        <textarea id="note" value={note} onChange={e => setNote(e.target.value)} placeholder="What came up during this session?"
          style={{ width: '100%', padding: 16, borderRadius: 16, border: '1.5px solid var(--color-border)', fontFamily: 'inherit', fontSize: 14, color: 'var(--color-text)', resize: 'none', height: 120, background: 'var(--color-card)', outline: 'none' }} />
      </div>

      <div style={{ ...card, background: '#f4f0ff', borderColor: '#d4c8f0' }}>
        <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: .5, color: 'var(--color-primary)', marginBottom: 8 }}>Art therapy insight</p>
        <p style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: 1.7 }}>{THEORY[mood?.id]}</p>
      </div>

      <button onClick={onSave} style={{ ...btnPrimary, width: '100%' }}>Save to journal →</button>
      <button onClick={onSave} style={btnGhost}>Skip reflection</button>
    </div>
  )
}

// ─── SCREEN: CONFIRM ─────────────────────────────────────
function Confirm({ onHome, onJournal }) {
  const aff = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]
  const streak = getStreak()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '40px 24px', gap: 32, textAlign: 'center' }}>
      <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg,#a8d5ba,#8b75b8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>✓</div>
      <div>
        <h2 style={{ fontSize: 30, fontWeight: 700, color: 'var(--color-text)', marginBottom: 12 }}>Session saved</h2>
        <p style={{ fontSize: 16, color: 'var(--color-text-secondary)', lineHeight: 1.6, maxWidth: 260 }}>{aff}</p>
      </div>
      {streak > 1 && (
        <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 280 }}>
          <span style={{ fontSize: 28 }}>🔥</span>
          <div>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text)' }}>{streak} day streak</p>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>Keep showing up for yourself</p>
          </div>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
        <button onClick={onJournal} style={{ ...btnPrimary, width: '100%' }}>View journal</button>
        <button onClick={onHome} style={{ ...btnSecondary, width: '100%' }}>New session</button>
      </div>
    </div>
  )
}

// ─── SCREEN: JOURNAL ─────────────────────────────────────
function Journal({ onView }) {
  const entries = getJournal()
  const streak  = getStreak()
  return (
    <div style={{ padding: '24px 24px 40px' }}>
      <div style={{ paddingTop: 16, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 700, letterSpacing: .5, textTransform: 'uppercase', marginBottom: 4 }}>My journal</p>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>Your story</h1>
        </div>
        {streak > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff8e8', border: '1.5px solid #ffd97d', borderRadius: 20, padding: '6px 14px' }}>
            <span>🔥</span><span style={{ fontWeight: 700, color: '#7a5c00', fontSize: 14 }}>{streak}d</span>
          </div>
        )}
      </div>

      {entries.length === 0
        ? <div style={{ textAlign: 'center', paddingTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 48 }}>📓</span>
            <h3 style={{ fontSize: 20, color: 'var(--color-text)' }}>Your journal is empty</h3>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>Complete your first session to begin.</p>
          </div>
        : entries.map(e => (
            <div key={e.id} onClick={() => onView(e)} role="button" aria-label={`Entry from ${e.date}`}
              style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: '16px 0', borderBottom: '1px solid var(--color-border)', cursor: 'pointer' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: e.mood?.color, marginTop: 4, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--color-text)' }}>{e.mood?.emoji} {e.mood?.label}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{e.time}</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{e.exercise}</p>
                {e.note && <p style={{ fontSize: 13, color: 'var(--color-text)', background: '#f4f0ff', padding: '8px 12px', borderRadius: 12, marginTop: 8 }}>"{e.note.substring(0, 80)}{e.note.length > 80 ? '…' : ''}"</p>}
              </div>
            </div>
          ))
      }
    </div>
  )
}

// ─── SCREEN: JOURNAL DETAIL ───────────────────────────────
function JournalDetail({ entry: e, onBack }) {
  if (!e) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--color-border)', background: 'var(--color-card)' }}>
        <button onClick={onBack} style={btnGhost} aria-label="Back to journal">←</button>
        <div>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>{e.mood?.emoji} {e.mood?.label} · {e.exercise}</p>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{e.date} at {e.time}</p>
        </div>
      </div>
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {e.canvas && <div><p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Your artwork</p><img src={e.canvas} style={{ width: '100%', borderRadius: 16, border: '1.5px solid var(--color-border)' }} alt="Your session artwork" /></div>}
        {e.postMood && <div style={card}><p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Felt after</p><p style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text)' }}>{e.postMood.emoji} {e.postMood.label}</p></div>}
        {e.note && <div><p style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Your reflection</p><div style={{ ...card, fontStyle: 'italic', fontSize: 15, lineHeight: 1.7 }}>"{e.note}"</div></div>}
      </div>
    </div>
  )
}

// ─── SCREEN: INSPIRATION ──────────────────────────────────
function Inspiration({ onView, favorites }) {
  return (
    <div style={{ padding: '24px 24px 40px' }}>
      <div style={{ paddingTop: 16, marginBottom: 24 }}>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 700, letterSpacing: .5, textTransform: 'uppercase', marginBottom: 4 }}>Discover</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>Inspiration</h1>
      </div>
      {INSPIRATION.map(item => (
        <div key={item.id} onClick={() => onView(item)} role="button" aria-label={item.title}
          style={{ background: 'var(--color-card)', borderRadius: 'var(--radius-card)', border: '1.5px solid var(--color-border)', overflow: 'hidden', marginBottom: 16, cursor: 'pointer' }}>
          <div style={{ height: 100, background: `${item.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>{item.emoji}</div>
          <div style={{ padding: 16 }}>
            <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${item.color}33`, color: 'var(--color-text)', marginBottom: 8 }}>{item.type}</span>
            <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.4, marginBottom: 4 }}>{item.title}</p>
            {item.author && <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>— {item.author}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── SCREEN: INSPO DETAIL ─────────────────────────────────
function InspoDetail({ item, favorites, toggleFav, onBack, onStart }) {
  if (!item) return null
  const isFav = favorites.includes(item.id)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--color-border)', background: 'var(--color-card)' }}>
        <button onClick={onBack} style={btnGhost} aria-label="Back">←</button>
        <div style={{ flex: 1 }}><span style={{ fontSize: 12, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: .5 }}>{item.type}</span></div>
        <button onClick={() => toggleFav(item.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 22 }} aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'} aria-pressed={isFav}>{isFav ? '♥' : '♡'}</button>
      </div>
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ height: 160, borderRadius: 20, background: `${item.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>{item.emoji}</div>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.3, marginBottom: item.author ? 8 : 0 }}>{item.title}</h2>
          {item.author && <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>— {item.author}</p>}
        </div>
        {item.body && <p style={{ fontSize: 15, color: 'var(--color-text)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{item.body}</p>}
        <button onClick={onStart} style={{ ...btnPrimary, width: '100%' }}>Start a session →</button>
      </div>
    </div>
  )
}

// ─── SHARED STYLES ────────────────────────────────────────
const card = {
  background: 'var(--color-card)',
  borderRadius: 'var(--radius-card)',
  border: '1.5px solid var(--color-border)',
  padding: 20,
}
const btnPrimary = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  padding: '16px 32px', borderRadius: 'var(--radius-btn)', border: 'none',
  background: 'var(--color-primary)', color: '#fff',
  fontSize: 16, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer',
}
const btnSecondary = {
  ...btnPrimary, background: 'transparent',
  color: 'var(--color-primary)', border: '1.5px solid var(--color-border)',
}
const btnGhost = {
  background: 'transparent', border: 'none', cursor: 'pointer',
  fontFamily: 'inherit', fontSize: 14, color: 'var(--color-text-secondary)', padding: '8px 16px',
}