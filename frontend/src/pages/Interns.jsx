<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useInterns } from '../hooks/useInterns';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import SearchBar from '../components/common/SearchBar';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getInitials, formatDate } from '../utils/helpers';
import { STATUS_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Eye, Pencil, Trash2, Filter } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Interns() {
  const { interns, internsLoading, internsPagination, fetchInterns } = useApp();
  const { loading, createIntern, updateIntern, deleteIntern } = useInterns();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIntern, setEditingIntern] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams').then(r => setTeams(r.data?.data || r.data || [])).catch(() => {});
    api.get('/projects', { params: { limit: 100 } }).then(r => setProjects(r.data?.data || r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = { search, page: 1, limit: 20 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    fetchInterns(params);
  }, [search, filterStatus, filterTeam, fetchInterns]);

  const openCreate = () => {
    setEditingIntern(null);
    reset({
      fullName: '',
      email: '',
      phone: '',
      college: '',
      joiningDate: new Date().toISOString().split('T')[0],
      endDate: '',
      designation: 'Intern',
      status: 'active',
      team: '',
      currentProject: '',
      skills: ''
    });
    setModalOpen(true);
  };

  const openEdit = (intern) => {
    // ✅ FIX: Validate intern object
    if (!intern || !intern._id) {
      console.error('Invalid intern object:', intern);
      toast.error('Invalid intern data');
      return;
    }
    
    setEditingIntern(intern);
    reset({
      fullName: intern.fullName || '',
      email: intern.email || '',
      phone: intern.phone || '',
      college: intern.college || '',
      joiningDate: intern.joiningDate ? intern.joiningDate.split('T')[0] : '',
      endDate: intern.endDate ? intern.endDate.split('T')[0] : '',
      designation: intern.designation || 'Intern',
      status: intern.status || 'active',
      team: intern.team?._id || intern.team || '',
      currentProject: intern.currentProject?._id || intern.currentProject || '',
      skills: Array.isArray(intern.skills) ? intern.skills.join(', ') : intern.skills || ''
    });
    setModalOpen(true);
  };

  // In Interns.jsx, update the onSubmit function:

  const onSubmit = async (data) => {
    try {
      // ✅ Prepare payload correctly
      const payload = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || '',
        college: data.college || '',
        joiningDate: data.joiningDate,
        endDate: data.endDate || '',
        designation: data.designation || 'Intern',
        status: data.status || 'active',
        team: data.team || '',
        currentProject: data.currentProject || '',
        skills: data.skills ? data.skills.split(',').map(s => s.trim()).filter(Boolean) : []
      };
      
      console.log('Submitting payload:', payload);
  
      if (editingIntern) {
        await updateIntern(editingIntern._id, payload);
        toast.success('इंटर्न अपडेट झाला');
      } else {
        await createIntern(payload);
        toast.success('इंटर्न जोडला गेला');
      }
      setModalOpen(false);
      fetchInterns({ search, page: 1, limit: 20, status: filterStatus, team: filterTeam });
    } catch (err) {
      console.error('Submit error:', err.response?.data || err.message);
      toast.error(err?.response?.data?.message || err.message || 'त्रुटी झाली');
    }
  };

  
  const handleDelete = async () => {
    if (!deleteConfirm?._id) return;
    try {
      await deleteIntern(deleteConfirm._id);
      toast.success('इंटर्न हटवला गेला');
      setDeleteConfirm(null);
      fetchInterns({ search, page: 1, limit: 20, status: filterStatus, team: filterTeam });
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'त्रुटी झाली');
    }
  };

  const handlePageChange = (page) => {
    fetchInterns({ search, page, limit: 20, status: filterStatus, team: filterTeam });
  };

  // ✅ FIX: Safe navigation function
  // In the handleViewIntern function, update it to handle invalid IDs better:

  const handleViewIntern = (row) => {
    const id = row?._id;
    if (!id) {
      console.error('No valid _id found:', row);
      toast.error('Invalid intern data - missing ID');
      return;
    }
    
    // Validate MongoDB ObjectId format (24 hex characters)
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (!objectIdRegex.test(id)) {
      console.error('Invalid MongoDB ObjectId format:', id);
      console.log('ID length:', id.length, 'Expected: 24');
      // Check if it's a known valid ID from the database
      // Try to find a valid ID from the interns list
      const validIntern = interns.find(intern => intern._id && objectIdRegex.test(intern._id));
      if (validIntern) {
        console.log('Redirecting to valid intern:', validIntern._id);
        navigate(`/interns/${validIntern._id}`);
        toast.warning('Redirected to a valid intern profile');
        return;
      }
      toast.error('Invalid intern ID format. Please refresh the page.');
      return;
    }
    
    console.log('Navigating to intern:', id);
    navigate(`/interns/${id}`);
  };

  const columns = [
    {
      key: 'fullName',
      label: 'Intern',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.photo ? (
            <img src={row.photo} alt="" className="w-9 h-9 rounded-xl object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">
              {getInitials(row.fullName || 'N')}
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-white">{row.fullName || 'Unknown'}</p>
            <p className="text-xs text-dark-500">{row.designation || 'Intern'}</p>
          </div>
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      render: (row) => (
        <span className="text-xs text-dark-300">{row.email || '-'}</span>
      )
    },
    {
      key: 'team',
      label: 'Team',
      render: (row) => {
        const team = row.team;
        if (!team) return <span className="text-xs text-dark-500">-</span>;
        const teamName = typeof team === 'object' ? team.name : team;
        const teamColor = typeof team === 'object' ? team.color : '#6366f1';
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: teamColor }} />
            {teamName}
          </span>
        );
      }
    },
    {
      key: 'currentProject',
      label: 'Current Work',
      render: (row) => {
        const project = row.currentProject;
        if (!project) return <span className="text-xs text-dark-500">-</span>;
        const projectName = typeof project === 'object' ? project.name : project;
        return <span className="text-xs text-dark-300">{projectName}</span>;
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={getStatusBadge(row.status)}>{row.status || 'active'}</span>
    },
    {
      key: 'performanceScore',
      label: 'Performance',
      render: (row) => (
        <div className="flex items-center gap-2">
          <ProgressBar value={row.performanceScore || 0} size="sm" />
          <span className="text-xs text-dark-400">{row.performanceScore || 0}%</span>
        </div>
      )
    },
    {
      key: 'actions',
      label: '',
      width: '120px',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleViewIntern(row)}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-accent transition-colors"
            title="View"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-blue-400 transition-colors"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              if (row?._id) {
                setDeleteConfirm(row);
              }
            }}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Interns</h1>
          <p className="text-sm text-dark-400 mt-1">
            {internsPagination?.total || 0} interns total
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Intern
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search interns..."
            className="flex-1"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 text-sm ${showFilters ? 'border-accent text-accent' : ''}`}
          >
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex gap-3"
          >
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">All Status</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">All Teams</option>
              {teams.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
            {(filterStatus || filterTeam) && (
              <button
                onClick={() => { setFilterStatus(''); setFilterTeam(''); }}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Clear filters
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={interns}
        loading={internsLoading}
        pagination={internsPagination}
        onPageChange={handlePageChange}
        emptyMessage="कोणतेही इंटर्न्स सापडले नाहीत"
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingIntern ? 'Edit Intern' : 'Add Intern'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-dark-400 mb-1">Full Name *</label>
              <input
                {...register('fullName', { required: 'Name is required' })}
                className="input-dark text-sm"
                placeholder="Enter full name"
              />
              {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Email *</label>
              <input
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                })}
                type="email"
                className="input-dark text-sm"
                placeholder="Enter email"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Phone</label>
              <input {...register('phone')} className="input-dark text-sm" placeholder="Enter phone" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">College</label>
              <input {...register('college')} className="input-dark text-sm" placeholder="Enter college" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Joining Date *</label>
              <input
                {...register('joiningDate', { required: 'Required' })}
                type="date"
                className="input-dark text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">End Date</label>
              <input {...register('endDate')} type="date" className="input-dark text-sm" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Designation</label>
              <input {...register('designation')} className="input-dark text-sm" placeholder="Intern" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Status</label>
              <select {...register('status')} className="select-dark text-sm">
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Team</label>
              <select {...register('team')} className="select-dark text-sm">
                <option value="">Select team</option>
                {teams.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Current Project</label>
              <select {...register('currentProject')} className="select-dark text-sm">
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">Skills (comma separated)</label>
            <input {...register('skills')} className="input-dark text-sm" placeholder="React, Node.js, MongoDB" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary text-sm">
              {loading ? 'Saving...' : editingIntern ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Intern"
        size="sm"
      >
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete <span className="text-red-400 font-medium">{deleteConfirm?.fullName}</span>?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary text-sm">
            Cancel
          </button>
          <button onClick={handleDelete} className="btn-danger text-sm">
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useInterns } from '../hooks/useInterns';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import SearchBar from '../components/common/SearchBar';
import ProgressBar from '../components/common/ProgressBar';
import { getStatusBadge, getInitials, formatDate } from '../utils/helpers';
import { STATUS_OPTIONS } from '../utils/constants';
import { useForm } from 'react-hook-form';
import { Plus, Eye, Pencil, Trash2, Filter } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Interns() {
  const { interns, internsLoading, internsPagination, fetchInterns } = useApp();
  const { loading, createIntern, updateIntern, deleteIntern } = useInterns();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIntern, setEditingIntern] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/teams').then(r => setTeams(r.data?.data || r.data || [])).catch(() => {});
    api.get('/projects', { params: { limit: 100 } }).then(r => setProjects(r.data?.data || r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const params = { search, page: 1, limit: 20 };
    if (filterStatus) params.status = filterStatus;
    if (filterTeam) params.team = filterTeam;
    fetchInterns(params);
  }, [search, filterStatus, filterTeam, fetchInterns]);

  const openCreate = () => {
    setEditingIntern(null);
    reset({
      fullName: '',
      email: '',
      phone: '',
      college: '',
      joiningDate: new Date().toISOString().split('T')[0],
      endDate: '',
      designation: 'Intern',
      status: 'active',
      team: '',
      currentProject: '',
      skills: ''
    });
    setModalOpen(true);
  };

  const openEdit = (intern) => {
    // ✅ FIX: Validate intern object
    if (!intern || !intern._id) {
      console.error('Invalid intern object:', intern);
      toast.error('Invalid intern data');
      return;
    }
    
    setEditingIntern(intern);
    reset({
      fullName: intern.fullName || '',
      email: intern.email || '',
      phone: intern.phone || '',
      college: intern.college || '',
      joiningDate: intern.joiningDate ? intern.joiningDate.split('T')[0] : '',
      endDate: intern.endDate ? intern.endDate.split('T')[0] : '',
      designation: intern.designation || 'Intern',
      status: intern.status || 'active',
      team: intern.team?._id || intern.team || '',
      currentProject: intern.currentProject?._id || intern.currentProject || '',
      skills: Array.isArray(intern.skills) ? intern.skills.join(', ') : intern.skills || ''
    });
    setModalOpen(true);
  };

  // In Interns.jsx, update the onSubmit function:

  const onSubmit = async (data) => {
    try {
      // ✅ Prepare payload correctly
      const payload = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || '',
        college: data.college || '',
        joiningDate: data.joiningDate,
        endDate: data.endDate || '',
        designation: data.designation || 'Intern',
        status: data.status || 'active',
        team: data.team || '',
        currentProject: data.currentProject || '',
        skills: data.skills ? data.skills.split(',').map(s => s.trim()).filter(Boolean) : []
      };
      
      console.log('Submitting payload:', payload);
  
      if (editingIntern) {
        await updateIntern(editingIntern._id, payload);
        toast.success('इंटर्न अपडेट झाला');
      } else {
        await createIntern(payload);
        toast.success('इंटर्न जोडला गेला');
      }
      setModalOpen(false);
      fetchInterns({ search, page: 1, limit: 20, status: filterStatus, team: filterTeam });
    } catch (err) {
      console.error('Submit error:', err.response?.data || err.message);
      toast.error(err?.response?.data?.message || err.message || 'त्रुटी झाली');
    }
  };

  
  const handleDelete = async () => {
    if (!deleteConfirm?._id) return;
    try {
      await deleteIntern(deleteConfirm._id);
      toast.success('इंटर्न हटवला गेला');
      setDeleteConfirm(null);
      fetchInterns({ search, page: 1, limit: 20, status: filterStatus, team: filterTeam });
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'त्रुटी झाली');
    }
  };

  const handlePageChange = (page) => {
    fetchInterns({ search, page, limit: 20, status: filterStatus, team: filterTeam });
  };

  // ✅ FIX: Safe navigation function
  // In the handleViewIntern function, update it to handle invalid IDs better:

  const handleViewIntern = (row) => {
    const id = row?._id;
    if (!id) {
      console.error('No valid _id found:', row);
      toast.error('Invalid intern data - missing ID');
      return;
    }
    
    // Validate MongoDB ObjectId format (24 hex characters)
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (!objectIdRegex.test(id)) {
      console.error('Invalid MongoDB ObjectId format:', id);
      console.log('ID length:', id.length, 'Expected: 24');
      // Check if it's a known valid ID from the database
      // Try to find a valid ID from the interns list
      const validIntern = interns.find(intern => intern._id && objectIdRegex.test(intern._id));
      if (validIntern) {
        console.log('Redirecting to valid intern:', validIntern._id);
        navigate(`/interns/${validIntern._id}`);
        toast.warning('Redirected to a valid intern profile');
        return;
      }
      toast.error('Invalid intern ID format. Please refresh the page.');
      return;
    }
    
    console.log('Navigating to intern:', id);
    navigate(`/interns/${id}`);
  };

  const columns = [
    {
      key: 'fullName',
      label: 'Intern',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.photo ? (
            <img src={row.photo} alt="" className="w-9 h-9 rounded-xl object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">
              {getInitials(row.fullName || 'N')}
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-white">{row.fullName || 'Unknown'}</p>
            <p className="text-xs text-dark-500">{row.designation || 'Intern'}</p>
          </div>
        </div>
      )
    },
    {
      key: 'email',
      label: 'Email',
      render: (row) => (
        <span className="text-xs text-dark-300">{row.email || '-'}</span>
      )
    },
    {
      key: 'team',
      label: 'Team',
      render: (row) => {
        const team = row.team;
        if (!team) return <span className="text-xs text-dark-500">-</span>;
        const teamName = typeof team === 'object' ? team.name : team;
        const teamColor = typeof team === 'object' ? team.color : '#6366f1';
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-dark-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: teamColor }} />
            {teamName}
          </span>
        );
      }
    },
    {
      key: 'currentProject',
      label: 'Current Work',
      render: (row) => {
        const project = row.currentProject;
        if (!project) return <span className="text-xs text-dark-500">-</span>;
        const projectName = typeof project === 'object' ? project.name : project;
        return <span className="text-xs text-dark-300">{projectName}</span>;
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={getStatusBadge(row.status)}>{row.status || 'active'}</span>
    },
    {
      key: 'performanceScore',
      label: 'Performance',
      render: (row) => (
        <div className="flex items-center gap-2">
          <ProgressBar value={row.performanceScore || 0} size="sm" />
          <span className="text-xs text-dark-400">{row.performanceScore || 0}%</span>
        </div>
      )
    },
    {
      key: 'actions',
      label: '',
      width: '120px',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleViewIntern(row)}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-accent transition-colors"
            title="View"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-blue-400 transition-colors"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              if (row?._id) {
                setDeleteConfirm(row);
              }
            }}
            className="p-1.5 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Interns</h1>
          <p className="text-sm text-dark-400 mt-1">
            {internsPagination?.total || 0} interns total
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Intern
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search interns..."
            className="flex-1"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 text-sm ${showFilters ? 'border-accent text-accent' : ''}`}
          >
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex gap-3"
          >
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">All Status</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="select-dark text-sm"
            >
              <option value="">All Teams</option>
              {teams.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
            {(filterStatus || filterTeam) && (
              <button
                onClick={() => { setFilterStatus(''); setFilterTeam(''); }}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Clear filters
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={interns}
        loading={internsLoading}
        pagination={internsPagination}
        onPageChange={handlePageChange}
        emptyMessage="कोणतेही इंटर्न्स सापडले नाहीत"
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingIntern ? 'Edit Intern' : 'Add Intern'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-dark-400 mb-1">Full Name *</label>
              <input
                {...register('fullName', { required: 'Name is required' })}
                className="input-dark text-sm"
                placeholder="Enter full name"
              />
              {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Email *</label>
              <input
                {...register('email', { 
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                })}
                type="email"
                className="input-dark text-sm"
                placeholder="Enter email"
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Phone</label>
              <input {...register('phone')} className="input-dark text-sm" placeholder="Enter phone" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">College</label>
              <input {...register('college')} className="input-dark text-sm" placeholder="Enter college" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Joining Date *</label>
              <input
                {...register('joiningDate', { required: 'Required' })}
                type="date"
                className="input-dark text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">End Date</label>
              <input {...register('endDate')} type="date" className="input-dark text-sm" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Designation</label>
              <input {...register('designation')} className="input-dark text-sm" placeholder="Intern" />
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Status</label>
              <select {...register('status')} className="select-dark text-sm">
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Team</label>
              <select {...register('team')} className="select-dark text-sm">
                <option value="">Select team</option>
                {teams.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-dark-400 mb-1">Current Project</label>
              <select {...register('currentProject')} className="select-dark text-sm">
                <option value="">Select project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-dark-400 mb-1">Skills (comma separated)</label>
            <input {...register('skills')} className="input-dark text-sm" placeholder="React, Node.js, MongoDB" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-dark-800">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary text-sm">
              {loading ? 'Saving...' : editingIntern ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Intern"
        size="sm"
      >
        <p className="text-sm text-dark-300 mb-5">
          Are you sure you want to delete <span className="text-red-400 font-medium">{deleteConfirm?.fullName}</span>?
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="btn-secondary text-sm">
            Cancel
          </button>
          <button onClick={handleDelete} className="btn-danger text-sm">
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}