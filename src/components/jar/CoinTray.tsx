import { motion } from 'framer-motion';
import { hapticMedium } from '@/lib/haptics';
import { playCoinTap } from '@/lib/sounds';

const POSITIVE = [
  { value: 5,   src: '/assets/jar/points_pink_star.png',  label: '+5' },
  { value: 10,  src: '/assets/jar/points_blue_star.png',  label: '+10' },
  { value: 20,  src: '/assets/jar/points_blue_star-.png', label: '+20' },
];

const NEGATIVE = [
  { value: -5,  src: '/assets/jar/sad_face-5.png',  label: '−5' },
  { value: -10, src: '/assets/jar/sad_face-10.png', label: '−10' },
  { value: -20, src: '/assets/jar/sad_face-20.png', label: '−20' },
];

interface CoinTrayProps {
  kidName: string;
  isNegative: boolean;
  onAdd: (value: number) => void;
  onMenuOpen: () => void;
}

export default function CoinTray({ kidName, isNegative, onAdd, onMenuOpen }: CoinTrayProps) {
  const denominations = isNegative ? NEGATIVE : POSITIVE;

  return (
    <div
      className="relative rounded-3xl px-6 pt-4 pb-5 mx-4"
      style={{
        background: '#FFFFFF',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
      }}
    >
      {/* Three-dot menu button */}
      <button
        onClick={onMenuOpen}
        className="absolute top-3 right-4 p-1 active:scale-90 transition-transform"
        aria-label="Menu"
      >
        <img
          src="/assets/jar/menu_dot_to_switch_to_sad_side.png"
          alt="menu"
          width={32}
          height={32}
          draggable={false}
          className="select-none"
        />
      </button>

      {/* Name banner */}
      <div className="flex justify-center mb-4">
        <div className="relative flex items-center justify-center" style={{ minWidth: 140, height: 40 }}>
          <img
            src="/assets/jar/name_banner.png"
            alt=""
            className="absolute inset-0 w-full h-full object-fill select-none"
            draggable={false}
          />
          <span
            className="relative z-10 font-bold text-white text-center leading-none"
            style={{ fontSize: '1.05rem', textShadow: '0 1px 3px rgba(0,0,0,0.25)' }}
          >
            {kidName}
          </span>
        </div>
      </div>

      {/* Coin buttons */}
      <div className="flex justify-around items-end px-2">
        {denominations.map((d, i) => (
          <div key={d.value} className="flex flex-col items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              onClick={() => {
                hapticMedium();
                playCoinTap();
                onAdd(d.value);
              }}
              className="coin-stack-bob"
              style={{
                '--bob-dur': `${3.5 + i * 0.6}s`,
                '--bob-delay': `${i * 0.5}s`,
              } as React.CSSProperties}
            >
              <img
                src={d.src}
                alt={d.label}
                draggable={false}
                className="select-none"
                style={{ width: 72, height: 72, objectFit: 'contain' }}
              />
            </motion.button>
            <span
              className="font-bold"
              style={{
                fontSize: '1rem',
                color: isNegative ? '#E53935' : '#7D3FA3',
              }}
            >
              {d.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
