import { useMemo } from 'react';

const SPARKLE_COUNT = 12;

export default function BackgroundSparkles() {
  const sparkles = useMemo(() => {
    return Array.from({ length: SPARKLE_COUNT }, (_, i) => {
      const s1 = ((i * 137 + 73) % 100) / 100;
      const s2 = ((i * 251 + 41) % 100) / 100;
      const s3 = ((i * 89 + 17) % 100) / 100;
      const s4 = ((i * 167 + 53) % 100) / 100;
      return {
        id: i,
        x: 4 + s1 * 92,
        y: 4 + s2 * 92,
        size: 2.5 + s3 * 2.5,
        dur: 4 + s3 * 4,     // 4–8s cycle
        delay: s1 * 5,
        drift: -3 - s4 * 5,  // -3 to -8px upward drift
        minOpacity: 0.1 + s2 * 0.1,
        maxOpacity: 0.35 + s3 * 0.3,
      };
    });
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {sparkles.map((s) => (
        <div
          key={s.id}
          className="sparkle-particle absolute"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            '--sparkle-dur': `${s.dur}s`,
            '--sparkle-delay': `${s.delay}s`,
            '--sparkle-min': `${s.minOpacity}`,
            '--sparkle-max': `${s.maxOpacity}`,
            '--sparkle-drift': `${s.drift}px`,
          } as React.CSSProperties}
        >
          <svg
            viewBox="0 0 10 10"
            width={s.size * 3}
            height={s.size * 3}
            style={{ marginLeft: -s.size, marginTop: -s.size }}
          >
            <path
              d="M5 0 L5.7 3.5 L10 5 L5.7 6.5 L5 10 L4.3 6.5 L0 5 L4.3 3.5 Z"
              fill="white"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
