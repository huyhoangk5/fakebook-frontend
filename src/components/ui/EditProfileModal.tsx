import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { userApi } from '../../services/userApi';
import { fetchProfile } from '../../features/profileSlice';
import { type AppDispatch } from '../../features/store';
import { XIcon } from 'lucide-react';

interface EditProfileModalProps {
  user: any;
  onClose: () => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onClose }) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    bio: user.bio || '',
    address: user.address || '',
    occupation: user.occupation || '',
    education: user.education || '',
    gender: user.gender || 'OTHER',
    privacyStatus: user.privacyStatus || 'PUBLIC'
  });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userApi.updateProfile(formData);
      dispatch(fetchProfile(user.username));
      onClose();
    } catch (error) {
      console.error('Cập nhật thất bại', error);
      alert('Có lỗi xảy ra khi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-fb-white w-full max-w-xl rounded-lg shadow-xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold mx-auto">Chỉnh sửa trang cá nhân</h2>
          <button onClick={onClose} className="bg-gray-200 p-1 rounded-full hover:bg-gray-300">
            <XIcon size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block font-semibold mb-1">Họ và tên</label>
            <input
              type="text"
              name="fullName"
              className="w-full p-2 border rounded-md focus:outline-fb-blue"
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Tiểu sử</label>
            <textarea
              name="bio"
              rows={3}
              className="w-full p-2 border rounded-md focus:outline-fb-blue resize-none"
              placeholder="Mô tả về bản thân bạn..."
              value={formData.bio}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Công việc</label>
            <input
              type="text"
              name="occupation"
              className="w-full p-2 border rounded-md focus:outline-fb-blue"
              value={formData.occupation}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Học vấn</label>
            <input
              type="text"
              name="education"
              className="w-full p-2 border rounded-md focus:outline-fb-blue"
              value={formData.education}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Tỉnh/Thành phố</label>
            <input
              type="text"
              name="address"
              className="w-full p-2 border rounded-md focus:outline-fb-blue"
              value={formData.address}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Quyền riêng tư</label>
            <select
              name="privacyStatus"
              className="w-full p-2 border rounded-md focus:outline-fb-blue bg-white"
              value={formData.privacyStatus}
              onChange={handleChange}
            >
              <option value="PUBLIC">Công khai</option>
              <option value="FRIENDS">Bạn bè</option>
              <option value="PRIVATE">Chỉ mình tôi</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-fb-blue text-white font-bold py-2 rounded-md hover:bg-blue-600 transition-colors disabled:bg-blue-300 mt-2"
          >
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
