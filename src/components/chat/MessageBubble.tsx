import React, { useState, useRef, useEffect } from 'react';
import type { Message } from '../../types/chat';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { MoreVertical, Trash2, RotateCcw, FileText } from 'lucide-react';
import chatApi from '../../services/chatApi';
import { useAppDispatch } from '../../hooks/reduxHooks';
import { addMessage } from '../../features/chatSlice';
import toast from 'react-hot-toast';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  const senderName = message.sender?.fullName || message.sender?.username || '?';
  const senderAvatar = message.sender?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(senderName)}&background=random&size=64`;

  let timeStr = '';
  try {
    timeStr = format(new Date(message.createdAt), 'HH:mm', { locale: vi });
  } catch {
    timeStr = '';
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRecall = async () => {
    try {
      await chatApi.recallMessage(message.id);
      dispatch(addMessage({ ...message, isRecalled: true }));
      toast.success('Đã thu hồi tin nhắn');
    } catch (error) {
      toast.error('Lỗi thu hồi tin nhắn');
    } finally {
      setShowMenu(false);
    }
  };

  const handleDeleteForMe = async () => {
    try {
      await chatApi.deleteMessageForMe(message.id);
      setIsDeleted(true);
    } catch (error) {
      toast.error('Lỗi xóa tin nhắn');
    } finally {
      setShowMenu(false);
    }
  };

  if (isDeleted) return null;

  if (message.isRecalled) {
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
        <div className="px-4 py-2 rounded-2xl bg-gray-50 text-gray-400 italic text-sm border border-gray-100">
          🚫 Tin nhắn đã được thu hồi
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1 group relative`}>
      <div className={`flex items-end gap-2 max-w-[75%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar - only for received messages */}
        {!isOwn && (
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mb-1">
            <img
              src={senderAvatar}
              alt={senderName}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Action Menu Button */}
        <div className={`relative opacity-0 group-hover:opacity-100 transition-opacity ${isOwn ? 'order-first' : 'order-last'}`} ref={menuRef}>
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
          >
            <MoreVertical size={16} />
          </button>
          
          {showMenu && (
            <div className={`absolute bottom-full mb-1 ${isOwn ? 'right-0' : 'left-0'} bg-white shadow-lg rounded-lg py-1 border border-gray-100 z-10 w-40`}>
              {isOwn && (
                <button 
                  onClick={handleRecall}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <RotateCcw size={14} />
                  Thu hồi
                </button>
              )}
              <button 
                onClick={handleDeleteForMe}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 size={14} />
                Xóa phía tôi
              </button>
            </div>
          )}
        </div>

        {/* Bubble */}
        <div className="flex flex-col">
          <div
            className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
              isOwn
                ? 'bg-blue-500 text-white rounded-br-md'
                : 'bg-gray-100 text-gray-900 rounded-bl-md'
            }`}
          >
            {message.content && message.messageType !== 'FILE' && message.content}

            {message.mediaUrl && (
              <div className="mt-1 rounded-xl overflow-hidden">
                {message.mediaType === 'IMAGE' && (
                  <img
                    src={`http://localhost:8080${message.mediaUrl}`}
                    alt="media"
                    className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                    loading="lazy"
                  />
                )}
                {message.mediaType === 'FILE' && (
                  <a 
                    href={`http://localhost:8080${message.mediaUrl}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 bg-black/10 rounded-lg hover:bg-black/20 transition-colors"
                  >
                    <FileText size={20} />
                    <span className="truncate max-w-[200px]">{message.content || 'File đính kèm'}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Timestamp - visible on hover */}
          <div className={`flex items-center gap-1 mt-0.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity ${isOwn ? 'justify-end' : 'justify-start'}`}>
            <span className="text-[10px] text-gray-400">{timeStr}</span>
            {isOwn && message.isRead && (
              <span className="text-[10px] text-blue-500">✓✓</span>
            )}
            {isOwn && !message.isRead && (
              <span className="text-[10px] text-gray-400">✓</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
