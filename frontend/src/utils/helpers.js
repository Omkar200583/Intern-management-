<<<<<<< HEAD
export function formatDate(date) {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }
  
  export function formatDateTime(date) {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
  
  export function getStatusBadge(status) {
    const map = {
      active: 'badge-active',
      inactive: 'badge-inactive',
      completed: 'badge-completed',
      dropped: 'badge-inactive',
      'in-progress': 'badge-pending',
      pending: 'badge-pending',
      blocked: 'badge-inactive',
      planning: 'badge-pending',
      testing: 'badge-active',
      'on-hold': 'badge-inactive'
    };
    return map[status] || 'badge-inactive';
  }
  
  export function getPriorityBadge(priority) {
    const map = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high',
      critical: 'badge-high'
    };
    return map[priority] || 'badge-medium';
  }
  
  export function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  
  export function getRelativeTime(date) {
    if (!date) return '';
    const now = new Date();
    const d = new Date(date);
    const diff = Math.floor((now - d) / 1000);
  
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDate(date);
  }
  
  export function truncateText(text, len = 50) {
    if (!text) return '-';
    return text.length > len ? text.slice(0, len) + '...' : text;
  }
  
  export function downloadFile(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
=======
export function formatDate(date) {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }
  
  export function formatDateTime(date) {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
  
  export function getStatusBadge(status) {
    const map = {
      active: 'badge-active',
      inactive: 'badge-inactive',
      completed: 'badge-completed',
      dropped: 'badge-inactive',
      'in-progress': 'badge-pending',
      pending: 'badge-pending',
      blocked: 'badge-inactive',
      planning: 'badge-pending',
      testing: 'badge-active',
      'on-hold': 'badge-inactive'
    };
    return map[status] || 'badge-inactive';
  }
  
  export function getPriorityBadge(priority) {
    const map = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high',
      critical: 'badge-high'
    };
    return map[priority] || 'badge-medium';
  }
  
  export function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  
  export function getRelativeTime(date) {
    if (!date) return '';
    const now = new Date();
    const d = new Date(date);
    const diff = Math.floor((now - d) / 1000);
  
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return formatDate(date);
  }
  
  export function truncateText(text, len = 50) {
    if (!text) return '-';
    return text.length > len ? text.slice(0, len) + '...' : text;
  }
  
  export function downloadFile(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
  }