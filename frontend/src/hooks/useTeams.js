<<<<<<< HEAD
import { useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useTeams() {
  const [loading, setLoading] = useState(false);

  const createTeam = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/teams', data);
      toast.success('टीम यशस्वीरित्या तयार केली');
      return res.data?.data || res.data; // ✅ unwrap consistently
    } catch (err) {
      toast.error(err.response?.data?.message || err.message); // ✅ prefer server message
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTeam = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const res = await api.put(`/teams/${id}`, data);
      toast.success('टीम यशस्वीरित्या अपडेट केली');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTeam = useCallback(async (id) => {
    setLoading(true);
    try {
      await api.delete(`/teams/${id}`);
      toast.success('टीम यशस्वीरित्या हटवली');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTeamDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/teams/${id}`);
      return res.data?.data || res.data; // ✅ fixed: unwrap, was returning raw response body
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, createTeam, updateTeam, deleteTeam, getTeamDetails };
=======
import { useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useTeams() {
  const [loading, setLoading] = useState(false);

  const createTeam = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/teams', data);
      toast.success('टीम यशस्वीरित्या तयार केली');
      return res.data?.data || res.data; // ✅ unwrap consistently
    } catch (err) {
      toast.error(err.response?.data?.message || err.message); // ✅ prefer server message
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTeam = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const res = await api.put(`/teams/${id}`, data);
      toast.success('टीम यशस्वीरित्या अपडेट केली');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTeam = useCallback(async (id) => {
    setLoading(true);
    try {
      await api.delete(`/teams/${id}`);
      toast.success('टीम यशस्वीरित्या हटवली');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTeamDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/teams/${id}`);
      return res.data?.data || res.data; // ✅ fixed: unwrap, was returning raw response body
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, createTeam, updateTeam, deleteTeam, getTeamDetails };
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}