<<<<<<< HEAD
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS } from '../../utils/constants';
import * as Icons from 'lucide-react';

export default function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, dispatch } = useApp();
  const location = useLocation();

  const sidebarWidth = sidebarCollapsed ? 72 : 260;

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed top-0 left-0 h-screen z-50 bg-dark-900/95 backdrop-blur-2xl border-r border-dark-700/50 flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0`}
        style={{
          transition: 'transform 0.3s ease',
        }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-dark-700/50">
          <div className="w-9 h-9 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
            <Icons.Zap className="w-5 h-5 text-accent" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-3 overflow-hidden"
              >
                <h1 className="text-sm font-bold text-white whitespace-nowrap">Intern Manager</h1>
                <p className="text-[10px] text-dark-400 whitespace-nowrap">Engineering Teams</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
          {NAV_ITEMS.map((item) => {
            const Icon = Icons[item.icon] || Icons.Circle;
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    dispatch({ type: 'TOGGLE_SIDEBAR' });
                  }
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 group relative
                  ${isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/60'
                  }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-accent"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}

                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-accent' : 'text-dark-500 group-hover:text-dark-300'}`} />

                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse Button - Desktop Only */}
        <div className="p-3 border-t border-dark-700/50 hidden lg:block">
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR_COLLAPSE' })}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-dark-500 hover:text-dark-300 hover:bg-dark-800/60 transition-colors text-sm"
          >
            <Icons.ChevronsLeft
              className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`}
            />
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
=======
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS } from '../../utils/constants';
import * as Icons from 'lucide-react';

export default function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, dispatch } = useApp();
  const location = useLocation();

  const sidebarWidth = sidebarCollapsed ? 72 : 260;

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed top-0 left-0 h-screen z-50 bg-dark-900/95 backdrop-blur-2xl border-r border-dark-700/50 flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0`}
        style={{
          transition: 'transform 0.3s ease',
        }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-dark-700/50">
          <div className="w-9 h-9 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
            <Icons.Zap className="w-5 h-5 text-accent" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-3 overflow-hidden"
              >
                <h1 className="text-sm font-bold text-white whitespace-nowrap">Intern Manager</h1>
                <p className="text-[10px] text-dark-400 whitespace-nowrap">Engineering Teams</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
          {NAV_ITEMS.map((item) => {
            const Icon = Icons[item.icon] || Icons.Circle;
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    dispatch({ type: 'TOGGLE_SIDEBAR' });
                  }
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 group relative
                  ${isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/60'
                  }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-accent"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}

                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-accent' : 'text-dark-500 group-hover:text-dark-300'}`} />

                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse Button - Desktop Only */}
        <div className="p-3 border-t border-dark-700/50 hidden lg:block">
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR_COLLAPSE' })}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-dark-500 hover:text-dark-300 hover:bg-dark-800/60 transition-colors text-sm"
          >
            <Icons.ChevronsLeft
              className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`}
            />
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>
    </>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}