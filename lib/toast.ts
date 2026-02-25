// Simple toast notification utility
// Can be extended with sonner or other libraries

interface ToastOptions {
  duration?: number;
  type?: 'success' | 'error' | 'info' | 'warning';
}

export function showToast(message: string, options: ToastOptions = {}) {
  const { duration = 3000, type = 'info' } = options;

  // Create toast element
  const toast = document.createElement('div');
  const bgColor =
    type === 'success'
      ? 'bg-green-500'
      : type === 'error'
        ? 'bg-red-500'
        : type === 'warning'
          ? 'bg-yellow-500'
          : 'bg-blue-500';

  toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg text-white text-sm font-medium shadow-lg z-50 animate-in fade-in slide-in-from-right-4 ${bgColor}`;
  toast.textContent = message;

  document.body.appendChild(toast);

  // Remove after duration
  setTimeout(() => {
    toast.remove();
  }, duration);
}
