import React from 'react';
import type { Message } from '../../types/chat';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn }) => {
  const senderName = message.sender?.fullName || message.sender?.username || '?';
  const senderAvatar = message.sender?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(senderName)}&background=random&size=64`;

  let timeStr = '';
  try {
    timeStr = format(new Date(message.createdAt), 'HH:mm', { locale: vi });
  } catch {
    timeStr = '';
  }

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
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1 group`}>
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

        {/* Bubble */}
        <div className="flex flex-col">
          <div
            className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
              isOwn
                ? 'bg-blue-500 text-white rounded-br-md'
                : 'bg-gray-100 text-gray-900 rounded-bl-md'
            }`}
          >
            {message.content}

            {message.mediaUrl && (
              <div className="mt-2 rounded-xl overflow-hidden">
                {message.mediaType === 'IMAGE' && (
                  <img
                    src={message.mediaUrl}
                    alt="media"
                    className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                    loading="lazy"
                  />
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
