import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Teams from './pages/Teams';
import TeamDetails from './pages/TeamDetails';
import Interns from './pages/Interns';
import InternProfile from './pages/InternProfile';
import Projects from './pages/Projects';
import DailyUpdates from './pages/DailyUpdates';
import Reports from './pages/Reports';
import Analytics from './pages/Analytics';
import Calendar from './pages/Calendar';
import Settings from './pages/Settings';
<<<<<<< HEAD
import Attendance from './pages/Attendance'; 

=======
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/teams/:id" element={<TeamDetails />} />
        <Route path="/interns" element={<Interns />} />
        <Route path="/interns/:id" element={<InternProfile />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/daily-updates" element={<DailyUpdates />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/settings" element={<Settings />} />
<<<<<<< HEAD
       <Route path="/attendance" element={<Attendance />} />
=======
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
      </Route>
    </Routes>
  );
}