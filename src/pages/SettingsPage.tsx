import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  CheckSquare,
  Download,
  Droplets,
  Moon,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Input, Select, Toggle } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useLifeOS } from '../store/LifeOSContext';

const MODULE_SETTINGS_LINKS = [
  {
    to: '/habits',
    title: 'Habit Customization',
    description: 'Configure each habit’s icon, color, schedule, difficulty, and XP/coin rewards.',
    icon: CheckSquare,
  },
  {
    to: '/sleep',
    title: 'Sleep Settings',
    description: 'Target bedtime, wake-up time, sleep duration goal, and wind-down reminders.',
    icon: Moon,
  },
  {
    to: '/water',
    title: 'Water Settings',
    description: 'Personal daily water target, units (ml/oz), and custom quick-add cup sizes.',
    icon: Droplets,
  },
  {
    to: '/study',
    title: 'Study & Pomodoro Settings',
    description: 'Daily/weekly study targets, Pomodoro durations, and custom subjects.',
    icon: BookOpen,
  },
  {
    to: '/fitness',
    title: 'Fitness Settings',
    description: 'Daily/weekly movement targets and custom workout activity types.',
    icon: Activity,
  },
] as const;

export function SettingsPage() {
  const {
    state,
    setTheme,
    updatePreferences,
    exportDataJson,
    importDataJson,
    resetAllData,
  } = useLifeOS();
  const prefs = state.user.preferences;
  const [confirmReset, setConfirmReset] = useState(false);
  const [exported, setExported] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = importDataJson(text);
      setImportStatus(ok ? 'ok' : 'error');
      window.setTimeout(() => setImportStatus('idle'), 3000);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifeos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Appearance & Accessibility */}
        <SurfaceCard className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold">
              Appearance & Accessibility
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              System-wide theme, 3D depth interactions, and motion preferences.
            </p>
          </div>

          <Select
            label="Color Theme"
            value={prefs.theme}
            onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
          >
            <option value="dark">Dark Mode (Deep Navy & Charcoal)</option>
            <option value="light">Light Mode (Soft Clean Surfaces)</option>
          </Select>

          <Toggle
            label="3D Surface & Depth Effects"
            description="Interactive perspective tilt and 3D dashboard visualizations"
            checked={prefs.enable3DEffects}
            onChange={(checked) =>
              updatePreferences({ enable3DEffects: checked })
            }
          />

          <Toggle
            label="Reduced Motion"
            description="Disable perspective tilts and decorative animations"
            checked={prefs.reducedMotion}
            onChange={(checked) => updatePreferences({ reducedMotion: checked })}
          />
        </SurfaceCard>

        {/* Alarm & Notification Defaults */}
        <SurfaceCard className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold">
              Alarm & Notification Defaults
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Global defaults for reminder sound and snooze duration.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Default Snooze (minutes)"
              type="number"
              min={1}
              max={30}
              value={prefs.defaultSnoozeMinutes}
              onChange={(e) =>
                updatePreferences({
                  defaultSnoozeMinutes: Math.max(
                    1,
                    Number(e.target.value) || 5,
                  ),
                })
              }
            />
            <Select
              label="Default Alarm Sound"
              value={prefs.defaultAlarmSound}
              onChange={(e) =>
                updatePreferences({ defaultAlarmSound: e.target.value })
              }
            >
              <option value="Chime">Chime</option>
              <option value="Pulse">Pulse</option>
              <option value="Bell">Bell</option>
              <option value="Silent">Silent</option>
            </Select>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Backup & Local Data
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={handleExport}
              >
                Export JSON Backup
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Upload className="h-4 w-4" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Import JSON Backup
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportFile}
              />
              {exported && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                  <Check className="h-4 w-4" />
                  Backup downloaded
                </span>
              )}
              {importStatus === 'ok' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                  <Check className="h-4 w-4" />
                  Backup restored
                </span>
              )}
              {importStatus === 'error' && (
                <span className="text-xs font-medium text-rose-500">
                  Invalid LIFEOS backup file
                </span>
              )}
            </div>

            {!confirmReset ? (
              <Button
                variant="danger"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => setConfirmReset(true)}
              >
                Reset Local Data
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-rose-500 font-medium">
                  Erase all local habits, logs, XP, and preferences?
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    resetAllData();
                    setConfirmReset(false);
                  }}
                >
                  Confirm Reset
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </SurfaceCard>
      </div>

      {/* Separate Module Settings Directory */}
      <SurfaceCard className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">
            Dedicated Module Settings
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Each tracker keeps its own goals and customization inside its dedicated page.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULE_SETTINGS_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="block">
                <div className="h-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 transition-colors hover:border-[var(--border-strong)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-sky-400" />
                      <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </SurfaceCard>
    </div>
  );
}
