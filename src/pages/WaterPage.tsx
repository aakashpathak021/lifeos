import React, { useMemo, useState } from 'react';
import { Droplets, Plus, Settings2, Trash2, X } from 'lucide-react';
import { useLifeOS } from '../store/LifeOSContext';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input, Select, Toggle } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { ModuleTabs } from '../components/ui/ModuleTabs';
import { formatWaterAmount } from '../utils/dates';

type WaterTab = 'tracker' | 'settings';

export function WaterPage() {
  const {
    state,
    todayKey,
    addWaterRecord,
    deleteWaterRecord,
    updatePreferences,
  } = useLifeOS();
  const prefs = state.user.preferences;

  const [activeTab, setActiveTab] = useState<WaterTab>('tracker');
  const [customMl, setCustomMl] = useState('300');
  const [newPresetMl, setNewPresetMl] = useState('');

  const todayRecords = useMemo(
    () => state.waterRecords.filter((r) => r.date === todayKey),
    [state.waterRecords, todayKey],
  );

  const consumedMl = useMemo(
    () => todayRecords.reduce((sum, r) => sum + r.amountMl, 0),
    [todayRecords],
  );

  const remainingMl = Math.max(0, prefs.dailyWaterTargetMl - consumedMl);
  const fillPercent = Math.min(
    100,
    Math.round((consumedMl / Math.max(1, prefs.dailyWaterTargetMl)) * 100),
  );

  const handleCustomAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(customMl);
    if (!Number.isFinite(amount) || amount <= 0) return;
    addWaterRecord(Math.round(amount));
  };

  const handleAddPreset = () => {
    const val = Math.round(Number(newPresetMl));
    if (!Number.isFinite(val) || val < 25 || val > 3000) return;
    if (!prefs.waterQuickAddAmountsMl.includes(val)) {
      updatePreferences({
        waterQuickAddAmountsMl: [...prefs.waterQuickAddAmountsMl, val].sort(
          (a, b) => a - b,
        ),
      });
    }
    setNewPresetMl('');
  };

  const handleRemovePreset = (val: number) => {
    if (prefs.waterQuickAddAmountsMl.length <= 1) return;
    updatePreferences({
      waterQuickAddAmountsMl: prefs.waterQuickAddAmountsMl.filter(
        (v) => v !== val,
      ),
    });
  };

  return (
    <div className="space-y-6">
      <ModuleTabs
        tabs={[
          { id: 'tracker', label: 'Hydration Tracker', icon: Droplets },
          { id: 'settings', label: 'Water Settings', icon: Settings2 },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'settings' ? (
        <SurfaceCard className="max-w-2xl space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold">
              Water Tracker Settings
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Water targets and cup presets are personal to you—not presented as medical advice.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Personal Daily Water Target (ml)"
              type="number"
              min={250}
              max={10000}
              step={100}
              value={prefs.dailyWaterTargetMl}
              onChange={(e) =>
                updatePreferences({
                  dailyWaterTargetMl: Math.max(250, Number(e.target.value) || 250),
                })
              }
            />
            <Select
              label="Display Unit"
              value={prefs.waterUnit}
              onChange={(e) =>
                updatePreferences({ waterUnit: e.target.value as 'ml' | 'oz' })
              }
            >
              <option value="ml">Milliliters (ml)</option>
              <option value="oz">Fluid Ounces (oz)</option>
            </Select>
          </div>

          {/* Customizable quick-add cup sizes */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Custom Quick-Add Vessel Sizes (ml)
            </div>
            <div className="flex flex-wrap gap-2">
              {prefs.waterQuickAddAmountsMl.map((ml) => (
                <span
                  key={ml}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-400"
                >
                  {ml} ml
                  {prefs.waterQuickAddAmountsMl.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePreset(ml)}
                      aria-label={`Remove ${ml} ml preset`}
                      className="hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-2 pt-1">
              <div className="w-44">
                <Input
                  label="Add Quick Preset (ml)"
                  type="number"
                  min={25}
                  max={3000}
                  placeholder="e.g., 350"
                  value={newPresetMl}
                  onChange={(e) => setNewPresetMl(e.target.value)}
                />
              </div>
              <Button
                variant="secondary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={handleAddPreset}
              >
                Add Preset
              </Button>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <Toggle
              label="Optional Hydration Reminders"
              description="Remind yourself periodically to drink water"
              checked={prefs.waterRemindersEnabled}
              onChange={(checked) =>
                updatePreferences({ waterRemindersEnabled: checked })
              }
            />
            {prefs.waterRemindersEnabled && (
              <Input
                label="Reminder Interval (minutes)"
                type="number"
                min={30}
                max={360}
                step={15}
                value={prefs.waterReminderIntervalMinutes}
                onChange={(e) =>
                  updatePreferences({
                    waterReminderIntervalMinutes: Math.max(
                      30,
                      Number(e.target.value) || 120,
                    ),
                  })
                }
              />
            )}
          </div>
        </SurfaceCard>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Animated water-fill vessel + quick-add */}
          <SurfaceCard className="lg:col-span-2 flex flex-col items-center gap-5 text-center">
            <div className="relative h-56 w-40 overflow-hidden rounded-3xl border-2 border-cyan-400/40 bg-[var(--bg-subtle)]/40 shadow-inner">
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/80 to-sky-400/70 transition-all duration-500 ease-out"
                style={{ height: `${fillPercent}%` }}
              />
              <div className="relative z-10 flex h-full flex-col items-center justify-center p-3">
                <Droplets className="h-6 w-6 text-cyan-300 mb-1" />
                <div className="font-display text-3xl font-bold text-[var(--text-primary)]">
                  {fillPercent}%
                </div>
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  {formatWaterAmount(consumedMl, prefs.waterUnit)}
                </div>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3 text-xs">
              <div>
                <div className="text-[var(--text-muted)]">Consumed</div>
                <div className="font-display text-base font-bold">
                  {formatWaterAmount(consumedMl, prefs.waterUnit)}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Remaining</div>
                <div className="font-display text-base font-bold">
                  {formatWaterAmount(remainingMl, prefs.waterUnit)}
                </div>
              </div>
            </div>

            <div className="w-full space-y-2">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Quick Add
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {prefs.waterQuickAddAmountsMl.map((ml) => (
                  <Button
                    key={ml}
                    size="sm"
                    variant="secondary"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={() => addWaterRecord(ml)}
                  >
                    {formatWaterAmount(ml, prefs.waterUnit)}
                  </Button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleCustomAdd}
              className="flex w-full items-end gap-2 border-t border-[var(--border-subtle)] pt-4"
            >
              <div className="flex-1 text-left">
                <Input
                  label="Custom Amount (ml)"
                  type="number"
                  min={10}
                  max={3000}
                  value={customMl}
                  onChange={(e) => setCustomMl(e.target.value)}
                />
              </div>
              <Button type="submit">Add</Button>
            </form>
          </SurfaceCard>

          {/* Today's water entries */}
          <SurfaceCard className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                Today&apos;s Hydration Entries ({todayKey})
              </h2>
              <Badge tone="neutral">{todayRecords.length} entries</Badge>
            </div>

            {todayRecords.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                No water entries logged today yet. Use Quick Add or enter a custom amount.
              </p>
            ) : (
              <ul className="space-y-2">
                {todayRecords.map((rec) => (
                  <li
                    key={rec.recordId}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-display font-bold text-[var(--text-primary)]">
                        {formatWaterAmount(rec.amountMl, prefs.waterUnit)}
                      </span>
                      <span className="ml-2 text-xs text-[var(--text-muted)]">
                        {new Date(rec.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Remove water entry"
                      onClick={() => deleteWaterRecord(rec.recordId)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-400" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
