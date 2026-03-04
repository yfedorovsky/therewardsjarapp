import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import KidOverviewCard from '@/components/household/KidOverviewCard';
import ActivityFeed from '@/components/household/ActivityFeed';
import { useKids } from '@/hooks/useKids';

export default function HouseholdPage() {
  const { kids, selectedKid, selectKid } = useKids();

  return (
    <div className="flex min-h-full flex-col pb-2">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 text-center">
        <div
          className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center shadow-md"
          style={{ backgroundColor: '#F3E8FF' }}
        >
          <Users size={34} color="#9B59B6" strokeWidth={2.5} />
        </div>
        <h1 className="font-bold" style={{ fontSize: '1.8rem', color: '#9B59B6' }}>Our Family</h1>
        <p className="text-text-muted font-medium" style={{ fontSize: '0.95rem' }}>Everyone working together!</p>
      </div>

      {/* Kid overview cards */}
      <div className="flex gap-3 px-5">
        {kids.map((kid, i) => (
          <motion.div
            key={kid.id}
            className="flex-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.25 }}
          >
            <KidOverviewCard
              kid={kid}
              isSelected={selectedKid?.id === kid.id}
              onTap={() => selectKid(kid.id)}
            />
          </motion.div>
        ))}
      </div>

      {/* Activity feed */}
      <div className="mt-5 px-5">
        <h2 className="mb-3 font-bold" style={{ fontSize: '1.2rem', color: '#9B59B6' }}>Recent Activity</h2>
      </div>
      <div className="flex-1 px-3">
        <ActivityFeed kidId={selectedKid?.id ?? null} />
      </div>
    </div>
  );
}
