import { NAVLINK_ITEMS } from '@/constants/NavLink'
import { SOCIAL_LINKS } from '@/constants/SosialLinks'
import { useEffect, useState } from 'react'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { Link, useLocation } from '@tanstack/react-router'
import { useLanguage } from '@/providers/LanguageProvider'

const EASE = [0.76, 0, 0.24, 1] as const

const MENU_SOCIALS = SOCIAL_LINKS.filter((s) =>
  ['GitHub', 'LinkedIn', 'Instagram'].includes(s.label),
)

function isActivePath(current: string, target: string) {
  return target === '/' ? current === '/' : current.startsWith(target)
}

function MobileSideBar() {
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)
  const { t, language, setLanguage } = useLanguage()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()

  const activeIndex = Math.max(
    0,
    NAVLINK_ITEMS.findIndex((item) => isActivePath(pathname, item.pathname)),
  )

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const d = (s: number) => (reduce ? 0 : s)

  const panel: Variants = {
    hidden: { clipPath: 'inset(0% 0% 100% 0%)' },
    visible: {
      clipPath: 'inset(0% 0% 0% 0%)',
      transition: { duration: d(0.8), ease: EASE },
    },
    exit: {
      clipPath: 'inset(0% 0% 100% 0%)',
      transition: { duration: d(0.7), ease: EASE, delay: d(0.1) },
    },
  }

  const content: Variants = {
    hidden: { y: '-35%' },
    visible: { y: 0, transition: { duration: d(0.8), ease: EASE } },
    exit: {
      y: '-35%',
      transition: { duration: d(0.7), ease: EASE, delay: d(0.1) },
    },
  }

  const list: Variants = {
    visible: {
      transition: { staggerChildren: d(0.05), delayChildren: d(0.2) },
    },
    exit: { transition: { staggerChildren: d(0.03), staggerDirection: -1 } },
  }

  const word: Variants = {
    hidden: { y: '110%' },
    visible: { y: 0, transition: { duration: d(0.7), ease: EASE } },
    exit: { y: '-110%', transition: { duration: d(0.4), ease: EASE } },
  }

  const fade: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: d(0.5), delay: d(0.5) } },
    exit: { opacity: 0, transition: { duration: d(0.2) } },
  }

  return (
    <div className="sticky top-0 z-10 bg-primary-dark dark:bg-neutral-950">
      <header className="container mx-auto hidden items-center justify-between p-2 max-md:flex">
        <div className="flex items-center gap-4">
          <img
            src="/my.webp"
            alt="mgalihpp avatar"
            className="border__color size-10 rounded-full"
            loading="lazy"
          />
        </div>

        <ul className="flex cursor-pointer items-center gap-2 text-neutral-900 dark:text-white">
          <li>
            <LanguageToggle />
          </li>
          <li>
            <ThemeToggle />
          </li>
          <li>
            <MenuButton
              open={false}
              onClick={() => {
                setFocused(null)
                setOpen(true)
              }}
            />
          </li>
        </ul>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                key="backdrop"
                aria-hidden
                className="fixed inset-0 z-30 bg-neutral-900 dark:bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6, transition: { duration: d(0.6) } }}
                exit={{
                  opacity: 0,
                  transition: { duration: d(0.6), delay: d(0.2) },
                }}
                onClick={() => setOpen(false)}
              />

              <motion.div
                key="panel"
                role="dialog"
                aria-modal="true"
                aria-label={t('nav.menu')}
                className="fixed inset-0 z-40 overflow-hidden bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-white"
                variants={panel}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <motion.div
                  className="flex h-full flex-col px-4 pb-6 pt-2"
                  variants={content}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src="/my.webp"
                        alt=""
                        className="size-10 rounded-full"
                      />
                      <span className="text-sm font-semibold tracking-tight">
                        mgalihpp
                      </span>
                    </div>
                    <MenuButton open onClick={() => setOpen(false)} />
                  </div>

                  <motion.p
                    variants={fade}
                    className="mt-10 text-[10px] uppercase tracking-[0.2em] text-neutral-400 dark:text-neutral-500"
                  >
                    {t('nav.navigation')}
                  </motion.p>

                  <motion.ul
                    className="mt-3 flex flex-col"
                    variants={list}
                    onPointerLeave={() => setFocused(null)}
                  >
                    {NAVLINK_ITEMS.map((item, index) => {
                      const dimmed = focused !== null && focused !== index
                      const current = index === activeIndex
                      return (
                        <li key={item.pathname} className="overflow-hidden">
                          <motion.div variants={word}>
                            <Link
                              to={item.pathname}
                              onClick={() => setOpen(false)}
                              onPointerEnter={() => setFocused(index)}
                              onPointerDown={() => setFocused(index)}
                              onFocus={() => setFocused(index)}
                              aria-current={current ? 'page' : undefined}
                              className={`flex items-center gap-3 py-1.5 text-[2.75rem] font-medium leading-[1.1] tracking-tight transition-colors duration-300 ${
                                dimmed
                                  ? 'text-neutral-300 dark:text-neutral-600'
                                  : 'text-neutral-900 dark:text-white'
                              }`}
                            >
                              <span
                                className={
                                  current
                                    ? 'underline decoration-2 underline-offset-[6px]'
                                    : undefined
                                }
                              >
                                {t(item.labelKey)}
                              </span>
                              {current && (
                                <span className="rounded-full border border-solid border-neutral-300 px-2 py-0.5 text-[11px] font-normal tracking-normal text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                                  {t('nav.current')}
                                </span>
                              )}
                            </Link>
                          </motion.div>
                        </li>
                      )
                    })}
                  </motion.ul>

                  <motion.div
                    variants={fade}
                    className="mt-auto flex flex-col gap-4 text-xs"
                  >
                    <ul className="flex flex-col gap-1">
                      {MENU_SOCIALS.map((s) => (
                        <li key={s.label}>
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white [&_svg]:size-3.5"
                          >
                            {s.icon}
                            {s.label} ↗
                          </a>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-3">
                      {(['en', 'id'] as const).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setLanguage(lang)}
                          className={`uppercase transition-colors ${
                            language === lang
                              ? 'text-neutral-900 dark:text-white'
                              : 'text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-300'
                          }`}
                        >
                          {lang === 'en' ? 'English' : 'Indonesia'}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>
    </div>
  )
}

function MenuButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  const { t } = useLanguage()
  return (
    <button
      onClick={onClick}
      aria-label={open ? t('nav.close') : t('nav.menu')}
      aria-expanded={open}
      className={`relative grid size-10 place-items-center rounded-full transition duration-200 active:scale-90 ${
        open
          ? 'bg-neutral-200 text-neutral-900 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700'
          : 'text-neutral-900 hover:bg-neutral-200 dark:text-white dark:hover:bg-neutral-800'
      }`}
    >
      <span
        className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ${
          open ? 'rotate-45' : '-translate-y-[3px]'
        }`}
      />
      <span
        className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-300 ${
          open ? '-rotate-45' : 'translate-y-[3px]'
        }`}
      />
    </button>
  )
}

export default MobileSideBar
