import React, { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { fetchMessages, setActiveConversation, clearUnread } from '../../features/chatSlice';
import chatApi from '../../services/chatApi';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { Phone, Video, Info, ArrowLeft } from 'lucide-react';

const ChatWindow: React.FC = () => {
  const dispatch = useAppDispatch();
  const { activeConversationId, conversations, messages, typingUsers } = useAppSelector(state => state.chat);
  const { user } = useAppSelector(state => state.auth);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const currentMessages = activeConversationId ? messages[activeConversationId] || [] : [];
  const typers = activeConversationId ? typingUsers[activeConversationId] || [] : [];

  useEffect(() => {
    if (activeConversationId) {
      dispatch(fetchMessages({ conversationId: activeConversationId }));
      
      // Mark as read when conversation is opened
      chatApi.markAsRead(activeConversationId)
        .then(() => dispatch(clearUnread(activeConversationId)))
        .catch(err => console.error('Failed to mark as read:', err));
    }
  }, [activeConversationId, dispatch]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      });
    }
  }, [currentMessages.length, typers.length]);

  if (!activeConversation) return null;

  // Messages from API come in DESC order (newest first). We reverse to display oldest-to-newest (top to bottom).
  const sortedMessages = [...currentMessages].sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return (
    <div className="flex flex-col h-full bg-white text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex items-center min-w-0">
          <button
            onClick={() => dispatch(setActiveConversation(null))}
            className="md:hidden mr-2 p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200">
              <img
                src={activeConversation.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeConversation.name || 'U')}&background=0084ff&color=fff`}
                alt={activeConversation.name}
                className="w-full h-full object-cover"
              />
            </div>
            {activeConversation.isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            )}
          </div>
          <div className="ml-3 overflow-hidden">
            <h2 className="text-sm font-bold text-gray-900 truncate">
              {activeConversation.name}
            </h2>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              {activeConversation.isOnline ? (
                <>
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                  Đang hoạt động
                </>
              ) : (
                'Ngoại tuyến'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-full transition-all">
            <Phone size={20} />
          </button>
          <button className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-full transition-all">
            <Video size={20} />
          </button>
          <button className="p-2.5 text-gray-400 hover:bg-gray-100 rounded-full transition-all">
            <Info size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-2 bg-white"
        style={{ overscrollBehavior: 'contain' }}
      >
        {/* Conversation start indicator */}
        <div className="flex flex-col items-center py-8 space-y-3 mb-4">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-100 shadow-lg">
            <img
              src={activeConversation.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeConversation.name || 'U')}&background=0084ff&color=fff&size=128`}
              className="w-full h-full object-cover"
              alt=""
            />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-lg text-gray-900">{activeConversation.name}</h3>
            <p className="text-xs text-gray-400 mt-1">Bạn đã kết nối trên Fakebook</p>
          </div>
        </div>

        {/* Message list */}
        <div className="space-y-1">
          {sortedMessages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender?.id === user?.id}
            />
          ))}
        </div>

        {/* Typing indicator */}
        {typers.length > 0 && (
          <div className="flex items-center gap-2 py-2 pl-10">
            <div className="flex gap-1 bg-gray-100 px-4 py-2.5 rounded-2xl">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-white border-t border-gray-100">
        <MessageInput conversationId={activeConversationId!} />
      </div>
    </div>
  );
};

export default ChatWindow;
