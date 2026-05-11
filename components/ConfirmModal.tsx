
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'info';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  type = 'danger'
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-[340px] bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden"
          >
            <div className="p-6 text-center">
              <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-4 ${
                type === 'danger' ? 'bg-[#FFF2F2] text-[#FF4747]' : 'bg-[#E6F8F0] text-[#00A650]'
              }`}>
                <AlertCircle className="w-8 h-8" />
              </div>
              
              <h3 className="text-[18px] font-bold text-gray-900 tracking-tight mb-2">
                {title}
              </h3>

              <p className="text-gray-500 text-[14px] leading-normal mb-8 px-2 font-normal">
                {message}
              </p>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => { onConfirm(); onCancel(); }}
                  className={`w-full py-3.5 rounded-xl font-bold text-[15px] transition-all active:scale-[0.98] ${
                    type === 'danger' 
                      ? 'bg-[#FF4747] text-white hover:bg-[#e63e3e]' 
                      : 'bg-[#3483fa] text-white hover:bg-[#2968c8]'
                  }`}
                >
                  {confirmText}
                </button>
                <button
                  onClick={onCancel}
                  className="w-full py-3.5 rounded-xl font-bold text-[15px] text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  {cancelText}
                </button>
              </div>
            </div>
            
            <button 
              onClick={onCancel}
              className="absolute top-3 right-3 p-1.5 text-gray-300 hover:text-gray-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
