import React, { useState } from 'react';
import { Check, User } from 'lucide-react';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Input, Select } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useLifeOS } from '../store/LifeOSContext';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Kathmandu',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export function ProfilePage() {
  const { state, levelInfo, updateProfile } = useLifeOS();
  const [name, setName] = useState(state.user.name);
  const [email, setEmail] = useState(state.user.email);
  const [timezone, setTimezone] = useState(state.user.timezone);
  const [savedNotice, setSavedNotice] = useState(false);

  const timezoneOptions = Array.from(
    new Set([state.user.timezone, ...COMMON_TIMEZONES]),
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    updateProfile({
      name: name.trim() || 'LIFEOS User',
      email: email.trim(),
      timezone,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <SurfaceCard className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950 shadow-lg">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">
              {state.user.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {state.user.email}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge tone="sky">
                Lv.{levelInfo.level} · {levelInfo.name}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4 text-sm">
          <div>
            <div className="text-xs text-[var(--text-muted)]">Total XP</div>
            <div className="font-display text-lg font-bold">
              {state.progress.totalXP}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Coins</div>
            <div className="font-display text-lg font-bold">
              {state.progress.coins}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Active Habits</div>
            <div className="font-display text-lg font-bold">
              {state.habits.filter((h) => h.status === 'active').length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Streak Freezes</div>
            <div className="font-display text-lg font-bold">
              {state.progress.streakFreezesAvailable}
            </div>
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard className="lg:col-span-2">
        <h2 className="font-display text-lg font-bold mb-1">
          Personal Profile & Time Zone
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mb-5">
          Streaks and daily calendar dates are calculated using your configured
          time zone.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Select
            label="Time Zone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          >
            {timezoneOptions.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </Select>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit">Save Profile</Button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                <Check className="h-4 w-4" />
                Saved locally
              </span>
            )}
          </div>
        </form>
      </SurfaceCard>
    </div>
  );
}
