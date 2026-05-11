import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, XCircleIcon, XIcon } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  duration?: number;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type = 'success', duration = 3000, onClose }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // chờ animation fade out xong
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-semibold transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${type === 'success' ? 'bg-gray-800' : 'bg-red-600'}`}
    >
      {type === 'success'
        ? <CheckCircleIcon size={18} className="text-green-400 shrink-0" />
        : <XCircleIcon size={18} className="text-white shrink-0" />
      }
      <span>{message}</span>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }} className="ml-1 hover:opacity-70">
        <XIcon size={16} />
      </button>
    </div>
  );
};

export default Toast;
