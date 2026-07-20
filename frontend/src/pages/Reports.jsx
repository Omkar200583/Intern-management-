<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getStatusBadge, formatDate, getInitials } from '../utils/helpers';
import { FileBarChart, Download, FileSpreadsheet, FileText, Printer, RefreshCw, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const REPORT_TYPES = [
  { key: 'overall', label: 'Overall Dashboard Report', icon: FileBarChart, desc: 'Complete system overview with all statistics' },
  { key: 'team', label: 'Team Report', icon: FileBarChart, desc: 'Team-wise performance and intern details' },
  { key: 'intern', label: 'Intern Report', icon: FileBarChart, desc: 'Individual intern performance report' },
  { key: 'weekly', label: 'Weekly Report', icon: FileBarChart, desc: 'Week-wise task and hour breakdown' },
  { key: 'monthly', label: 'Monthly Report', icon: FileBarChart, desc: 'Monthly aggregated statistics' }
];

export default function Reports() {
  const [teams, setTeams] = useState([]);
  const [interns, setInterns] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedIntern, setSelectedIntern] = useState('');
  const [weekStart, setWeekStart] = useState('');
  const [weekEnd, setWeekEnd] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    api.get('/teams')
      .then(r => setTeams(r.data?.data || r.data || []))
      .catch(() => setTeams([]));
    api.get('/interns', { params: { limit: 200 } })
      .then(r => setInterns(r.data?.data || r.data || []))
      .catch(() => setInterns([]));
  }, []);

  const filteredInterns = selectedTeam
    ? interns.filter(i => i.team?._id === selectedTeam)
    : interns;

  const generateReport = async () => {
    if (!selectedType) return;
    setLoading(true);
    try {
      let res;
      switch (selectedType) {
        case 'team':
          if (!selectedTeam) { toast.error('टीम निवडा'); setLoading(false); return; }
          res = await api.get(`/reports/team/${selectedTeam}`);
          break;
        case 'intern':
          if (!selectedIntern) { toast.error('इंटर्न निवडा'); setLoading(false); return; }
          res = await api.get(`/reports/intern/${selectedIntern}`);
          break;
        case 'weekly':
          res = await api.get('/reports/weekly', { params: { team: selectedTeam || undefined, weekStart, weekEnd } });
          break;
        case 'monthly':
          res = await api.get('/reports/monthly', { params: { team: selectedTeam || undefined, month, year } });
          break;
        default:
          res = await api.get('/reports/dashboard');
      }
      setReportData(res.data);
      setPreviewOpen(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      toast.loading('एक्सपोर्ट होत आहे...', { id: 'export' });
      let params = {};
      if (selectedType === 'team' && selectedTeam) params = { type: 'team', teamId: selectedTeam };
      else if (selectedType === 'intern' && selectedIntern) params = { type: 'intern', internId: selectedIntern };
      else params = { type: 'overall' };

      const endpoint = type === 'excel' ? '/reports/export/excel' : '/reports/export/pdf';
      const res = await api.get(endpoint, { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `report.${type === 'excel' ? 'xlsx' : 'pdf'}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('एक्सपोर्ट यशस्वी!', { id: 'export' });
    } catch (err) {
      toast.error('एक्सपोर्ट फेल', { id: 'export' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <p className="text-sm text-dark-400 mt-1">Generate and export reports</p>
      </div>

      {/* रिपोर्ट टाइप सिलेक्शन */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_TYPES.map((rt, i) => {
          const Icon = rt.icon;
          const isSelected = selectedType === rt.key;
          return (
            <motion.button
              key={rt.key}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedType(rt.key)}
              className={`glass-card p-5 text-left transition-all duration-200 ${isSelected ? 'ring-2 ring-accent glow-accent bg-dark-800/80' : 'hover:bg-dark-800/60'}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-accent/20 text-accent' : 'bg-dark-800 text-dark-500'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white">{rt.label}</h3>
                </div>
                {isSelected && <ChevronRight className="w-4 h-4 text-accent" />}
              </div>
              <p className="text-xs text-dark-400">{rt.desc}</p>
            </motion.button>
          );
        })}
      </div>

      {/* फिल्टर्स */}
      {selectedType && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Report Filters</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(selectedType === 'team' || selectedType === 'weekly' || selectedType === 'monthly') && (
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
                <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="select-dark">
                  <option value="">All Teams</option>
                  {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
            )}
            {selectedType === 'intern' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team (filter)</label>
                  <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="select-dark">
                    <option value="">All Teams</option>
                    {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Intern *</label>
                  <select value={selectedIntern} onChange={(e) => setSelectedIntern(e.target.value)} className="select-dark">
                    <option value="">Select Intern</option>
                    {filteredInterns.map(i => <option key={i._id} value={i._id}>{i.fullName}</option>)}
                  </select>
                </div>
              </>
            )}
            {selectedType === 'weekly' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Week Start</label>
                  <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="input-dark" />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Week End</label>
                  <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} className="input-dark" />
                </div>
              </>
            )}
            {selectedType === 'monthly' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Month</label>
                  <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="select-dark">
                    {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                      <option key={i} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Year</label>
                  <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="select-dark">
                    {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 mt-5 pt-4 border-t border-dark-700/50">
            <button onClick={generateReport} disabled={loading} className="btn-primary flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> {loading ? 'Generating...' : 'Generate Report'}
            </button>
            <button onClick={() => handleExport('excel')} className="btn-secondary flex items-center gap-2 text-sm">
              <FileSpreadsheet className="w-4 h-4" /> Export Excel
            </button>
            <button onClick={() => handleExport('pdf')} className="btn-secondary flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4" /> Export PDF
            </button>
            <button onClick={handlePrint} className="btn-ghost flex items-center gap-2 text-sm">
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>
        </motion.div>
      )}

      {/* रिपोर्ट प्रीव्ह्यू */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Report Preview" size="full">
        {reportData ? (
          <div className="space-y-4">
            {/* टीम रिपोर्ट */}
            {selectedType === 'team' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.team?.name} - Team Report</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {Object.entries(reportData.data.stats || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{val}</p>
                    </div>
                  ))}
                </div>
                {reportData.data.interns && (
                  <table className="table-dark">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Status</th><th>Performance</th></tr>
                    </thead>
                    <tbody>
                      {reportData.data.interns.map(i => (
                        <tr key={i._id}>
                          <td className="text-sm text-white">{i.fullName}</td>
                          <td className="text-xs">{i.email}</td>
                          <td><span className={getStatusBadge(i.status)}>{i.status}</span></td>
                          <td className="text-xs">{i.performanceScore || 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* इंटर्न रिपोर्ट */}
            {selectedType === 'intern' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.intern?.fullName} - Intern Report</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {Object.entries(reportData.data.stats || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{typeof val === 'number' ? val.toFixed(1) : val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* वीकली रिपोर्ट */}
            {selectedType === 'weekly' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">Weekly Report</h2>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Updates</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalUpdates}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Hours</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalHours}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Completed</p>
                    <p className="text-lg font-bold text-emerald-400">{reportData.data.totalCompleted}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Pending</p>
                    <p className="text-lg font-bold text-amber-400">{reportData.data.totalPending}</p>
                  </div>
                </div>
                {reportData.data.internReports?.map((ir, i) => (
                  <div key={i} className="bg-dark-900/50 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">
                        {getInitials(ir.intern?.fullName)}
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium">{ir.intern?.fullName}</p>
                        <p className="text-xs text-dark-500">{ir.team?.name}</p>
                      </div>
                      <div className="ml-auto text-right">
                        <p className="text-sm font-bold text-white">{ir.totalHours}h</p>
                        <p className="text-xs text-dark-500">{ir.completedTasks} done / {ir.pendingTasks} pending</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* मासिक रिपोर्ट */}
            {selectedType === 'monthly' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.month} - Monthly Report</h2>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Updates</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalUpdates}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Hours</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalHours}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Completed</p>
                    <p className="text-lg font-bold text-emerald-400">{reportData.data.totalCompleted}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Pending</p>
                    <p className="text-lg font-bold text-amber-400">{reportData.data.totalPending}</p>
                  </div>
                </div>
                {Object.entries(reportData.data.weeklyBreakdown || {}).map(([week, data]) => (
                  <div key={week} className="bg-dark-900/50 rounded-xl p-4 mb-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">{week}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-dark-400">{data.totalHours}h</span>
                        <span className="text-emerald-400">{data.completed} done</span>
                        <span className="text-amber-400">{data.pending} pending</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ओवरऑल */}
            {selectedType === 'overall' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">Overall Dashboard Report</h2>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                  {Object.entries(reportData.data.kpis || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <LoadingSpinner />
        )}
      </Modal>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getStatusBadge, formatDate, getInitials } from '../utils/helpers';
import { FileBarChart, Download, FileSpreadsheet, FileText, Printer, RefreshCw, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const REPORT_TYPES = [
  { key: 'overall', label: 'Overall Dashboard Report', icon: FileBarChart, desc: 'Complete system overview with all statistics' },
  { key: 'team', label: 'Team Report', icon: FileBarChart, desc: 'Team-wise performance and intern details' },
  { key: 'intern', label: 'Intern Report', icon: FileBarChart, desc: 'Individual intern performance report' },
  { key: 'weekly', label: 'Weekly Report', icon: FileBarChart, desc: 'Week-wise task and hour breakdown' },
  { key: 'monthly', label: 'Monthly Report', icon: FileBarChart, desc: 'Monthly aggregated statistics' }
];

export default function Reports() {
  const [teams, setTeams] = useState([]);
  const [interns, setInterns] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedIntern, setSelectedIntern] = useState('');
  const [weekStart, setWeekStart] = useState('');
  const [weekEnd, setWeekEnd] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    api.get('/teams')
      .then(r => setTeams(r.data?.data || r.data || []))
      .catch(() => setTeams([]));
    api.get('/interns', { params: { limit: 200 } })
      .then(r => setInterns(r.data?.data || r.data || []))
      .catch(() => setInterns([]));
  }, []);

  const filteredInterns = selectedTeam
    ? interns.filter(i => i.team?._id === selectedTeam)
    : interns;

  const generateReport = async () => {
    if (!selectedType) return;
    setLoading(true);
    try {
      let res;
      switch (selectedType) {
        case 'team':
          if (!selectedTeam) { toast.error('टीम निवडा'); setLoading(false); return; }
          res = await api.get(`/reports/team/${selectedTeam}`);
          break;
        case 'intern':
          if (!selectedIntern) { toast.error('इंटर्न निवडा'); setLoading(false); return; }
          res = await api.get(`/reports/intern/${selectedIntern}`);
          break;
        case 'weekly':
          res = await api.get('/reports/weekly', { params: { team: selectedTeam || undefined, weekStart, weekEnd } });
          break;
        case 'monthly':
          res = await api.get('/reports/monthly', { params: { team: selectedTeam || undefined, month, year } });
          break;
        default:
          res = await api.get('/reports/dashboard');
      }
      setReportData(res.data);
      setPreviewOpen(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      toast.loading('एक्सपोर्ट होत आहे...', { id: 'export' });
      let params = {};
      if (selectedType === 'team' && selectedTeam) params = { type: 'team', teamId: selectedTeam };
      else if (selectedType === 'intern' && selectedIntern) params = { type: 'intern', internId: selectedIntern };
      else params = { type: 'overall' };

      const endpoint = type === 'excel' ? '/reports/export/excel' : '/reports/export/pdf';
      const res = await api.get(endpoint, { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `report.${type === 'excel' ? 'xlsx' : 'pdf'}`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('एक्सपोर्ट यशस्वी!', { id: 'export' });
    } catch (err) {
      toast.error('एक्सपोर्ट फेल', { id: 'export' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <p className="text-sm text-dark-400 mt-1">Generate and export reports</p>
      </div>

      {/* रिपोर्ट टाइप सिलेक्शन */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_TYPES.map((rt, i) => {
          const Icon = rt.icon;
          const isSelected = selectedType === rt.key;
          return (
            <motion.button
              key={rt.key}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedType(rt.key)}
              className={`glass-card p-5 text-left transition-all duration-200 ${isSelected ? 'ring-2 ring-accent glow-accent bg-dark-800/80' : 'hover:bg-dark-800/60'}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-accent/20 text-accent' : 'bg-dark-800 text-dark-500'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white">{rt.label}</h3>
                </div>
                {isSelected && <ChevronRight className="w-4 h-4 text-accent" />}
              </div>
              <p className="text-xs text-dark-400">{rt.desc}</p>
            </motion.button>
          );
        })}
      </div>

      {/* फिल्टर्स */}
      {selectedType && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Report Filters</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(selectedType === 'team' || selectedType === 'weekly' || selectedType === 'monthly') && (
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
                <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="select-dark">
                  <option value="">All Teams</option>
                  {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
            )}
            {selectedType === 'intern' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team (filter)</label>
                  <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="select-dark">
                    <option value="">All Teams</option>
                    {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Intern *</label>
                  <select value={selectedIntern} onChange={(e) => setSelectedIntern(e.target.value)} className="select-dark">
                    <option value="">Select Intern</option>
                    {filteredInterns.map(i => <option key={i._id} value={i._id}>{i.fullName}</option>)}
                  </select>
                </div>
              </>
            )}
            {selectedType === 'weekly' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Week Start</label>
                  <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="input-dark" />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Week End</label>
                  <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} className="input-dark" />
                </div>
              </>
            )}
            {selectedType === 'monthly' && (
              <>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Month</label>
                  <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="select-dark">
                    {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                      <option key={i} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-300 mb-1.5 block">Year</label>
                  <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="select-dark">
                    {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 mt-5 pt-4 border-t border-dark-700/50">
            <button onClick={generateReport} disabled={loading} className="btn-primary flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> {loading ? 'Generating...' : 'Generate Report'}
            </button>
            <button onClick={() => handleExport('excel')} className="btn-secondary flex items-center gap-2 text-sm">
              <FileSpreadsheet className="w-4 h-4" /> Export Excel
            </button>
            <button onClick={() => handleExport('pdf')} className="btn-secondary flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4" /> Export PDF
            </button>
            <button onClick={handlePrint} className="btn-ghost flex items-center gap-2 text-sm">
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>
        </motion.div>
      )}

      {/* रिपोर्ट प्रीव्ह्यू */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Report Preview" size="full">
        {reportData ? (
          <div className="space-y-4">
            {/* टीम रिपोर्ट */}
            {selectedType === 'team' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.team?.name} - Team Report</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {Object.entries(reportData.data.stats || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{val}</p>
                    </div>
                  ))}
                </div>
                {reportData.data.interns && (
                  <table className="table-dark">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Status</th><th>Performance</th></tr>
                    </thead>
                    <tbody>
                      {reportData.data.interns.map(i => (
                        <tr key={i._id}>
                          <td className="text-sm text-white">{i.fullName}</td>
                          <td className="text-xs">{i.email}</td>
                          <td><span className={getStatusBadge(i.status)}>{i.status}</span></td>
                          <td className="text-xs">{i.performanceScore || 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* इंटर्न रिपोर्ट */}
            {selectedType === 'intern' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.intern?.fullName} - Intern Report</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {Object.entries(reportData.data.stats || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{typeof val === 'number' ? val.toFixed(1) : val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* वीकली रिपोर्ट */}
            {selectedType === 'weekly' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">Weekly Report</h2>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Updates</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalUpdates}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Hours</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalHours}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Completed</p>
                    <p className="text-lg font-bold text-emerald-400">{reportData.data.totalCompleted}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Pending</p>
                    <p className="text-lg font-bold text-amber-400">{reportData.data.totalPending}</p>
                  </div>
                </div>
                {reportData.data.internReports?.map((ir, i) => (
                  <div key={i} className="bg-dark-900/50 rounded-xl p-4 mb-3">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">
                        {getInitials(ir.intern?.fullName)}
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium">{ir.intern?.fullName}</p>
                        <p className="text-xs text-dark-500">{ir.team?.name}</p>
                      </div>
                      <div className="ml-auto text-right">
                        <p className="text-sm font-bold text-white">{ir.totalHours}h</p>
                        <p className="text-xs text-dark-500">{ir.completedTasks} done / {ir.pendingTasks} pending</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* मासिक रिपोर्ट */}
            {selectedType === 'monthly' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">{reportData.data.month} - Monthly Report</h2>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Updates</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalUpdates}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Total Hours</p>
                    <p className="text-lg font-bold text-white">{reportData.data.totalHours}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Completed</p>
                    <p className="text-lg font-bold text-emerald-400">{reportData.data.totalCompleted}</p>
                  </div>
                  <div className="bg-dark-900/50 rounded-xl p-3">
                    <p className="text-xs text-dark-500">Pending</p>
                    <p className="text-lg font-bold text-amber-400">{reportData.data.totalPending}</p>
                  </div>
                </div>
                {Object.entries(reportData.data.weeklyBreakdown || {}).map(([week, data]) => (
                  <div key={week} className="bg-dark-900/50 rounded-xl p-4 mb-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">{week}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-dark-400">{data.totalHours}h</span>
                        <span className="text-emerald-400">{data.completed} done</span>
                        <span className="text-amber-400">{data.pending} pending</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ओवरऑल */}
            {selectedType === 'overall' && reportData.data && (
              <div>
                <h2 className="text-lg font-bold text-white mb-3">Overall Dashboard Report</h2>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                  {Object.entries(reportData.data.kpis || {}).map(([key, val]) => (
                    <div key={key} className="bg-dark-900/50 rounded-xl p-3">
                      <p className="text-xs text-dark-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-lg font-bold text-white">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <LoadingSpinner />
        )}
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}