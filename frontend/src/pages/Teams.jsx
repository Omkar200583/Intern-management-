<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useTeams } from '../hooks/useTeams';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { TEAM_COLORS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Search, Users, FolderKanban, Pencil, Trash2, ArrowRight, Mail, Phone, UserCircle } from 'lucide-react';

export default function Teams() {
  const { teams, teamsLoading, fetchTeams } = useApp();
  const { loading, createTeam, updateTeam, deleteTeam } = useTeams();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

  useEffect(() => { fetchTeams(search); }, [search, fetchTeams]);

  const openCreate = () => {
    setEditingTeam(null);
    reset({
      name: '', description: '',
      teamLead: { name: '', email: '', phone: '' },
      color: '#6366f1', icon: 'Users', status: 'active'
    });
    setModalOpen(true);
  };

  const openEdit = (team) => {
    setEditingTeam(team);
    reset({
      name: team.name, description: team.description || '',
      teamLead: {
        name: team.teamLead?.name || '',
        email: team.teamLead?.email || '',
        phone: team.teamLead?.phone || ''
      },
      color: team.color || '#6366f1', icon: team.icon || 'Users', status: team.status || 'active'
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingTeam) {
        await updateTeam(editingTeam._id, data);
      } else {
        await createTeam(data);
      }
      setModalOpen(false);
      fetchTeams(search);
    } catch (err) { /* टोस्ट हँडल केला */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTeam(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchTeams(search);
    } catch (err) { /* टोस्ट हँडल केला */ }
  };

  if (teamsLoading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Teams</h1>
          <p className="text-sm text-dark-400 mt-1">{(teams || []).length} teams total</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search teams..." />
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Team
          </button>
        </div>
      </div>

      {(teams || []).length === 0 ? (
        <EmptyState message="कोणतीही टीम सापडली नाही" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {teams.map((team, i) => (
            <motion.div
              key={team._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-5 cursor-pointer group"
              onClick={() => navigate(`/teams/${team._id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${team.color}20` }}>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-accent transition-colors">{team.name}</h3>
                    <p className="text-xs text-dark-500">{team.teamLead?.name || 'No lead assigned'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); openEdit(team); }} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(team); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-dark-400 mb-4 line-clamp-2">{team.description || 'No description'}</p>

              {/* ✅ Team Leader contact details */}
              {(team.teamLead?.email || team.teamLead?.phone) && (
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  {team.teamLead?.email && (
                    <span className="flex items-center gap-1 text-[11px] text-dark-500">
                      <Mail className="w-3 h-3" /> {team.teamLead.email}
                    </span>
                  )}
                  {team.teamLead?.phone && (
                    <span className="flex items-center gap-1 text-[11px] text-dark-500">
                      <Phone className="w-3 h-3" /> {team.teamLead.phone}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-dark-800/50">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-xs text-dark-400">
                    <Users className="w-3.5 h-3.5" /> {team.internCount || 0}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-dark-400">
                    <FolderKanban className="w-3.5 h-3.5" /> {team.projectCount || 0}
                  </span>
                </div>
                <span className={team.status === 'active' ? 'badge-active' : 'badge-inactive'}>{team.status}</span>
              </div>

              <div className="flex items-center justify-end mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-accent flex items-center gap-1">View Details <ArrowRight className="w-3 h-3" /></span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* तयार/एडिट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingTeam ? 'Edit Team' : 'Add New Team'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team Name *</label>
            <input {...register('name', { required: 'टीम नाव आवश्यक आहे' })} className={`input-dark ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Backend Team" />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="Team description..." />
          </div>

          {/* ✅ Team Leader Details Section */}
          <div className="p-3 rounded-lg bg-dark-900/40 border border-dark-700/50 space-y-3">
            <p className="text-xs font-semibold text-dark-300 flex items-center gap-1.5">
              <UserCircle className="w-4 h-4" /> Team Leader Details
            </p>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Leader Name</label>
              <input {...register('teamLead.name')} className="input-dark" placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email</label>
                <input {...register('teamLead.email')} type="email" className="input-dark" placeholder="leader@example.com" />
              </div>
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Phone</label>
                <input {...register('teamLead.phone')} className="input-dark" placeholder="9876543210" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
            <select {...register('status')} className="select-dark">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {TEAM_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c)}
                  className={`w-8 h-8 rounded-lg transition-all ${watch('color') === c ? 'ring-2 ring-white ring-offset-2 ring-offset-dark-800 scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingTeam ? 'Update Team' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Team" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          <span className="text-red-400 font-medium">{deleteConfirm?.name}</span> ही टीम खात्रीने हटवायची आहे का? सर्व असोसिएटेड डेटा हटवला जाईल.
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
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useTeams } from '../hooks/useTeams';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { TEAM_COLORS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Search, Users, FolderKanban, Pencil, Trash2, ArrowRight, Mail, Phone, UserCircle } from 'lucide-react';

export default function Teams() {
  const { teams, teamsLoading, fetchTeams } = useApp();
  const { loading, createTeam, updateTeam, deleteTeam } = useTeams();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const navigate = useNavigate();
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

  useEffect(() => { fetchTeams(search); }, [search, fetchTeams]);

  const openCreate = () => {
    setEditingTeam(null);
    reset({
      name: '', description: '',
      teamLead: { name: '', email: '', phone: '' },
      color: '#6366f1', icon: 'Users', status: 'active'
    });
    setModalOpen(true);
  };

  const openEdit = (team) => {
    setEditingTeam(team);
    reset({
      name: team.name, description: team.description || '',
      teamLead: {
        name: team.teamLead?.name || '',
        email: team.teamLead?.email || '',
        phone: team.teamLead?.phone || ''
      },
      color: team.color || '#6366f1', icon: team.icon || 'Users', status: team.status || 'active'
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingTeam) {
        await updateTeam(editingTeam._id, data);
      } else {
        await createTeam(data);
      }
      setModalOpen(false);
      fetchTeams(search);
    } catch (err) { /* टोस्ट हँडल केला */ }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTeam(deleteConfirm._id);
      setDeleteConfirm(null);
      fetchTeams(search);
    } catch (err) { /* टोस्ट हँडल केला */ }
  };

  if (teamsLoading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Teams</h1>
          <p className="text-sm text-dark-400 mt-1">{(teams || []).length} teams total</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search teams..." />
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus className="w-4 h-4" /> Add Team
          </button>
        </div>
      </div>

      {(teams || []).length === 0 ? (
        <EmptyState message="कोणतीही टीम सापडली नाही" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {teams.map((team, i) => (
            <motion.div
              key={team._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-5 cursor-pointer group"
              onClick={() => navigate(`/teams/${team._id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${team.color}20` }}>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-accent transition-colors">{team.name}</h3>
                    <p className="text-xs text-dark-500">{team.teamLead?.name || 'No lead assigned'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); openEdit(team); }} className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-white">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(team); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-dark-400 mb-4 line-clamp-2">{team.description || 'No description'}</p>

              {/* ✅ Team Leader contact details */}
              {(team.teamLead?.email || team.teamLead?.phone) && (
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  {team.teamLead?.email && (
                    <span className="flex items-center gap-1 text-[11px] text-dark-500">
                      <Mail className="w-3 h-3" /> {team.teamLead.email}
                    </span>
                  )}
                  {team.teamLead?.phone && (
                    <span className="flex items-center gap-1 text-[11px] text-dark-500">
                      <Phone className="w-3 h-3" /> {team.teamLead.phone}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-dark-800/50">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-xs text-dark-400">
                    <Users className="w-3.5 h-3.5" /> {team.internCount || 0}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-dark-400">
                    <FolderKanban className="w-3.5 h-3.5" /> {team.projectCount || 0}
                  </span>
                </div>
                <span className={team.status === 'active' ? 'badge-active' : 'badge-inactive'}>{team.status}</span>
              </div>

              <div className="flex items-center justify-end mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-accent flex items-center gap-1">View Details <ArrowRight className="w-3 h-3" /></span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* तयार/एडिट मोडल */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingTeam ? 'Edit Team' : 'Add New Team'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Team Name *</label>
            <input {...register('name', { required: 'टीम नाव आवश्यक आहे' })} className={`input-dark ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Backend Team" />
            {errors.name && <p className="error-text">{errors.name.message}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Description</label>
            <textarea {...register('description')} className="input-dark h-20 resize-none" placeholder="Team description..." />
          </div>

          {/* ✅ Team Leader Details Section */}
          <div className="p-3 rounded-lg bg-dark-900/40 border border-dark-700/50 space-y-3">
            <p className="text-xs font-semibold text-dark-300 flex items-center gap-1.5">
              <UserCircle className="w-4 h-4" /> Team Leader Details
            </p>
            <div>
              <label className="text-xs font-medium text-dark-300 mb-1.5 block">Leader Name</label>
              <input {...register('teamLead.name')} className="input-dark" placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Email</label>
                <input {...register('teamLead.email')} type="email" className="input-dark" placeholder="leader@example.com" />
              </div>
              <div>
                <label className="text-xs font-medium text-dark-300 mb-1.5 block">Phone</label>
                <input {...register('teamLead.phone')} className="input-dark" placeholder="9876543210" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Status</label>
            <select {...register('status')} className="select-dark">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {TEAM_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c)}
                  className={`w-8 h-8 rounded-lg transition-all ${watch('color') === c ? 'ring-2 ring-white ring-offset-2 ring-offset-dark-800 scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-dark-700/50">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
              {loading ? 'Saving...' : editingTeam ? 'Update Team' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Team" size="sm">
        <p className="text-sm text-dark-300 mb-5">
          <span className="text-red-400 font-medium">{deleteConfirm?.name}</span> ही टीम खात्रीने हटवायची आहे का? सर्व असोसिएटेड डेटा हटवला जाईल.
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