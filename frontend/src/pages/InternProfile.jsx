<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInterns } from '../hooks/useInterns';
import { useUpdates } from '../hooks/useUpdates';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getPriorityBadge, getInitials, formatDate, truncateText } from '../utils/helpers';
import { TASK_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft, Mail, Phone, GraduationCap, Building2, Calendar,
  Code, FolderKanban, Layers, ClipboardList, Clock, CheckCircle2,
  AlertCircle, TrendingUp, Pencil, Trash2, Plus, User, FileText,
  Download, Briefcase, Zap
} from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Defensive unwrap for list endpoints (handles bare array, {data:[...]}, {data:{data:[...]}}, {key:[...]})
function unwrapList(res, key) {
  const candidates = [res, res?.data, res?.data?.data, key && res?.[key], key && res?.data?.[key]];
  for (const c of candidates) if (Array.isArray(c)) return c;
  return [];
}

// A project "belongs" to this intern if they're assigned to it OR have logged
// at least one update against it. Assignment alone is now enough to show up —
// previously a project only appeared once an update existed, so newly assigned
// interns with zero updates saw nothing.
function isInternOnProject(project, internId) {
  if (!project.assignedInterns) return false;
  return project.assignedInterns.some(a => (a?._id || a) === internId);
}

export default function InternProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading: internLoad, getInternProfile, deleteIntern } = useInterns();
  const { loading: updateLoad, createUpdate, updateUpdate, deleteUpdate } = useUpdates();
  
  // State variables
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateModal, setUpdateModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteInternConfirm, setDeleteInternConfirm] = useState(false);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [assignProjectModal, setAssignProjectModal] = useState(false);
  const [selectedProjectToAssign, setSelectedProjectToAssign] = useState('');
  const [assigning, setAssigning] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // ✅ Assign this intern to a project — adds their ID to that project's
  // assignedInterns array. NOTE: this assumes `PUT /projects/:id` accepts
  // an `assignedInterns` array and a `GET /projects/:id` to read the
  // project's current assignment list first (so we don't wipe out other
  // interns already on it). If your backend uses a different route for
  // this (e.g. a dedicated /projects/:id/assign endpoint), send me the
  // Project controller and I'll match it exactly.
  const handleAssignProject = async () => {
    if (!selectedProjectToAssign) {
      toast.error('Select a project first');
      return;
    }
    try {
      setAssigning(true);
      const projectRes = await api.get(`/projects/${selectedProjectToAssign}`);
      const projectData = projectRes.data?.data || projectRes.data;
      const currentAssigned = (projectData.assignedInterns || []).map(a => a?._id || a);

      if (currentAssigned.includes(id)) {
        toast.error('This intern is already assigned to that project');
        setAssigning(false);
        return;
      }

      await api.put(`/projects/${selectedProjectToAssign}`, {
        assignedInterns: [...currentAssigned, id]
      });

      toast.success('Project assigned');
      setAssignProjectModal(false);
      setSelectedProjectToAssign('');
      await loadDropdowns();
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to assign project');
    } finally {
      setAssigning(false);
    }
  };

  // ✅ Open the "Add Update" modal with sensible defaults
  const openCreateUpdate = () => {
    setEditingUpdate(null);
    reset({
      project: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      hoursWorked: '',
      status: 'in-progress',
      priority: 'medium'
    });
    setUpdateModal(true);
  };

  // ✅ Open the "Edit Update" modal pre-filled with the existing update
  const openEditUpdate = (update) => {
    if (!update || !update._id) {
      toast.error('Invalid update data');
      return;
    }
    setEditingUpdate(update);
    reset({
      project: update.project?._id || update.project || '',
      date: update.date ? update.date.split('T')[0] : new Date().toISOString().split('T')[0],
      description: update.description || update.task || '',
      hoursWorked: update.hoursWorked ?? '',
      status: update.status || 'in-progress',
      priority: update.priority || 'medium'
    });
    setUpdateModal(true);
  };

  // ✅ Create or update a Daily Update, then refresh the profile so
  // stats, project tabs, and the updates table all stay in sync.
  // NOTE: backend's Update schema requires `description` (not `task`) and
  // `team` (not sent by the form) — both are filled in here so the request
  // matches what the API actually expects.
  const onSubmitUpdate = async (data) => {
    try {
      const teamId = profile?.intern?.team?._id || profile?.intern?.team;
      if (!teamId) {
        toast.error('This intern has no team assigned — set a team first');
        return;
      }

      const payload = {
        project: data.project || null,
        date: data.date,
        description: data.description,
        hoursWorked: data.hoursWorked ? Number(data.hoursWorked) : 0,
        status: data.status,
        priority: data.priority,
        intern: id,
        team: teamId
      };

      if (editingUpdate) {
        await updateUpdate(editingUpdate._id, payload);
        toast.success('Update saved');
      } else {
        await createUpdate(payload);
        toast.success('Update added');
      }
      setUpdateModal(false);
      setEditingUpdate(null);
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to save update');
    }
  };

  // ✅ Delete a Daily Update after confirmation
  const handleDeleteUpdate = async () => {
    if (!deleteConfirm?._id) return;
    try {
      await deleteUpdate(deleteConfirm._id);
      toast.success('Update deleted');
      setDeleteConfirm(null);
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to delete update');
    }
  };

  // ✅ Load dropdown data
  const loadDropdowns = async () => {
    try {
      const [teamsRes, projectsRes] = await Promise.all([
        api.get('/teams').catch(() => null),
        api.get('/projects', { params: { limit: 100 } }).catch(() => null)
      ]);

      setTeams(unwrapList(teamsRes, 'teams'));
      setProjects(unwrapList(projectsRes, 'projects'));
    } catch (err) {
      console.error('Error loading dropdowns:', err);
    }
  };

  // ✅ Validate ID and load profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const objectIdRegex = /^[0-9a-fA-F]{24}$/;
        if (!objectIdRegex.test(id)) {
          setError('Invalid intern ID format');
          toast.error('Invalid intern ID format');
          return;
        }
        
        const responseData = await getInternProfile(id);

        if (!responseData) {
          throw new Error('No data received from server');
        }
        
        let internData = null;
        let updatesData = [];
        let statsData = {};
        
        if (responseData.intern) {
          internData = responseData.intern;
          updatesData = responseData.updates || [];
          statsData = responseData.stats || {};
        } else if (responseData.data?.intern) {
          internData = responseData.data.intern;
          updatesData = responseData.data.updates || [];
          statsData = responseData.data.stats || {};
        } else if (responseData._id) {
          internData = responseData;
          updatesData = responseData.updates || [];
          statsData = responseData.stats || {};
        } else if (responseData.data?._id) {
          internData = responseData.data;
          updatesData = responseData.data.updates || [];
          statsData = responseData.data.stats || {};
        } else {
          throw new Error('Intern not found in response');
        }
        
        setProfile({
          intern: internData,
          updates: Array.isArray(updatesData) ? updatesData : [],
          stats: statsData || {}
        });
        
      } catch (err) {
        console.error('Error loading profile:', err);
        setError(err.message || 'Failed to load intern profile');
        toast.error(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
    loadDropdowns();
  }, [id]);

  // ✅ Reload profile function
  const reloadProfile = async () => {
    try {
      const responseData = await getInternProfile(id);
      if (responseData) {
        if (responseData.intern) {
          setProfile({ intern: responseData.intern, updates: responseData.updates || [], stats: responseData.stats || {} });
        } else if (responseData.data?.intern) {
          setProfile({ intern: responseData.data.intern, updates: responseData.data.updates || [], stats: responseData.data.stats || {} });
        } else if (responseData._id) {
          setProfile({ intern: responseData, updates: responseData.updates || [], stats: responseData.stats || {} });
        } else if (responseData.data?._id) {
          setProfile({ intern: responseData.data, updates: responseData.data.updates || [], stats: responseData.data.stats || {} });
        }
      }
      toast.success('Profile refreshed');
    } catch (err) {
      toast.error('Failed to refresh profile');
    }
  };

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      toast.loading('Preparing Excel...', { id: 'export' });
      const res = await api.get(`/reports/export/excel?type=intern&internId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile?.intern?.fullName || 'intern'}-report.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel downloaded', { id: 'export' });
    } catch (err) {
      toast.error('Failed to create Excel', { id: 'export' });
    }
  };

  // Export to PDF
  const handleExportPDF = async () => {
    try {
      toast.loading('Preparing PDF...', { id: 'export' });
      const res = await api.get(`/reports/export/pdf?type=intern&internId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile?.intern?.fullName || 'intern'}-report.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded', { id: 'export' });
    } catch (err) {
      toast.error('Failed to create PDF', { id: 'export' });
    }
  };

  // Show loading state
  if (loading || internLoad) {
    return <LoadingSpinner size="lg" />;
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="text-red-400 text-6xl">⚠️</div>
        <p className="text-white text-lg">{error}</p>
        <button onClick={() => navigate('/interns')} className="btn-primary">
          Back to Interns
        </button>
      </div>
    );
  }

  if (!profile) {
    return <LoadingSpinner size="lg" />;
  }

  const intern = profile.intern || {};
  const updates = profile.updates || [];
  const stats = profile.stats || {};

  // ✅ FIX: Show every project that exists, not just the ones this intern
  // is assigned to. Each project is tagged with `isAssignedToIntern` so the
  // UI can still show an "Assigned" badge, but nothing is filtered out
  // anymore — completed projects and unassigned projects both show up.
  const buildProjectSummary = (project) => {
    const projectUpdates = updates.filter(u => u.project?._id === project._id);
    const completedUpdates = projectUpdates.filter(u => u.status === 'completed').length;
    const totalHours = projectUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    return {
      ...project,
      updates: projectUpdates,
      completedTasks: completedUpdates,
      totalHours,
      updateCount: projectUpdates.length,
      isAssignedToIntern: isInternOnProject(project, intern._id) || projectUpdates.length > 0
    };
  };

  const allProjectsWithUpdates = (projects || []).map(buildProjectSummary);

  // ✅ "Completed" is strictly status === 'completed'. Everything else
  // (active, testing, planning, on-hold, etc.) counts as "Active" so a project
  // doesn't silently vanish from every tab just because its status isn't the
  // literal string "active". Both tabs now list ALL projects of that status,
  // assigned or not.
  const completedProjects = allProjectsWithUpdates.filter(p => p.status === 'completed');
  const activeProjects = allProjectsWithUpdates.filter(p => p.status !== 'completed');


  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button onClick={() => navigate('/interns')} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Interns
      </button>

      {/* Profile Header */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="flex items-start gap-5">
            {intern.photo ? (
              <img src={intern.photo} alt="" className="w-20 h-20 rounded-2xl object-cover" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-2xl font-bold text-accent">
                {getInitials(intern.fullName || 'N')}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-white">{intern.fullName || 'Intern'}</h1>
              <p className="text-sm text-dark-400 mt-0.5">{intern.designation || 'Intern'}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {intern.team && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: intern.team.color || '#6366f1' }} />
                    {typeof intern.team === 'object' ? intern.team.name : intern.team}
                  </span>
                )}
                <span className={getStatusBadge(intern.status)}>{intern.status || 'active'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> Excel
            </button>
            <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> PDF
            </button>
            <button onClick={() => setDeleteInternConfirm(true)} className="btn-danger text-sm">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-dark-800 overflow-x-auto">
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'projects', label: '📁 All Projects' },
          { id: 'active', label: '🔥 Active Projects' },
          { id: 'completed', label: '✅ Completed Projects' },
          { id: 'updates', label: '📝 Daily Updates' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
              selectedTab === tab.id ? 'border-accent text-accent' : 'border-transparent text-dark-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal Info */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-accent" /> Personal Info
              </h3>
              <div className="space-y-3">
                {[
                  { icon: Mail, label: 'Email', value: intern.email },
                  { icon: Phone, label: 'Phone', value: intern.phone },
                  { icon: GraduationCap, label: 'College', value: intern.college },
                  { icon: Building2, label: 'Designation', value: intern.designation },
                  { icon: Calendar, label: 'Joining Date', value: formatDate(intern.joiningDate) },
                  { icon: Calendar, label: 'End Date', value: formatDate(intern.endDate) }
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-3">
                    <item.icon className="w-4 h-4 text-dark-500 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-dark-500 uppercase">{item.label}</p>
                      <p className="text-sm text-dark-200">{item.value || '-'}</p>
                    </div>
                  </div>
                ))}
              </div>

              {intern.skills && intern.skills.length > 0 && (
                <div className="mt-5 pt-4 border-t border-dark-800/50">
                  <p className="text-[10px] text-dark-500 uppercase mb-2 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5" /> Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {intern.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 rounded-lg bg-accent/10 text-accent text-xs">{skill}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: Briefcase, label: 'Teams', value: intern.team ? 1 : 0, color: 'text-accent' },
                  { icon: FolderKanban, label: 'Active Projects', value: activeProjects.length, color: 'text-blue-400' },
                  { icon: CheckCircle2, label: 'Completed Projects', value: completedProjects.length, color: 'text-emerald-400' },
                  { icon: ClipboardList, label: 'Total Updates', value: stats.totalUpdates || updates.length, color: 'text-accent' },
                  { icon: Clock, label: 'Total Hours', value: stats.totalHours || updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0), color: 'text-cyan-400' },
                  { icon: CheckCircle2, label: 'Completed Tasks', value: stats.completedTasks || updates.filter(u => u.status === 'completed').length, color: 'text-emerald-400' },
                  { icon: AlertCircle, label: 'Pending', value: stats.pendingTasks || updates.filter(u => u.status !== 'completed').length, color: 'text-amber-400' },
                  { icon: TrendingUp, label: 'Performance', value: `${intern.performanceScore || 0}%`, color: 'text-amber-400' }
                ].map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} className="glass-card p-3">
                    <item.icon className={`w-4 h-4 ${item.color} mb-1`} />
                    <p className="text-lg font-bold text-white">{item.value}</p>
                    <p className="text-[10px] text-dark-500">{item.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Performance</h3>
                {[
                  { label: 'Performance Score', value: intern.performanceScore || 0 },
                  { label: 'Attendance', value: intern.attendance || 0 },
                  { label: 'Task Completion', value: updates.length > 0 ? Math.round(((updates.filter(u => u.status === 'completed').length) / updates.length) * 100) : 0 }
                ].map(m => (
                  <div key={m.label} className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-dark-400">{m.label}</span>
                      <span className="text-dark-300">{m.value}%</span>
                    </div>
                    <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${m.value}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: m.value >= 75 ? '#10b981' : m.value >= 40 ? '#f59e0b' : '#ef4444' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ALL PROJECTS TAB */}
      {selectedTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setAssignProjectModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Assign Project
            </button>
          </div>
          {allProjectsWithUpdates.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <FolderKanban className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No projects available</p>
            </div>
          ) : (
            allProjectsWithUpdates.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white">{project.name || project.title || project.projectName || 'Untitled Project'}</h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completion %</p><p className="text-lg font-bold text-purple-400">{project.updateCount > 0 ? Math.round((project.completedTasks / project.updateCount) * 100) : 0}%</p></div>
                </div>
                <div className="flex items-center gap-4 px-5 py-3 border-t border-dark-800/50 flex-wrap">
                  <span className="text-xs text-dark-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {(project.assignedInterns || []).length} assigned
                  </span>
                  {project.startDate && (
                    <span className="text-xs text-dark-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Start: {formatDate(project.startDate)}
                    </span>
                  )}
                  {project.endDate && (
                    <span className="text-xs text-dark-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Due: {formatDate(project.endDate)}
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* ACTIVE PROJECTS TAB */}
      {selectedTab === 'active' && (
        <div className="space-y-4">
          {activeProjects.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <Zap className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No active projects</p>
            </div>
          ) : (
            activeProjects.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border-l-4 border-l-blue-400">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-400" /> {project.name || project.title || project.projectName || 'Untitled Project'}
                      </h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div>
                    <p className="text-xs text-dark-500 uppercase">Progress</p>
                    <div className="mt-1">
                      <ProgressBar value={project.updateCount > 0 ? Math.round((project.completedTasks / project.updateCount) * 100) : 0} color="green" size="sm" showLabel={false} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* COMPLETED PROJECTS TAB */}
      {selectedTab === 'completed' && (
        <div className="space-y-4">
          {completedProjects.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No completed projects</p>
            </div>
          ) : (
            completedProjects.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border-l-4 border-l-green-400">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400" /> {project.name || project.title || project.projectName || 'Untitled Project'}
                      </h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Total Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div>
                    <p className="text-xs text-dark-500 uppercase">Completion</p>
                    <p className="text-lg font-bold text-green-400">100%</p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* DAILY UPDATES TAB */}
      {selectedTab === 'updates' && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-sm font-semibold text-white">Daily Updates ({updates.length})</h3>
            <button onClick={openCreateUpdate} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Update
            </button>
          </div>
          {updates.length === 0 ? (
            <div className="p-8 text-center">
              <ClipboardList className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400 mb-4">No updates yet</p>
              <button onClick={openCreateUpdate} className="btn-primary inline-flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Log the first update
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-800">
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Project</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Task</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Hours</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase w-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {updates.map((u) => (
                    <tr key={u._id} className="border-b border-dark-800/50 hover:bg-dark-800/30">
                      <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDate(u.date)}</td>
                      <td className="px-4 py-3"><p className="text-xs text-white">{u.project?.name || u.project?.title || u.project?.projectName || '-'}</p></td>
                      <td className="px-4 py-3" title={u.description || u.task || ''}>
                        <p className="text-xs text-dark-200">{truncateText(u.description || u.task, 50)}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{u.hoursWorked || 0}h</td>
                      <td className="px-4 py-3"><span className={getStatusBadge(u.status)}>{u.status}</span></td>
                      <td className="px-4 py-3"><span className={getPriorityBadge(u.priority)}>{u.priority}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditUpdate(u)}
                            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-blue-400 transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(u)}
                            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Assign Project Modal */}
      <Modal
        isOpen={assignProjectModal}
        onClose={() => { setAssignProjectModal(false); setSelectedProjectToAssign(''); }}
        title="Assign Project"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-dark-400 mb-1">Project *</label>
            <select
              value={selectedProjectToAssign}
              onChange={(e) => setSelectedProjectToAssign(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">Select project</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.name || p.title || p.projectName || 'Untitled Project'}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button
              type="button"
              onClick={() => { setAssignProjectModal(false); setSelectedProjectToAssign(''); }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAssignProject}
              disabled={assigning}
              className="btn-primary text-sm"
            >
              {assigning ? 'Assigning...' : 'Assign'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add/Edit Update Modal */}
      <Modal
        isOpen={updateModal}
        onClose={() => { setUpdateModal(false); setEditingUpdate(null); }}
        title={editingUpdate ? 'Edit Update' : 'Add Update'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmitUpdate)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-dark-400 mb-1">Project *</label>
              <select
                {...register('project', { required: 'Project is required' })}
                className="select-dark text-sm"
              >
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name || p.title || p.projectName || 'Untitled Project'}</option>
                ))}
              </select>
              {errors.project && <p className="text-xs text-red-400 mt-1">{errors.project.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Date *</label>
              <input
                {...register('date', { required: 'Date is required' })}
                type="date"
                className="input-dark text-sm"
              />
              {errors.date && <p className="text-xs text-red-400 mt-1">{errors.date.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Hours Worked</label>
              <input
                {...register('hoursWorked')}
                type="number"
                step="0.5"
                min="0"
                className="input-dark text-sm"
                placeholder="e.g. 4"
              />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Status</label>
              <select {...register('status')} className="select-dark text-sm">
                {(TASK_STATUS || []).map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Priority</label>
              <select {...register('priority')} className="select-dark text-sm">
                {(PRIORITY_OPTIONS || [])
                  .filter(p => p.value !== 'critical') /* backend enum only allows low/medium/high */
                  .map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">Task / Description *</label>
            <textarea
              {...register('description', { required: 'Description is required' })}
              rows={3}
              className="input-dark text-sm w-full"
              placeholder="What did they work on?"
            />
            {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button
              type="button"
              onClick={() => { setUpdateModal(false); setEditingUpdate(null); }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={updateLoad} className="btn-primary text-sm">
              {updateLoad ? 'Saving...' : editingUpdate ? 'Save Changes' : 'Add Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Update Confirm Modal */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Update" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete this update
          {deleteConfirm?.project?.name ? <> for <span className="text-red-400 font-medium">{deleteConfirm.project.name}</span></> : ''}?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary text-sm">Cancel</button>
          <button onClick={handleDeleteUpdate} className="btn-danger text-sm">Delete</button>
        </div>
      </Modal>

      {/* Delete Intern Modal */}
      <Modal isOpen={deleteInternConfirm} onClose={() => setDeleteInternConfirm(false)} title="Delete Intern" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete <span className="text-red-400 font-medium">{intern.fullName}</span>?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteInternConfirm(false)} className="btn-secondary">Cancel</button>
          <button onClick={() => deleteIntern(id).then(() => navigate('/interns'))} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInterns } from '../hooks/useInterns';
import { useUpdates } from '../hooks/useUpdates';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getPriorityBadge, getInitials, formatDate, truncateText } from '../utils/helpers';
import { TASK_STATUS, PRIORITY_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft, Mail, Phone, GraduationCap, Building2, Calendar,
  Code, FolderKanban, Layers, ClipboardList, Clock, CheckCircle2,
  AlertCircle, TrendingUp, Pencil, Trash2, Plus, User, FileText,
  Download, Briefcase, Zap
} from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Defensive unwrap for list endpoints (handles bare array, {data:[...]}, {data:{data:[...]}}, {key:[...]})
function unwrapList(res, key) {
  const candidates = [res, res?.data, res?.data?.data, key && res?.[key], key && res?.data?.[key]];
  for (const c of candidates) if (Array.isArray(c)) return c;
  return [];
}

// A project "belongs" to this intern if they're assigned to it OR have logged
// at least one update against it. Assignment alone is now enough to show up —
// previously a project only appeared once an update existed, so newly assigned
// interns with zero updates saw nothing.
function isInternOnProject(project, internId) {
  if (!project.assignedInterns) return false;
  return project.assignedInterns.some(a => (a?._id || a) === internId);
}

export default function InternProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading: internLoad, getInternProfile, deleteIntern } = useInterns();
  const { loading: updateLoad, createUpdate, updateUpdate, deleteUpdate } = useUpdates();
  
  // State variables
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateModal, setUpdateModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteInternConfirm, setDeleteInternConfirm] = useState(false);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [assignProjectModal, setAssignProjectModal] = useState(false);
  const [selectedProjectToAssign, setSelectedProjectToAssign] = useState('');
  const [assigning, setAssigning] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // ✅ Assign this intern to a project — adds their ID to that project's
  // assignedInterns array. NOTE: this assumes `PUT /projects/:id` accepts
  // an `assignedInterns` array and a `GET /projects/:id` to read the
  // project's current assignment list first (so we don't wipe out other
  // interns already on it). If your backend uses a different route for
  // this (e.g. a dedicated /projects/:id/assign endpoint), send me the
  // Project controller and I'll match it exactly.
  const handleAssignProject = async () => {
    if (!selectedProjectToAssign) {
      toast.error('Select a project first');
      return;
    }
    try {
      setAssigning(true);
      const projectRes = await api.get(`/projects/${selectedProjectToAssign}`);
      const projectData = projectRes.data?.data || projectRes.data;
      const currentAssigned = (projectData.assignedInterns || []).map(a => a?._id || a);

      if (currentAssigned.includes(id)) {
        toast.error('This intern is already assigned to that project');
        setAssigning(false);
        return;
      }

      await api.put(`/projects/${selectedProjectToAssign}`, {
        assignedInterns: [...currentAssigned, id]
      });

      toast.success('Project assigned');
      setAssignProjectModal(false);
      setSelectedProjectToAssign('');
      await loadDropdowns();
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to assign project');
    } finally {
      setAssigning(false);
    }
  };

  // ✅ Open the "Add Update" modal with sensible defaults
  const openCreateUpdate = () => {
    setEditingUpdate(null);
    reset({
      project: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      hoursWorked: '',
      status: 'in-progress',
      priority: 'medium'
    });
    setUpdateModal(true);
  };

  // ✅ Open the "Edit Update" modal pre-filled with the existing update
  const openEditUpdate = (update) => {
    if (!update || !update._id) {
      toast.error('Invalid update data');
      return;
    }
    setEditingUpdate(update);
    reset({
      project: update.project?._id || update.project || '',
      date: update.date ? update.date.split('T')[0] : new Date().toISOString().split('T')[0],
      description: update.description || update.task || '',
      hoursWorked: update.hoursWorked ?? '',
      status: update.status || 'in-progress',
      priority: update.priority || 'medium'
    });
    setUpdateModal(true);
  };

  // ✅ Create or update a Daily Update, then refresh the profile so
  // stats, project tabs, and the updates table all stay in sync.
  // NOTE: backend's Update schema requires `description` (not `task`) and
  // `team` (not sent by the form) — both are filled in here so the request
  // matches what the API actually expects.
  const onSubmitUpdate = async (data) => {
    try {
      const teamId = profile?.intern?.team?._id || profile?.intern?.team;
      if (!teamId) {
        toast.error('This intern has no team assigned — set a team first');
        return;
      }

      const payload = {
        project: data.project || null,
        date: data.date,
        description: data.description,
        hoursWorked: data.hoursWorked ? Number(data.hoursWorked) : 0,
        status: data.status,
        priority: data.priority,
        intern: id,
        team: teamId
      };

      if (editingUpdate) {
        await updateUpdate(editingUpdate._id, payload);
        toast.success('Update saved');
      } else {
        await createUpdate(payload);
        toast.success('Update added');
      }
      setUpdateModal(false);
      setEditingUpdate(null);
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to save update');
    }
  };

  // ✅ Delete a Daily Update after confirmation
  const handleDeleteUpdate = async () => {
    if (!deleteConfirm?._id) return;
    try {
      await deleteUpdate(deleteConfirm._id);
      toast.success('Update deleted');
      setDeleteConfirm(null);
      await reloadProfile();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to delete update');
    }
  };

  // ✅ Load dropdown data
  const loadDropdowns = async () => {
    try {
      const [teamsRes, projectsRes] = await Promise.all([
        api.get('/teams').catch(() => null),
        api.get('/projects', { params: { limit: 100 } }).catch(() => null)
      ]);

      setTeams(unwrapList(teamsRes, 'teams'));
      setProjects(unwrapList(projectsRes, 'projects'));
    } catch (err) {
      console.error('Error loading dropdowns:', err);
    }
  };

  // ✅ Validate ID and load profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const objectIdRegex = /^[0-9a-fA-F]{24}$/;
        if (!objectIdRegex.test(id)) {
          setError('Invalid intern ID format');
          toast.error('Invalid intern ID format');
          return;
        }
        
        const responseData = await getInternProfile(id);

        if (!responseData) {
          throw new Error('No data received from server');
        }
        
        let internData = null;
        let updatesData = [];
        let statsData = {};
        
        if (responseData.intern) {
          internData = responseData.intern;
          updatesData = responseData.updates || [];
          statsData = responseData.stats || {};
        } else if (responseData.data?.intern) {
          internData = responseData.data.intern;
          updatesData = responseData.data.updates || [];
          statsData = responseData.data.stats || {};
        } else if (responseData._id) {
          internData = responseData;
          updatesData = responseData.updates || [];
          statsData = responseData.stats || {};
        } else if (responseData.data?._id) {
          internData = responseData.data;
          updatesData = responseData.data.updates || [];
          statsData = responseData.data.stats || {};
        } else {
          throw new Error('Intern not found in response');
        }
        
        setProfile({
          intern: internData,
          updates: Array.isArray(updatesData) ? updatesData : [],
          stats: statsData || {}
        });
        
      } catch (err) {
        console.error('Error loading profile:', err);
        setError(err.message || 'Failed to load intern profile');
        toast.error(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
    loadDropdowns();
  }, [id]);

  // ✅ Reload profile function
  const reloadProfile = async () => {
    try {
      const responseData = await getInternProfile(id);
      if (responseData) {
        if (responseData.intern) {
          setProfile({ intern: responseData.intern, updates: responseData.updates || [], stats: responseData.stats || {} });
        } else if (responseData.data?.intern) {
          setProfile({ intern: responseData.data.intern, updates: responseData.data.updates || [], stats: responseData.data.stats || {} });
        } else if (responseData._id) {
          setProfile({ intern: responseData, updates: responseData.updates || [], stats: responseData.stats || {} });
        } else if (responseData.data?._id) {
          setProfile({ intern: responseData.data, updates: responseData.data.updates || [], stats: responseData.data.stats || {} });
        }
      }
      toast.success('Profile refreshed');
    } catch (err) {
      toast.error('Failed to refresh profile');
    }
  };

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      toast.loading('Preparing Excel...', { id: 'export' });
      const res = await api.get(`/reports/export/excel?type=intern&internId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile?.intern?.fullName || 'intern'}-report.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Excel downloaded', { id: 'export' });
    } catch (err) {
      toast.error('Failed to create Excel', { id: 'export' });
    }
  };

  // Export to PDF
  const handleExportPDF = async () => {
    try {
      toast.loading('Preparing PDF...', { id: 'export' });
      const res = await api.get(`/reports/export/pdf?type=intern&internId=${id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile?.intern?.fullName || 'intern'}-report.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded', { id: 'export' });
    } catch (err) {
      toast.error('Failed to create PDF', { id: 'export' });
    }
  };

  // Show loading state
  if (loading || internLoad) {
    return <LoadingSpinner size="lg" />;
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="text-red-400 text-6xl">⚠️</div>
        <p className="text-white text-lg">{error}</p>
        <button onClick={() => navigate('/interns')} className="btn-primary">
          Back to Interns
        </button>
      </div>
    );
  }

  if (!profile) {
    return <LoadingSpinner size="lg" />;
  }

  const intern = profile.intern || {};
  const updates = profile.updates || [];
  const stats = profile.stats || {};

  // ✅ FIX: Show every project that exists, not just the ones this intern
  // is assigned to. Each project is tagged with `isAssignedToIntern` so the
  // UI can still show an "Assigned" badge, but nothing is filtered out
  // anymore — completed projects and unassigned projects both show up.
  const buildProjectSummary = (project) => {
    const projectUpdates = updates.filter(u => u.project?._id === project._id);
    const completedUpdates = projectUpdates.filter(u => u.status === 'completed').length;
    const totalHours = projectUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    return {
      ...project,
      updates: projectUpdates,
      completedTasks: completedUpdates,
      totalHours,
      updateCount: projectUpdates.length,
      isAssignedToIntern: isInternOnProject(project, intern._id) || projectUpdates.length > 0
    };
  };

  const allProjectsWithUpdates = (projects || []).map(buildProjectSummary);

  // ✅ "Completed" is strictly status === 'completed'. Everything else
  // (active, testing, planning, on-hold, etc.) counts as "Active" so a project
  // doesn't silently vanish from every tab just because its status isn't the
  // literal string "active". Both tabs now list ALL projects of that status,
  // assigned or not.
  const completedProjects = allProjectsWithUpdates.filter(p => p.status === 'completed');
  const activeProjects = allProjectsWithUpdates.filter(p => p.status !== 'completed');


  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button onClick={() => navigate('/interns')} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Interns
      </button>

      {/* Profile Header */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="flex items-start gap-5">
            {intern.photo ? (
              <img src={intern.photo} alt="" className="w-20 h-20 rounded-2xl object-cover" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-2xl font-bold text-accent">
                {getInitials(intern.fullName || 'N')}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold text-white">{intern.fullName || 'Intern'}</h1>
              <p className="text-sm text-dark-400 mt-0.5">{intern.designation || 'Intern'}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {intern.team && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: intern.team.color || '#6366f1' }} />
                    {typeof intern.team === 'object' ? intern.team.name : intern.team}
                  </span>
                )}
                <span className={getStatusBadge(intern.status)}>{intern.status || 'active'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> Excel
            </button>
            <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" /> PDF
            </button>
            <button onClick={() => setDeleteInternConfirm(true)} className="btn-danger text-sm">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-dark-800 overflow-x-auto">
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'projects', label: '📁 All Projects' },
          { id: 'active', label: '🔥 Active Projects' },
          { id: 'completed', label: '✅ Completed Projects' },
          { id: 'updates', label: '📝 Daily Updates' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
              selectedTab === tab.id ? 'border-accent text-accent' : 'border-transparent text-dark-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal Info */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-accent" /> Personal Info
              </h3>
              <div className="space-y-3">
                {[
                  { icon: Mail, label: 'Email', value: intern.email },
                  { icon: Phone, label: 'Phone', value: intern.phone },
                  { icon: GraduationCap, label: 'College', value: intern.college },
                  { icon: Building2, label: 'Designation', value: intern.designation },
                  { icon: Calendar, label: 'Joining Date', value: formatDate(intern.joiningDate) },
                  { icon: Calendar, label: 'End Date', value: formatDate(intern.endDate) }
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-3">
                    <item.icon className="w-4 h-4 text-dark-500 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-dark-500 uppercase">{item.label}</p>
                      <p className="text-sm text-dark-200">{item.value || '-'}</p>
                    </div>
                  </div>
                ))}
              </div>

              {intern.skills && intern.skills.length > 0 && (
                <div className="mt-5 pt-4 border-t border-dark-800/50">
                  <p className="text-[10px] text-dark-500 uppercase mb-2 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5" /> Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {intern.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 rounded-lg bg-accent/10 text-accent text-xs">{skill}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: Briefcase, label: 'Teams', value: intern.team ? 1 : 0, color: 'text-accent' },
                  { icon: FolderKanban, label: 'Active Projects', value: activeProjects.length, color: 'text-blue-400' },
                  { icon: CheckCircle2, label: 'Completed Projects', value: completedProjects.length, color: 'text-emerald-400' },
                  { icon: ClipboardList, label: 'Total Updates', value: stats.totalUpdates || updates.length, color: 'text-accent' },
                  { icon: Clock, label: 'Total Hours', value: stats.totalHours || updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0), color: 'text-cyan-400' },
                  { icon: CheckCircle2, label: 'Completed Tasks', value: stats.completedTasks || updates.filter(u => u.status === 'completed').length, color: 'text-emerald-400' },
                  { icon: AlertCircle, label: 'Pending', value: stats.pendingTasks || updates.filter(u => u.status !== 'completed').length, color: 'text-amber-400' },
                  { icon: TrendingUp, label: 'Performance', value: `${intern.performanceScore || 0}%`, color: 'text-amber-400' }
                ].map((item, i) => (
                  <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} className="glass-card p-3">
                    <item.icon className={`w-4 h-4 ${item.color} mb-1`} />
                    <p className="text-lg font-bold text-white">{item.value}</p>
                    <p className="text-[10px] text-dark-500">{item.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Performance</h3>
                {[
                  { label: 'Performance Score', value: intern.performanceScore || 0 },
                  { label: 'Attendance', value: intern.attendance || 0 },
                  { label: 'Task Completion', value: updates.length > 0 ? Math.round(((updates.filter(u => u.status === 'completed').length) / updates.length) * 100) : 0 }
                ].map(m => (
                  <div key={m.label} className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-dark-400">{m.label}</span>
                      <span className="text-dark-300">{m.value}%</span>
                    </div>
                    <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${m.value}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: m.value >= 75 ? '#10b981' : m.value >= 40 ? '#f59e0b' : '#ef4444' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* ALL PROJECTS TAB */}
      {selectedTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setAssignProjectModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Assign Project
            </button>
          </div>
          {allProjectsWithUpdates.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <FolderKanban className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No projects available</p>
            </div>
          ) : (
            allProjectsWithUpdates.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white">{project.name || project.title || project.projectName || 'Untitled Project'}</h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completion %</p><p className="text-lg font-bold text-purple-400">{project.updateCount > 0 ? Math.round((project.completedTasks / project.updateCount) * 100) : 0}%</p></div>
                </div>
                <div className="flex items-center gap-4 px-5 py-3 border-t border-dark-800/50 flex-wrap">
                  <span className="text-xs text-dark-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {(project.assignedInterns || []).length} assigned
                  </span>
                  {project.startDate && (
                    <span className="text-xs text-dark-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Start: {formatDate(project.startDate)}
                    </span>
                  )}
                  {project.endDate && (
                    <span className="text-xs text-dark-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Due: {formatDate(project.endDate)}
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* ACTIVE PROJECTS TAB */}
      {selectedTab === 'active' && (
        <div className="space-y-4">
          {activeProjects.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <Zap className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No active projects</p>
            </div>
          ) : (
            activeProjects.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border-l-4 border-l-blue-400">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-400" /> {project.name || project.title || project.projectName || 'Untitled Project'}
                      </h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div>
                    <p className="text-xs text-dark-500 uppercase">Progress</p>
                    <div className="mt-1">
                      <ProgressBar value={project.updateCount > 0 ? Math.round((project.completedTasks / project.updateCount) * 100) : 0} color="green" size="sm" showLabel={false} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* COMPLETED PROJECTS TAB */}
      {selectedTab === 'completed' && (
        <div className="space-y-4">
          {completedProjects.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400">No completed projects</p>
            </div>
          ) : (
            completedProjects.map(project => (
              <motion.div key={project._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border-l-4 border-l-green-400">
                <div className="p-5 border-b border-dark-800/50">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400" /> {project.name || project.title || project.projectName || 'Untitled Project'}
                      </h3>
                      <p className="text-xs text-dark-400 mt-1">{project.description || 'No description'}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {project.isAssignedToIntern ? (
                        <span className="badge-active">Assigned</span>
                      ) : (
                        <span className="badge-inactive">Not assigned</span>
                      )}
                      <span className={getStatusBadge(project.status)}>{project.status}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-dark-900/50">
                  <div><p className="text-xs text-dark-500 uppercase">Total Updates</p><p className="text-lg font-bold text-accent">{project.updateCount}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Completed</p><p className="text-lg font-bold text-emerald-400">{project.completedTasks}</p></div>
                  <div><p className="text-xs text-dark-500 uppercase">Total Hours</p><p className="text-lg font-bold text-cyan-400">{project.totalHours}h</p></div>
                  <div>
                    <p className="text-xs text-dark-500 uppercase">Completion</p>
                    <p className="text-lg font-bold text-green-400">100%</p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* DAILY UPDATES TAB */}
      {selectedTab === 'updates' && (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-800/50 flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-sm font-semibold text-white">Daily Updates ({updates.length})</h3>
            <button onClick={openCreateUpdate} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Update
            </button>
          </div>
          {updates.length === 0 ? (
            <div className="p-8 text-center">
              <ClipboardList className="w-10 h-10 text-dark-700 mx-auto mb-3" />
              <p className="text-sm text-dark-400 mb-4">No updates yet</p>
              <button onClick={openCreateUpdate} className="btn-primary inline-flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Log the first update
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-800">
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Project</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Task</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Hours</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase w-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {updates.map((u) => (
                    <tr key={u._id} className="border-b border-dark-800/50 hover:bg-dark-800/30">
                      <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDate(u.date)}</td>
                      <td className="px-4 py-3"><p className="text-xs text-white">{u.project?.name || u.project?.title || u.project?.projectName || '-'}</p></td>
                      <td className="px-4 py-3" title={u.description || u.task || ''}>
                        <p className="text-xs text-dark-200">{truncateText(u.description || u.task, 50)}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{u.hoursWorked || 0}h</td>
                      <td className="px-4 py-3"><span className={getStatusBadge(u.status)}>{u.status}</span></td>
                      <td className="px-4 py-3"><span className={getPriorityBadge(u.priority)}>{u.priority}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditUpdate(u)}
                            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-blue-400 transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(u)}
                            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Assign Project Modal */}
      <Modal
        isOpen={assignProjectModal}
        onClose={() => { setAssignProjectModal(false); setSelectedProjectToAssign(''); }}
        title="Assign Project"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-dark-400 mb-1">Project *</label>
            <select
              value={selectedProjectToAssign}
              onChange={(e) => setSelectedProjectToAssign(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">Select project</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.name || p.title || p.projectName || 'Untitled Project'}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button
              type="button"
              onClick={() => { setAssignProjectModal(false); setSelectedProjectToAssign(''); }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAssignProject}
              disabled={assigning}
              className="btn-primary text-sm"
            >
              {assigning ? 'Assigning...' : 'Assign'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add/Edit Update Modal */}
      <Modal
        isOpen={updateModal}
        onClose={() => { setUpdateModal(false); setEditingUpdate(null); }}
        title={editingUpdate ? 'Edit Update' : 'Add Update'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmitUpdate)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-dark-400 mb-1">Project *</label>
              <select
                {...register('project', { required: 'Project is required' })}
                className="select-dark text-sm"
              >
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name || p.title || p.projectName || 'Untitled Project'}</option>
                ))}
              </select>
              {errors.project && <p className="text-xs text-red-400 mt-1">{errors.project.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Date *</label>
              <input
                {...register('date', { required: 'Date is required' })}
                type="date"
                className="input-dark text-sm"
              />
              {errors.date && <p className="text-xs text-red-400 mt-1">{errors.date.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Hours Worked</label>
              <input
                {...register('hoursWorked')}
                type="number"
                step="0.5"
                min="0"
                className="input-dark text-sm"
                placeholder="e.g. 4"
              />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Status</label>
              <select {...register('status')} className="select-dark text-sm">
                {(TASK_STATUS || []).map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Priority</label>
              <select {...register('priority')} className="select-dark text-sm">
                {(PRIORITY_OPTIONS || [])
                  .filter(p => p.value !== 'critical') /* backend enum only allows low/medium/high */
                  .map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">Task / Description *</label>
            <textarea
              {...register('description', { required: 'Description is required' })}
              rows={3}
              className="input-dark text-sm w-full"
              placeholder="What did they work on?"
            />
            {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button
              type="button"
              onClick={() => { setUpdateModal(false); setEditingUpdate(null); }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={updateLoad} className="btn-primary text-sm">
              {updateLoad ? 'Saving...' : editingUpdate ? 'Save Changes' : 'Add Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Update Confirm Modal */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Update" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete this update
          {deleteConfirm?.project?.name ? <> for <span className="text-red-400 font-medium">{deleteConfirm.project.name}</span></> : ''}?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary text-sm">Cancel</button>
          <button onClick={handleDeleteUpdate} className="btn-danger text-sm">Delete</button>
        </div>
      </Modal>

      {/* Delete Intern Modal */}
      <Modal isOpen={deleteInternConfirm} onClose={() => setDeleteInternConfirm(false)} title="Delete Intern" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete <span className="text-red-400 font-medium">{intern.fullName}</span>?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteInternConfirm(false)} className="btn-secondary">Cancel</button>
          <button onClick={() => deleteIntern(id).then(() => navigate('/interns'))} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}