import AnimatedPoints from './AnimatedPoints';

interface PointsPillProps {
  balance: number;
}

export default function PointsPill({ balance }: PointsPillProps) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
      style={{
        background: 'rgba(255,255,255,0.16)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
      }}
    >
      <img src="/assets/jar/star.png" alt="" width={18} height={18} className="select-none" draggable={false} />
      <AnimatedPoints value={balance} />
      <img src="/assets/jar/arrow_right.png" alt="" width={14} height={14} className="select-none opacity-50" draggable={false} />
    </div>
  );
}
