<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, User } from 'lucide-react';
import { getInitials, getStatusBadge, formatDate, getPriorityBadge } from '../utils/helpers';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
  
      try {
        const monthStart = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          1
        );
  
        const monthEnd = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1,
          0,
          23,
          59,
          59
        );
  
        const res = await api.get("/updates", {
          params: {
            dateFrom: monthStart.toISOString(),
            dateTo: monthEnd.toISOString(),
            limit: 500,
          },
        });
  
        console.log("Updates API Response:", res.data);
  
        let updatesArray = [];
  
        if (Array.isArray(res.data)) {
          updatesArray = res.data;
        } else if (Array.isArray(res.data.data)) {
          updatesArray = res.data.data;
        } else if (Array.isArray(res.data.updates)) {
          updatesArray = res.data.updates;
        }
  
        setUpdates(updatesArray);
      } catch (err) {
        console.error("Failed to load updates:", err);
        setUpdates([]);
      } finally {
        setLoading(false);
      }
    }
  
    load();
  }, [currentDate]);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  // तारीखनुसार अपडेट्स ग्रुप
  const updatesByDate = {};
  updates.forEach(u => {
    const d = new Date(u.date);
    if (d.getMonth() === month && d.getFullYear() === year) {
      const key = d.getDate();
      if (!updatesByDate[key]) updatesByDate[key] = [];
      updatesByDate[key].push(u);
    }
  });

  const selectedDateUpdates = selectedDate ? (updatesByDate[selectedDate] || []) : [];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);

  const today = new Date();
  const isToday = (day) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Calendar</h1>
        <p className="text-sm text-dark-400 mt-1">Daily updates calendar view</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* कॅलेंडर */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="xl:col-span-2 glass-card p-5">
          {/* नेव्हिगेशन */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white">{monthName}</h2>
            <div className="flex items-center gap-2">
              <button onClick={goToday} className="btn-ghost text-xs">Today</button>
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* डे हेडर्स */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(d => (
              <div key={d} className="text-center text-xs font-medium text-dark-500 py-2">{d}</div>
            ))}
          </div>

          {/* डेझ */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              const dayUpdates = day ? updatesByDate[day] || [] : [];
              const hasUpdates = dayUpdates.length > 0;
              const isSelected = day === selectedDate;
              const todayClass = isToday(day);

              return (
                <button
                  key={i}
                  onClick={() => day && setSelectedDate(day === selectedDate ? null : day)}
                  disabled={!day}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all
                    ${!day ? '' : 'hover:bg-dark-800/60 cursor-pointer'}
                    ${todayClass ? 'ring-1 ring-accent/50' : ''}
                    ${isSelected ? 'bg-accent/20 ring-2 ring-accent' : ''}
                    ${!day ? 'opacity-0' : 'text-dark-200'}
                  `}
                >
                  <span className={`text-sm ${todayClass ? 'text-accent font-bold' : ''}`}>{day}</span>
                  {hasUpdates && (
                    <div className="flex gap-0.5 mt-0.5">
                      {dayUpdates.slice(0, 3).map((u, j) => (
                        <span key={j} className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: u.status === 'completed' ? '#10b981' : u.status === 'blocked' ? '#ef4444' : '#f59e0b' }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* लेजंड */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-dark-800/50">
            {[
              { color: '#10b981', label: 'Completed' },
              { color: '#f59e0b', label: 'In Progress' },
              { color: '#ef4444', label: 'Blocked' }
            ].map(l => (
              <span key={l.label} className="flex items-center gap-1.5 text-xs text-dark-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* सिलेक्टेड डे डिटेल्स */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 h-fit">
          <h3 className="text-sm font-semibold text-white mb-4">
            {selectedDate
              ? `${monthName.split(' ')[0]} ${selectedDate}, ${year}`
              : 'Select a date'}
          </h3>

          {!selectedDate ? (
            <p className="text-sm text-dark-500 text-center py-8">तारीख निवडा डिटेल्स पाहण्यासाठी</p>
          ) : selectedDateUpdates.length === 0 ? (
            <p className="text-sm text-dark-500 text-center py-8">या दिवशी कोणतेही अपडेट्स नाहीत</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {selectedDateUpdates.map((u) => (
                <div key={u._id} className="p-3 rounded-xl bg-dark-900/50 border border-dark-800/50">
                  <div className="flex items-center gap-2 mb-2">
                    {u.intern?.photo
                      ? <img src={u.intern.photo} alt="" className="w-6 h-6 rounded-full object-cover" />
                      : <div className="w-6 h-6 rounded-full bg-dark-800 flex items-center justify-center text-[8px] font-bold text-accent">{getInitials(u.intern?.fullName)}</div>
                    }
                    <span className="text-xs text-white font-medium">{u.intern?.fullName}</span>
                    <span className={getPriorityBadge(u.priority)}>{u.priority}</span>
                  </div>
                  <p className="text-xs text-dark-200 mb-1">{u.task || u.module || 'No task'}</p>
                  {u.description && <p className="text-[10px] text-dark-500 mb-2">{u.description}</p>}
                  <div className="flex items-center gap-3">
                    <span className={getStatusBadge(u.status)}>{u.status}</span>
                    <span className="flex items-center gap-1 text-[10px] text-dark-500">
                      <Clock className="w-3 h-3" /> {u.hoursWorked || 0}h
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, User } from 'lucide-react';
import { getInitials, getStatusBadge, formatDate, getPriorityBadge } from '../utils/helpers';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
  
      try {
        const monthStart = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth(),
          1
        );
  
        const monthEnd = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1,
          0,
          23,
          59,
          59
        );
  
        const res = await api.get("/updates", {
          params: {
            dateFrom: monthStart.toISOString(),
            dateTo: monthEnd.toISOString(),
            limit: 500,
          },
        });
  
        console.log("Updates API Response:", res.data);
  
        let updatesArray = [];
  
        if (Array.isArray(res.data)) {
          updatesArray = res.data;
        } else if (Array.isArray(res.data.data)) {
          updatesArray = res.data.data;
        } else if (Array.isArray(res.data.updates)) {
          updatesArray = res.data.updates;
        }
  
        setUpdates(updatesArray);
      } catch (err) {
        console.error("Failed to load updates:", err);
        setUpdates([]);
      } finally {
        setLoading(false);
      }
    }
  
    load();
  }, [currentDate]);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  // तारीखनुसार अपडेट्स ग्रुप
  const updatesByDate = {};
  updates.forEach(u => {
    const d = new Date(u.date);
    if (d.getMonth() === month && d.getFullYear() === year) {
      const key = d.getDate();
      if (!updatesByDate[key]) updatesByDate[key] = [];
      updatesByDate[key].push(u);
    }
  });

  const selectedDateUpdates = selectedDate ? (updatesByDate[selectedDate] || []) : [];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);

  const today = new Date();
  const isToday = (day) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Calendar</h1>
        <p className="text-sm text-dark-400 mt-1">Daily updates calendar view</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* कॅलेंडर */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="xl:col-span-2 glass-card p-5">
          {/* नेव्हिगेशन */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white">{monthName}</h2>
            <div className="flex items-center gap-2">
              <button onClick={goToday} className="btn-ghost text-xs">Today</button>
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-white">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* डे हेडर्स */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(d => (
              <div key={d} className="text-center text-xs font-medium text-dark-500 py-2">{d}</div>
            ))}
          </div>

          {/* डेझ */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              const dayUpdates = day ? updatesByDate[day] || [] : [];
              const hasUpdates = dayUpdates.length > 0;
              const isSelected = day === selectedDate;
              const todayClass = isToday(day);

              return (
                <button
                  key={i}
                  onClick={() => day && setSelectedDate(day === selectedDate ? null : day)}
                  disabled={!day}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all
                    ${!day ? '' : 'hover:bg-dark-800/60 cursor-pointer'}
                    ${todayClass ? 'ring-1 ring-accent/50' : ''}
                    ${isSelected ? 'bg-accent/20 ring-2 ring-accent' : ''}
                    ${!day ? 'opacity-0' : 'text-dark-200'}
                  `}
                >
                  <span className={`text-sm ${todayClass ? 'text-accent font-bold' : ''}`}>{day}</span>
                  {hasUpdates && (
                    <div className="flex gap-0.5 mt-0.5">
                      {dayUpdates.slice(0, 3).map((u, j) => (
                        <span key={j} className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: u.status === 'completed' ? '#10b981' : u.status === 'blocked' ? '#ef4444' : '#f59e0b' }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* लेजंड */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-dark-800/50">
            {[
              { color: '#10b981', label: 'Completed' },
              { color: '#f59e0b', label: 'In Progress' },
              { color: '#ef4444', label: 'Blocked' }
            ].map(l => (
              <span key={l.label} className="flex items-center gap-1.5 text-xs text-dark-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* सिलेक्टेड डे डिटेल्स */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 h-fit">
          <h3 className="text-sm font-semibold text-white mb-4">
            {selectedDate
              ? `${monthName.split(' ')[0]} ${selectedDate}, ${year}`
              : 'Select a date'}
          </h3>

          {!selectedDate ? (
            <p className="text-sm text-dark-500 text-center py-8">तारीख निवडा डिटेल्स पाहण्यासाठी</p>
          ) : selectedDateUpdates.length === 0 ? (
            <p className="text-sm text-dark-500 text-center py-8">या दिवशी कोणतेही अपडेट्स नाहीत</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {selectedDateUpdates.map((u) => (
                <div key={u._id} className="p-3 rounded-xl bg-dark-900/50 border border-dark-800/50">
                  <div className="flex items-center gap-2 mb-2">
                    {u.intern?.photo
                      ? <img src={u.intern.photo} alt="" className="w-6 h-6 rounded-full object-cover" />
                      : <div className="w-6 h-6 rounded-full bg-dark-800 flex items-center justify-center text-[8px] font-bold text-accent">{getInitials(u.intern?.fullName)}</div>
                    }
                    <span className="text-xs text-white font-medium">{u.intern?.fullName}</span>
                    <span className={getPriorityBadge(u.priority)}>{u.priority}</span>
                  </div>
                  <p className="text-xs text-dark-200 mb-1">{u.task || u.module || 'No task'}</p>
                  {u.description && <p className="text-[10px] text-dark-500 mb-2">{u.description}</p>}
                  <div className="flex items-center gap-3">
                    <span className={getStatusBadge(u.status)}>{u.status}</span>
                    <span className="flex items-center gap-1 text-[10px] text-dark-500">
                      <Clock className="w-3 h-3" /> {u.hoursWorked || 0}h
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}