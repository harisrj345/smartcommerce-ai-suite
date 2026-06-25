import toast from 'react-hot-toast';

export const showToast = {
  success: (message) => {
    toast.success(message, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      },
      iconTheme: {
        primary: '#10b981',
        secondary: '#0f172a',
      },
    });
  },
  error: (message) => {
    toast.error(message, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      },
      iconTheme: {
        primary: '#ef4444',
        secondary: '#0f172a',
      },
    });
  },
  info: (message) => {
    toast(message, {
      icon: 'ℹ️',
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      },
    });
  },
};

export default showToast;
