<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useUpdates } from '../hooks/useUpdates';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import SearchBar from '../components/common/SearchBar';
import { getStatusBadge, getPriorityBadge, getInitials, formatDate, truncateText } from '../utils/helpers';
import { TASK_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Filter } from 'lucide-react';
import api from '../api/axios';

export default function DailyUpdates() {
  const { updates, updatesLoading, fetchUpdates } = useApp();
  const { loading, createUpdate, updateUpdate, deleteUpdate } = useUpdates();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [teams, setTeams] = useState([]);
  const [interns, setInterns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams')
      .then(r => setTeams(r.data?.data || r.data || []))
      .catch(() => setTeams([]));
    api.get('/interns', { params: { limit: 200 } })
      .then(r => setInterns(r.data?.data || r.data || []))
      .catch(() => setInterns([]));
    api.get('/projects', { params: { limit: 100 } })
      .then(r => setProjects(r.data?.data || r.data || []))
      .catch(() => setProjects([]));
  }, []);

  useEffect(() => {
    const params = { search, limit: 30 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    if (filterDateFrom) params.dateFrom = filterDateFrom;
    if (filterDateTo) params.dateTo = filterDateTo;
    fetchUpdates(params);
  }, [search, filterStatus, filterTeam, filterDateFrom, filterDateTo, fetchUpdates]);

  const selectedTeam = watch('team');
  const filteredInterns = selectedTeam
    ? interns.filter(i => i.team?._id === selectedTeam)
    : interns;

  const openCreate = () => {
    setEditingUpdate(null);
    reset({
      date: new Date().toISOString().split('T')[0],
      intern: '', team: '', project: '', module: '', task: '',
      description: '', hoursWorked: 0, status: 'in-progress', priority: 'medium', remarks: ''
    });
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditingUpdate(u);
    reset({
      date: new Date(u.date).toISOString().split('T')[0],
      intern: u.intern?._id || '',
      team: u.team?._id || '',
      project: u.project?._id || '',
      module: u.module || '', task: u.task || '',
      description: u.description || '',
      hoursWorked: u.hoursWorked || 0,
      status: u.status || 'in-progress',
      priority: u.priority || 'medium',
      remarks: u.remarks || ''
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      payload.date = new Date(payload.date).toISOString();
      payload.hoursWorked = Number(payload.hoursWorked);
      if (editingUpdate) {
        await updateUpdate(editingUpdate._id, payload);
      } else {
        await createUpdate(payload);
      }
      setModalOpen(false);
      const params = { search, limit: 30 };
      if (filterStatus) params.status = filterStatus;
      if (filterTeam) params.team = filterTeam;
      fetchUpdates(params);
    } catch (err) { /* टोस्ट */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteUpdate(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchUpdates({ search, limit: 30 });
    } catch (err) { /* टोस्ट */ }
  };

  const handlePageChange = () => {}; // सध्या फक्त पहिला पेज

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (row) => <span className="text-xs whitespace-nowrap">{formatDate(row.date)}</span>
    },
    {
      key: 'intern',
      label: 'Intern',
      render: (row) => (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate(`/interns/${row.intern?._id}`)}>
          {row.intern?.photo
            ? <img src={row.intern.photo} alt="" className="w-7 h-7 rounded-full object-cover" />
            : <div className="w-7 h-7 rounded-full bg-dark-800 flex items-center justify-center text-[10px] font-bold text-accent">{getInitials(row.intern?.fullName)}</div>
          }
          <span className="text-xs text-white">{row.intern?.fullName || '-'}</span>
        </div>
      )
    },
    {
      key: 'team',
      label: 'Team',
      render: (row) => row.team ? (
        <span className="inline-flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: row.team.color }} />
          {row.team.name}
        </span>
      ) : <span className="text-xs text-dark-500">-</span>
    },
    {
      key: 'project',
      label: 'Project',
      render: (row) => <span className="text-xs">{row.project?.name || '-'}</span>
    },
    {
      key: 'task',
      label: 'Task',
      render: (row) => (
        <div>
          <p className="text-xs text-dark-200">{row.task || row.module || '-'}</p>
          <p className="text-[10px] text-dark-500">{truncateText(row.description, 40)}</p>
        </div>
      )
    },
    {
      key: 'hoursWorked',
      label: 'Hours',
      render: (row) => <span className="text-xs">{row.hoursWorked || 0}h</span>
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={getStatusBadge(row.status)}>{row.status}</span>
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => <span className={getPriorityBadge(row.priority)}>{row.priority}</span>
    },
    {
      key: 'actions',
      label: '',
      width: '90px',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => openEdit(row)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setDeleteConfirm(row)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily Updates</h1>
          <p className="text-sm text-dark-400 mt-1">Track daily work progress</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search updates..." />
          <button onClick={() => setShowFilters(!showFilters)} className={`btn-ghost text-sm ${showFilters ? 'bg-dark-800 text-white' : ''}`}>
            <Filter className="w-4 h-4" />
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Update
          </button>
        </div>
      </div>

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select-dark">
                <option value="">All</option>
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
              <select value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} className="select-dark">
                <option value="">All Teams</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">From Date</label>
              <input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">To Date</label>
              <input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="input-dark" />
            </div>
            <div className="flex items-end">
              <button onClick={() => { setFilterStatus(''); setFilterTeam(''); setFilterDateFrom(''); setFilterDateTo(''); }} className="btn-ghost text-sm">Clear</button>
            </div>
          </div>
        </motion.div>
      )}

      <DataTable
        columns={columns}
        data={updates}
        loading={updatesLoading}
        emptyMessage="कोणतेही अपडेट्स सापडले नाहीत"
      />

      {/* अपडेट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingUpdate ? 'Edit Update' : 'Add Daily Update'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Date *</label>
              <input {...register('date', { required: 'तारीख आवश्यक' })} type="date" className={`input-dark ${errors.date ? 'input-error' : ''}`} />
              {errors.date && <p className="error-text">{errors.date.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
              <select {...register('team')} className="select-dark">
                <option value="">Select</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Intern *</label>
              <select {...register('intern', { required: 'इंटर्न निवडा' })} className={`select-dark ${errors.intern ? 'input-error' : ''}`}>
                <option value="">Select Intern</option>
                {filteredInterns.map(i => <option key={i._id} value={i._id}>{i.fullName} ({i.team?.name || 'No Team'})</option>)}
              </select>
              {errors.intern && <p className="error-text">{errors.intern.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project</label>
              <select {...register('project')} className="select-dark">
                <option value="">None</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Module</label>
              <input {...register('module')} className="input-dark" placeholder="Module name" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Task</label>
              <input {...register('task')} className="input-dark" placeholder="Task name" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="What did you work on..." />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Hours Worked</label>
              <input {...register('hoursWorked', { valueAsNumber: true })} type="number" min="0" max="24" step="0.5" className="input-dark" defaultValue={0} />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...register('status')} className="select-dark">
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Priority</label>
              <select {...register('priority')} className="select-dark">
                {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Remarks</label>
            <textarea {...register('remarks')} className="input-dark h-16 resize-none" placeholder="Remarks..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingUpdate ? 'Update' : 'Add Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* डिलीट मोडल */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Update" size="sm">
        <p className="text-sm text-dark-300 mb-5">हा अपडेट खात्रीने हटवायचा आहे का?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useUpdates } from '../hooks/useUpdates';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import SearchBar from '../components/common/SearchBar';
import { getStatusBadge, getPriorityBadge, getInitials, formatDate, truncateText } from '../utils/helpers';
import { TASK_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Filter } from 'lucide-react';
import api from '../api/axios';

export default function DailyUpdates() {
  const { updates, updatesLoading, fetchUpdates } = useApp();
  const { loading, createUpdate, updateUpdate, deleteUpdate } = useUpdates();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [teams, setTeams] = useState([]);
  const [interns, setInterns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams')
      .then(r => setTeams(r.data?.data || r.data || []))
      .catch(() => setTeams([]));
    api.get('/interns', { params: { limit: 200 } })
      .then(r => setInterns(r.data?.data || r.data || []))
      .catch(() => setInterns([]));
    api.get('/projects', { params: { limit: 100 } })
      .then(r => setProjects(r.data?.data || r.data || []))
      .catch(() => setProjects([]));
  }, []);

  useEffect(() => {
    const params = { search, limit: 30 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    if (filterDateFrom) params.dateFrom = filterDateFrom;
    if (filterDateTo) params.dateTo = filterDateTo;
    fetchUpdates(params);
  }, [search, filterStatus, filterTeam, filterDateFrom, filterDateTo, fetchUpdates]);

  const selectedTeam = watch('team');
  const filteredInterns = selectedTeam
    ? interns.filter(i => i.team?._id === selectedTeam)
    : interns;

  const openCreate = () => {
    setEditingUpdate(null);
    reset({
      date: new Date().toISOString().split('T')[0],
      intern: '', team: '', project: '', module: '', task: '',
      description: '', hoursWorked: 0, status: 'in-progress', priority: 'medium', remarks: ''
    });
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditingUpdate(u);
    reset({
      date: new Date(u.date).toISOString().split('T')[0],
      intern: u.intern?._id || '',
      team: u.team?._id || '',
      project: u.project?._id || '',
      module: u.module || '', task: u.task || '',
      description: u.description || '',
      hoursWorked: u.hoursWorked || 0,
      status: u.status || 'in-progress',
      priority: u.priority || 'medium',
      remarks: u.remarks || ''
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      payload.date = new Date(payload.date).toISOString();
      payload.hoursWorked = Number(payload.hoursWorked);
      if (editingUpdate) {
        await updateUpdate(editingUpdate._id, payload);
      } else {
        await createUpdate(payload);
      }
      setModalOpen(false);
      const params = { search, limit: 30 };
      if (filterStatus) params.status = filterStatus;
      if (filterTeam) params.team = filterTeam;
      fetchUpdates(params);
    } catch (err) { /* टोस्ट */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteUpdate(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchUpdates({ search, limit: 30 });
    } catch (err) { /* टोस्ट */ }
  };

  const handlePageChange = () => {}; // सध्या फक्त पहिला पेज

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (row) => <span className="text-xs whitespace-nowrap">{formatDate(row.date)}</span>
    },
    {
      key: 'intern',
      label: 'Intern',
      render: (row) => (
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate(`/interns/${row.intern?._id}`)}>
          {row.intern?.photo
            ? <img src={row.intern.photo} alt="" className="w-7 h-7 rounded-full object-cover" />
            : <div className="w-7 h-7 rounded-full bg-dark-800 flex items-center justify-center text-[10px] font-bold text-accent">{getInitials(row.intern?.fullName)}</div>
          }
          <span className="text-xs text-white">{row.intern?.fullName || '-'}</span>
        </div>
      )
    },
    {
      key: 'team',
      label: 'Team',
      render: (row) => row.team ? (
        <span className="inline-flex items-center gap-1.5 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: row.team.color }} />
          {row.team.name}
        </span>
      ) : <span className="text-xs text-dark-500">-</span>
    },
    {
      key: 'project',
      label: 'Project',
      render: (row) => <span className="text-xs">{row.project?.name || '-'}</span>
    },
    {
      key: 'task',
      label: 'Task',
      render: (row) => (
        <div>
          <p className="text-xs text-dark-200">{row.task || row.module || '-'}</p>
          <p className="text-[10px] text-dark-500">{truncateText(row.description, 40)}</p>
        </div>
      )
    },
    {
      key: 'hoursWorked',
      label: 'Hours',
      render: (row) => <span className="text-xs">{row.hoursWorked || 0}h</span>
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={getStatusBadge(row.status)}>{row.status}</span>
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => <span className={getPriorityBadge(row.priority)}>{row.priority}</span>
    },
    {
      key: 'actions',
      label: '',
      width: '90px',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => openEdit(row)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setDeleteConfirm(row)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily Updates</h1>
          <p className="text-sm text-dark-400 mt-1">Track daily work progress</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search updates..." />
          <button onClick={() => setShowFilters(!showFilters)} className={`btn-ghost text-sm ${showFilters ? 'bg-dark-800 text-white' : ''}`}>
            <Filter className="w-4 h-4" />
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Update
          </button>
        </div>
      </div>

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select-dark">
                <option value="">All</option>
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
              <select value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} className="select-dark">
                <option value="">All Teams</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">From Date</label>
              <input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">To Date</label>
              <input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="input-dark" />
            </div>
            <div className="flex items-end">
              <button onClick={() => { setFilterStatus(''); setFilterTeam(''); setFilterDateFrom(''); setFilterDateTo(''); }} className="btn-ghost text-sm">Clear</button>
            </div>
          </div>
        </motion.div>
      )}

      <DataTable
        columns={columns}
        data={updates}
        loading={updatesLoading}
        emptyMessage="कोणतेही अपडेट्स सापडले नाहीत"
      />

      {/* अपडेट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingUpdate ? 'Edit Update' : 'Add Daily Update'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Date *</label>
              <input {...register('date', { required: 'तारीख आवश्यक' })} type="date" className={`input-dark ${errors.date ? 'input-error' : ''}`} />
              {errors.date && <p className="error-text">{errors.date.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
              <select {...register('team')} className="select-dark">
                <option value="">Select</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Intern *</label>
              <select {...register('intern', { required: 'इंटर्न निवडा' })} className={`select-dark ${errors.intern ? 'input-error' : ''}`}>
                <option value="">Select Intern</option>
                {filteredInterns.map(i => <option key={i._id} value={i._id}>{i.fullName} ({i.team?.name || 'No Team'})</option>)}
              </select>
              {errors.intern && <p className="error-text">{errors.intern.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project</label>
              <select {...register('project')} className="select-dark">
                <option value="">None</option>
                {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Module</label>
              <input {...register('module')} className="input-dark" placeholder="Module name" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Task</label>
              <input {...register('task')} className="input-dark" placeholder="Task name" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="What did you work on..." />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Hours Worked</label>
              <input {...register('hoursWorked', { valueAsNumber: true })} type="number" min="0" max="24" step="0.5" className="input-dark" defaultValue={0} />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...register('status')} className="select-dark">
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Priority</label>
              <select {...register('priority')} className="select-dark">
                {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Remarks</label>
            <textarea {...register('remarks')} className="input-dark h-16 resize-none" placeholder="Remarks..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingUpdate ? 'Update' : 'Add Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* डिलीट मोडल */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Update" size="sm">
        <p className="text-sm text-dark-300 mb-5">हा अपडेट खात्रीने हटवायचा आहे का?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}