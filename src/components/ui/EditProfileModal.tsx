import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { userApi } from '../../services/userApi';
import { fetchProfile } from '../../features/profileSlice';
import { type AppDispatch } from '../../features/store';
import { XIcon, User, BookOpen, Briefcase, MapPin, Info, Heart, Palette } from 'lucide-react';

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
    relationshipStatus: user.relationshipStatus || '',
    hobbies: user.hobbies || '',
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
      await userApi.updateProfile({ ...formData, privacyStatus: user.privacyStatus });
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
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-fb-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold flex-1 text-center">Chỉnh sửa trang cá nhân</h2>
          <button 
            onClick={onClose} 
            className="bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <XIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col max-h-[85vh]">
          <div className="p-6 overflow-y-auto space-y-8 no-scrollbar">
            {/* Basic Info Section */}
            <section>
               <div className="flex items-center gap-2 mb-4 text-fb-blue">
                  <User size={20} />
                  <h3 className="font-bold text-lg">Thông tin cơ bản</h3>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-600 ml-1">Họ và tên</label>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Họ và tên của bạn"
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-600 ml-1">Giới tính</label>
                    <select
                      name="gender"
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all appearance-none"
                      value={formData.gender}
                      onChange={handleChange}
                    >
                      <option value="MALE">Nam</option>
                      <option value="FEMALE">Nữ</option>
                      <option value="OTHER">Khác</option>
                    </select>
                  </div>
               </div>
            </section>

            {/* Bio Section */}
            <section>
               <div className="flex items-center gap-2 mb-4 text-fb-blue">
                  <Info size={20} />
                  <h3 className="font-bold text-lg">Tiểu sử</h3>
               </div>
               <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-600 ml-1">Mô tả về bản thân</label>
                  <textarea
                    name="bio"
                    rows={3}
                    placeholder="Hãy viết gì đó về bạn..."
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all resize-none"
                    value={formData.bio}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-fb-gray text-right">{formData.bio.length}/101</p>
               </div>
            </section>

            {/* Details Section */}
            <section>
               <div className="flex items-center gap-2 mb-4 text-fb-blue">
                  <Briefcase size={20} />
                  <h3 className="font-bold text-lg">Chi tiết</h3>
               </div>
               <div className="space-y-4">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-fb-gray flex-shrink-0">
                        <Briefcase size={20} />
                     </div>
                     <div className="flex-1 space-y-1">
                        <label className="text-xs font-semibold text-gray-600 ml-1 uppercase tracking-wider">Công ty</label>
                        <input
                          type="text"
                          name="occupation"
                          placeholder="Nơi làm việc hiện tại"
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all"
                          value={formData.occupation}
                          onChange={handleChange}
                        />
                     </div>
                  </div>

                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-fb-gray flex-shrink-0">
                        <BookOpen size={20} />
                     </div>
                     <div className="flex-1 space-y-1">
                        <label className="text-xs font-semibold text-gray-600 ml-1 uppercase tracking-wider">Học vấn</label>
                        <input
                          type="text"
                          name="education"
                          placeholder="Thêm trường đại học/trung học"
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all"
                          value={formData.education}
                          onChange={handleChange}
                        />
                     </div>
                  </div>

                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-fb-gray flex-shrink-0">
                        <MapPin size={20} />
                     </div>
                     <div className="flex-1 space-y-1">
                        <label className="text-xs font-semibold text-gray-600 ml-1 uppercase tracking-wider">Tỉnh/Thành phố</label>
                        <input
                          type="text"
                          name="address"
                          placeholder="Thêm thành phố hiện tại"
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all"
                          value={formData.address}
                          onChange={handleChange}
                        />
                     </div>
                  </div>

                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-fb-gray flex-shrink-0">
                        <Heart size={20} />
                     </div>
                     <div className="flex-1 space-y-1">
                        <label className="text-xs font-semibold text-gray-600 ml-1 uppercase tracking-wider">Mối quan hệ</label>
                        <select
                          name="relationshipStatus"
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all appearance-none"
                          value={formData.relationshipStatus}
                          onChange={handleChange}
                        >
                          <option value="">Chọn tình trạng</option>
                          <option value="Độc thân">Độc thân</option>
                          <option value="Đang hẹn hò">Đang hẹn hò</option>
                          <option value="Đã kết hôn">Đã kết hôn</option>
                          <option value="Phức tạp">Phức tạp</option>
                        </select>
                     </div>
                  </div>

                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-fb-gray flex-shrink-0">
                        <Palette size={20} />
                     </div>
                     <div className="flex-1 space-y-1">
                        <label className="text-xs font-semibold text-gray-600 ml-1 uppercase tracking-wider">Sở thích</label>
                        <input
                          type="text"
                          name="hobbies"
                          placeholder="Thêm sở thích (ngăn cách bởi dấu phẩy)"
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/50 focus:border-fb-blue transition-all"
                          value={formData.hobbies}
                          onChange={handleChange}
                        />
                     </div>
                  </div>
               </div>
            </section>
          </div>

          {/* Footer */}
          <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-lg font-bold text-fb-blue hover:bg-fb-blue/5 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2 bg-fb-blue text-white font-bold rounded-lg hover:bg-blue-600 transition-all disabled:bg-blue-300 shadow-md shadow-fb-blue/20"
            >
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
