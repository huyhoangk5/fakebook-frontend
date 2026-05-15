import React, { useEffect, useState } from 'react';
import { userApi } from '../../services/userApi';
import type { UserResponse } from '../../types/UserResponse';
import { Link } from 'react-router-dom';
import AddFriendButton from '../ui/AddFriendButton';

const FriendSuggestions: React.FC = () => {
  const [suggestions, setSuggestions] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const response = await userApi.getSuggestions();
      setSuggestions(response.data.data);
    } catch (error) {
      console.error('Failed to fetch suggestions', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Đang tải gợi ý...</div>;
  if (suggestions.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 p-4">
      <h2 className="text-xl font-bold">Những người bạn có thể biết</h2>
      <div className="grid grid-cols-1 gap-4">
        {suggestions.map((user) => (
          <div key={user.id} className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-gray-100">
            <Link to={`/profile/${user.username}`}>
              <img
                src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user.fullName}&background=random`}
                alt={user.fullName}
                className="w-12 h-12 rounded-full object-cover"
              />
            </Link>
            <div className="flex-1 min-w-0">
              <Link to={`/profile/${user.username}`} className="font-bold text-gray-900 truncate block hover:underline">
                {user.fullName}
              </Link>
              <p className="text-xs text-gray-500">Gợi ý cho bạn</p>
            </div>
            <AddFriendButton userId={user.id} onStatusChange={(status) => {
                if (status === 'REQUEST_SENT') {
                    // Maybe remove from suggestions?
                }
            }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FriendSuggestions;
