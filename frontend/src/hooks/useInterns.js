<<<<<<< HEAD
import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useInterns() {
  const [loading, setLoading] = useState(false);

  const createIntern = async (data) => {
    try {
      setLoading(true);
      const res = await api.post('/interns', data);
      toast.success('Intern added successfully');
      return res.data?.data || res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateIntern = async (id, data) => {
    try {
      setLoading(true);
      const res = await api.put(`/interns/${id}`, data);
      toast.success('Intern updated successfully');
      return res.data?.data || res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteIntern = async (id) => {
    try {
      setLoading(true);
      await api.delete(`/interns/${id}`);
      toast.success('Intern deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ✅ SAFE getInternProfile - does NOT throw, returns null on failure so
  // InternProfile.jsx's `if (!responseData) throw ...` can handle it uniformly.
  const getInternProfile = async (id) => {
    try {
      const res = await api.get(`/interns/${id}`);
      const data = res.data?.data || res.data;

      // ✅ fixed: accept EITHER shape —
      //   flat intern object ({ _id, fullName, ... })
      //   or a profile bundle ({ intern: {...}, updates: [...], stats: {...} })
      // Previously this only accepted the flat shape and returned null for
      // the bundle shape, breaking InternProfile.jsx's branching logic.
      const isValid = data && (data._id || data.intern);
      if (!isValid) {
        console.warn('Invalid intern data received:', data);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching intern profile:', error.response?.status, error.message);
      return null;
    }
  };

  return {
    loading,
    createIntern,
    updateIntern,
    deleteIntern,
    getInternProfile,
  };
=======
import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useInterns() {
  const [loading, setLoading] = useState(false);

  const createIntern = async (data) => {
    try {
      setLoading(true);
      const res = await api.post('/interns', data);
      toast.success('Intern added successfully');
      return res.data?.data || res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateIntern = async (id, data) => {
    try {
      setLoading(true);
      const res = await api.put(`/interns/${id}`, data);
      toast.success('Intern updated successfully');
      return res.data?.data || res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteIntern = async (id) => {
    try {
      setLoading(true);
      await api.delete(`/interns/${id}`);
      toast.success('Intern deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete intern');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ✅ SAFE getInternProfile - does NOT throw, returns null on failure so
  // InternProfile.jsx's `if (!responseData) throw ...` can handle it uniformly.
  const getInternProfile = async (id) => {
    try {
      const res = await api.get(`/interns/${id}`);
      const data = res.data?.data || res.data;

      // ✅ fixed: accept EITHER shape —
      //   flat intern object ({ _id, fullName, ... })
      //   or a profile bundle ({ intern: {...}, updates: [...], stats: {...} })
      // Previously this only accepted the flat shape and returned null for
      // the bundle shape, breaking InternProfile.jsx's branching logic.
      const isValid = data && (data._id || data.intern);
      if (!isValid) {
        console.warn('Invalid intern data received:', data);
        return null;
      }
      return data;
    } catch (error) {
      console.error('Error fetching intern profile:', error.response?.status, error.message);
      return null;
    }
  };

  return {
    loading,
    createIntern,
    updateIntern,
    deleteIntern,
    getInternProfile,
  };
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}