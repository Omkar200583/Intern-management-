<<<<<<< HEAD
import { useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useProjects() {
  const [loading, setLoading] = useState(false);

  const buildFormData = (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'repoFile' && value instanceof File) {
        formData.append(key, value);
      } else if (value !== undefined && value !== null && key !== 'repoFile') {
        formData.append(key, value);
      }
    });
    return formData;
  };

  const createProject = useCallback(async (data) => {
    setLoading(true);
    try {
      const formData = buildFormData(data);
      const res = await api.post('/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('प्रोजेक्ट यशस्वीरित्या तयार केला');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProject = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const formData = buildFormData(data);
      const res = await api.put(`/projects/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('प्रोजेक्ट यशस्वीरित्या अपडेट केला');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProject = useCallback(async (id) => {
    setLoading(true);
    try {
      await api.delete(`/projects/${id}`);
      toast.success('प्रोजेक्ट यशस्वीरित्या हटवला');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, createProject, updateProject, deleteProject };
=======
import { useState, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export function useProjects() {
  const [loading, setLoading] = useState(false);

  const buildFormData = (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'repoFile' && value instanceof File) {
        formData.append(key, value);
      } else if (value !== undefined && value !== null && key !== 'repoFile') {
        formData.append(key, value);
      }
    });
    return formData;
  };

  const createProject = useCallback(async (data) => {
    setLoading(true);
    try {
      const formData = buildFormData(data);
      const res = await api.post('/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('प्रोजेक्ट यशस्वीरित्या तयार केला');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProject = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const formData = buildFormData(data);
      const res = await api.put(`/projects/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('प्रोजेक्ट यशस्वीरित्या अपडेट केला');
      return res.data?.data || res.data;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProject = useCallback(async (id) => {
    setLoading(true);
    try {
      await api.delete(`/projects/${id}`);
      toast.success('प्रोजेक्ट यशस्वीरित्या हटवला');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, createProject, updateProject, deleteProject };
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}