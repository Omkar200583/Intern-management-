<<<<<<< HEAD
// src/components/layout/Layout.jsx
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function Layout() {
  const { sidebarCollapsed } = useApp();
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);
  const sidebarWidth = sidebarCollapsed ? 72 : 260;

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    // ✅ FIX: h-screen (fixed to viewport) instead of min-h-screen (grows
    // forever). With min-h-screen this div — and everything inside it —
    // just kept growing taller than the viewport instead of clipping,
    // so `main`'s overflow-auto never had a bounded height to scroll
    // within. overflow-hidden here keeps this outer shell itself from
    // ever showing a scrollbar; only `main` below should scroll.
    <div className="h-screen bg-dark-950 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <motion.div
        animate={{ marginLeft: isDesktop ? sidebarWidth : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        // ✅ FIX: h-screen + min-h-0 so this flex column has a hard height
        // ceiling. Without min-h-0, a flex child can refuse to shrink
        // below its content size, which — combined with min-h-screen
        // above — was letting the whole page balloon instead of letting
        // `main` scroll internally.
        className="h-screen flex flex-col min-h-0"
      >
        {/* Top Bar */}
        <TopBar />

        {/* Page Content — this is the ONLY element that should scroll */}
        <main className="flex-1 min-h-0 overflow-y-auto p-6">
          <Outlet />
        </main>
      </motion.div>
    </div>
  );
=======
// src/components/layout/Layout.jsx
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function Layout() {
  const { sidebarCollapsed } = useApp();
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);
  const sidebarWidth = sidebarCollapsed ? 72 : 260;

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    // ✅ FIX: h-screen (fixed to viewport) instead of min-h-screen (grows
    // forever). With min-h-screen this div — and everything inside it —
    // just kept growing taller than the viewport instead of clipping,
    // so `main`'s overflow-auto never had a bounded height to scroll
    // within. overflow-hidden here keeps this outer shell itself from
    // ever showing a scrollbar; only `main` below should scroll.
    <div className="h-screen bg-dark-950 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <motion.div
        animate={{ marginLeft: isDesktop ? sidebarWidth : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        // ✅ FIX: h-screen + min-h-0 so this flex column has a hard height
        // ceiling. Without min-h-0, a flex child can refuse to shrink
        // below its content size, which — combined with min-h-screen
        // above — was letting the whole page balloon instead of letting
        // `main` scroll internally.
        className="h-screen flex flex-col min-h-0"
      >
        {/* Top Bar */}
        <TopBar />

        {/* Page Content — this is the ONLY element that should scroll */}
        <main className="flex-1 min-h-0 overflow-y-auto p-6">
          <Outlet />
        </main>
      </motion.div>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}