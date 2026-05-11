import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createNewPost, updateExistingPost } from '../../features/postSlice';
import { postApi } from '../../services/postApi';
import { type AppDispatch, type RootState } from '../../features/store';
import { XIcon, ImageIcon, SmileIcon, UserIcon, GlobeIcon, LockIcon, UsersIcon, VideoIcon } from 'lucide-react';

interface CreatePostModalProps {
  post?: any;
  onClose: () => void;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ post, onClose }) => {
  const isEditMode = !!post;
  const [content, setContent] = useState(post?.content || '');
  const [privacy, setPrivacy] = useState(post?.privacyStatus || 'PUBLIC');
  const [selectedMedia, setSelectedMedia] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>(post?.mediaUrls || []);
  const [loading, setLoading] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedMedia([...selectedMedia, ...files]);
      
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setMediaPreviews([...mediaPreviews, ...newPreviews]);
    }
  };

  const removeMedia = (index: number) => {
    const newMedia = [...selectedMedia];
    // If it's a new file (not from existing mediaUrls)
    // Actually, mediaPreviews could contain both Blob URLs and Server URLs
    if (mediaPreviews[index].startsWith('blob:')) {
      const previewIndex = mediaPreviews.slice(0, index).filter(p => p.startsWith('blob:')).length;
      newMedia.splice(previewIndex, 1);
      setSelectedMedia(newMedia);
      URL.revokeObjectURL(mediaPreviews[index]);
    }

    const newPreviews = [...mediaPreviews];
    newPreviews.splice(index, 1);
    setMediaPreviews(newPreviews);
  };

  const isVideo = (url: string) => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext) || url.startsWith('blob:')); 
    // Simplified: in real app, check file type from File object
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && selectedMedia.length === 0 && mediaPreviews.length === 0) return;
    
    setLoading(true);
    try {
      // Keep existing server URLs
      const finalMediaUrls = mediaPreviews.filter(p => !p.startsWith('blob:'));
      
      // Upload new media
      for (const file of selectedMedia) {
        const response = await postApi.uploadFile(file);
        if (response.data.success) {
          finalMediaUrls.push(response.data.data);
        }
      }

      const postData = { 
        content, 
        privacyStatus: privacy,
        mediaUrls: finalMediaUrls
      };

      if (isEditMode) {
        await dispatch(updateExistingPost({ id: post.id, data: postData }));
      } else {
        await dispatch(createNewPost(postData));
      }
      onClose();
    } catch (error) {
      console.error('Lỗi khi lưu bài viết', error);
      alert('Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  const getPrivacyIcon = () => {
    switch (privacy) {
      case 'PUBLIC': return <GlobeIcon size={12} />;
      case 'FRIENDS': return <UsersIcon size={12} />;
      case 'PRIVATE': return <LockIcon size={12} />;
      default: return <GlobeIcon size={12} />;
    }
  };

  const getPrivacyText = () => {
    switch (privacy) {
      case 'PUBLIC': return 'Công khai';
      case 'FRIENDS': return 'Bạn bè';
      case 'PRIVATE': return 'Chỉ mình tôi';
      default: return 'Công khai';
    }
  };

  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-fb-white w-full max-w-[500px] rounded-lg shadow-2xl border border-gray-200">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b relative">
          <h2 className="text-xl font-bold mx-auto">{isEditMode ? 'Chỉnh sửa bài viết' : 'Tạo bài viết'}</h2>
          <button 
            onClick={onClose} 
            className="absolute right-4 bg-gray-200 p-1.0 rounded-full hover:bg-gray-300 transition-colors"
          >
            <XIcon size={24} />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
            <img 
              src={user?.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user?.fullName}&background=random&size=40`} 
              alt="User" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.fullName}</p>
            <select 
              className="flex items-center gap-1 bg-gray-200 px-2 py-0.5 rounded-md mt-0.5 cursor-pointer hover:bg-gray-300 text-xs font-semibold focus:outline-none appearance-none"
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
            >
              <option value="PUBLIC">🌍 Công khai</option>
              <option value="FRIENDS">👥 Bạn bè</option>
              <option value="PRIVATE">🔒 Chỉ mình tôi</option>
            </select>
          </div>
        </div>

        {/* Editor */}
        <form onSubmit={handleSubmit} className="p-4">
          <textarea
            autoFocus
            className="w-full text-lg resize-none focus:outline-none min-h-[100px] placeholder:text-gray-400"
            placeholder={`${user?.fullName} ơi, bạn đang nghĩ gì thế?`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {/* Media Previews */}
          {mediaPreviews.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-4 max-h-[300px] overflow-y-auto">
              {mediaPreviews.map((preview, index) => (
                <div key={index} className="relative group bg-black rounded-lg overflow-hidden border">
                  {isVideo(preview) ? (
                    <video 
                      src={preview.startsWith('blob:') ? preview : `http://localhost:8080${preview}`} 
                      className="w-full h-40 object-cover" 
                    />
                  ) : (
                    <img 
                      src={preview.startsWith('blob:') ? preview : `http://localhost:8080${preview}`} 
                      alt="Preview" 
                      className="w-full h-40 object-cover" 
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    className="absolute top-2 right-2 bg-gray-800/50 text-white p-1 rounded-full hover:bg-gray-800 z-10"
                  >
                    <XIcon size={16} />
                  </button>
                  {isVideo(preview) && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                        <VideoIcon size={24} className="text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add to Post Decorator */}
          <div className="border rounded-lg p-3 flex items-center justify-between mb-4 mt-2">
            <span className="font-semibold text-sm">Thêm vào bài viết của bạn</span>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className="text-green-500 hover:bg-gray-100 p-2 rounded-full transition-colors"
              >
                <ImageIcon size={24} />
              </button>
              <input 
                type="file" 
                multiple 
                accept="image/*,video/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleMediaChange}
              />
              <button type="button" className="text-blue-500 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <UserIcon size={24} />
              </button>
              <button type="button" className="text-yellow-500 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <SmileIcon size={24} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={(!content.trim() && selectedMedia.length === 0 && mediaPreviews.length === 0) || loading}
            className="w-full bg-fb-blue text-white font-bold py-2 rounded-md hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {loading ? (isEditMode ? 'Đang cập nhật...' : 'Đang đăng...') : (isEditMode ? 'Lưu' : 'Đăng')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
