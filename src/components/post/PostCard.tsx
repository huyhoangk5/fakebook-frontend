import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { MoreHorizontalIcon, ThumbsUpIcon, MessageCircleIcon, Share2Icon, BookmarkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { type AppDispatch, type RootState } from '../../features/store';
import { toggleReactionPost, deleteExistingPost, toggleSavePost } from '../../features/postSlice';
import CreatePostModal from './CreatePostModal';
import CommentSection from './CommentSection';
import Toast from '../ui/Toast';

interface PostCardProps {
  post: any;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  // Đọc trạng thái mới nhất từ store — merge từ tất cả list để luôn có isSaved/reactionType đúng
  const livePost = useSelector((state: RootState) => {
    const { feedPosts, userPosts, savedPosts } = state.post;
    // Tìm trong feedPosts hoặc userPosts (có đầy đủ data nhất)
    const base = feedPosts.find(p => p.id === post.id)
               ?? userPosts.find(p => p.id === post.id)
               ?? post;
    // isSaved: kiểm tra savedPosts là source of truth
    const inSaved = savedPosts.some(p => p.id === post.id);
    return { ...base, isSaved: inSaved };
  });
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Đếm comment từ store (luôn cập nhật sau khi thêm/xóa)
  const commentCount = useSelector((state: RootState) => {
    const comments = state.comment.commentsByPost[post.id];
    if (!comments) return livePost.commentCount ?? 0;
    // Tổng = top-level + tất cả replies
    return comments.reduce((sum: number, c: any) => sum + 1 + (c.replies?.length || 0), 0);
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleLike = () => {
    dispatch(toggleReactionPost({ postId: post.id, type: 'LIKE' }));
  };

  const handleReaction = (type: string) => {
    dispatch(toggleReactionPost({ postId: post.id, type }));
    setShowReactions(false);
  };

  const handleSave = async () => {
    const wasSaved = livePost.isSaved;
    try {
      await dispatch(toggleSavePost(post.id)).unwrap();
      showToast(wasSaved ? 'Đã bỏ lưu bài viết' : 'Đã lưu bài viết thành công!');
      setShowMenu(false);
    } catch (error: any) {
      showToast(error || 'Có lỗi xảy ra', 'error');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
      await dispatch(deleteExistingPost(post.id));
    }
    setShowMenu(false);
  };

  const isVideo = (url: string) => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
  };

  const isOwner = currentUser?.username === post.username;

  return (
    <div className="bg-fb-white rounded-lg shadow-sm mb-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <Link to={`/profile/${post.username}`} className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
            <img 
              src={post.userAvatarUrl ? `http://localhost:8080${post.userAvatarUrl}` : `https://ui-avatars.com/api/?name=${post.userFullName}&background=random&size=40`} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
            />
          </Link>
          <div>
            <Link to={`/profile/${post.username}`} className="font-bold hover:underline">{post.userFullName}</Link>
            <p className="text-fb-gray text-xs flex items-center gap-1">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: vi })}
              <span>•</span>
              <span title={post.privacyStatus}>
                {post.privacyStatus === 'PUBLIC' && '🌍'}
                {post.privacyStatus === 'FRIENDS' && '👥'}
                {post.privacyStatus === 'PRIVATE' && '🔒'}
              </span>
            </p>
          </div>
        </div>

        {/* Menu button — hiện với tất cả user đã đăng nhập */}
        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <MoreHorizontalIcon size={20} className="text-fb-gray" />
          </button>
          
          {showMenu && (
            <>
              {/* Overlay để đóng menu khi click ra ngoài */}
              <div className="fixed inset-0 z-20" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-md shadow-lg border z-30 py-1">
                {/* Lưu bài viết — hiện với tất cả */}
                <button 
                  onClick={handleSave}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm font-semibold flex items-center gap-2"
                >
                  <BookmarkIcon size={16} className={livePost.isSaved ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'} />
                  {livePost.isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
                </button>

                {/* Chỉnh sửa / Xóa — chỉ chủ bài viết */}
                {isOwner && (
                  <>
                    <div className="border-t border-gray-100 my-1" />
                    <button 
                      onClick={() => {
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm font-semibold"
                    >
                      Chỉnh sửa bài viết
                    </button>
                    <button 
                      onClick={handleDelete}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm font-semibold text-red-600"
                    >
                      Xóa bài viết
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-2">
        <p className="text-sm whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* Media */}
      {post.mediaUrls && post.mediaUrls.length > 0 && (
        <div className={`mt-2 grid gap-1 ${
          post.mediaUrls.length === 1 ? 'grid-cols-1' : 
          post.mediaUrls.length === 2 ? 'grid-cols-2' : 
          'grid-cols-2'
        }`}>
          {post.mediaUrls.map((url: string, index: number) => (
            <div 
              key={index} 
              className={`${post.mediaUrls.length === 3 && index === 0 ? 'col-span-2' : ''} overflow-hidden bg-black flex items-center justify-center`}
            >
              {isVideo(url) ? (
                <video 
                  src={`http://localhost:8080${url}`} 
                  controls 
                  className="w-full max-h-[500px]"
                />
              ) : (
                <img 
                  src={`http://localhost:8080${url}`} 
                  alt="Post content" 
                  className="w-full h-full object-cover max-h-[500px] hover:brightness-95 transition-all cursor-pointer" 
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="px-4 py-2 flex justify-between text-fb-gray text-sm">
        <div className="flex items-center gap-1">
          <div className="flex -space-x-1 items-center">
            {livePost.topReactionTypes && livePost.topReactionTypes.length > 0 ? (
              livePost.topReactionTypes.slice(0, 3).map((type: string) => (
                <div key={type} className="rounded-full bg-white ring-1 ring-white">
                  {type === 'LIKE' && <ThumbsUpIcon size={14} className="bg-blue-500 text-white p-0.5 rounded-full fill-white" />}
                  {type === 'LOVE' && <span className="text-sm leading-none">❤️</span>}
                  {type === 'HAHA' && <span className="text-sm leading-none">😆</span>}
                  {type === 'WOW' && <span className="text-sm leading-none">😮</span>}
                  {type === 'SAD' && <span className="text-sm leading-none">😢</span>}
                  {type === 'ANGRY' && <span className="text-sm leading-none">😡</span>}
                </div>
              ))
            ) : (
              livePost.likeCount > 0 && (
                <div className="bg-blue-500 rounded-full p-1">
                  <ThumbsUpIcon size={12} className="text-white fill-white" />
                </div>
              )
            )}
          </div>
          {livePost.likeCount > 0 && <span className="ml-1">{livePost.likeCount}</span>}
        </div>
        <div className="flex gap-3">
          {commentCount > 0 && (
            <button
              onClick={() => setShowComments(v => !v)}
              className="hover:underline"
            >
              {commentCount} bình luận
            </button>
          )}
          {post.shareCount > 0 && <span>{post.shareCount} lượt chia sẻ</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex px-4 py-1 relative border-t">
        {/* Reaction Section */}
        <div 
          className="flex-1 relative group"
          onMouseEnter={() => setShowReactions(true)}
          onMouseLeave={() => setShowReactions(false)}
        >
          {/* Reaction Hover Menu */}
          {showReactions && (
            <div className="absolute bottom-full left-0 z-40 pb-3">
              <div className="bg-white shadow-xl border rounded-full p-2 flex gap-2 animate-in slide-in-from-bottom-2 duration-200">
                {[
                  { type: 'LIKE', emoji: '👍' },
                  { type: 'LOVE', emoji: '❤️' },
                  { type: 'HAHA', emoji: '😆' },
                  { type: 'WOW', emoji: '😮' },
                  { type: 'SAD', emoji: '😢' },
                  { type: 'ANGRY', emoji: '😡' }
                ].map((reaction) => (
                  <button
                    key={reaction.type}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReaction(reaction.type);
                    }}
                    className="hover:scale-150 transition-transform duration-200 text-2xl p-1"
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button 
            onClick={handleLike}
            className={`w-full flex items-center justify-center gap-2 py-2 hover:bg-gray-100 rounded-md font-semibold transition-colors ${
              livePost.reactionType === 'LIKE' ? 'text-fb-blue' : 
              livePost.reactionType === 'LOVE' ? 'text-red-500' :
              livePost.reactionType === 'HAHA' ? 'text-yellow-600' :
              livePost.reactionType === 'WOW' ? 'text-yellow-600' :
              livePost.reactionType === 'SAD' ? 'text-yellow-600' :
              livePost.reactionType === 'ANGRY' ? 'text-orange-700' :
              'text-fb-gray'
            }`}
          >
            {livePost.reactionType === 'LIKE' ? <ThumbsUpIcon size={20} className="fill-fb-blue" /> :
             livePost.reactionType === 'LOVE' ? <span className="text-xl">❤️</span> :
             livePost.reactionType === 'HAHA' ? <span className="text-xl">😆</span> :
             livePost.reactionType === 'WOW' ? <span className="text-xl">😮</span> :
             livePost.reactionType === 'SAD' ? <span className="text-xl">😢</span> :
             livePost.reactionType === 'ANGRY' ? <span className="text-xl">😡</span> :
             <ThumbsUpIcon size={20} />}
            <span>
              {livePost.reactionType === 'LIKE' ? 'Thích' : 
               livePost.reactionType === 'LOVE' ? 'Yêu thích' :
               livePost.reactionType === 'HAHA' ? 'Haha' :
               livePost.reactionType === 'WOW' ? 'Wow' :
               livePost.reactionType === 'SAD' ? 'Buồn' :
               livePost.reactionType === 'ANGRY' ? 'Phẫn nộ' :
               'Thích'}
            </span>
          </button>
        </div>

        <button
          onClick={() => setShowComments(v => !v)}
          className={`flex-1 flex items-center justify-center gap-2 py-2 hover:bg-gray-100 rounded-md font-semibold transition-colors ${showComments ? 'text-fb-blue' : 'text-fb-gray'}`}
        >
          <MessageCircleIcon size={20} />
          <span>Bình luận</span>
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-gray-100 rounded-md text-fb-gray font-semibold transition-colors">
          <Share2Icon size={20} />
          <span>Chia sẻ</span>
        </button>
      </div>

      {showComments && (
        <CommentSection postId={post.id} postUsername={post.username} />
      )}

      {isEditing && (
        <CreatePostModal 
          post={post} 
          onClose={() => setIsEditing(false)} 
        />
      )}

      {/* Toast notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default PostCard;
