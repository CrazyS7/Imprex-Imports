
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

interface NotificationProps {
  isOpen: boolean;
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ isOpen, message, type, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 20, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          className="fixed top-0 left-1/2 -translate-x-1/2 z-[99999] w-full max-w-sm px-4"
        >
          <div className={`flex items-center gap-3 p-3.5 pr-2 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border-0 ${
            type === 'success' 
              ? 'bg-[#E6F8F0] text-[#00A650]' 
              : 'bg-[#FFF2F2] text-[#FF4747]'
          }`}>
            <div className={`shrink-0 ${type === 'success' ? 'text-[#00A650]' : 'text-[#FF4747]'}`}>
              {type === 'success' ? <CheckCircle className="w-5 h-5 fill-current" /> : <AlertCircle className="w-5 h-5 fill-current" />}
            </div>
            <p className="flex-1 text-[13px] font-bold tracking-tight leading-tight">
              {message}
            </p>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-black/5 rounded-full transition-colors opacity-60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Notification;
