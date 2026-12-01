import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type {
  Habit,
  HabitDifficulty,
  HabitFrequency,
} from '../../types/lifeos';
import {
  DEFAULT_HABIT_CATEGORIES,
  HABIT_COLOR_OPTIONS,
  HABIT_ICON_OPTIONS,
} from '../../store/seed';
import { useLifeOS, type NewHabitInput } from '../../store/LifeOSContext';
import { Input, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { HabitIcon } from '../ui/HabitIcon';
import { WEEKDAY_SHORT } from '../../utils/dates';

interface HabitFormModalProps {
  initialHabit?: Habit;
  onClose: () => void;
  onSave: (data: NewHabitInput) => void;
}

export function HabitFormModal({
  initialHabit,
  onClose,
  onSave,
}: HabitFormModalProps) {
  const { state, todayKey, addCustomCategory } = useLifeOS();
  const categories = Array.from(
    new Set([...DEFAULT_HABIT_CATEGORIES, ...state.customCategories]),
  );

  const [title, setTitle] = useState(initialHabit?.title ?? '');
  const [description, setDescription] = useState(initialHabit?.description ?? '');
  const [category, setCategory] = useState(initialHabit?.category ?? categories[0]);
  const [newCategory, setNewCategory] = useState('');
  const [customIcon, setCustomIcon] = useState(
    initialHabit?.customIcon ?? HABIT_ICON_OPTIONS[0],
  );
  const [color, setColor] = useState(
    initialHabit?.color ?? HABIT_COLOR_OPTIONS[0].value,
  );
  const [startDate, setStartDate] = useState(initialHabit?.startDate ?? todayKey);
  const [targetTime, setTargetTime] = useState(initialHabit?.targetTime ?? '08:00');
  const [reminderTime, setReminderTime] = useState(initialHabit?.reminderTime ?? '');
  const [frequency, setFrequency] = useState<HabitFrequency>(
    initialHabit?.frequency ?? 'daily',
  );
  const [scheduledDays, setScheduledDays] = useState<number[]>(
    initialHabit?.scheduledDays ?? [1, 2, 3, 4, 5],
  );
  const [weeklyGoalCount, setWeeklyGoalCount] = useState(
    initialHabit?.weeklyGoalCount ?? 3,
  );
  const [difficulty, setDifficulty] = useState<HabitDifficulty>(
    initialHabit?.difficulty ?? 'medium',
  );
  const [xpValue, setXpValue] = useState(initialHabit?.xpValue ?? 10);
  const [coinValue, setCoinValue] = useState(initialHabit?.coinValue ?? 5);
  const [notes, setNotes] = useState(initialHabit?.notes ?? '');

  const toggleWeekday = (dayIdx: number) => {
    setScheduledDays((prev) =>
      prev.includes(dayIdx)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayIdx)
          : prev
        : [...prev, dayIdx].sort((a, b) => a - b),
    );
  };

  const handleAddCategory = () => {
    const clean = newCategory.trim();
    if (!clean) return;
    addCustomCategory(clean);
    setCategory(clean);
    setNewCategory('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      category,
      customIcon,
      color,
      startDate,
      targetTime,
      reminderTime: reminderTime || undefined,
      frequency,
      scheduledDays: frequency === 'selected_days' ? scheduledDays : [0, 1, 2, 3, 4, 5, 6],
      weeklyGoalCount: Math.min(7, Math.max(1, weeklyGoalCount)),
      difficulty,
      xpValue: Math.max(1, xpValue),
      coinValue: Math.max(0, coinValue),
      notes: notes.trim() || undefined,
      status: initialHabit?.status ?? 'active',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initialHabit ? 'Customize Habit' : 'Create Customizable Habit'}
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {initialHabit ? `Customize "${initialHabit.title}"` : 'Create Customizable Habit'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Configure schedule, icon, color, difficulty, and reward values for this habit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] lifeos-focus cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Habit Name"
              placeholder="e.g., Morning Mobility, Deep Reading"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[200px]">
              <Input
                label="Add Custom Category (Optional)"
                placeholder="e.g., Languages, Mindfulness"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </div>
            <Button
              variant="secondary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={handleAddCategory}
            >
              Add Category
            </Button>
          </div>

          <Input
            label="Description"
            placeholder="What does completing this habit look like?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Icon & Color customization */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Custom Icon
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HABIT_ICON_OPTIONS.map((iconName) => {
                  const selected = customIcon === iconName;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setCustomIcon(iconName)}
                      aria-label={`Select icon ${iconName}`}
                      className={[
                        'flex h-9 w-9 items-center justify-center rounded-xl border transition-all lifeos-focus cursor-pointer',
                        selected
                          ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      ].join(' ')}
                    >
                      <HabitIcon name={iconName} className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Accent Color
              </div>
              <div className="flex flex-wrap gap-2">
                {HABIT_COLOR_OPTIONS.map((c) => {
                  const selected = color === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setColor(c.value)}
                      aria-label={`Select color ${c.name}`}
                      className={[
                        'h-8 w-8 rounded-full border-2 transition-transform lifeos-focus cursor-pointer',
                        selected ? 'scale-110 border-white ring-2 ring-sky-400' : 'border-transparent',
                      ].join(' ')}
                      style={{ backgroundColor: c.value }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Schedule & Frequency */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
            >
              <option value="daily">Daily</option>
              <option value="selected_days">Selected Weekdays</option>
              <option value="weekly">Weekly Goal</option>
            </Select>
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="Target Time"
              type="time"
              value={targetTime}
              onChange={(e) => setTargetTime(e.target.value)}
            />
          </div>

          {frequency === 'selected_days' && (
            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Scheduled Days
              </div>
              <div className="flex flex-wrap gap-2">
                {WEEKDAY_SHORT.map((day, idx) => {
                  const active = scheduledDays.includes(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWeekday(idx)}
                      className={[
                        'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors lifeos-focus cursor-pointer',
                        active
                          ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 text-[var(--text-secondary)]',
                      ].join(' ')}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {frequency === 'weekly' && (
            <Input
              label="Weekly Target (times per week)"
              type="number"
              min={1}
              max={7}
              value={weeklyGoalCount}
              onChange={(e) => setWeeklyGoalCount(Number(e.target.value) || 1)}
            />
          )}

          {/* Difficulty, Reminder & Custom XP/Coins */}
          <div className="grid gap-4 sm:grid-cols-4">
            <Select
              label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as HabitDifficulty)}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
            <Input
              label="Reminder Time"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />
            <Input
              label="XP Reward"
              type="number"
              min={1}
              max={200}
              value={xpValue}
              onChange={(e) => setXpValue(Math.max(1, Number(e.target.value) || 10))}
            />
            <Input
              label="Coin Reward"
              type="number"
              min={0}
              max={100}
              value={coinValue}
              onChange={(e) => setCoinValue(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          <Input
            label="Optional Notes"
            placeholder="Tips, triggers, or cues for this habit..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="flex justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {initialHabit ? 'Save Habit Changes' : 'Create Habit'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
