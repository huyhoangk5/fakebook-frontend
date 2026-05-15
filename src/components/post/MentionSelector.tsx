import React, { useEffect, useState } from 'react';
import type { UserResponse } from '../../types/UserResponse';
import friendApi from '../../services/friendApi';

interface MentionSelectorProps {
  query: string;
  onSelect: (user: UserResponse) => void;
  onClose: () => void;
}

const MentionSelector: React.FC<MentionSelectorProps> = ({ query, onSelect, onClose }) => {
  const [friends, setFriends] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const response = await friendApi.getMyFriends();
        setFriends(response.data.data);
      } catch (error) {
        console.error('Failed to fetch friends for mentions', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFriends();
  }, []);

  const filteredFriends = friends.filter(friend => 
    friend.fullName.toLowerCase().includes(query.toLowerCase()) ||
    friend.username.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) return null;
  if (filteredFriends.length === 0) return null;

  return (
    <div className="absolute z-[110] bg-white border border-gray-200 rounded-lg shadow-xl w-64 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="p-2 text-xs font-bold text-gray-500 border-b">Gợi ý bạn bè</div>
      <div className="flex flex-col">
        {filteredFriends.map((friend) => (
          <button
            key={friend.id}
            type="button"
            onClick={() => onSelect(friend)}
            className="flex items-center gap-3 p-2 hover:bg-gray-100 transition-colors text-left"
          >
            <img 
              src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${friend.fullName}&background=random`} 
              alt={friend.fullName}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm truncate">{friend.fullName}</span>
              <span className="text-xs text-gray-500 truncate">@{friend.username}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MentionSelector;
