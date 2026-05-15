import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, UserCheck, X, ShieldAlert, ChevronDown, UserX, Ban } from 'lucide-react';
import friendApi from '../../services/friendApi';

interface AddFriendButtonProps {
  userId: number;
  onStatusChange?: (status: string) => void;
}

const AddFriendButton: React.FC<AddFriendButtonProps> = ({ userId, onStatusChange }) => {
  const [status, setStatus] = useState<string>('LOADING');
  const [showDropdown, setShowDropdown] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message: string; action: () => void } | null>(null);

  useEffect(() => {
    fetchStatus();
  }, [userId]);

  const fetchStatus = async () => {
    try {
      const response = await friendApi.getFriendshipStatus(userId);
      setStatus(response.data.data);
      if (onStatusChange) onStatusChange(response.data.data);
    } catch (error) {
      console.error('Failed to fetch friendship status', error);
    }
  };

  const handleAction = async (action: () => Promise<any>, successMsg?: string) => {
    try {
      await action();
      if (successMsg) toast.success(successMsg);
      fetchStatus();
      setShowDropdown(false);
      setConfirmModal(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  if (status === 'LOADING') return <div className="h-9 w-24 bg-gray-200 animate-pulse rounded-lg"></div>;
  if (status === 'SELF') return null;

  const renderContent = () => {
    switch (status) {
      case 'NONE':
        return (
          <button
            onClick={() => handleAction(() => friendApi.sendRequest(userId), 'Đã gửi yêu cầu kết bạn')}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-fb-blue hover:bg-blue-600 text-white rounded-md font-bold transition-colors shadow-sm text-sm"
          >
            <UserPlus size={18} />
            Thêm bạn bè
          </button>
        );
      case 'REQUEST_SENT':
        return (
          <button
            onClick={() => handleAction(() => friendApi.cancelRequest(userId), 'Đã hủy yêu cầu kết bạn')}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md font-bold transition-colors text-sm"
          >
            <X size={18} />
            Hủy yêu cầu
          </button>
        );
      case 'REQUEST_RECEIVED':
        return (
          <div className="flex gap-2 flex-1">
            <button
              onClick={() => handleAction(() => friendApi.acceptRequest(userId), 'Đã chấp nhận lời mời kết bạn')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-fb-blue hover:bg-blue-600 text-white rounded-md font-bold transition-colors shadow-sm text-sm"
            >
              <UserCheck size={18} />
              Xác nhận
            </button>
            <button
              onClick={() => handleAction(() => friendApi.declineRequest(userId), 'Đã xóa lời mời kết bạn')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md font-bold transition-colors text-sm"
            >
              Xóa
            </button>
          </div>
        );
      case 'FRIENDS':
        return (
          <div className="relative flex-1">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md font-bold transition-colors text-sm"
            >
              <UserCheck size={18} />
              Bạn bè
              <ChevronDown size={14} />
            </button>
            
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)}></div>
                <div className="absolute left-0 mt-2 w-48 bg-white shadow-xl rounded-lg border border-gray-200 p-1 z-50 animate-in fade-in zoom-in duration-150 origin-top-left">
                  <button 
                    onClick={() => setConfirmModal({
                      title: 'Hủy kết bạn',
                      message: 'Bạn có chắc chắn muốn hủy kết bạn với người này không?',
                      action: () => handleAction(() => friendApi.unfriend(userId), 'Đã hủy kết bạn')
                    })}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm font-semibold flex items-center gap-2"
                  >
                    <UserX size={16} />
                    Hủy kết bạn
                  </button>
                  <button 
                    onClick={() => setConfirmModal({
                      title: 'Chặn người dùng',
                      message: 'Bạn có chắc chắn muốn chặn người này không? Họ sẽ không thể thấy bài viết của bạn hoặc liên lạc với bạn.',
                      action: () => handleAction(() => friendApi.blockUser(userId), 'Đã chặn người dùng')
                    })}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm font-semibold flex items-center gap-2 text-red-600"
                  >
                    <Ban size={16} />
                    Chặn
                  </button>
                </div>
              </>
            )}
          </div>
        );
      case 'YOU_BLOCKED':
        return (
          <button
            onClick={() => handleAction(() => friendApi.unblockUser(userId), 'Đã bỏ chặn người dùng')}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md font-bold transition-colors text-sm"
          >
            <ShieldAlert size={18} />
            Bỏ chặn
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex">
      {renderContent()}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2">{confirmModal.title}</h3>
              <p className="text-gray-600">{confirmModal.message}</p>
            </div>
            <div className="bg-gray-50 p-4 flex justify-end gap-3">
              <button 
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 hover:bg-gray-200 rounded-lg font-bold text-gray-700 transition"
              >
                Hủy
              </button>
              <button 
                onClick={confirmModal.action}
                className={`px-4 py-2 rounded-lg font-bold text-white transition ${confirmModal.title === 'Chặn người dùng' ? 'bg-red-600 hover:bg-red-700' : 'bg-fb-blue hover:bg-blue-600'}`}
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddFriendButton;
