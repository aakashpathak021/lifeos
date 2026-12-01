import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LifeOSProvider } from '../store/LifeOSContext';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from '../pages/DashboardPage';
import { HabitsPage } from '../pages/HabitsPage';
import { SleepPage } from '../pages/SleepPage';
import { StudyPage } from '../pages/StudyPage';
import { FitnessPage } from '../pages/FitnessPage';
import { WaterPage } from '../pages/WaterPage';
import { RoutinePage } from '../pages/RoutinePage';
import { AlarmsPage } from '../pages/AlarmsPage';
import { StreaksPage } from '../pages/StreaksPage';
import { RewardsPage } from '../pages/RewardsPage';
import { AchievementsPage } from '../pages/AchievementsPage';
import { CalendarPage } from '../pages/CalendarPage';
import { AnalyticsPage } from '../pages/AnalyticsPage';
import { JournalPage } from '../pages/JournalPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SettingsPage } from '../pages/SettingsPage';

export function App() {
  return (
    <LifeOSProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/habits" element={<HabitsPage />} />
            <Route path="/sleep" element={<SleepPage />} />
            <Route path="/study" element={<StudyPage />} />
            <Route path="/fitness" element={<FitnessPage />} />
            <Route path="/water" element={<WaterPage />} />
            <Route path="/routine" element={<RoutinePage />} />
            <Route path="/alarms" element={<AlarmsPage />} />
            <Route path="/streaks" element={<StreaksPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </LifeOSProvider>
  );
}

export default App;
