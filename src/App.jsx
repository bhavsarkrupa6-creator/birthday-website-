import {useEffect, useRef, useState} from 'react'
import {motion, useScroll, useTransform, useSpring, AnimatePresence, useReducedMotion} from 'framer-motion'
import {Music, VolumeX} from 'lucide-react'
import {config as C} from './data/birthdayConfig.js'
import {bgm, startMusic, stopMusic} from './audio.js'

const spring = {type: 'spring', stiffness: 90, damping: 16}

function Unicorn({size = 90, mono = false, className = ''}) {
  const ink = mono ? '#fff' : '#262323', fill = mono ? 'none' : '#fff'
  return (
    <svg className={`uni ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M44 38 C28 38 22 54 28 70 C31 60 35 54 41 50 C37 60 37 70 35 80 C45 74 47 64 48 56Z" fill={mono ? 'none' : '#E9B9B8'}/>
      <path d="M30 78 C25 62 32 44 48 38 C62 33 75 40 78 54 C81 68 70 81 56 83 C46 85 36 85 30 78Z" fill={fill}/>
      <path d="M62 38 L71 27 L72 43Z" fill={fill}/>
      <path d="M48 38 L57 7 L62 37Z" fill={mono ? 'none' : '#f5d77a'}/>
      <path d="M51 28 L59 25 M52 20 L58 17" strokeWidth="1.6"/>
      <path d="M61 56 q4 -4 8 0"/><path d="M71 70 q1 1 3 0" strokeWidth="1.8"/>
      {!mono && <circle cx="66" cy="65" r="4" fill="#E9B9B8" stroke="none"/>}
    </svg>
  )
}

function Loader({onDone}) {
  const [p, setP] = useState(0), [m, setM] = useState(0)
  const msgs = ['Folding something special...', 'Collecting little memories...', 'Adding a little magic...', 'Almost ready...']
  useEffect(() => {
    // real readiness: fonts, window load, optional hero assets
    const steps = [document.fonts?.ready, new Promise(r => document.readyState === 'complete' ? r() : window.addEventListener('load', r, {once: true})),
      new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = '/bg.jpg' })]
    let done = 0
    steps.forEach(s => Promise.resolve(s).catch(() => {}).then(() => { done++; setP(Math.round(done / steps.length * 100)) }))
    const t = setTimeout(() => setP(100), 6000) // safety net, never block
    return () => clearTimeout(t)
  }, [])
  useEffect(() => { const i = setInterval(() => setM(x => (x + 1) % msgs.length), 1100); return () => clearInterval(i) }, [])
  const go = () => { startMusic().catch(() => {}); onDone() }
  return (
    <motion.div className="loader" exit={{opacity: 0, scale: 1.04}} transition={{duration: .7}}>
      <div className="loader-art"><Unicorn size={96}/><div className="mini-env"/></div>
      <p className="serif it">Preparing something special for {C.name}...</p>
      <div className="bar"><motion.i animate={{width: p + '%'}} transition={{ease: 'easeOut', duration: .4}}/></div>
      <span className="pct">{p}%</span>
      {p >= 100 ? <motion.button className="btn red" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} onClick={go}>Tap to open ♪</motion.button>
        : <AnimatePresence mode="wait"><motion.small key={m} initial={{opacity: 0, y: 6}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}>{msgs[m]}</motion.small></AnimatePresence>}
    </motion.div>
  )
}

function Hero({onOpen}) {
  const ref = useRef(null)
  const {scrollYProgress} = useScroll({target: ref, offset: ['start start', 'end end']})
  const p = useSpring(scrollYProgress, {stiffness: 120, damping: 28, mass: .4})
  const flap = useTransform(p, [0, .18], [0, 180])
  const flapZ = useTransform(p, v => v > .09 ? 1 : 5)
  const sealO = useTransform(p, [0, .06], [1, 0])
  const letterY = useTransform(p, [.18, .85], ['0%', '-72%'])
  const hint = useTransform(p, [0, .1], [1, 0])
  const done = useTransform(p, [.8, .95], [0, 1])
  return (
    <section ref={ref} className="hero" data-stage="The envelope">
      <div className="sticky">
        <motion.p className="label" initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: 2.4}}>THE LITTLE RED LETTER</motion.p>
        <motion.div className="env-wrap" initial={{y: 120, scale: .7, rotate: -10, opacity: 0}} animate={{y: 0, scale: 1, rotate: -2, opacity: 1}} transition={{...spring, delay: 1.5}}>
          <div className="env-shadow"/>
          <div className="env back"/>
          <motion.div className="paper-pull" style={{y: letterY}}>
            <p className="caveat">for Diya</p><span className="line"/><span className="line s"/><span className="line"/>
          </motion.div>
          <div className="env front"/>
          <motion.div className="flap" style={{rotateX: flap, zIndex: flapZ}}/>
          <motion.div className="seal" style={{opacity: sealO}}><Unicorn size={34} mono/></motion.div>
          <p className="caveat to">To: {C.name}</p>
          <span className="doodle d1">✦</span><span className="doodle d2">✶</span><span className="doodle d3">♡</span>
        </motion.div>
        <motion.div style={{opacity: hint}} className="hint">
          <p className="serif it">A little something, just for you. &nbsp;{C.shortDate}</p>
          <p className="caveat">psst... there's something inside.</p>
          <small>Scroll down to pull your letter out</small>
          <div className="scroll-guide" aria-hidden="true"><span className="mouse"><i/></span><span className="chev"/><span className="chev c2"/></div>
        </motion.div>
        <motion.button style={{opacity: done}} className="btn red" onClick={onOpen}>Read it ↓</motion.button>
      </div>
    </section>
  )
}

function Letter() {
  return (
    <section id="letter" className="letter-sec" data-stage="The letter">
      <article className="letter">
        <div className="stamp-red">04·12</div>
        <h2 className="serif">Dear {C.name},</h2>
        {C.letter.map((t, i) => <p key={i}>{t}</p>)}
        <p className="sign caveat">— {C.from}</p>
        <Unicorn size={56} className="margin-cat"/>
        <p className="serif it keep">Keep this letter. It's yours.</p>
      </article>
    </section>
  )
}

function Flower({size = 56, petal = '#fff', mid = '#f5c542', delay = 0, rot = 0}) {
  return (
    <motion.svg width={size} height={size * 1.9} viewBox="0 0 60 114" style={{rotate: rot, transformOrigin: '50% 100%'}} initial={{scaleY: 0, opacity: 0}} whileInView={{scaleY: 1, opacity: 1}} viewport={{once: true}} transition={{...spring, delay}} aria-hidden="true">
      <path d="M30 60 C28 85 32 100 30 114" stroke="#6b8f5e" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M30 92 C42 84 48 86 52 80 C46 94 38 96 30 92Z" fill="#8fb27f"/>
      {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cx="30" cy="20" rx="9" ry="16" fill={petal} stroke="#e9b9b8" strokeWidth="1" transform={`rotate(${a} 30 36)`}/>)}
      <circle cx="30" cy="36" r="8" fill={mid}/>
    </motion.svg>
  )
}

function EvilEye({size = 120}) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" aria-hidden="true">
      <path d="M50 0 V22" stroke="#841E2B" strokeWidth="2.5"/><circle cx="50" cy="24" r="5" fill="none" stroke="#841E2B" strokeWidth="2.5"/>
      <circle cx="50" cy="82" r="48" fill="#12408f"/><circle cx="50" cy="82" r="36" fill="#fff"/>
      <circle cx="50" cy="82" r="25" fill="#4aa3e0"/><circle cx="50" cy="82" r="13" fill="#0a1f4d"/>
      <ellipse cx="34" cy="58" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-30 34 58)"/>
    </svg>
  )
}

function Blessing() {
  return (
    <section className="bless" data-stage="A little wish">
      <motion.div className="sticky-wrap" initial={{opacity: 0, y: 40, rotate: -6}} whileInView={{opacity: 1, y: 0, rotate: 2}} viewport={{once: true, amount: .4}} transition={spring}>
        <div className="pink-glow"/>
        <div className="sticky-note"><i className="pin"/><p className="caveat">{C.blessing}</p></div>
      </motion.div>
    </section>
  )
}

function Charm() {
  const [tap, setTap] = useState(false)
  const reduce = useReducedMotion()
  return (
    <section className="charm" data-stage="For luck">
      <div className="bouquet">
        <Flower size={54} delay={.1} rot={-12}/><Flower size={64} petal="#E9B9B8" delay={.3} rot={-2}/>
        <Flower size={58} petal="#fff" delay={.5} rot={8}/><Flower size={50} petal="#E9B9B8" delay={.7} rot={14}/>
      </div>
      <motion.button className="nazar" aria-label="Tap the evil eye charm" onClick={() => { setTap(true); setTimeout(() => setTap(false), 2600) }}
        animate={reduce ? {} : {rotate: tap ? [0, 14, -12, 8, -4, 0] : [-3, 3, -3]}} style={{transformOrigin: '50% 0'}} transition={tap ? {duration: 1.4} : {duration: 5, repeat: Infinity, ease: 'easeInOut'}}>
        <EvilEye/>
      </motion.button>
      <p className="serif it charm-text">{C.charmLine}</p>
      <AnimatePresence>{tap && <motion.p className="glass-card small-card" initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}>{C.charmTap}</motion.p>}</AnimatePresence>
    </section>
  )
}

function Cake() {
  const [lit, setLit] = useState(true)
  const bits = Array.from({length: 26}, (_, i) => ({l: (i * 37) % 100, d: (i % 7) * .25, r: i % 3 ? '#C62835' : '#E9B9B8'}))
  return (
    <section className="cake" data-stage="The cake">
      <p className="label">{C.birthday}</p>
      <div className="cake-art">
        <div className="cake-glow"/>
        <i className="spark s1">✦</i><i className="spark s2">✦</i><i className="spark s3">✧</i>
        <div className="candles">{[0, 1, 2].map(i => <button key={i} className="candle" aria-label="Blow out candle" onClick={() => setLit(false)}><i className={lit ? 'flame' : 'flame off'}/></button>)}</div>
        <div className="tier t2"><b className="cherry"/><b className="cherry c2"/><b className="cherry c3"/></div>
        <div className="tier t1"><span className="drips"/><span className="sprinkles"/></div>
        <div className="ribbon"><em/></div><div className="plate"/>
      </div>
      {lit ? <button className="btn red" onClick={() => setLit(false)}>Make a wish</button> : (
        <>
          <motion.h2 className="serif" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={spring}>HAPPY BIRTHDAY, {C.name.toUpperCase()}!</motion.h2>
          <motion.p className="glass-card" initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: .6}}>{C.wish}</motion.p>
          <div className="confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{left: b.l + '%', animationDelay: b.d + 's', background: b.r}}/>)}</div>
        </>
      )}
    </section>
  )
}

function Final() {
  const [open, setOpen] = useState(false)
  return (
    <section className="final" data-stage="The last note">
      {C.closing.map((t, i) => <p key={i} className="serif it">{t}</p>)}
      <button className="mini-env btn-env" aria-label="Open the final envelope" onClick={() => setOpen(true)}/>
      <p className="caveat sig">Made with lots of thought,<br/>{C.from}.</p>
      <Unicorn size={70}/>
      <AnimatePresence>{open && (
        <motion.div className="overlay glass-blur" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} onClick={() => setOpen(false)}>
          <motion.div className="glass-card glow" initial={{scale: .8, y: 40}} animate={{scale: 1, y: 0}} transition={spring}>
            <p className="serif it">{C.secret}</p><button className="glass-btn" onClick={() => setOpen(false)}>Close</button>
          </motion.div>
        </motion.div>)}</AnimatePresence>
    </section>
  )
}

function Dock() {
  const [stage, setStage] = useState('The envelope'), [on, setOn] = useState(!bgm.paused), [msg, setMsg] = useState('')
  const a = useRef(null)
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-stage]')]
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setStage(e.target.dataset.stage)), {rootMargin: '-45% 0px -45% 0px'})
    els.forEach(e => o.observe(e)); return () => o.disconnect()
  }, [])
  const say = t => { setMsg(t); setTimeout(() => setMsg(''), 5000) }
  const toggle = async () => {
    if (on) { stopMusic(); setOn(false); return }
    try { await startMusic(); setOn(true) }
    catch (e) { say(bgm.error ? `Can't load ${C.audio}. Check the file name and that it is inside public/audio.` : "Couldn't start the music. Tap again.") }
  }
  return (
    <>
      <div className="glass pill"><AnimatePresence mode="wait"><motion.span key={stage} initial={{opacity: 0, y: 5}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}>{stage}</motion.span></AnimatePresence></div>
      <motion.button className="glass music" whileTap={{scale: .9}} onClick={toggle} aria-label={on ? 'Pause music' : 'Play music'}>{on ? <Music size={18}/> : <VolumeX size={18}/>}</motion.button>
      <AnimatePresence>{msg && <motion.div className="glass toast" initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}}>{msg}</motion.div>}</AnimatePresence>
    </>
  )
}

function Curtains({onDone}) {
  const reduce = useReducedMotion()
  useEffect(() => { if (reduce) onDone() }, [])
  const t = {duration: 2.4, times: [0, .22, .3, 1], ease: 'easeInOut'}
  return (
    <div className="curtains" aria-hidden="true">
      <motion.div className="rod" initial={{opacity: 0}} animate={{opacity: [0, 1, 1, 0]}} transition={t}/>
      <motion.div className="panel l" initial={{opacity: 0, x: '0%'}} animate={{opacity: [0, 1, 1, 1], x: ['0%', '0%', '0%', '-102%']}} transition={t}/>
      <motion.div className="panel r" initial={{opacity: 0, x: '0%'}} animate={{opacity: [0, 1, 1, 1], x: ['0%', '0%', '0%', '102%']}} transition={t} onAnimationComplete={onDone}/>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false), [curtain, setCurtain] = useState(true)
  return (
    <div className="frame"><main className="phone">
      <AnimatePresence>{!ready && <Loader onDone={() => setReady(true)}/>}</AnimatePresence>
      {ready && curtain && <Curtains onDone={() => setCurtain(false)}/>}
      {ready && <>
        <div className="light"/>
        <Dock/>
        <Hero onOpen={() => document.getElementById('letter').scrollIntoView({behavior: 'smooth'})}/>
        <Letter/><Blessing/><Charm/><Cake/><Final/>
      </>}
    </main></div>
  )
}
