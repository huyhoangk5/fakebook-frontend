import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { fetchFriends } from '../../features/friendSlice';
import { getOrCreateConversation } from '../../features/chatSlice';
import chatApi from '../../services/chatApi';
import { X, Search, Users, UserPlus, CheckCircle2, ChevronRight } from 'lucide-react';

interface NewChatModalProps {
  onClose: () => void;
}

const NewChatModal: React.FC<NewChatModalProps> = ({ onClose }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { friends, loading } = useAppSelector(state => state.friend);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFriends, setSelectedFriends] = useState<number[]>([]);
  const [groupName, setGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchFriends(user.id));
    }
  }, [dispatch, user]);

  const filteredFriends = friends.filter(f => 
    f.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleFriend = (id: number) => {
    setSelectedFriends(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const handleAction = async () => {
    if (selectedFriends.length === 0) return;
    setIsCreating(true);
    try {
      if (selectedFriends.length === 1) {
        // 1:1 Chat
        await dispatch(getOrCreateConversation(selectedFriends[0])).unwrap();
      } else {
        // Group Chat
        const name = groupName.trim() || `Nhóm của ${user?.fullName}`;
        await chatApi.createGroupConversation(name, selectedFriends);
        // We might want to fetch conversations again or handle the new group response
      }
      onClose();
    } catch (error) {
      console.error('Failed to create chat:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-8 duration-500">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <h2 className="text-xl font-black text-gray-900">
            {selectedFriends.length > 1 ? 'Tạo nhóm mới' : 'Tin nhắn mới'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Group Name Input (Only if multiple selected) */}
        {selectedFriends.length > 1 && (
          <div className="px-6 py-4 bg-blue-50/50 border-b border-blue-100 animate-in slide-in-from-top duration-300">
            <input
              type="text"
              placeholder="Tên nhóm (không bắt buộc)..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full bg-white border border-blue-200 rounded-2xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-blue-300"
            />
          </div>
        )}

        {/* Search */}
        <div className="px-6 py-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm bạn bè..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-100 border-none rounded-2xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-600/10 transition-all font-medium"
            />
          </div>
        </div>

        {/* Friends List */}
        <div className="max-h-[350px] overflow-y-auto px-2 space-y-1 scrollbar-thin scrollbar-thumb-gray-200">
          {loading ? (
            <div className="p-8 text-center text-gray-400 animate-pulse">Đang tải bạn bè...</div>
          ) : filteredFriends.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Không tìm thấy bạn bè phù hợp</div>
          ) : (
            filteredFriends.map(friend => {
              const isSelected = selectedFriends.includes(friend.id);
              return (
                <div
                  key={friend.id}
                  onClick={() => toggleFriend(friend.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${
                    isSelected ? 'bg-blue-50 shadow-sm ring-1 ring-blue-100' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(friend.fullName)}&background=random`}
                      alt={friend.fullName}
                      className="w-11 h-11 rounded-2xl object-cover border border-gray-100"
                    />
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 bg-blue-600 text-white rounded-full p-0.5 border-2 border-white">
                        <CheckCircle2 size={12} fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{friend.fullName}</p>
                    <p className="text-[11px] text-gray-500 font-medium">@{friend.username}</p>
                  </div>
                  {isSelected ? (
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                      <CheckCircle2 size={14} />
                    </div>
                  ) : (
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-400" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <button
            disabled={selectedFriends.length === 0 || isCreating}
            onClick={handleAction}
            className={`w-full py-4 rounded-2xl font-black text-base shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 ${
              selectedFriends.length > 0 && !isCreating
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
            }`}
          >
            {isCreating ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : selectedFriends.length > 1 ? (
              <>
                <Users size={20} />
                Tạo nhóm ({selectedFriends.length})
              </>
            ) : (
              <>
                <UserPlus size={20} />
                Bắt đầu nhắn tin
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewChatModal;
