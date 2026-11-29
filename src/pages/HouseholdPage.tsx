import { useState } from 'react';
import KidOverviewCard from '@/components/household/KidOverviewCard';
import ActivityFeed from '@/components/household/ActivityFeed';
import PageHeader from '@/components/shared/PageHeader';
import { useKids } from '@/hooks/useKids';

export default function HouseholdPage() {
  const { kids, selectedKid, selectKid, balances } = useKids();
  const [scope, setScope] = useState<'everyone' | 'kid'>('everyone');

  const feedKidId = scope === 'kid' ? selectedKid?.id : undefined;
  const scopes: { id: typeof scope; label: string }[] = [{ id: 'everyone', label: 'Everyone' }];
  if (selectedKid && kids.length > 1) scopes.push({ id: 'kid', label: selectedKid.name });

  return (
    <div className="flex flex-1 flex-col pb-6">
      <PageHeader title="Family" />

      <div className={`grid gap-3 px-5 ${kids.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {kids.map((kid) => (
          <KidOverviewCard
            key={kid.id}
            kid={kid}
            balance={balances[kid.id] ?? 0}
            isSelected={selectedKid?.id === kid.id}
            onTap={() => selectKid(kid.id)}
          />
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between gap-3 px-5 pb-3">
        <h2 className="text-lg font-extrabold text-text">Activity</h2>

        {scopes.length > 1 && (
          <div className="flex min-w-0 rounded-full bg-border/60 p-0.5" role="group" aria-label="Show activity for">
            {scopes.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={scope === option.id}
                onClick={() => setScope(option.id)}
                className={`h-8 min-w-0 truncate rounded-full px-3.5 text-[13px] font-bold transition-colors ${
                  scope === option.id ? 'bg-surface text-text shadow-card' : 'text-text-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-5">
        <ActivityFeed key={feedKidId ?? 'everyone'} kids={kids} kidId={feedKidId} />
      </div>
    </div>
  );
}
