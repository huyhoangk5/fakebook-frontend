import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { type AppDispatch, type RootState } from '../../features/store';
import { shareExistingPost } from '../../features/postSlice';
import { X, Link as LinkIcon, Send } from 'lucide-react';

interface SharePostModalProps {
  post: any;
  onClose: () => void;
}

const SharePostModal: React.FC<SharePostModalProps> = ({ post, onClose }) => {
  const [content, setContent] = useState('');
  const [privacyStatus, setPrivacyStatus] = useState(post.privacyStatus || 'PUBLIC');
  const [loading, setLoading] = useState(false);
  
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const handleShare = async () => {
    setLoading(true);
    try {
      await dispatch(shareExistingPost({ 
        postId: post.id, 
        data: { content, privacyStatus } 
      })).unwrap();
      toast.success('Đã chia sẻ bài viết lên dòng thời gian của bạn');
      onClose();
    } catch (error: any) {
      console.error('Failed to share post', error);
      toast.error(error || 'Không thể chia sẻ bài viết');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    const postUrl = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard.writeText(postUrl);
    toast.success('Đã sao chép liên kết vào bộ nhớ tạm');
    setTimeout(onClose, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-center flex-1">Chia sẻ bài viết</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <img 
              src={user?.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user?.fullName}&background=random`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <p className="font-bold">{user?.fullName}</p>
              <select 
                value={privacyStatus}
                onChange={(e) => setPrivacyStatus(e.target.value)}
                className="text-xs bg-gray-100 border-none rounded-md px-2 py-1 font-semibold focus:ring-0 cursor-pointer"
              >
                <option value="PUBLIC">Công khai</option>
                <option value="FRIENDS">Bạn bè</option>
                <option value="PRIVATE">Chỉ mình tôi</option>
              </select>
            </div>
          </div>

          <textarea
            autoFocus
            placeholder="Bạn đang nghĩ gì về bài viết này?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full border-none focus:ring-0 text-lg min-h-[100px] resize-none"
          />

          {/* Original Post Preview */}
          <div className="border rounded-xl p-3 bg-gray-50 pointer-events-none opacity-80">
            <div className="flex items-center gap-2 mb-2">
              <img 
                src={post.userAvatarUrl ? `http://localhost:8080${post.userAvatarUrl}` : `https://ui-avatars.com/api/?name=${post.userFullName}&background=random`} 
                alt="Original Avatar" 
                className="w-6 h-6 rounded-full object-cover"
              />
              <p className="font-bold text-sm">{post.userFullName}</p>
            </div>
            <p className="text-sm line-clamp-3 mb-2">{post.content}</p>
            {post.mediaUrls && post.mediaUrls.length > 0 && (
              <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                <img src={`http://localhost:8080${post.mediaUrls[0]}`} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-3 flex gap-2 border-t bg-gray-50">
           <button 
            onClick={handleCopyLink}
            className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-sm"
          >
            <LinkIcon size={16} />
            Sao chép liên kết
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-sm">
            <Send size={16} />
            Gửi trong tin nhắn
          </button>
        </div>

        <div className="p-4 border-t">
          <button
            onClick={handleShare}
            disabled={loading}
            className="w-full bg-fb-blue text-white py-2.5 rounded-xl font-bold hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Đang chia sẻ...' : 'Chia sẻ ngay'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SharePostModal;
