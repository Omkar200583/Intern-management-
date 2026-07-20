<<<<<<< HEAD
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeams } from '../hooks/useTeams';
import { useInterns } from '../hooks/useInterns';
import { useUpdates } from '../hooks/useUpdates';
import { useProjects } from '../hooks/useProjects';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getStatusBadge, getInitials, formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import { TASK_STATUS } from '../utils/constants';
import {
  Users, FolderKanban, CheckCircle2, Clock, ArrowLeft, Pencil,
  Trash2, Plus, FileBarChart, Zap, MessageSquarePlus, Link2, FileText,
  Download, GitBranch
} from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function TeamDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading: teamLoading, getTeamDetails, deleteTeam } = useTeams();
  const { loading: internLoading, createIntern } = useInterns();
  const { loading: updateLoading, fetchTeamUpdates, createUpdate } = useUpdates();
  const { loading: projectLoading, updateProject } = useProjects();

  const [teamData, setTeamData] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');
  const [updatesLoading, setUpdatesLoading] = useState(false);

  const [addInternModal, setAddInternModal] = useState(false);
  const [addUpdateModal, setAddUpdateModal] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [repoModal, setRepoModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const internForm = useForm();
  const updateForm = useForm();
  const repoForm = useForm();

  const loadTeam = useCallback(async () => {
    try {
      const res = await getTeamDetails(id);
      setTeamData(res);
    } catch (err) {
      console.error('Error loading team:', err);
      navigate('/teams');
    }
  }, [id, getTeamDetails, navigate]);

  const loadUpdates = useCallback(async () => {
    try {
      setUpdatesLoading(true);
      const params = projectFilter ? { project: projectFilter } : {};
      const res = await fetchTeamUpdates(id, params);
      
      // Handle different response structures
      if (Array.isArray(res)) {
        setUpdates(res);
      } else if (res?.data && Array.isArray(res.data)) {
        setUpdates(res.data);
      } else if (res?.updates && Array.isArray(res.updates)) {
        setUpdates(res.updates);
      } else {
        setUpdates([]);
      }
    } catch (err) {
      console.error('Error loading updates:', err);
      setUpdates([]);
      toast.error('Failed to load meeting updates');
    } finally {
      setUpdatesLoading(false);
    }
  }, [id, projectFilter, fetchTeamUpdates]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  useEffect(() => {
    loadUpdates();
  }, [loadUpdates]);

  const handleDelete = async () => {
    try {
      await deleteTeam(id);
      toast.success('Team deleted successfully');
      navigate('/teams');
    } catch (err) {
      console.error('Error deleting team:', err);
      toast.error('Failed to delete team');
    }
  };

  const handleAddIntern = async (data) => {
    try {
      await createIntern({ ...data, team: id });
      setAddInternModal(false);
      internForm.reset();
      loadTeam();
      toast.success('Intern added successfully');
    } catch (err) {
      console.error('Error adding intern:', err);
      toast.error('Failed to add intern');
    }
  };

  const openAddUpdate = (intern) => {
    setSelectedIntern(intern);
    updateForm.reset({
      project: '', date: new Date().toISOString().split('T')[0],
      description: '', status: 'in-progress', hoursWorked: 0
    });
    setAddUpdateModal(true);
  };

  const handleAddUpdate = async (data) => {
    try {
      await createUpdate({
        date: data.date,
        intern: selectedIntern._id,
        team: id,
        project: data.project || null,
        description: data.description,
        status: data.status,
        hoursWorked: Number(data.hoursWorked) || 0
      });
      setAddUpdateModal(false);
      setSelectedIntern(null);
      loadUpdates();
      loadTeam();
      toast.success('Update added successfully');
    } catch (err) {
      console.error('Error adding update:', err);
      toast.error('Failed to add update');
    }
  };

  const openRepoModal = (project) => {
    setSelectedProject(project);
    repoForm.reset({ repoLink: project.repoLink || '' });
    setRepoModal(true);
  };

  const handleAddRepo = async (data) => {
    try {
      const payload = { repoLink: data.repoLink || '' };
      if (data.repoFile && data.repoFile[0]) payload.repoFile = data.repoFile[0];
      await updateProject(selectedProject._id, payload);
      setRepoModal(false);
      setSelectedProject(null);
      loadTeam();
      toast.success('Repository updated successfully');
    } catch (err) {
      console.error('Error updating repo:', err);
      toast.error('Failed to update repository');
    }
  };

  const handleGenerateReport = async () => {
    try {
      toast.loading('रिपोर्ट तयार होत आहे...', { id: 'report' });
      const res = await api.get(`/reports/export/excel?type=team&teamId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${teamData?.name || 'team'}-report.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('रिपोर्ट डाउनलोड झाली', { id: 'report' });
    } catch (err) {
      console.error('Error generating report:', err);
      toast.error('रिपोर्ट तयार करताना त्रुटी', { id: 'report' });
    }
  };

  if (teamLoading || !teamData) return <LoadingSpinner size="lg" />;

  const totalTasks = (teamData.completedTasks || 0) + (teamData.pendingTasks || 0);
  const progress = totalTasks > 0 ? Math.round((teamData.completedTasks / totalTasks) * 100) : 0;

  const updatesByDate = updates.reduce((acc, u) => {
    const key = formatDate(u.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(u);
    return acc;
  }, {});

  // Sort dates in descending order (newest first)
  const sortedDates = Object.keys(updatesByDate).sort((a, b) => {
    const dateA = new Date(updatesByDate[a][0].date);
    const dateB = new Date(updatesByDate[b][0].date);
    return dateB - dateA;
  });

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/teams')} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Teams
      </button>

      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${teamData.color}20` }}>
              <div className="w-5 h-5 rounded-full" style={{ backgroundColor: teamData.color }} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{teamData.name}</h1>
              <p className="text-sm text-dark-400 mt-0.5">{teamData.description || 'No description'}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-dark-500 flex items-center gap-2">
                  Lead: {teamData.teamLead?.name || '-'}
                  {teamData.teamLead?.email && <span className="text-dark-600">· {teamData.teamLead.email}</span>}
                  {teamData.teamLead?.phone && <span className="text-dark-600">· {teamData.teamLead.phone}</span>}
                </span>
                <span className={teamData.status === 'active' ? 'badge-active' : 'badge-inactive'}>{teamData.status}</span>
                <span className="text-xs text-dark-500">Created: {formatDate(teamData.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setAddInternModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Intern
            </button>
            <button onClick={handleGenerateReport} className="btn-secondary flex items-center gap-2 text-sm">
              <FileBarChart className="w-4 h-4" /> Report
            </button>
            <button onClick={() => setDeleteConfirm(true)} className="btn-ghost text-sm text-red-400 hover:text-red-300">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 text-center">
          <Users className="w-5 h-5 text-accent mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.totalInterns}</p>
          <p className="text-xs text-dark-500">Total Interns</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-4 text-center">
          <Zap className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.activeInterns}</p>
          <p className="text-xs text-dark-500">Active Interns</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4 text-center">
          <FolderKanban className="w-5 h-5 text-amber-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.projects?.length || 0}</p>
          <p className="text-xs text-dark-500">Projects</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-4 text-center">
          <CheckCircle2 className="w-5 h-5 text-green-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.completedTasks}</p>
          <p className="text-xs text-dark-500">Completed</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4 text-center">
          <Clock className="w-5 h-5 text-red-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.pendingTasks}</p>
          <p className="text-xs text-dark-500">Pending</p>
        </motion.div>
      </div>

      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Team Progress</h3>
        <ProgressBar value={progress} color={progress >= 75 ? 'green' : progress >= 40 ? 'amber' : 'red'} size="lg" />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Team Members ({teamData.interns?.length || 0})</h3>
          {teamData.teamLead?.name && (
            <span className="text-xs text-dark-500">
              Team Leader: <span className="text-dark-300 font-medium">{teamData.teamLead.name}</span>
            </span>
          )}
        </div>
        {(!teamData.interns || teamData.interns.length === 0) ? (
          <div className="p-8 text-center">
            <p className="text-sm text-dark-400">या टीममध्ये कोणतेही इंटर्न्स नाहीत</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-800/50">
            {teamData.interns.map(intern => (
              <div key={intern._id} className="flex items-center justify-between px-5 py-3 hover:bg-dark-800/30 transition-colors">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/interns/${intern._id}`)}>
                  {intern.photo
                    ? <img src={intern.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
                    : <div className="w-9 h-9 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent">{getInitials(intern.fullName)}</div>
                  }
                  <div>
                    <p className="text-sm text-white font-medium">{intern.fullName}</p>
                    <p className="text-xs text-dark-500">{intern.designation || 'Intern'}</p>
                  </div>
                  <span className={getStatusBadge(intern.status)}>{intern.status}</span>
                </div>
                <button onClick={() => openAddUpdate(intern)} className="btn-secondary flex items-center gap-1.5 text-xs">
                  <MessageSquarePlus className="w-3.5 h-3.5" /> Update
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {teamData.projects && teamData.projects.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-800/50">
            <h3 className="text-sm font-semibold text-white">Projects ({teamData.projects.length})</h3>
          </div>
          <div className="divide-y divide-dark-800/50">
            {teamData.projects.map(project => (
              <div key={project._id} className="flex items-center justify-between px-5 py-3 flex-wrap gap-2">
                <div>
                  <p className="text-sm text-white font-medium">{project.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={getStatusBadge(project.status)}>{project.status}</span>
                    {project.repoLink && (
                      <a href={project.repoLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-accent hover:underline">
                        <GitBranch className="w-3 h-3" /> Repo Link
                      </a>
                    )}
                    {project.repoFile && (
                      <a href={project.repoFile} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-accent hover:underline">
                        <Download className="w-3 h-3" /> {project.repoFileName || 'File'}
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => openRepoModal(project)} className="btn-ghost text-xs flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" /> {project.repoLink || project.repoFile ? 'Edit Repo' : 'Add Repo'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-white">Meeting Updates History</h3>
          {teamData.projects && teamData.projects.length > 0 && (
            <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="select-dark text-xs w-auto">
              <option value="">All Projects</option>
              {teamData.projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          )}
        </div>
        {updatesLoading ? (
          <div className="p-8 text-center"><LoadingSpinner size="sm" /></div>
        ) : updates.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-dark-400">अजून कोणतेही मिटिंग अपडेट्स नाहीत</p>
          </div>
        ) : (
          <div className="p-5 space-y-6">
            {sortedDates.map((date) => (
              <div key={date}>
                <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-3">{date}</p>
                <div className="space-y-3">
                  {updatesByDate[date].map(u => (
                    <div key={u._id} className="flex items-start gap-3 p-3 rounded-lg bg-dark-900/50">
                      {u.intern?.photo
                        ? <img src={u.intern.photo} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                        : <div className="w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent flex-shrink-0">{getInitials(u.intern?.fullName)}</div>
                      }
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-sm text-white font-medium">{u.intern?.fullName}</span>
                          {u.project?.name && <span className="text-xs text-dark-500">→ {u.project.name}</span>}
                          <span className={getStatusBadge(u.status)}>{u.status}</span>
                          {u.hoursWorked > 0 && <span className="text-xs text-dark-500">{u.hoursWorked}h</span>}
                        </div>
                        <p className="text-sm text-dark-300">{u.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={addInternModal} onClose={() => setAddInternModal(false)} title="Add Intern to Team" size="lg">
        <form onSubmit={internForm.handleSubmit(handleAddIntern)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Full Name *</label>
              <input {...internForm.register('fullName', { required: 'नाव आवश्यक' })} className={`input-dark ${internForm.formState.errors.fullName ? 'input-error' : ''}`} />
              {internForm.formState.errors.fullName && <p className="error-text">{internForm.formState.errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email *</label>
              <input {...internForm.register('email', { required: 'ईमेल आवश्यक' })} type="email" className={`input-dark ${internForm.formState.errors.email ? 'input-error' : ''}`} />
              {internForm.formState.errors.email && <p className="error-text">{internForm.formState.errors.email.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Phone</label>
              <input {...internForm.register('phone')} className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">College</label>
              <input {...internForm.register('college')} className="input-dark" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Designation</label>
              <input {...internForm.register('designation')} className="input-dark" defaultValue="Intern" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...internForm.register('status')} className="select-dark">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setAddInternModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={internLoading} className="btn-primary">{internLoading ? 'Adding...' : 'Add Intern'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={addUpdateModal} onClose={() => setAddUpdateModal(false)} title={`Add Update — ${selectedIntern?.fullName || ''}`} size="lg">
        <form onSubmit={updateForm.handleSubmit(handleAddUpdate)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Date *</label>
              <input {...updateForm.register('date', { required: true })} type="date" className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project</label>
              <select {...updateForm.register('project')} className="select-dark">
                <option value="">None</option>
                {teamData.projects?.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Update / Notes *</label>
            <textarea {...updateForm.register('description', { required: 'माहिती आवश्यक' })} className="input-dark h-24 resize-none" placeholder="आज मिटिंगमध्ये काय काम झालं ते लिहा..." />
            {updateForm.formState.errors.description && <p className="error-text">{updateForm.formState.errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...updateForm.register('status')} className="select-dark">
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Hours Worked</label>
              <input {...updateForm.register('hoursWorked')} type="number" min="0" max="24" step="0.5" className="input-dark" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setAddUpdateModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={updateLoading} className="btn-primary">{updateLoading ? 'Saving...' : 'Save Update'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={repoModal} onClose={() => setRepoModal(false)} title={`Repo — ${selectedProject?.name || ''}`} size="md">
        <form onSubmit={repoForm.handleSubmit(handleAddRepo)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block flex items-center gap-1.5"><Link2 className="w-3.5 h-3.5" /> Repo Link (GitHub इ.)</label>
            <input {...repoForm.register('repoLink')} className="input-dark" placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Repo File (ZIP/PDF/DOC/PPT)</label>
            <input {...repoForm.register('repoFile')} type="file" accept=".zip,.rar,.7z,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" className="input-dark" />
            {(selectedProject?.repoFile) && (
              <p className="text-xs text-dark-500 mt-1">सध्याची फाईल: {selectedProject.repoFileName}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setRepoModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={projectLoading} className="btn-primary">{projectLoading ? 'Saving...' : 'Save Repo'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Team" size="sm">
        <p className="text-sm text-dark-300 mb-5">ही टीम खात्रीने हटवायची आहे का?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
=======
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeams } from '../hooks/useTeams';
import { useInterns } from '../hooks/useInterns';
import { useUpdates } from '../hooks/useUpdates';
import { useProjects } from '../hooks/useProjects';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getStatusBadge, getInitials, formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import { TASK_STATUS } from '../utils/constants';
import {
  Users, FolderKanban, CheckCircle2, Clock, ArrowLeft, Pencil,
  Trash2, Plus, FileBarChart, Zap, MessageSquarePlus, Link2, FileText,
  Download, GitBranch
} from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function TeamDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading: teamLoading, getTeamDetails, deleteTeam } = useTeams();
  const { loading: internLoading, createIntern } = useInterns();
  const { loading: updateLoading, fetchTeamUpdates, createUpdate } = useUpdates();
  const { loading: projectLoading, updateProject } = useProjects();

  const [teamData, setTeamData] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');
  const [updatesLoading, setUpdatesLoading] = useState(false);

  const [addInternModal, setAddInternModal] = useState(false);
  const [addUpdateModal, setAddUpdateModal] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [repoModal, setRepoModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const internForm = useForm();
  const updateForm = useForm();
  const repoForm = useForm();

  const loadTeam = useCallback(async () => {
    try {
      const res = await getTeamDetails(id);
      setTeamData(res);
    } catch (err) {
      console.error('Error loading team:', err);
      navigate('/teams');
    }
  }, [id, getTeamDetails, navigate]);

  const loadUpdates = useCallback(async () => {
    try {
      setUpdatesLoading(true);
      const params = projectFilter ? { project: projectFilter } : {};
      const res = await fetchTeamUpdates(id, params);
      
      // Handle different response structures
      if (Array.isArray(res)) {
        setUpdates(res);
      } else if (res?.data && Array.isArray(res.data)) {
        setUpdates(res.data);
      } else if (res?.updates && Array.isArray(res.updates)) {
        setUpdates(res.updates);
      } else {
        setUpdates([]);
      }
    } catch (err) {
      console.error('Error loading updates:', err);
      setUpdates([]);
      toast.error('Failed to load meeting updates');
    } finally {
      setUpdatesLoading(false);
    }
  }, [id, projectFilter, fetchTeamUpdates]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  useEffect(() => {
    loadUpdates();
  }, [loadUpdates]);

  const handleDelete = async () => {
    try {
      await deleteTeam(id);
      toast.success('Team deleted successfully');
      navigate('/teams');
    } catch (err) {
      console.error('Error deleting team:', err);
      toast.error('Failed to delete team');
    }
  };

  const handleAddIntern = async (data) => {
    try {
      await createIntern({ ...data, team: id });
      setAddInternModal(false);
      internForm.reset();
      loadTeam();
      toast.success('Intern added successfully');
    } catch (err) {
      console.error('Error adding intern:', err);
      toast.error('Failed to add intern');
    }
  };

  const openAddUpdate = (intern) => {
    setSelectedIntern(intern);
    updateForm.reset({
      project: '', date: new Date().toISOString().split('T')[0],
      description: '', status: 'in-progress', hoursWorked: 0
    });
    setAddUpdateModal(true);
  };

  const handleAddUpdate = async (data) => {
    try {
      await createUpdate({
        date: data.date,
        intern: selectedIntern._id,
        team: id,
        project: data.project || null,
        description: data.description,
        status: data.status,
        hoursWorked: Number(data.hoursWorked) || 0
      });
      setAddUpdateModal(false);
      setSelectedIntern(null);
      loadUpdates();
      loadTeam();
      toast.success('Update added successfully');
    } catch (err) {
      console.error('Error adding update:', err);
      toast.error('Failed to add update');
    }
  };

  const openRepoModal = (project) => {
    setSelectedProject(project);
    repoForm.reset({ repoLink: project.repoLink || '' });
    setRepoModal(true);
  };

  const handleAddRepo = async (data) => {
    try {
      const payload = { repoLink: data.repoLink || '' };
      if (data.repoFile && data.repoFile[0]) payload.repoFile = data.repoFile[0];
      await updateProject(selectedProject._id, payload);
      setRepoModal(false);
      setSelectedProject(null);
      loadTeam();
      toast.success('Repository updated successfully');
    } catch (err) {
      console.error('Error updating repo:', err);
      toast.error('Failed to update repository');
    }
  };

  const handleGenerateReport = async () => {
    try {
      toast.loading('रिपोर्ट तयार होत आहे...', { id: 'report' });
      const res = await api.get(`/reports/export/excel?type=team&teamId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${teamData?.name || 'team'}-report.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('रिपोर्ट डाउनलोड झाली', { id: 'report' });
    } catch (err) {
      console.error('Error generating report:', err);
      toast.error('रिपोर्ट तयार करताना त्रुटी', { id: 'report' });
    }
  };

  if (teamLoading || !teamData) return <LoadingSpinner size="lg" />;

  const totalTasks = (teamData.completedTasks || 0) + (teamData.pendingTasks || 0);
  const progress = totalTasks > 0 ? Math.round((teamData.completedTasks / totalTasks) * 100) : 0;

  const updatesByDate = updates.reduce((acc, u) => {
    const key = formatDate(u.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(u);
    return acc;
  }, {});

  // Sort dates in descending order (newest first)
  const sortedDates = Object.keys(updatesByDate).sort((a, b) => {
    const dateA = new Date(updatesByDate[a][0].date);
    const dateB = new Date(updatesByDate[b][0].date);
    return dateB - dateA;
  });

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/teams')} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Teams
      </button>

      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${teamData.color}20` }}>
              <div className="w-5 h-5 rounded-full" style={{ backgroundColor: teamData.color }} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{teamData.name}</h1>
              <p className="text-sm text-dark-400 mt-0.5">{teamData.description || 'No description'}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-dark-500 flex items-center gap-2">
                  Lead: {teamData.teamLead?.name || '-'}
                  {teamData.teamLead?.email && <span className="text-dark-600">· {teamData.teamLead.email}</span>}
                  {teamData.teamLead?.phone && <span className="text-dark-600">· {teamData.teamLead.phone}</span>}
                </span>
                <span className={teamData.status === 'active' ? 'badge-active' : 'badge-inactive'}>{teamData.status}</span>
                <span className="text-xs text-dark-500">Created: {formatDate(teamData.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setAddInternModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Intern
            </button>
            <button onClick={handleGenerateReport} className="btn-secondary flex items-center gap-2 text-sm">
              <FileBarChart className="w-4 h-4" /> Report
            </button>
            <button onClick={() => setDeleteConfirm(true)} className="btn-ghost text-sm text-red-400 hover:text-red-300">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 text-center">
          <Users className="w-5 h-5 text-accent mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.totalInterns}</p>
          <p className="text-xs text-dark-500">Total Interns</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-4 text-center">
          <Zap className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.activeInterns}</p>
          <p className="text-xs text-dark-500">Active Interns</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4 text-center">
          <FolderKanban className="w-5 h-5 text-amber-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.projects?.length || 0}</p>
          <p className="text-xs text-dark-500">Projects</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-4 text-center">
          <CheckCircle2 className="w-5 h-5 text-green-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.completedTasks}</p>
          <p className="text-xs text-dark-500">Completed</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4 text-center">
          <Clock className="w-5 h-5 text-red-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{teamData.pendingTasks}</p>
          <p className="text-xs text-dark-500">Pending</p>
        </motion.div>
      </div>

      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Team Progress</h3>
        <ProgressBar value={progress} color={progress >= 75 ? 'green' : progress >= 40 ? 'amber' : 'red'} size="lg" />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Team Members ({teamData.interns?.length || 0})</h3>
          {teamData.teamLead?.name && (
            <span className="text-xs text-dark-500">
              Team Leader: <span className="text-dark-300 font-medium">{teamData.teamLead.name}</span>
            </span>
          )}
        </div>
        {(!teamData.interns || teamData.interns.length === 0) ? (
          <div className="p-8 text-center">
            <p className="text-sm text-dark-400">या टीममध्ये कोणतेही इंटर्न्स नाहीत</p>
          </div>
        ) : (
          <div className="divide-y divide-dark-800/50">
            {teamData.interns.map(intern => (
              <div key={intern._id} className="flex items-center justify-between px-5 py-3 hover:bg-dark-800/30 transition-colors">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/interns/${intern._id}`)}>
                  {intern.photo
                    ? <img src={intern.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
                    : <div className="w-9 h-9 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent">{getInitials(intern.fullName)}</div>
                  }
                  <div>
                    <p className="text-sm text-white font-medium">{intern.fullName}</p>
                    <p className="text-xs text-dark-500">{intern.designation || 'Intern'}</p>
                  </div>
                  <span className={getStatusBadge(intern.status)}>{intern.status}</span>
                </div>
                <button onClick={() => openAddUpdate(intern)} className="btn-secondary flex items-center gap-1.5 text-xs">
                  <MessageSquarePlus className="w-3.5 h-3.5" /> Update
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {teamData.projects && teamData.projects.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-800/50">
            <h3 className="text-sm font-semibold text-white">Projects ({teamData.projects.length})</h3>
          </div>
          <div className="divide-y divide-dark-800/50">
            {teamData.projects.map(project => (
              <div key={project._id} className="flex items-center justify-between px-5 py-3 flex-wrap gap-2">
                <div>
                  <p className="text-sm text-white font-medium">{project.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={getStatusBadge(project.status)}>{project.status}</span>
                    {project.repoLink && (
                      <a href={project.repoLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-accent hover:underline">
                        <GitBranch className="w-3 h-3" /> Repo Link
                      </a>
                    )}
                    {project.repoFile && (
                      <a href={project.repoFile} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-accent hover:underline">
                        <Download className="w-3 h-3" /> {project.repoFileName || 'File'}
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => openRepoModal(project)} className="btn-ghost text-xs flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" /> {project.repoLink || project.repoFile ? 'Edit Repo' : 'Add Repo'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-white">Meeting Updates History</h3>
          {teamData.projects && teamData.projects.length > 0 && (
            <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="select-dark text-xs w-auto">
              <option value="">All Projects</option>
              {teamData.projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          )}
        </div>
        {updatesLoading ? (
          <div className="p-8 text-center"><LoadingSpinner size="sm" /></div>
        ) : updates.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-dark-400">अजून कोणतेही मिटिंग अपडेट्स नाहीत</p>
          </div>
        ) : (
          <div className="p-5 space-y-6">
            {sortedDates.map((date) => (
              <div key={date}>
                <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-3">{date}</p>
                <div className="space-y-3">
                  {updatesByDate[date].map(u => (
                    <div key={u._id} className="flex items-start gap-3 p-3 rounded-lg bg-dark-900/50">
                      {u.intern?.photo
                        ? <img src={u.intern.photo} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                        : <div className="w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-accent flex-shrink-0">{getInitials(u.intern?.fullName)}</div>
                      }
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-sm text-white font-medium">{u.intern?.fullName}</span>
                          {u.project?.name && <span className="text-xs text-dark-500">→ {u.project.name}</span>}
                          <span className={getStatusBadge(u.status)}>{u.status}</span>
                          {u.hoursWorked > 0 && <span className="text-xs text-dark-500">{u.hoursWorked}h</span>}
                        </div>
                        <p className="text-sm text-dark-300">{u.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={addInternModal} onClose={() => setAddInternModal(false)} title="Add Intern to Team" size="lg">
        <form onSubmit={internForm.handleSubmit(handleAddIntern)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Full Name *</label>
              <input {...internForm.register('fullName', { required: 'नाव आवश्यक' })} className={`input-dark ${internForm.formState.errors.fullName ? 'input-error' : ''}`} />
              {internForm.formState.errors.fullName && <p className="error-text">{internForm.formState.errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email *</label>
              <input {...internForm.register('email', { required: 'ईमेल आवश्यक' })} type="email" className={`input-dark ${internForm.formState.errors.email ? 'input-error' : ''}`} />
              {internForm.formState.errors.email && <p className="error-text">{internForm.formState.errors.email.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Phone</label>
              <input {...internForm.register('phone')} className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">College</label>
              <input {...internForm.register('college')} className="input-dark" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Designation</label>
              <input {...internForm.register('designation')} className="input-dark" defaultValue="Intern" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...internForm.register('status')} className="select-dark">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setAddInternModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={internLoading} className="btn-primary">{internLoading ? 'Adding...' : 'Add Intern'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={addUpdateModal} onClose={() => setAddUpdateModal(false)} title={`Add Update — ${selectedIntern?.fullName || ''}`} size="lg">
        <form onSubmit={updateForm.handleSubmit(handleAddUpdate)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Date *</label>
              <input {...updateForm.register('date', { required: true })} type="date" className="input-dark" />
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Project</label>
              <select {...updateForm.register('project')} className="select-dark">
                <option value="">None</option>
                {teamData.projects?.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Update / Notes *</label>
            <textarea {...updateForm.register('description', { required: 'माहिती आवश्यक' })} className="input-dark h-24 resize-none" placeholder="आज मिटिंगमध्ये काय काम झालं ते लिहा..." />
            {updateForm.formState.errors.description && <p className="error-text">{updateForm.formState.errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
              <select {...updateForm.register('status')} className="select-dark">
                {TASK_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Hours Worked</label>
              <input {...updateForm.register('hoursWorked')} type="number" min="0" max="24" step="0.5" className="input-dark" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setAddUpdateModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={updateLoading} className="btn-primary">{updateLoading ? 'Saving...' : 'Save Update'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={repoModal} onClose={() => setRepoModal(false)} title={`Repo — ${selectedProject?.name || ''}`} size="md">
        <form onSubmit={repoForm.handleSubmit(handleAddRepo)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block flex items-center gap-1.5"><Link2 className="w-3.5 h-3.5" /> Repo Link (GitHub इ.)</label>
            <input {...repoForm.register('repoLink')} className="input-dark" placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Repo File (ZIP/PDF/DOC/PPT)</label>
            <input {...repoForm.register('repoFile')} type="file" accept=".zip,.rar,.7z,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" className="input-dark" />
            {(selectedProject?.repoFile) && (
              <p className="text-xs text-dark-500 mt-1">सध्याची फाईल: {selectedProject.repoFileName}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setRepoModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={projectLoading} className="btn-primary">{projectLoading ? 'Saving...' : 'Save Repo'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Team" size="sm">
        <p className="text-sm text-dark-300 mb-5">ही टीम खात्रीने हटवायची आहे का?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}