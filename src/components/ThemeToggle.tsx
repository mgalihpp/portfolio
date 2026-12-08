import * as React from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from '../providers/ThemeProvider';
import { useLanguage } from '@/providers/LanguageProvider';

export default function ThemeToggle() {
  const { t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!document.startViewTransition) {
      setTheme(theme === 'dark' ? 'light' : 'dark');
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    });
  };

  return (
    <button
      className='grid size-10 place-items-center rounded-full text-neutral-900 transition duration-200 hover:bg-neutral-200 active:scale-95 dark:text-white dark:hover:bg-neutral-800'
      onClick={handleClick}
      aria-label={t('common.themeButton')}
    >
      <SunMoonIcon moon={mounted && theme === 'light'} />
    </button>
  );
}

const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const p = (r: number) => [12 + r * Math.cos(a), 12 + r * Math.sin(a)];
  const [x1, y1] = p(7.5);
  const [x2, y2] = p(10);
  return { x1, y1, x2, y2 };
});

const MORPH = 'transform 500ms cubic-bezier(0.76, 0, 0.24, 1)';

function SunMoonIcon({ moon }: { moon: boolean }) {
  const maskId = React.useId();

  return (
    <svg
      viewBox='0 0 24 24'
      width={20}
      height={20}
      aria-hidden
      className='transition-transform duration-500'
      style={{ transform: moon ? 'rotate(-30deg)' : 'rotate(0deg)' }}
    >
      <mask id={maskId}>
        <rect width='24' height='24' fill='white' />
        <circle
          cx='18'
          cy='6'
          r='7'
          fill='black'
          style={{
            transition: MORPH,
            transform: moon ? 'translate(0, 0)' : 'translate(9px, -9px)',
          }}
        />
      </mask>
      <circle
        cx='12'
        cy='12'
        r='9'
        fill='currentColor'
        mask={`url(#${maskId})`}
        style={{
          transition: MORPH,
          transformBox: 'fill-box',
          transformOrigin: 'center',
          transform: moon ? 'scale(1)' : 'scale(0.5)',
        }}
      />
      <g
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        style={{
          transition: `${MORPH}, opacity 300ms ease`,
          transformOrigin: '12px 12px',
          transform: moon ? 'rotate(90deg) scale(0.4)' : 'rotate(0) scale(1)',
          opacity: moon ? 0 : 1,
        }}
      >
        {RAYS.map((r, i) => (
          <line key={i} {...r} />
        ))}
      </g>
    </svg>
  );
}
