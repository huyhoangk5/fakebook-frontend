import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { fetchPendingRequests, fetchFriends } from '../../features/friendSlice';
import { Link } from 'react-router-dom';
import AddFriendButton from '../ui/AddFriendButton';

const FriendRequestList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { pendingRequests, loading } = useAppSelector((state) => state.friend);

  useEffect(() => {
    dispatch(fetchPendingRequests());
  }, [dispatch]);

  if (loading && pendingRequests.length === 0) {
    return <div className="p-4">Đang tải yêu cầu...</div>;
  }

  if (pendingRequests.length === 0) {
    return (
      <div className="p-4 text-gray-500 text-center">
        Chưa có lời mời kết bạn nào.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Lời mời kết bạn</h2>
        <Link to="/friends/requests" className="text-blue-600 hover:underline">Xem tất cả</Link>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {pendingRequests.map((user) => (
          <div key={user.id} className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-gray-100">
            <Link to={`/profile/${user.username}`}>
              <img
                src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user.fullName}&background=random`}
                alt={user.fullName}
                className="w-16 h-16 rounded-full object-cover border border-gray-100"
              />
            </Link>
            <div className="flex-1 min-w-0">
              <Link to={`/profile/${user.username}`} className="font-bold text-gray-900 truncate block hover:underline">
                {user.fullName}
              </Link>
              <div className="mt-2">
                <AddFriendButton 
                  userId={user.id} 
                  onStatusChange={(status) => {
                    dispatch(fetchPendingRequests());
                    // Nếu vừa chấp nhận kết bạn, load lại danh sách bạn bè (nếu đang ở trang bạn bè)
                    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                    if (status === 'FRIENDS' && currentUser.id) {
                      dispatch(fetchFriends(currentUser.id));
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FriendRequestList;
