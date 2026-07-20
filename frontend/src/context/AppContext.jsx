<<<<<<< HEAD
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const initialState = {
  // Teams
  teams: [],
  teamsLoading: false,

  // Interns
  interns: [],
  internsLoading: false,
  internsPagination: { total: 0, page: 1, pages: 1 },

  // Projects
  projects: [],              // ✅ ADDED
  projectsLoading: false,    // ✅ ADDED

  // Updates
  updates: [],
  updatesLoading: false,

  // Dashboard
  dashboardData: null,       // ✅ RENAMED from `dashboard` to match Dashboard.jsx
  dashboardLoading: false,

  // UI
  sidebarOpen: false,
  sidebarCollapsed: false,
  searchQuery: '',
  searchResults: [],
  searchOpen: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_TEAMS':
      return { ...state, teams: action.payload };
    case 'SET_TEAMS_LOADING':
      return { ...state, teamsLoading: action.payload };
    case 'SET_INTERNS':
      return { ...state, interns: action.payload };
    case 'SET_INTERNS_LOADING':
      return { ...state, internsLoading: action.payload };
    case 'SET_INTERNS_PAGINATION':
      return { ...state, internsPagination: action.payload };
    case 'SET_PROJECTS':                                    // ✅ ADDED
      return { ...state, projects: action.payload };
    case 'SET_PROJECTS_LOADING':                             // ✅ ADDED
      return { ...state, projectsLoading: action.payload };
    case 'SET_UPDATES':
      return { ...state, updates: action.payload };
    case 'SET_UPDATES_LOADING':
      return { ...state, updatesLoading: action.payload };
    case 'SET_DASHBOARD':
      return { ...state, dashboardData: action.payload };   // ✅ RENAMED field
    case 'SET_DASHBOARD_LOADING':
      return { ...state, dashboardLoading: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'TOGGLE_SIDEBAR_COLLAPSE':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload || [] };
    case 'SET_SEARCH_OPEN':
      return { ...state, searchOpen: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchTeams = useCallback(async (search = '') => {
    try {
      dispatch({ type: 'SET_TEAMS_LOADING', payload: true });
      const response = await api.get('/teams', { params: search ? { search } : {} });
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_TEAMS', payload: Array.isArray(data) ? data : [] });
    } catch (error) {
      console.error('Error fetching teams:', error);
      dispatch({ type: 'SET_TEAMS', payload: [] });
    } finally {
      dispatch({ type: 'SET_TEAMS_LOADING', payload: false });
    }
  }, []);

  const fetchInterns = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_INTERNS_LOADING', payload: true });
      const response = await api.get('/interns', { params });
      const data = response.data?.data || response.data || [];
      const pagination = response.data?.pagination || { total: 0, page: 1, pages: 1 };
      dispatch({ type: 'SET_INTERNS', payload: Array.isArray(data) ? data : [] });
      dispatch({ type: 'SET_INTERNS_PAGINATION', payload: pagination });
    } catch (error) {
      console.error('Error fetching interns:', error);
    } finally {
      dispatch({ type: 'SET_INTERNS_LOADING', payload: false });
    }
  }, []);

  // ✅ ADDED — this is what Projects.jsx needs
  const fetchProjects = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_PROJECTS_LOADING', payload: true });
      const response = await api.get('/projects', { params });
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_PROJECTS', payload: Array.isArray(data) ? data : [] });
    } catch (error) {
      console.error('Error fetching projects:', error);
      dispatch({ type: 'SET_PROJECTS', payload: [] });
    } finally {
      dispatch({ type: 'SET_PROJECTS_LOADING', payload: false });
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: true });
      const response = await api.get('/dashboard');
      const data = response.data?.data || response.data || null;
      dispatch({ type: 'SET_DASHBOARD', payload: data });
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      dispatch({ type: 'SET_DASHBOARD', payload: null }); // ✅ null, not {} — keeps Dashboard.jsx's guard working
      toast.error('Failed to load dashboard data'); // ✅ also surface it to the user, not just console
    } finally {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: false });
    }
  }, []);

  

  const fetchUpdates = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_UPDATES_LOADING', payload: true });
      const response = await api.get('/updates', { params }); // ✅ path fixed earlier
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_UPDATES', payload: Array.isArray(data) ? data : [] });
      return data;
    } catch (error) {
      console.error('Error fetching updates:', error);
      dispatch({ type: 'SET_UPDATES', payload: [] });
      return [];
    } finally {
      dispatch({ type: 'SET_UPDATES_LOADING', payload: false });
    }
  }, []);

  const search = useCallback(async (query) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
    if (!query || query.length < 2) {
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
      dispatch({ type: 'SET_SEARCH_OPEN', payload: false });
      return;
    }
    try {
      const response = await api.get('/search', { params: { q: query } });
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: response.data?.data || [] });
      dispatch({ type: 'SET_SEARCH_OPEN', payload: true });
    } catch (error) {
      console.error('Search error:', error);
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
    }
  }, []);

  const contextValue = {
    ...state,
    dispatch,
    fetchTeams,
    fetchInterns,
    fetchProjects,   // ✅ ADDED
    fetchDashboard,
    fetchUpdates,
    search,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider.');
  }
  return context;
=======
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const initialState = {
  // Teams
  teams: [],
  teamsLoading: false,

  // Interns
  interns: [],
  internsLoading: false,
  internsPagination: { total: 0, page: 1, pages: 1 },

  // Projects
  projects: [],              // ✅ ADDED
  projectsLoading: false,    // ✅ ADDED

  // Updates
  updates: [],
  updatesLoading: false,

  // Dashboard
  dashboardData: null,       // ✅ RENAMED from `dashboard` to match Dashboard.jsx
  dashboardLoading: false,

  // UI
  sidebarOpen: false,
  sidebarCollapsed: false,
  searchQuery: '',
  searchResults: [],
  searchOpen: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_TEAMS':
      return { ...state, teams: action.payload };
    case 'SET_TEAMS_LOADING':
      return { ...state, teamsLoading: action.payload };
    case 'SET_INTERNS':
      return { ...state, interns: action.payload };
    case 'SET_INTERNS_LOADING':
      return { ...state, internsLoading: action.payload };
    case 'SET_INTERNS_PAGINATION':
      return { ...state, internsPagination: action.payload };
    case 'SET_PROJECTS':                                    // ✅ ADDED
      return { ...state, projects: action.payload };
    case 'SET_PROJECTS_LOADING':                             // ✅ ADDED
      return { ...state, projectsLoading: action.payload };
    case 'SET_UPDATES':
      return { ...state, updates: action.payload };
    case 'SET_UPDATES_LOADING':
      return { ...state, updatesLoading: action.payload };
    case 'SET_DASHBOARD':
      return { ...state, dashboardData: action.payload };   // ✅ RENAMED field
    case 'SET_DASHBOARD_LOADING':
      return { ...state, dashboardLoading: action.payload };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'TOGGLE_SIDEBAR_COLLAPSE':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload || [] };
    case 'SET_SEARCH_OPEN':
      return { ...state, searchOpen: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchTeams = useCallback(async (search = '') => {
    try {
      dispatch({ type: 'SET_TEAMS_LOADING', payload: true });
      const response = await api.get('/teams', { params: search ? { search } : {} });
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_TEAMS', payload: Array.isArray(data) ? data : [] });
    } catch (error) {
      console.error('Error fetching teams:', error);
      dispatch({ type: 'SET_TEAMS', payload: [] });
    } finally {
      dispatch({ type: 'SET_TEAMS_LOADING', payload: false });
    }
  }, []);

  const fetchInterns = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_INTERNS_LOADING', payload: true });
      const response = await api.get('/interns', { params });
      const data = response.data?.data || response.data || [];
      const pagination = response.data?.pagination || { total: 0, page: 1, pages: 1 };
      dispatch({ type: 'SET_INTERNS', payload: Array.isArray(data) ? data : [] });
      dispatch({ type: 'SET_INTERNS_PAGINATION', payload: pagination });
    } catch (error) {
      console.error('Error fetching interns:', error);
    } finally {
      dispatch({ type: 'SET_INTERNS_LOADING', payload: false });
    }
  }, []);

  // ✅ ADDED — this is what Projects.jsx needs
  const fetchProjects = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_PROJECTS_LOADING', payload: true });
      const response = await api.get('/projects', { params });
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_PROJECTS', payload: Array.isArray(data) ? data : [] });
    } catch (error) {
      console.error('Error fetching projects:', error);
      dispatch({ type: 'SET_PROJECTS', payload: [] });
    } finally {
      dispatch({ type: 'SET_PROJECTS_LOADING', payload: false });
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: true });
      const response = await api.get('/dashboard');
      const data = response.data?.data || response.data || null;
      dispatch({ type: 'SET_DASHBOARD', payload: data });
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      dispatch({ type: 'SET_DASHBOARD', payload: null }); // ✅ null, not {} — keeps Dashboard.jsx's guard working
      toast.error('Failed to load dashboard data'); // ✅ also surface it to the user, not just console
    } finally {
      dispatch({ type: 'SET_DASHBOARD_LOADING', payload: false });
    }
  }, []);

  

  const fetchUpdates = useCallback(async (params = {}) => {
    try {
      dispatch({ type: 'SET_UPDATES_LOADING', payload: true });
      const response = await api.get('/updates', { params }); // ✅ path fixed earlier
      const data = response.data?.data || response.data || [];
      dispatch({ type: 'SET_UPDATES', payload: Array.isArray(data) ? data : [] });
      return data;
    } catch (error) {
      console.error('Error fetching updates:', error);
      dispatch({ type: 'SET_UPDATES', payload: [] });
      return [];
    } finally {
      dispatch({ type: 'SET_UPDATES_LOADING', payload: false });
    }
  }, []);

  const search = useCallback(async (query) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
    if (!query || query.length < 2) {
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
      dispatch({ type: 'SET_SEARCH_OPEN', payload: false });
      return;
    }
    try {
      const response = await api.get('/search', { params: { q: query } });
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: response.data?.data || [] });
      dispatch({ type: 'SET_SEARCH_OPEN', payload: true });
    } catch (error) {
      console.error('Search error:', error);
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
    }
  }, []);

  const contextValue = {
    ...state,
    dispatch,
    fetchTeams,
    fetchInterns,
    fetchProjects,   // ✅ ADDED
    fetchDashboard,
    fetchUpdates,
    search,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider.');
  }
  return context;
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}