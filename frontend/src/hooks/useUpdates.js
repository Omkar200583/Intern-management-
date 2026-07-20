<<<<<<< HEAD
import { useState, useCallback } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

export function useUpdates() {
  const [loading, setLoading] = useState(false);

  // Fetch updates
  const fetchTeamUpdates = useCallback(async (teamId, params = {}) => {
    try {
      setLoading(true);

      const response = await api.get("/updates", {
        params: {
          team: teamId,
          ...params,
        },
      });

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Fetch Updates Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to load updates";

      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create update
  const createUpdate = async (data) => {
    try {
      setLoading(true);

      console.log("Sending Update:", data);

      const response = await api.post("/updates", data);

      console.log("Create Success:", response.data);

      toast.success("Update added successfully");

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Create Update Error");
      console.log("Status:", error.response?.status);
      console.log("Response:", error.response?.data);
      console.log("Request Data:", data);

      const message =
        error.response?.data?.message || "Failed to add update";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update
  const updateUpdate = async (id, data) => {
    try {
      setLoading(true);

      const response = await api.put(`/updates/${id}`, data);

      toast.success("Update saved successfully");

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Update Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to update";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const deleteUpdate = async (id) => {
    try {
      setLoading(true);

      await api.delete(`/updates/${id}`);

      toast.success("Update deleted");
    } catch (error) {
      console.error("Delete Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to delete";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchTeamUpdates,
    createUpdate,
    updateUpdate,
    deleteUpdate,
  };
=======
import { useState, useCallback } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

export function useUpdates() {
  const [loading, setLoading] = useState(false);

  // Fetch updates
  const fetchTeamUpdates = useCallback(async (teamId, params = {}) => {
    try {
      setLoading(true);

      const response = await api.get("/updates", {
        params: {
          team: teamId,
          ...params,
        },
      });

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Fetch Updates Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to load updates";

      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create update
  const createUpdate = async (data) => {
    try {
      setLoading(true);

      console.log("Sending Update:", data);

      const response = await api.post("/updates", data);

      console.log("Create Success:", response.data);

      toast.success("Update added successfully");

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Create Update Error");
      console.log("Status:", error.response?.status);
      console.log("Response:", error.response?.data);
      console.log("Request Data:", data);

      const message =
        error.response?.data?.message || "Failed to add update";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update
  const updateUpdate = async (id, data) => {
    try {
      setLoading(true);

      const response = await api.put(`/updates/${id}`, data);

      toast.success("Update saved successfully");

      return response.data?.data || response.data;
    } catch (error) {
      console.error("Update Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to update";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const deleteUpdate = async (id) => {
    try {
      setLoading(true);

      await api.delete(`/updates/${id}`);

      toast.success("Update deleted");
    } catch (error) {
      console.error("Delete Error:", error.response?.data || error);

      const message =
        error.response?.data?.message || "Failed to delete";

      toast.error(message);

      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchTeamUpdates,
    createUpdate,
    updateUpdate,
    deleteUpdate,
  };
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}