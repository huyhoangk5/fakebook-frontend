import React, { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { fetchConversations } from '../features/chatSlice';
import ConversationList from '../components/chat/ConversationList';
import ChatWindow from '../components/chat/ChatWindow';
import NewChatModal from '../components/chat/NewChatModal';
import { Search, Settings, Edit, MessageCircle } from 'lucide-react';

const MessengerPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { activeConversationId, conversations } = useAppSelector(state => state.chat);
  const [showNewChatModal, setShowNewChatModal] = React.useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  const handleStartChat = () => {
    setShowNewChatModal(true);
  };

  return (
    <div className="flex h-[calc(100vh-56px)] bg-[#f0f2f5] overflow-hidden text-gray-900">
      {/* Sidebar - Conversation List */}
      <div className={`${activeConversationId ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-[360px] bg-white border-r border-gray-200 flex-col shadow-lg z-20`}>
        <div className="p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-black">Đoạn chat</h1>
            <div className="flex gap-2">
              <button className="p-2.5 bg-gray-100 rounded-full hover:bg-gray-200 transition-all text-gray-700 active:scale-95">
                <Settings size={20} />
              </button>
              <button 
                onClick={handleStartChat}
                className="p-2.5 bg-gray-100 rounded-full hover:bg-gray-200 transition-all text-gray-700 active:scale-95"
              >
                <Edit size={20} />
              </button>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Tìm kiếm trên Messenger"
              className="w-full bg-gray-100 border-none rounded-full py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-600/20 transition-all placeholder-gray-500 font-medium"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar border-t border-gray-100">
          <ConversationList />
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`${activeConversationId ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-white relative`}>
        {activeConversationId ? (
          <ChatWindow />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#f0f2f5]/30">
            <div className="text-center space-y-8 animate-in fade-in zoom-in duration-700">
              <div className="relative">
                <div className="w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mx-auto transform -rotate-6 hover:rotate-0 transition-all duration-500 border border-gray-100 ring-8 ring-blue-50">
                  <MessageCircle size={60} className="text-blue-600" fill="currentColor" />
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg animate-bounce">
                  <i className="fas fa-bolt text-sm"></i>
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-black text-black">Kết nối với bạn bè</h2>
                <p className="text-sm text-gray-500 max-w-[280px] mx-auto leading-relaxed font-medium">Chọn một đoạn chat để bắt đầu chia sẻ những khoảnh khắc tuyệt vời.</p>
              </div>
              <button 
                onClick={handleStartChat}
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-full font-bold text-base shadow-2xl shadow-blue-600/30 transition-all active:scale-95 flex items-center gap-3 mx-auto group"
              >
                <Edit size={20} className="group-hover:rotate-12 transition-transform" />
                Bắt đầu chat ngay
              </button>
            </div>
          </div>
        )}
      </div>

      {showNewChatModal && (
        <NewChatModal onClose={() => setShowNewChatModal(false)} />
      )}
    </div>
  );
};

export default MessengerPage;
