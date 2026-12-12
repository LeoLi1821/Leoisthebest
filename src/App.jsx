import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import {
  personalInfo, educationData, workData, projectDetails,
  internshipData, researchData, aiProjectData, skillsData, honorsData,
} from './data'

const BASE = import.meta.env.BASE_URL
const OP_EASE = [0.625, 0.05, 0, 1]

/* ---------------------------- Micro-Interactions --------------------------- */
function RollText({ children, className = '' }) {
  const chars = Array.from(String(children))
  return (
    <span className={`text-roll ${className}`}>
      {chars.map((ch, i) => (
        <span
          key={i}
          className="text-roll__char"
          style={{ '--i': i }}
          data-char={ch === ' ' ? '\u00A0' : ch}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}

function CornerArrow({ className = '' }) {
  const svg = (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 2.5v6.5h9" />
      <path d="M8.5 6l3 3-3 3" />
    </svg>
  )
  return (
    <span className={`arrow-swap ${className}`}>
      {svg}
      {svg}
    </span>
  )
}

function MaskReveal({ children, className = '', delay = 0 }) {
  return (
    <span className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '105%' }}
        whileInView={{ y: '0%' }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: OP_EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  )
}

function BrandBadge({ onClick, size = 'md', asDiv = false }) {
  const isSm = size === 'sm'
  const Tag = asDiv ? 'div' : 'button'
  return (
    <Tag
      onClick={asDiv ? undefined : onClick}
      aria-label={asDiv ? undefined : '回到顶部'}
      className={`group flex flex-col items-center justify-between bg-op-grey border border-op-black/10 rounded-[10px] cursor-pointer select-none transition-colors hover:bg-[#ECE1CF] ${
        isSm ? 'w-11 h-11 p-1 justify-center' : 'w-[80px] h-[96px] p-2'
      }`}
    >
      <img
        src={`${BASE}lion-mascot.png`}
        alt="Leo"
        className={`object-contain transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 ${
          isSm ? 'w-9 h-9' : 'w-13 h-13'
        }`}
      />
      {!isSm && (
        <span className="font-display text-[10px] font-bold uppercase tracking-tight leading-none text-center text-op-black">
          LEO LI
        </span>
      )}
    </Tag>
  )
}

function SectionHeading({ index, eyebrow, title, subtitle, dark = false }) {
  return (
    <div className="max-w-[760px] mx-auto text-left md:text-center mb-14 md:mb-20">
      <p className={`text-xs font-bold uppercase tracking-[0.12em] mb-4 ${dark ? 'text-op-orange' : 'text-op-orange'}`}>
        {index} / {eyebrow}
      </p>
      <h2 className={`font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.08] mb-4 ${dark ? 'text-op-white' : 'text-op-black'}`}>
        <MaskReveal>{title}</MaskReveal>
      </h2>
      {subtitle && (
        <p className={`text-sm sm:text-base leading-relaxed max-w-[560px] md:mx-auto ${dark ? 'text-op-stone' : 'text-neutral-600'}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

/* -------------------------- 3D Lenticular Card ----------------------------- */
function LenticularCard({ children, className = '', maxTilt = 14, glare = true }) {
  const ref = useRef(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const smoothX = useSpring(rawX, { stiffness: 180, damping: 22 })
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 22 })

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt])
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt])
  const sheenX = useTransform(smoothX, [-0.5, 0.5], ['0%', '100%'])
  const sheenOpacity = useTransform(smoothX, [-0.5, 0, 0.5], [0.24, 0.04, 0.24])

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    rawX.set((e.clientX - rect.left) / rect.width - 0.5)
    rawY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <div style={{ perspective: 1200 }} className="w-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative rounded-[5px] overflow-hidden will-change-transform ${className}`}
      >
        {children}
        {glare && (
          <>
            <div className="pointer-events-none absolute inset-0 lenticular-ridges opacity-50" />
            <motion.div
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: sheenOpacity,
                background: 'linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.85) 50%, transparent 80%)',
                backgroundSize: '200% 100%',
                backgroundPositionX: sheenX,
              }}
            />
          </>
        )}
      </motion.div>
    </div>
  )
}

/* ----------------------------- Odometer Loader ----------------------------- */
function Preloader({ onDone }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    const steps = [24, 52, 79, 100]
    const timers = steps.map((val, idx) => setTimeout(() => setPct(val), 115 * (idx + 1)))
    const endTimer = setTimeout(onDone, 680)
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(endTimer)
    }
  }, [onDone])

  const formatted = String(pct).padStart(2, '0')

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: OP_EASE } }}
      className="fixed inset-0 z-[120] bg-op-white flex flex-col items-center justify-center gap-3 px-6"
    >
      <img
        src={`${BASE}lion-mascot.png`}
        alt="Leo"
        className="w-16 h-16 object-contain lion-bob"
      />
      <p className="font-display text-sm sm:text-base font-bold tracking-tight text-op-black flex items-center gap-1.5">
        <span>Loading</span>
        <span className="inline-flex items-center text-op-orange tabular-nums">
          (
          <span className="inline-block overflow-hidden h-[1.2em] leading-[1.2em]">
            <motion.span
              key={formatted}
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.24, ease: OP_EASE }}
              className="inline-block"
            >
              {formatted}
            </motion.span>
          </span>
          )
        </span>
        <span className="text-[#6E5A4B] font-sans font-medium">Leo&apos;s interactive portfolio</span>
      </p>
    </motion.div>
  )
}

/* ------------------------------- Navigation -------------------------------- */
function FloatingNav({ onContact }) {
  const [expanded, setExpanded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const go = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMobileOpen(false)
    setExpanded(false)
  }

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: OP_EASE, delay: 0.1 }}
        className="hidden md:flex fixed top-5 right-5 z-50 items-start gap-[5px]"
      >
        <div className="bg-op-black text-op-white rounded-[5px] p-2.5 flex flex-col gap-3 shadow-lg shadow-black/15">
          <div className="flex items-center gap-1">
            <div className={`nav-extra ${expanded ? 'is-open' : ''}`}>
              <div className="nav-extra__inner">
                {[
                  { id: 'summary', label: '总览' },
                  { id: 'education', label: '教育' },
                  { id: 'internship', label: '实习' },
                  { id: 'research', label: '科研' },
                  { id: 'skills', label: '技能' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className="group h-8 px-2.5 rounded-[2px] bg-white/20 text-[12px] font-bold tracking-tight whitespace-nowrap cursor-pointer hover:bg-white/30 transition-colors"
                  >
                    <RollText>{item.label}</RollText>
                  </button>
                ))}
              </div>
            </div>

            {[
              { id: 'work', label: '工作' },
              { id: 'ai-project', label: 'AI产品' },
              { id: 'portfolio', label: '作品集' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className="group h-8 px-3 rounded-[2px] bg-white/20 text-[12px] font-bold tracking-tight whitespace-nowrap cursor-pointer hover:bg-white/30 transition-colors"
              >
                <RollText>{item.label}</RollText>
              </button>
            ))}

            <button
              onClick={onContact}
              className="group h-8 px-3.5 rounded-[2px] bg-op-white text-op-black text-[12px] font-bold tracking-tight whitespace-nowrap cursor-pointer"
            >
              <RollText>CONTACT</RollText>
            </button>

            <button
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? '收起导航' : '展开全部板块'}
              className={`op-burger ${expanded ? 'is-open' : ''} w-8 h-8 rounded-[2px] bg-op-white text-op-black flex flex-col items-center justify-center gap-[5px] cursor-pointer`}
            >
              <span />
              <span />
            </button>
          </div>

          <p className="text-[11px] leading-[1.35] text-white/75 font-medium max-w-[340px]">
            懂业务的 AI 落地者 × 数据与内容双栖操盘手
          </p>
        </div>

        <BrandBadge onClick={() => go('hero')} />
      </motion.header>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-op-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-black/5">
        <button onClick={() => go('hero')} className="flex items-center gap-2.5 cursor-pointer">
          <BrandBadge size="sm" asDiv />
          <span className="font-display text-xs font-bold uppercase tracking-tight">LEO LI</span>
        </button>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="h-9 px-4 rounded-[2px] bg-op-black text-op-white text-xs font-bold uppercase tracking-tight cursor-pointer"
        >
          {mobileOpen ? 'CLOSE' : 'MENU'}
        </button>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: OP_EASE }}
            className="md:hidden fixed inset-0 z-40 bg-op-white pt-24 pb-8 px-5 flex flex-col justify-between overflow-y-auto"
          >
            <nav className="flex flex-col items-center gap-4 my-auto">
              {[
                { id: 'summary', label: '总体叙述' },
                { id: 'education', label: '教育经历' },
                { id: 'work', label: '正式工作' },
                { id: 'ai-project', label: 'AI 产品' },
                { id: 'internship', label: '实习经历' },
                { id: 'research', label: '科研项目' },
                { id: 'skills', label: '技能与荣誉' },
                { id: 'portfolio', label: '滑动作品集' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className="font-display text-2xl font-bold tracking-tight text-op-black cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="space-y-3 pt-6">
              <button
                onClick={() => { setMobileOpen(false); onContact() }}
                className="group w-full h-12 rounded-[2px] bg-op-black text-op-white text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-2 cursor-pointer"
              >
                <RollText>CONTACT ME</RollText>
                <CornerArrow />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* --------- Hero: Kinetic Background + Hand Holding Scroll-Animated Card ---- */
function Hero({ ready, onContact }) {
  const containerRef = useRef(null)
  const [flipped, setFlipped] = useState(false)

  // Scroll-scrubbed card & hand choreography (like Orange Panda!)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  // Card smoothly lifts off the taped board, swings and tilts as you scroll down
  const cardY = useTransform(scrollYProgress, [0, 0.65, 1], [0, -95, -180])
  const cardX = useTransform(scrollYProgress, [0, 0.7, 1], [0, -70, -120])
  const cardRotateZ = useTransform(scrollYProgress, [0, 0.6, 1], [-3, 6, 12])
  const cardScale = useTransform(scrollYProgress, [0, 0.6, 1], [1, 1.06, 0.94])

  // Mascot gently hops in opposite parallax as you scroll
  const mascotY = useTransform(scrollYProgress, [0, 0.7, 1], [0, 48, 110])
  const mascotRotate = useTransform(scrollYProgress, [0, 0.7], [-2, 8])

  // Giant wordmark gentle vertical parallax (no left clipping)
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [0, -32])

  // Interactive cursor-following warm honey aura
  const mouseX = useMotionValue(50)
  const mouseY = useMotionValue(40)
  const smoothMX = useSpring(mouseX, { stiffness: 70, damping: 24 })
  const smoothMY = useSpring(mouseY, { stiffness: 70, damping: 24 })
  const spotlightBg = useTransform(
    [smoothMX, smoothMY],
    ([x, y]) => `radial-gradient(560px circle at ${x}% ${y}%, rgba(224, 122, 24, 0.16), transparent 68%)`
  )

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100)
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100)
  }

  return (
    <section
      id="hero"
      ref={containerRef}
      onMouseMove={handleHeroMouseMove}
      className="relative md:h-[175vh] bg-op-white text-op-black"
    >
      <div className="md:sticky md:top-0 min-h-screen md:h-screen flex flex-col justify-between pt-20 md:pt-8 px-4 md:px-6 overflow-hidden">
        {/* Layer 1: Dynamic Background Effects */}
        <div className="pointer-events-none absolute inset-0 hero-kinetic-grid opacity-80" />
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlightBg }} />
        <div className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-op-orange/10 blur-3xl hero-orb-1" />
        <div className="pointer-events-none absolute bottom-10 right-[22%] w-[360px] h-[360px] rounded-full bg-black/[0.05] blur-3xl hero-orb-2" />

        {/* Rotating Circular Kinetic Stamp (Desktop mid-left) */}
        <div className="pointer-events-none hidden lg:flex absolute left-8 top-[46%] items-center justify-center w-32 h-32 opacity-75">
          <svg viewBox="0 0 120 120" className="w-full h-full op-spin-slow">
            <defs>
              <path id="leoCircle" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" />
            </defs>
            <text fill="#000000" fontSize="9.5" fontWeight="700" letterSpacing="2.4">
              <textPath href="#leoCircle">DATA INSIGHT · AI PRODUCT · CONTENT ·</textPath>
            </text>
          </svg>
          <span className="absolute w-2.5 h-2.5 rounded-full bg-op-orange" />
        </div>

        {/* Top-Left Playful Bold Headline + Quick Pills */}
        <div className="relative z-20 max-w-2xl pt-3 md:pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-op-grey border border-black/10 text-xs font-bold mb-4">
            <span className="w-2 h-2 rounded-full bg-op-orange animate-pulse" />
            <span>{personalInfo.politicalStatus} · {personalInfo.graduation}毕业 · {personalInfo.school1}</span>
          </div>

          <h1 className="font-display text-[46px] sm:text-[64px] lg:text-[78px] font-bold tracking-[-0.02em] leading-[1.02]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: '105%' }}
                animate={ready ? { y: '0%' } : { y: '105%' }}
                transition={{ duration: 0.75, ease: OP_EASE }}
              >
                你好，
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: '105%' }}
                animate={ready ? { y: '0%' } : { y: '105%' }}
                transition={{ duration: 0.75, ease: OP_EASE, delay: 0.08 }}
              >
                我是<span className="text-op-orange">{personalInfo.name}</span>（{personalInfo.nameEn}）
              </motion.span>
            </span>
          </h1>

          {/* 3 Compact Blocks: 数据洞察、内容生花、聊一聊 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.6, ease: OP_EASE, delay: 0.2 }}
            className="mt-6 flex flex-wrap items-center gap-2.5"
          >
            {['数据洞察', '内容生花'].map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-2 rounded-[4px] bg-op-white/90 border border-black/12 text-xs sm:text-sm font-bold shadow-xs"
              >
                {tag}
              </span>
            ))}
            <button
              onClick={onContact}
              className="group inline-flex items-center gap-2 h-9 px-4 rounded-[4px] bg-op-black text-op-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <RollText>聊一聊</RollText>
              <CornerArrow />
            </button>
          </motion.div>
        </div>

        {/* Center-Right: Washi-Taped Polaroid Photo Card + Watercolor Mascot */}
        <div className="relative z-20 my-10 md:my-0 md:absolute md:right-[7%] lg:right-[11%] md:top-[22%] w-[290px] sm:w-[330px] lg:w-[370px] mx-auto md:mx-0 flex items-center justify-center">
          {/* Taped Polaroid Card (detaches & floats on scroll) */}
          <motion.div
            initial={{ opacity: 0, y: 36, rotate: -5 }}
            animate={ready ? { opacity: 1, y: 0, rotate: -3 } : { opacity: 0, y: 36 }}
            transition={{ duration: 0.85, ease: OP_EASE, delay: 0.14 }}
            style={{ y: cardY, x: cardX, rotate: cardRotateZ, scale: cardScale }}
            className="relative z-20 w-[240px] sm:w-[270px] lg:w-[295px]"
          >
            {/* Translucent Warm Honey Washi Tape Strip */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 w-24 h-7 bg-[#E07A18]/45 backdrop-blur-[1px] -rotate-2 shadow-xs border-x border-white/40"
              style={{ clipPath: 'polygon(3% 0%, 97% 2%, 100% 96%, 0% 100%)' }}
            />

            <div
              onMouseEnter={() => setFlipped(true)}
              onMouseLeave={() => setFlipped(false)}
              onClick={() => setFlipped((v) => !v)}
              className="cursor-pointer"
            >
              <LenticularCard
                maxTilt={15}
                className="bg-op-card p-3 pb-10 rounded-[10px] shadow-[0_26px_60px_-16px_rgba(43,31,22,0.28)] border border-op-black/10"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[6px] bg-op-grey">
                  <img
                    src={`${BASE}avatar.jpg`}
                    alt="李翱 Leo"
                    className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                      flipped ? 'scale-105' : 'scale-100'
                    }`}
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t from-[#1E1510]/85 via-[#1E1510]/15 to-transparent flex flex-col justify-end p-4 text-white transition-opacity duration-500 ${
                      flipped ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-op-blush mb-1">
                      {personalInfo.strengths.join(' × ')}
                    </span>
                    <p className="font-display text-lg font-bold leading-tight">
                      {personalInfo.name} · {personalInfo.nameEn}
                    </p>
                    <p className="text-xs text-white/85 mt-0.5">
                      {personalInfo.school1} · {personalInfo.major1}
                    </p>
                  </div>
                </div>

                {/* Polaroid Bottom Caption Strip (right-aligned with clear space from mascot) */}
                <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-end gap-2 text-[11px] font-bold tracking-tight text-[#6E5A4B]">
                  <span>{personalInfo.name} · {personalInfo.nameEn}</span>
                  <span className="text-op-orange">2026</span>
                </div>
              </LenticularCard>
            </div>
          </motion.div>

          {/* Watercolor Lion Mascot Sitting Cheerfully Beside the Polaroid (clear of caption) */}
          <motion.img
            src={`${BASE}lion-mascot.png`}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={ready ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.85, y: 24 }}
            transition={{ duration: 0.8, ease: OP_EASE, delay: 0.28 }}
            style={{ y: mascotY, rotate: mascotRotate }}
            className="pointer-events-none select-none absolute -bottom-12 -left-16 sm:-left-20 w-[112px] sm:w-[132px] lg:w-[144px] z-30 drop-shadow-[0_14px_22px_rgba(43,31,22,0.22)] lion-bob"
          />
        </div>

        {/* Bottom Edge-Bleeding Giant Playful Wordmark */}
        <div className="relative z-10 mt-auto pt-4 -mx-2 overflow-hidden select-none">
          <motion.div
            initial={{ y: '100%' }}
            animate={ready ? { y: '0%' } : { y: '100%' }}
            transition={{ duration: 0.9, ease: OP_EASE, delay: 0.16 }}
            style={{ y: wordmarkY }}
            className="font-display text-[21vw] md:text-[14.5vw] font-extrabold tracking-[-0.04em] leading-[0.84] text-op-black whitespace-nowrap"
          >
            Leo Li<span className="text-op-orange">.</span>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* -------------- TOTAL (Part 1): Refocused Executive Summary ---------------- */
const EXECUTIVE_PILLARS = [
  {
    num: '01',
    tag: 'AI PRODUCT & AUTOMATION',
    title: 'AI 产品落地与流程提效',
    metric: '3400+ 建议闭环 · 10× 排版提效',
    desc: '在瑞幸咖啡主导「小鹿听你说」AI 升级，落地前端采集、中台智能分类与 OA 自动流转；并独立开发上线多模型 AI 公众号排版产品 TypeFlow，打通真实业务提效闭环。',
  },
  {
    num: '02',
    tag: 'DATA MODELING & INSIGHTS',
    title: '数据建模与经营洞察',
    metric: '68 核心指标 · 40 万条数据',
    desc: '独立搭建全国 HRBP 2 套核心业务数据模型、梳理 68 个经营指标与可视化仪表盘；科研阶段清洗分析 40 万条借阅数据并完成 156 份政策文本编码建模。',
  },
  {
    num: '03',
    tag: 'BRAND PR & VIRAL CONTENT',
    title: '品牌公关与爆款内容操盘',
    metric: '100W+ 全平台阅读 · 豪华车/500强',
    desc: '在罗德服务阿斯顿·马丁、伟达服务施耐德与建发集团，并在爱思唯尔与南都周刊累计产出 100w+ 阅读原创内容，兼具策略拆解与高转化文字表达力。',
  },
]

const KPI_STRIP = [
  { value: '2/17', label: '中国农大硕士排名' },
  { value: '1/37', label: '黑龙江大学本科排名' },
  { value: '3400+', label: 'AI 平台建议闭环' },
  { value: '68', label: 'HRBP 核心经营指标' },
  { value: '100W+', label: '原创内容累计阅读' },
]

function ExecutiveSummary() {
  return (
    <section id="summary" className="bg-op-black text-op-white py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-14 md:mb-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-op-orange mb-4">
              EXECUTIVE SUMMARY / 总体叙述
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.1]">
              <MaskReveal>懂业务的 AI 落地者，</MaskReveal>
              <MaskReveal delay={0.08}>数据与内容双栖操盘手</MaskReveal>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-op-stone leading-relaxed">
              985 图书情报专硕（2/17）× 电商与新闻双学位（1/37）。横跨 <span className="text-white font-semibold">瑞幸咖啡、罗德公关、爱思唯尔、伟达公关与南都周刊</span>，始终围绕「用数据定位问题、用 AI 提效闭环、用内容放大声量」三条主线拿结果。
            </p>
          </div>
        </div>

        {/* 3 Sharp Pillars */}
        <div className="grid md:grid-cols-3 gap-[5px] mb-[5px]">
          {EXECUTIVE_PILLARS.map((p, idx) => (
            <motion.div
              key={p.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: OP_EASE, delay: idx * 0.08 }}
              className="group bg-white/[0.06] hover:bg-white/[0.11] rounded-[5px] p-7 flex flex-col justify-between transition-colors duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-display text-xs font-bold text-op-orange">{p.num} / {p.tag}</span>
                  <span className="w-2 h-2 rounded-full bg-white/30 group-hover:bg-op-orange transition-colors" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight mb-3 text-op-white">
                  {p.title}
                </h3>
                <p className="text-sm text-op-stone leading-relaxed mb-6">
                  {p.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <span className="font-display text-sm font-bold text-op-white">
                  {p.metric}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 5-Column KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-[5px]">
          {KPI_STRIP.map((m) => (
            <div key={m.label} className="bg-white/[0.04] rounded-[5px] p-5 sm:p-6 last:col-span-2 md:last:col-span-1">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-op-white">
                {m.value}
              </p>
              <p className="text-xs font-semibold text-op-stone mt-1.5">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------- PART 01: Education ------------------------------ */
function EducationSection() {
  const logos = ['cau-logo.svg', 'hlju-logo.png']
  return (
    <section id="education" className="bg-op-white text-op-black py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="01"
          eyebrow="EDUCATION"
          title="教育经历"
          subtitle="本硕专业排名均稳居前列，兼具信息科学的数据方法论与新闻传播的内容洞察力。"
        />

        <div className="grid md:grid-cols-2 gap-[5px]">
          {educationData.map((edu, i) => (
            <div key={edu.school} className="bg-op-grey rounded-[5px] p-7 md:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4 mb-8">
                  <div className="flex items-center gap-4">
                    <span className="w-13 h-13 rounded-[5px] bg-op-white border border-black/8 p-1.5 flex items-center justify-center shrink-0">
                      <img src={`${BASE}${logos[i]}`} alt={edu.school} className="w-full h-full object-contain" />
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-bold tracking-tight">{edu.school}</h3>
                      <p className="text-sm text-neutral-600 font-medium">{edu.major}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-neutral-500 whitespace-nowrap pt-1">{edu.period}</span>
                </div>

                <div className="flex items-end justify-between border-b border-black/10 pb-6 mb-6">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                      专业排名
                    </span>
                    <span className="font-display text-4xl sm:text-5xl font-extrabold text-op-orange leading-none">
                      {edu.rank}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-[2px] bg-op-black text-op-white text-xs font-bold">
                    {edu.degree}
                  </span>
                </div>

                <dl className="space-y-2.5 text-sm">
                  {edu.scholarship && (
                    <div className="flex gap-3">
                      <dt className="w-14 shrink-0 font-bold text-neutral-400">奖学金</dt>
                      <dd className="text-neutral-800">{edu.scholarship}</dd>
                    </div>
                  )}
                  {edu.honors && (
                    <div className="flex gap-3">
                      <dt className="w-14 shrink-0 font-bold text-neutral-400">荣誉</dt>
                      <dd className="text-neutral-800">{edu.honors}</dd>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <dt className="w-14 shrink-0 font-bold text-neutral-400">职务</dt>
                    <dd className="text-neutral-800">{edu.role} · {edu.description}</dd>
                  </div>
                </dl>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------- PART 02: Work ----------------------------------- */
function WorkSection({ onOpen }) {
  return (
    <section id="work" className="bg-op-grey text-op-black py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="02"
          eyebrow="WORK EXPERIENCE"
          title="正式工作经历"
          subtitle="点击任意项目卡片，即可查看完整 STAR 案例复盘与项目实景配图。"
        />

        <div className="space-y-8">
          {workData.map((w) => (
            <div key={w.company} className="bg-op-white rounded-[5px] p-6 sm:p-9 grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-neutral-500">{w.period}</span>
                  {w.tag && (
                    <span className="px-2 py-0.5 rounded-[2px] bg-op-orange text-op-white text-[11px] font-bold">
                      {w.tag}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight mb-2">
                  {w.company}
                </h3>
                <p className="text-sm sm:text-base font-semibold text-neutral-600">{w.title}</p>
              </div>

              <div className="lg:col-span-8 space-y-[5px]">
                {w.achievements.map((ach, idx) => (
                  <button
                    key={ach.title}
                    onClick={() => onOpen(ach.projectId)}
                    className="group w-full text-left bg-op-grey hover:bg-op-black hover:text-op-white rounded-[5px] p-5 transition-colors duration-300 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4 mb-1.5">
                      <span className="text-xs font-bold uppercase opacity-55">0{idx + 1} / PROJECT DETAIL</span>
                      <CornerArrow />
                    </div>
                    <h4 className="font-display text-lg sm:text-xl font-bold mb-1.5">{ach.title}</h4>
                    <p className="text-sm opacity-75 leading-relaxed">{ach.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------- PART 03: AI Product ----------------------------- */
function AIProjectSection({ onOpen }) {
  const aiProj = aiProjectData[0]
  if (!aiProj) return null

  return (
    <section id="ai-project" className="bg-op-dark text-op-white py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="03"
          eyebrow="AI PRODUCT"
          title="AI 产品项目"
          subtitle="从 0 到 1 独立设计开发上线的 AI 效率工具，真正解决公众号运营者的排版痛点。"
          dark
        />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center bg-white/[0.04] border border-white/10 rounded-[5px] p-6 sm:p-10">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="px-2.5 py-1 rounded-[2px] bg-op-orange text-op-white text-[11px] font-bold uppercase">
                {aiProj.role}
              </span>
              <span className="text-xs font-bold text-op-stone">{aiProj.period}</span>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-4">
              {aiProj.title}
            </h3>
            <p className="text-sm sm:text-base text-op-stone leading-relaxed mb-6">
              {aiProj.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-8">
              {aiProj.url && (
                <a
                  href={aiProj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 h-11 px-5 rounded-[2px] bg-op-white text-op-black text-xs font-bold uppercase tracking-tight cursor-pointer"
                >
                  <RollText>LIVE DEMO</RollText>
                  <CornerArrow />
                </a>
              )}
              <button
                onClick={() => onOpen('typeflow-engine')}
                className="link-line text-xs font-bold uppercase text-op-white cursor-pointer"
              >
                查看完整架构拆解
              </button>
            </div>

            <div className="space-y-[5px]">
              {aiProj.achievements.map((ach, i) => (
                <button
                  key={ach.title}
                  onClick={() => onOpen(ach.projectId)}
                  className="group w-full text-left bg-white/[0.06] hover:bg-op-white hover:text-op-black rounded-[5px] p-4 sm:p-5 transition-colors duration-300 cursor-pointer flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-display text-base font-bold mb-1">
                      <span className="text-op-orange mr-2 text-xs">0{i + 1}</span>
                      {ach.title}
                    </p>
                    <p className="text-xs sm:text-sm opacity-75 leading-relaxed">{ach.desc}</p>
                  </div>
                  <CornerArrow className="mt-1" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div onClick={() => onOpen('typeflow-engine')} className="cursor-pointer">
              <LenticularCard maxTilt={12} className="border border-white/15 shadow-2xl">
                <img
                  src={`${BASE}poster-typeflow.jpg`}
                  alt="TypeFlow AI 大字海报封面"
                  className="w-full aspect-[4/3] object-cover"
                />
              </LenticularCard>
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-tight text-op-stone text-right">
              HOVER TO TILT · CLICK FOR CASE STUDY
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------- PART 04: Internship ----------------------------- */
function InternshipSection({ onOpen }) {
  return (
    <section id="internship" className="bg-op-white text-op-black py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="04"
          eyebrow="INTERNSHIP"
          title="实习经历"
          subtitle="横跨外企学术出版、科研院所政策研究、国际 4A 公关与头部媒体，每段均沉淀可量化成果。"
        />

        <ul className="op-dim-grid grid md:grid-cols-2 gap-[5px]">
          {internshipData.map((item) => (
            <li key={item.company}>
              <button
                type="button"
                onClick={() => onOpen(item.projectId)}
                className="op-dim-card group w-full h-full bg-op-grey rounded-[5px] p-6 sm:p-8 text-left flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <span className="text-xs font-bold text-neutral-500">{item.period}</span>
                    <CornerArrow className="text-op-black" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug mb-1">
                    {item.company}
                  </h3>
                  <p className="text-sm font-bold text-op-orange mb-5">{item.title}</p>

                  <ul className="space-y-2.5 text-sm text-neutral-700 leading-relaxed">
                    {item.achievements.map((ach) => (
                      <li key={ach.title} className="flex gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-op-black shrink-0" />
                        <span>
                          <strong className="text-op-black">{ach.title}</strong> — {ach.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-black/10 flex items-center justify-between text-xs font-bold uppercase">
                  <span>查看详情与配图</span>
                  <span className="text-op-orange">CASE STUDY →</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------- PART 05: Research ------------------------------- */
function ResearchSection({ onOpen }) {
  return (
    <section id="research" className="bg-op-grey text-op-black py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="05"
          eyebrow="RESEARCH"
          title="科研项目"
          subtitle="以 Python 数据清洗、可视化与政策文本挖掘支撑学术与机构决策。"
        />

        <ul className="op-dim-grid grid md:grid-cols-3 gap-[5px]">
          {researchData.map((r) => (
            <li key={r.title}>
              <button
                type="button"
                onClick={() => onOpen(r.projectId)}
                className="op-dim-card group w-full h-full bg-op-white rounded-[5px] p-6 sm:p-7 text-left flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className={`px-2 py-0.5 rounded-[2px] text-[11px] font-bold ${
                      r.role === '组长' ? 'bg-op-orange text-op-white' : 'bg-op-black text-op-white'
                    }`}>
                      {r.role}
                    </span>
                    <CornerArrow className="text-op-black" />
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold leading-snug mb-3">
                    {r.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-6">{r.description}</p>
                </div>
                <div className="pt-4 border-t border-black/10 flex items-center justify-between text-xs font-bold text-neutral-500">
                  <span>{r.period}</span>
                  <span className="text-op-black">查看报告 →</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------ PART 06: Skills & Honors ------------------------------- */
function SkillsAndHonorsSection() {
  return (
    <section id="skills" className="bg-op-white text-op-black py-24 md:py-32 px-4 md:px-6">
      <div className="max-w-[1140px] mx-auto">
        <SectionHeading
          index="06"
          eyebrow="SKILLS & HONORS"
          title="专业技能与荣誉奖项"
          subtitle="数据分析编程工具、AIGC 创作流与学术竞赛荣誉一览。"
        />

        <div className="grid md:grid-cols-3 gap-[5px] mb-[5px]">
          <div className="bg-op-grey rounded-[5px] p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-op-orange mb-5">
              01 / 语言能力
            </p>
            <div className="space-y-3">
              {skillsData.language.map((l) => (
                <div key={l.name} className="flex items-center justify-between bg-op-white rounded-[3px] px-4 py-3">
                  <span className="text-sm font-bold">
                    {l.level === 100 ? l.name.replace('母语', '') : l.name}
                  </span>
                  <span className="font-display text-xl font-extrabold text-op-black">
                    {l.level === 100 ? '母语' : l.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-op-grey rounded-[5px] p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-op-orange mb-5">
              02 / 数据分析与编程
            </p>
            <div className="flex flex-wrap gap-1.5">
              {skillsData.dataTools.map((tool) => (
                <span key={tool} className="px-3.5 py-2 rounded-[3px] bg-op-white text-xs sm:text-sm font-bold text-op-black">
                  {tool}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-op-grey rounded-[5px] p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-op-orange mb-5">
              03 / 设计剪辑与 AIGC
            </p>
            <div className="flex flex-wrap gap-1.5">
              {skillsData.designTools.map((tool) => (
                <span key={tool} className="px-3.5 py-2 rounded-[3px] bg-op-white text-xs sm:text-sm font-bold text-op-black">
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Honors Strip */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-[5px]">
          {honorsData.map((h, i) => (
            <div key={h} className="bg-op-black text-op-white rounded-[5px] px-6 py-5 flex items-center justify-between gap-4">
              <span className="font-display text-base font-bold">{h}</span>
              <span className="font-display text-xs font-bold text-op-orange shrink-0">0{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* -------- TOTAL (Part 2): Big-Title Poster Sliding Portfolio Marquee ------- */
const POSTER_ROW_1 = [
  {
    type: 'image',
    src: 'poster-typeflow.jpg',
    projectId: 'typeflow-engine',
    badge: 'AI PRODUCT',
    caption: 'TypeFlow — AI 公众号排版引擎',
    w: 'w-[300px] sm:w-[400px]',
  },
  {
    type: 'typo',
    theme: 'black',
    bigText: '68',
    kicker: 'HRBP DATA MODEL',
    title: '全国 HRBP 经营指标体系',
    sub: '2套核心模型 · 自动化可视化仪表盘',
    projectId: 'data-model',
    w: 'w-[280px] sm:w-[360px]',
  },
  {
    type: 'image',
    src: 'poster-luckin-ai.jpg',
    projectId: 'ai-platform',
    badge: 'AI WORKFLOW',
    caption: '小鹿听你说 · 3400+ 条建议 AI 闭环',
    w: 'w-[300px] sm:w-[400px]',
  },
  {
    type: 'typo',
    theme: 'orange',
    bigText: '100W+',
    kicker: 'VIRAL CONTENT',
    title: '南都周刊 & 爱思唯尔内容矩阵',
    sub: '全平台百万级阅读 · 30+ 篇爆款原创',
    projectId: 'intern-nandu',
    w: 'w-[280px] sm:w-[370px]',
  },
]

const POSTER_ROW_2 = [
  {
    type: 'typo',
    theme: 'black',
    bigText: 'BRAND PR',
    kicker: 'ASTON MARTIN · RUDER FINN',
    title: '阿斯顿·马丁品牌文案与舆情',
    sub: '豪华汽车全渠道传播与风险洞察',
    projectId: 'ruderfinn-copywriting',
    w: 'w-[310px] sm:w-[400px]',
  },
  {
    type: 'typo',
    theme: 'white',
    bigText: '400K',
    kicker: 'PYTHON & TABLEAU',
    title: '40 万条借阅数据可视化分析',
    sub: '12 个数据看板 · 获图书馆管理层采纳',
    projectId: 'research-library-data',
    w: 'w-[280px] sm:w-[360px]',
  },
  {
    type: 'typo',
    theme: 'grey',
    bigText: '156',
    kicker: 'POLICY TEXT CODING',
    title: '农林科学院数字化政策课题',
    sub: '156 份政策编码建模与独立课题报告',
    projectId: 'intern-academy',
    w: 'w-[290px] sm:w-[370px]',
  },
  {
    type: 'typo',
    theme: 'orange',
    bigText: '100%',
    kicker: 'CROSS-DEPT DELIVERY',
    title: '瑞幸跨部门项目与门店培训',
    sub: '4 场线上全员培训 · 交付率 100%',
    projectId: 'cross-dept',
    w: 'w-[280px] sm:w-[360px]',
  },
]

function PosterTile({ item, onOpen }) {
  if (item.type === 'image') {
    return (
      <button
        onClick={() => onOpen(item.projectId)}
        className={`group relative shrink-0 ${item.w} h-[220px] sm:h-[280px] rounded-[5px] overflow-hidden bg-op-black cursor-pointer text-left`}
      >
        <img
          src={`${BASE}${item.src}`}
          alt={item.caption}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-op-orange mb-1">
            {item.badge}
          </span>
          <div className="flex items-center justify-between gap-3 text-white">
            <span className="font-display text-base sm:text-lg font-bold">{item.caption}</span>
            <CornerArrow />
          </div>
        </div>
      </button>
    )
  }

  const themeMap = {
    black: 'bg-op-black text-op-white border-white/10',
    orange: 'bg-op-orange text-op-black border-black/10',
    white: 'bg-op-white text-op-black border-black/15',
    grey: 'bg-op-grey text-op-black border-black/10',
  }

  const accentMap = {
    black: 'text-op-orange',
    orange: 'text-op-white',
    white: 'text-op-orange',
    grey: 'text-op-orange',
  }

  return (
    <button
      onClick={() => onOpen(item.projectId)}
      className={`group relative shrink-0 ${item.w} h-[220px] sm:h-[280px] rounded-[5px] overflow-hidden border p-6 flex flex-col justify-between text-left cursor-pointer transition-transform duration-500 hover:-translate-y-1 ${themeMap[item.theme]}`}
    >
      {/* Swiss Grid Overlay */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] bg-[size:28px_28px]" />

      <div className="relative flex items-center justify-between gap-2 w-full">
        <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${accentMap[item.theme]}`}>
          {item.kicker}
        </span>
        <CornerArrow />
      </div>

      <div className="relative my-auto">
        <p className="font-display text-[54px] sm:text-[74px] font-extrabold tracking-[-0.04em] leading-[0.88]">
          {item.bigText}
        </p>
      </div>

      <div className="relative pt-3 border-t border-current/15 w-full">
        <p className="text-sm sm:text-base font-bold leading-snug">{item.title}</p>
        <p className="text-xs opacity-70 mt-0.5 truncate">{item.sub}</p>
      </div>
    </button>
  )
}

function PortfolioMarqueeSection({ onOpen }) {
  return (
    <section id="portfolio" className="bg-op-black text-op-white py-24 md:py-32 overflow-hidden">
      <div className="max-w-[780px] mx-auto px-4 md:px-6 text-left md:text-center mb-14 md:mb-16">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-op-orange mb-4">
          PORTFOLIO SHOWCASE / 作品集总览
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.08] mb-4">
          <MaskReveal>大字海报 · 实战作品集</MaskReveal>
        </h2>
        <p className="text-sm sm:text-base text-op-stone">
          悬停暂停浏览，点击任意一张海报即可打开完整 STAR 案例复盘与项目实景原图。
        </p>
      </div>

      <div className="op-marquee-wrap space-y-3">
        <div className="overflow-hidden">
          <div className="flex gap-3 w-max op-marquee-left">
            {[...POSTER_ROW_1, ...POSTER_ROW_1].map((item, idx) => (
              <PosterTile key={`r1-${idx}`} item={item} onOpen={onOpen} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div className="flex gap-3 w-max op-marquee-right">
            {[...POSTER_ROW_2, ...POSTER_ROW_2].map((item, idx) => (
              <PosterTile key={`r2-${idx}`} item={item} onOpen={onOpen} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------- Final CTA & Footer ---------------------------- */
function FinalCtaAndFooter({ onContact }) {
  const [copied, setCopied] = useState('')
  const copy = (val, key) => {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(''), 1800)
  }

  return (
    <footer id="contact" className="bg-op-white text-op-black pt-24 md:pt-32 pb-10 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[780px] mx-auto text-left md:text-center pb-20 md:pb-28">
          <h2 className="font-display text-[40px] sm:text-[64px] lg:text-[78px] font-bold tracking-[-0.02em] leading-[0.98] mb-6">
            <MaskReveal>期待与你，</MaskReveal>
            <MaskReveal delay={0.08}>开启下一段<span className="text-op-orange">精彩</span></MaskReveal>
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 mb-9 max-w-[440px] md:mx-auto">
            感谢您浏览我的个人简历与作品集，欢迎随时电话或邮件联系交流。
          </p>

          <div className="flex flex-col sm:flex-row items-start md:items-center md:justify-center gap-5">
            <button
              onClick={onContact}
              className="group inline-flex items-center gap-3 h-12 px-6 rounded-[2px] bg-op-black text-op-white text-xs font-bold uppercase tracking-tight cursor-pointer"
            >
              <RollText>GET IN TOUCH</RollText>
              <CornerArrow />
            </button>

            <button
              onClick={() => copy(personalInfo.email, 'email')}
              className="link-line font-display text-xs sm:text-sm font-bold uppercase tracking-tight text-op-black cursor-pointer"
            >
              {copied === 'email' ? 'COPIED TO CLIPBOARD ✓' : personalInfo.email.toUpperCase()}
            </button>
          </div>
        </div>

        <div className="border-t border-black/10 pt-10 grid md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-4 flex items-end gap-4">
            <BrandBadge onClick={() => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' })} />
            <div className="text-xs text-neutral-500 leading-relaxed">
              <p className="font-bold text-op-black">{personalInfo.name} · {personalInfo.nameEn}</p>
              <p>© {new Date().getFullYear()} All rights reserved.</p>
            </div>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs">
            <div>
              <p className="font-bold uppercase tracking-tight text-neutral-400 mb-3">CONTACTS</p>
              <ul className="space-y-2 font-bold">
                <li>
                  <button onClick={() => copy(personalInfo.phone, 'phone')} className="link-line cursor-pointer">
                    {copied === 'phone' ? '已复制电话 ✓' : personalInfo.phone}
                  </button>
                </li>
                <li>
                  <a href={`mailto:${personalInfo.email}`} className="link-line break-all">
                    {personalInfo.email}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-bold uppercase tracking-tight text-neutral-400 mb-3">SECTIONS</p>
              <ul className="space-y-2 font-bold">
                {[
                  { id: 'summary', label: '总体叙述' },
                  { id: 'work', label: '正式工作' },
                  { id: 'ai-project', label: 'AI 产品' },
                  { id: 'portfolio', label: '作品集' },
                ].map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => document.getElementById(n.id)?.scrollIntoView({ behavior: 'smooth' })}
                      className="link-line cursor-pointer"
                    >
                      {n.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-bold uppercase tracking-tight text-neutral-400 mb-3">EDUCATION</p>
              <ul className="space-y-2 text-neutral-600 font-medium">
                <li>{personalInfo.school1}</li>
                <li>{personalInfo.school2}</li>
              </ul>
            </div>

            <div>
              <p className="font-bold uppercase tracking-tight text-neutral-400 mb-3">AI PROJECT</p>
              <ul className="space-y-2 font-bold">
                <li>
                  <a
                    href={aiProjectData[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-line inline-flex items-center gap-1"
                  >
                    TypeFlow ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ----------------------------- Contact Modal ------------------------------- */
function ContactModal({ onClose }) {
  const [copied, setCopied] = useState('')
  const copy = (val, key) => {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(''), 1800)
  }

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="联系方式"
    >
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.35, ease: OP_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="bg-op-white rounded-[5px] max-w-lg w-full p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-tight text-op-orange mb-1">
              DIRECT CONTACT
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold">
              联系 {personalInfo.name} ({personalInfo.nameEn})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="link-line text-xs font-bold uppercase tracking-tight cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        <div className="space-y-2.5 mb-6">
          <button
            onClick={() => copy(personalInfo.phone, 'phone')}
            className="w-full bg-op-grey hover:bg-neutral-200/80 rounded-[5px] px-4 py-4 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="text-left">
              <span className="block text-[11px] font-bold uppercase text-neutral-500">PHONE</span>
              <span className="font-display text-base font-bold">{personalInfo.phone}</span>
            </div>
            <span className="text-xs font-bold uppercase text-op-orange">
              {copied === 'phone' ? 'COPIED ✓' : 'COPY'}
            </span>
          </button>

          <button
            onClick={() => copy(personalInfo.email, 'email')}
            className="w-full bg-op-grey hover:bg-neutral-200/80 rounded-[5px] px-4 py-4 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="text-left">
              <span className="block text-[11px] font-bold uppercase text-neutral-500">EMAIL</span>
              <span className="font-display text-base font-bold break-all">{personalInfo.email}</span>
            </div>
            <span className="text-xs font-bold uppercase text-op-orange shrink-0 ml-3">
              {copied === 'email' ? 'COPIED ✓' : 'COPY'}
            </span>
          </button>
        </div>

        <a
          href={`mailto:${personalInfo.email}`}
          className="group w-full h-12 rounded-[2px] bg-op-black text-op-white text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <RollText>SEND AN EMAIL</RollText>
          <CornerArrow />
        </a>
      </motion.div>
    </motion.div>
  )
}

/* ----------------------------- Project Modal ------------------------------- */
function ProjectModal({ projectId, onClose }) {
  const project = projectDetails[projectId]
  const [zoom, setZoom] = useState(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') (zoom ? setZoom(null) : onClose())
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose, zoom])

  if (!project) return null

  const Images = ({ list }) => {
    if (!list?.length) return null
    return (
      <div className={`mt-4 grid gap-[5px] ${list.length === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
        {list.map((src) => (
          <button
            key={src}
            onClick={() => setZoom(src)}
            className="group relative rounded-[5px] overflow-hidden bg-op-grey border border-black/5 cursor-zoom-in"
          >
            <img
              src={src}
              alt={`${project.title} 配图`}
              loading="lazy"
              className="w-full transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
        ))}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/55 flex items-end sm:items-center justify-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <motion.div
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ duration: 0.38, ease: OP_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="bg-op-white w-full sm:max-w-3xl max-h-[92vh] sm:max-h-[88vh] rounded-t-[5px] sm:rounded-[5px] overflow-hidden shadow-2xl flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 py-5 border-b border-black/10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-tight text-op-orange mb-1">
              CASE STUDY
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold">{project.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="link-line text-xs font-bold uppercase tracking-tight cursor-pointer shrink-0 pt-1"
          >
            CLOSE
          </button>
        </div>

        <div className="overflow-y-auto px-6 sm:px-8 py-7 space-y-8">
          {project.sections.map((s, idx) => {
            const bulletImgs = (s.bullets || [])
              .filter((b) => typeof b === 'object' && b.images)
              .flatMap((b) => b.images)

            return (
              <div key={idx} className="border-t border-black/10 pt-5 first:border-0 first:pt-0">
                <span className="inline-block px-2 py-0.5 rounded-[2px] bg-op-black text-op-white text-[11px] font-bold uppercase tracking-tight mb-3">
                  {s.label}
                </span>
                {s.text && <p className="text-sm sm:text-[15px] text-neutral-700 leading-relaxed">{s.text}</p>}
                {s.bullets && (
                  <ul className="space-y-2.5 mt-1">
                    {s.bullets.map((b, bi) => (
                      <li key={bi} className="flex gap-3 text-sm sm:text-[15px] text-neutral-700 leading-relaxed">
                        <span className="font-display text-xs font-bold text-op-orange pt-0.5 shrink-0">0{bi + 1}</span>
                        <span>{typeof b === 'string' ? b : b.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <Images list={bulletImgs} />
                <Images list={s.images || (s.image ? [s.image] : null)} />
              </div>
            )
          })}
        </div>
      </motion.div>

      <AnimatePresence>
        {zoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => { e.stopPropagation(); setZoom(null) }}
            className="fixed inset-0 z-[110] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.img
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              src={zoom}
              alt="放大预览"
              className="max-w-full max-h-full rounded-[5px] shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ----------------------------------- App ---------------------------------- */
export default function App() {
  const [ready, setReady] = useState(false)
  const [activeProject, setActiveProject] = useState(null)
  const [contactOpen, setContactOpen] = useState(false)

  const openProject = (id) => {
    if (id && projectDetails[id]) setActiveProject(id)
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!ready && <Preloader onDone={() => setReady(true)} />}
      </AnimatePresence>

      <div className="min-h-screen bg-op-white text-op-black">
        <FloatingNav onContact={() => setContactOpen(true)} />
        <main>
          {/* 总：首屏 + 总体叙述 */}
          <Hero ready={ready} onContact={() => setContactOpen(true)} />
          <ExecutiveSummary />

          {/* 分：各独立履历模块 */}
          <EducationSection />
          <WorkSection onOpen={openProject} />
          <AIProjectSection onOpen={openProject} />
          <InternshipSection onOpen={openProject} />
          <ResearchSection onOpen={openProject} />
          <SkillsAndHonorsSection />

          {/* 总：大字海报滑动作品集收束 */}
          <PortfolioMarqueeSection onOpen={openProject} />
        </main>
        <FinalCtaAndFooter onContact={() => setContactOpen(true)} />

        <AnimatePresence>
          {activeProject && (
            <ProjectModal key={activeProject} projectId={activeProject} onClose={() => setActiveProject(null)} />
          )}
          {contactOpen && (
            <ContactModal key="contact" onClose={() => setContactOpen(false)} />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
