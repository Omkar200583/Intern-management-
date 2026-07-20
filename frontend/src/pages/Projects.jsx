<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useProjects } from '../hooks/useProjects';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getPriorityBadge, formatDate, getInitials, truncateText } from '../utils/helpers';
import { PROJECT_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Filter, Users, Calendar, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/common/EmptyState';

// Defensive unwrap: handles bare array, {data:[...]}, {data:{data:[...]}}, {teams:[...]}, etc.
function unwrapList(res, key) {
  const candidates = [res, res?.data, res?.data?.data, key && res?.[key], key && res?.data?.[key]];
  for (const c of candidates) if (Array.isArray(c)) return c;
  return [];
}

export default function Projects() {
  const { projects, projectsLoading, fetchProjects } = useApp();
  const { loading, createProject, updateProject, deleteProject } = useProjects();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [teams, setTeams] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewProject, setViewProject] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams')
      .then(r => {
        console.log('RAW /teams response:', r); // TEMP: check shape in console, remove once confirmed
        setTeams(unwrapList(r, 'teams'));
      })
      .catch(() => setTeams([]));
  }, []);

  useEffect(() => {
    const params = { search, limit: 50 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    fetchProjects(params);
  }, [search, filterStatus, filterTeam, fetchProjects]);

  const openCreate = () => {
    setEditingProject(null);
    reset({ name: '', client: '', description: '', team: '', deadline: '', priority: 'medium', status: 'planning', progress: 0 });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingProject(p);
    reset({
      name: p.name, client: p.client || '', description: p.description || '',
      team: p.team?._id || '',
      deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
      priority: p.priority || 'medium', status: p.status || 'planning', progress: p.progress || 0
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, progress: Number(data.progress) || 0 };
      if (payload.deadline) payload.deadline = new Date(payload.deadline).toISOString();
      if (editingProject) {
        await updateProject(editingProject._id, payload);
      } else {
        await createProject(payload);
      }
      setModalOpen(false);
      const params = { search, limit: 50 };
      if (filterStatus) params.status = filterStatus;
      if (filterTeam) params.team = filterTeam;
      fetchProjects(params);
    } catch (err) { /* टोस्ट */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteProject(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchProjects({ search, limit: 50 });
    } catch (err) { /* टोस्ट */ }
  };

  const getProgressColor = (val) => val >= 75 ? 'green' : val >= 40 ? 'amber' : 'red';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-sm text-dark-400 mt-1">{(projects || []).length} projects total</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." />
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>
      </div>

      {/* फिल्टर्स */}
      <div className="glass-card p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select-dark">
              <option value="">All</option>
              {PROJECT_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
            <select value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} className="select-dark">
              <option value="">All Teams</option>
              {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
          <div className="flex items-end col-span-2">
            <button onClick={() => { setFilterStatus(''); setFilterTeam(''); }} className="btn-ghost text-sm">Clear Filters</button>
          </div>
        </div>
      </div>

      {/* प्रोजेक्ट ग्रिड */}
      {(projects || []).length === 0 ? (
        <EmptyState message="कोणतेही प्रोजेक्ट्स सापडले नाहीत" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {projects.map((project, i) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
                  <p className="text-xs text-dark-500 mt-0.5">{project.client || 'No client'}</p>
                </div>
                <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                  <button onClick={() => setViewProject(project)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white text-xs">View</button>
                  <button onClick={() => openEdit(project)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleteConfirm(project)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-dark-400 mb-4 line-clamp-2">{project.description || 'No description'}</p>

              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {project.team && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: project.team.color }} />
                    {project.team.name}
                  </span>
                )}
                <span className={getStatusBadge(project.status)}>{project.status}</span>
                <span className={getPriorityBadge(project.priority)}>{project.priority}</span>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-dark-500">Progress</span>
                  <span className="text-dark-300">{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} color={getProgressColor(project.progress)} size="sm" showLabel={false} />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-dark-800/50">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-dark-500">
                    <Users className="w-3 h-3" /> {project.assignedInterns?.length || 0}
                  </span>
                  {project.deadline && (
                    <span className="flex items-center gap-1 text-xs text-dark-500">
                      <Calendar className="w-3 h-3" /> {formatDate(project.deadline)}
                    </span>
                  )}
                </div>
                {project.deadline && new Date(project.deadline) < new Date() && project.status !== 'completed' && (
                  <span className="flex items-center gap-1 text-xs text-red-400">
                    <AlertCircle className="w-3 h-3" /> Overdue
                  </span>
                )}
              </div>

              {/* असाइन्ड इंटर्न्स */}
              {project.assignedInterns && project.assignedInterns.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dark-800/50">
                  <div className="flex -space-x-2">
                    {project.assignedInterns.slice(0, 5).map(intern => (
                      <div key={intern._id} className="w-7 h-7 rounded-full border-2 border-dark-800 overflow-hidden" title={intern.fullName}>
                        {intern.photo
                          ? <img src={intern.photo} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-dark-700 flex items-center justify-center text-[9px] font-bold text-accent">{getInitials(intern.fullName)}</div>
                        }
                      </div>
                    ))}
                    {project.assignedInterns.length > 5 && (
                      <div className="w-7 h-7 rounded-full border-2 border-dark-800 bg-dark-700 flex items-center justify-center text-[9px] text-dark-400">
                        +{project.assignedInterns.length - 5}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* व्ह्यू मोडल */}
      <Modal isOpen={!!viewProject} onClose={() => setViewProject(null)} title={viewProject?.name || 'Project Details'} size="lg">
        {viewProject && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Client', viewProject.client],
                ['Status', viewProject.status],
                ['Priority', viewProject.priority],
                ['Deadline', formatDate(viewProject.deadline)],
                ['Team', viewProject.team?.name],
                ['Progress', `${viewProject.progress}%`]
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[10px] text-dark-500 uppercase tracking-wider">{label}</p>
                  <p className="text-sm text-dark-200 mt-0.5">{value || '-'}</p>
                </div>
              ))}
            </div>
            {viewProject.description && (
              <div>
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-1">Description</p>
                <p className="text-sm text-dark-300">{viewProject.description}</p>
              </div>
            )}
            <ProgressBar value={viewProject.progress} color={getProgressColor(viewProject.progress)} size="lg" />
            {viewProject.assignedInterns && viewProject.assignedInterns.length > 0 && (
              <div>
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-2">Assigned Interns ({viewProject.assignedInterns.length})</p>
                <div className="space-y-2">
                  {viewProject.assignedInterns.map(intern => (
                    <div key={intern._id} className="flex items-center gap-3 p-2 rounded-lg bg-dark-900/50">
                      {intern.photo
                        ? <img src={intern.photo} alt="" className="w-8 h-8 rounded-full object-cover" />
                        : <div className="w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent">{getInitials(intern.fullName)}</div>
                      }
                      <div>
                        <p className="text-sm text-white">{intern.fullName}</p>
                        <span className={getStatusBadge(intern.status)}>{intern.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* तयार/एडिट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingProject ? 'Edit Project' : 'Add New Project'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project Name *</label>
            <input {...register('name', { required: 'प्रोजेक्ट नाव आवश्यक' })} className={`input-dark ${errors.name ? 'input-error' : ''}`} placeholder="Project name" />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Client</label>
              <input {...register('client')} className="input-dark" placeholder="Client name" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team *</label>
              <select {...register('team', { required: 'टीम निवडा' })} className={`select-dark ${errors.team ? 'input-error' : ''}`}>
                <option value="">Select Team</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              {errors.team && <p className="error-text">{errors.team.message}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="Project description..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Deadline</label>
              <input {...register('deadline')} type="date" className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Priority</label>
              <select {...register('priority')} className="select-dark">
                {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...register('status')} className="select-dark">
                {PROJECT_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Progress (0-100)</label>
              <input {...register('progress', { valueAsNumber: true })} type="number" min="0" max="100" className="input-dark" defaultValue={0} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingProject ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* डिलीट मोडल */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Project" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          <span className="text-red-400 font-medium">{deleteConfirm?.name}</span> हा प्रोजेक्ट खात्रीने हटवायचा आहे का?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useProjects } from '../hooks/useProjects';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getPriorityBadge, formatDate, getInitials, truncateText } from '../utils/helpers';
import { PROJECT_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Filter, Users, Calendar, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/common/EmptyState';

// Defensive unwrap: handles bare array, {data:[...]}, {data:{data:[...]}}, {teams:[...]}, etc.
function unwrapList(res, key) {
  const candidates = [res, res?.data, res?.data?.data, key && res?.[key], key && res?.data?.[key]];
  for (const c of candidates) if (Array.isArray(c)) return c;
  return [];
}

export default function Projects() {
  const { projects, projectsLoading, fetchProjects } = useApp();
  const { loading, createProject, updateProject, deleteProject } = useProjects();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [teams, setTeams] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewProject, setViewProject] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams')
      .then(r => {
        console.log('RAW /teams response:', r); // TEMP: check shape in console, remove once confirmed
        setTeams(unwrapList(r, 'teams'));
      })
      .catch(() => setTeams([]));
  }, []);

  useEffect(() => {
    const params = { search, limit: 50 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    fetchProjects(params);
  }, [search, filterStatus, filterTeam, fetchProjects]);

  const openCreate = () => {
    setEditingProject(null);
    reset({ name: '', client: '', description: '', team: '', deadline: '', priority: 'medium', status: 'planning', progress: 0 });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingProject(p);
    reset({
      name: p.name, client: p.client || '', description: p.description || '',
      team: p.team?._id || '',
      deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
      priority: p.priority || 'medium', status: p.status || 'planning', progress: p.progress || 0
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, progress: Number(data.progress) || 0 };
      if (payload.deadline) payload.deadline = new Date(payload.deadline).toISOString();
      if (editingProject) {
        await updateProject(editingProject._id, payload);
      } else {
        await createProject(payload);
      }
      setModalOpen(false);
      const params = { search, limit: 50 };
      if (filterStatus) params.status = filterStatus;
      if (filterTeam) params.team = filterTeam;
      fetchProjects(params);
    } catch (err) { /* टोस्ट */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteProject(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchProjects({ search, limit: 50 });
    } catch (err) { /* टोस्ट */ }
  };

  const getProgressColor = (val) => val >= 75 ? 'green' : val >= 40 ? 'amber' : 'red';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-sm text-dark-400 mt-1">{(projects || []).length} projects total</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." />
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>
      </div>

      {/* फिल्टर्स */}
      <div className="glass-card p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select-dark">
              <option value="">All</option>
              {PROJECT_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team</label>
            <select value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} className="select-dark">
              <option value="">All Teams</option>
              {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
          <div className="flex items-end col-span-2">
            <button onClick={() => { setFilterStatus(''); setFilterTeam(''); }} className="btn-ghost text-sm">Clear Filters</button>
          </div>
        </div>
      </div>

      {/* प्रोजेक्ट ग्रिड */}
      {(projects || []).length === 0 ? (
        <EmptyState message="कोणतेही प्रोजेक्ट्स सापडले नाहीत" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {projects.map((project, i) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
                  <p className="text-xs text-dark-500 mt-0.5">{project.client || 'No client'}</p>
                </div>
                <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                  <button onClick={() => setViewProject(project)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white text-xs">View</button>
                  <button onClick={() => openEdit(project)} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleteConfirm(project)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-dark-400 mb-4 line-clamp-2">{project.description || 'No description'}</p>

              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {project.team && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: project.team.color }} />
                    {project.team.name}
                  </span>
                )}
                <span className={getStatusBadge(project.status)}>{project.status}</span>
                <span className={getPriorityBadge(project.priority)}>{project.priority}</span>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-dark-500">Progress</span>
                  <span className="text-dark-300">{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} color={getProgressColor(project.progress)} size="sm" showLabel={false} />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-dark-800/50">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-dark-500">
                    <Users className="w-3 h-3" /> {project.assignedInterns?.length || 0}
                  </span>
                  {project.deadline && (
                    <span className="flex items-center gap-1 text-xs text-dark-500">
                      <Calendar className="w-3 h-3" /> {formatDate(project.deadline)}
                    </span>
                  )}
                </div>
                {project.deadline && new Date(project.deadline) < new Date() && project.status !== 'completed' && (
                  <span className="flex items-center gap-1 text-xs text-red-400">
                    <AlertCircle className="w-3 h-3" /> Overdue
                  </span>
                )}
              </div>

              {/* असाइन्ड इंटर्न्स */}
              {project.assignedInterns && project.assignedInterns.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dark-800/50">
                  <div className="flex -space-x-2">
                    {project.assignedInterns.slice(0, 5).map(intern => (
                      <div key={intern._id} className="w-7 h-7 rounded-full border-2 border-dark-800 overflow-hidden" title={intern.fullName}>
                        {intern.photo
                          ? <img src={intern.photo} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-dark-700 flex items-center justify-center text-[9px] font-bold text-accent">{getInitials(intern.fullName)}</div>
                        }
                      </div>
                    ))}
                    {project.assignedInterns.length > 5 && (
                      <div className="w-7 h-7 rounded-full border-2 border-dark-800 bg-dark-700 flex items-center justify-center text-[9px] text-dark-400">
                        +{project.assignedInterns.length - 5}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* व्ह्यू मोडल */}
      <Modal isOpen={!!viewProject} onClose={() => setViewProject(null)} title={viewProject?.name || 'Project Details'} size="lg">
        {viewProject && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Client', viewProject.client],
                ['Status', viewProject.status],
                ['Priority', viewProject.priority],
                ['Deadline', formatDate(viewProject.deadline)],
                ['Team', viewProject.team?.name],
                ['Progress', `${viewProject.progress}%`]
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[10px] text-dark-500 uppercase tracking-wider">{label}</p>
                  <p className="text-sm text-dark-200 mt-0.5">{value || '-'}</p>
                </div>
              ))}
            </div>
            {viewProject.description && (
              <div>
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-1">Description</p>
                <p className="text-sm text-dark-300">{viewProject.description}</p>
              </div>
            )}
            <ProgressBar value={viewProject.progress} color={getProgressColor(viewProject.progress)} size="lg" />
            {viewProject.assignedInterns && viewProject.assignedInterns.length > 0 && (
              <div>
                <p className="text-[10px] text-dark-500 uppercase tracking-wider mb-2">Assigned Interns ({viewProject.assignedInterns.length})</p>
                <div className="space-y-2">
                  {viewProject.assignedInterns.map(intern => (
                    <div key={intern._id} className="flex items-center gap-3 p-2 rounded-lg bg-dark-900/50">
                      {intern.photo
                        ? <img src={intern.photo} alt="" className="w-8 h-8 rounded-full object-cover" />
                        : <div className="w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent">{getInitials(intern.fullName)}</div>
                      }
                      <div>
                        <p className="text-sm text-white">{intern.fullName}</p>
                        <span className={getStatusBadge(intern.status)}>{intern.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* तयार/एडिट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingProject ? 'Edit Project' : 'Add New Project'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project Name *</label>
            <input {...register('name', { required: 'प्रोजेक्ट नाव आवश्यक' })} className={`input-dark ${errors.name ? 'input-error' : ''}`} placeholder="Project name" />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Client</label>
              <input {...register('client')} className="input-dark" placeholder="Client name" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team *</label>
              <select {...register('team', { required: 'टीम निवडा' })} className={`select-dark ${errors.team ? 'input-error' : ''}`}>
                <option value="">Select Team</option>
                {teams.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              {errors.team && <p className="error-text">{errors.team.message}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="Project description..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Deadline</label>
              <input {...register('deadline')} type="date" className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Priority</label>
              <select {...register('priority')} className="select-dark">
                {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...register('status')} className="select-dark">
                {PROJECT_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Progress (0-100)</label>
              <input {...register('progress', { valueAsNumber: true })} type="number" min="0" max="100" className="input-dark" defaultValue={0} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingProject ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* डिलीट मोडल */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Project" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          <span className="text-red-400 font-medium">{deleteConfirm?.name}</span> हा प्रोजेक्ट खात्रीने हटवायचा आहे का?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}