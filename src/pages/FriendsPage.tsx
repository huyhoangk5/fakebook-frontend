import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { fetchFriends } from '../features/friendSlice';
import { useWebSocket } from '../hooks/useWebSocket';
import { Link, useNavigate } from 'react-router-dom';
import FriendRequestList from '../components/common/FriendRequestList';
import FriendSuggestions from '../components/common/FriendSuggestions';
import AddFriendButton from '../components/ui/AddFriendButton';
import { getOrCreateConversation } from '../features/chatSlice';

const FriendsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { friends, loading } = useAppSelector((state) => state.friend);

  useWebSocket(user?.username);

  useEffect(() => {
    if (user && user.id) {
      dispatch(fetchFriends(user.id));
    }
  }, [dispatch, user]);

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 p-6">
      {/* Left Column: Requests & Suggestions */}
      <div className="md:col-span-4 lg:col-span-4 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <FriendRequestList />
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <FriendSuggestions />
        </div>
      </div>

      {/* Main Column: Friends List */}
      <div className="md:col-span-8 lg:col-span-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Tất cả bạn bè</h1>
            <span className="text-gray-500 font-medium">{friends.length} Bạn bè</span>
          </div>

          {loading && friends.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : friends.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Chưa có bạn bè nào.</p>
              <p className="text-sm">Hãy bắt đầu bằng cách kết bạn với mọi người!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {friends.map((friend) => (
                <div key={friend.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition group bg-white shadow-sm">
                  <Link to={`/profile/${friend.username}`} className="relative shrink-0">
                    <img
                      src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${friend.fullName}&background=random`}
                      alt={friend.fullName}
                      className="w-20 h-20 rounded-xl object-cover border border-gray-200"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <Link to={`/profile/${friend.username}`} className="font-bold text-gray-900 block truncate hover:underline text-lg">
                      {friend.fullName}
                    </Link>
                    <p className="text-sm text-gray-500 mb-3">@{friend.username}</p>
                      <div className="flex gap-2 w-full">
                        <button 
                          onClick={async () => {
                            try {
                              await dispatch(getOrCreateConversation(friend.id)).unwrap();
                              navigate('/messages');
                            } catch (error) {
                              console.error("Failed to start conversation", error);
                            }
                          }}
                          className="flex-1 bg-fb-blue text-white px-3 py-2 rounded-md font-semibold text-sm hover:bg-blue-600 transition flex items-center justify-center gap-1"
                        >
                          Nhắn tin
                        </button>
                        <div className="flex-1">
                          <AddFriendButton 
                            userId={friend.id} 
                            onStatusChange={() => {
                              dispatch(fetchFriends(user!.id));
                            }} 
                          />
                        </div>
                      </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FriendsPage;
