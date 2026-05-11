import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { MoreHorizontalIcon, SendIcon } from 'lucide-react';
import { type AppDispatch, type RootState } from '../../features/store';
import {
  fetchComments,
  createComment,
  updateComment,
  deleteComment,
  toggleCommentReaction,
} from '../../features/commentSlice';

interface CommentSectionProps {
  postId: number;
  postUsername: string; // chủ bài viết — có quyền xóa mọi comment
}

const REACTIONS = [
  { type: 'LIKE', emoji: '👍' },
  { type: 'LOVE', emoji: '❤️' },
  { type: 'HAHA', emoji: '😆' },
  { type: 'WOW', emoji: '😮' },
  { type: 'SAD', emoji: '😢' },
  { type: 'ANGRY', emoji: '😡' },
];

const reactionLabel: Record<string, string> = {
  LIKE: 'Thích', LOVE: 'Yêu thích', HAHA: 'Haha',
  WOW: 'Wow', SAD: 'Buồn', ANGRY: 'Phẫn nộ',
};

const reactionColor: Record<string, string> = {
  LIKE: 'text-fb-blue', LOVE: 'text-red-500', HAHA: 'text-yellow-500',
  WOW: 'text-yellow-500', SAD: 'text-yellow-500', ANGRY: 'text-orange-600',
};

// ─── Avatar helper ──────────────────────────────────────────────────────────
function getAvatarSrc(avatarUrl: string | null | undefined, fullName: string, size = 32) {
  if (avatarUrl) return `http://localhost:8080${avatarUrl}`;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'U')}&background=random&size=${size}`;
}

// ─── Single Comment Item ────────────────────────────────────────────────────
interface CommentItemProps {
  comment: any;
  postId: number;
  postUsername: string;
  depth?: number;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, postId, postUsername, depth = 0 }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const menuRef = useRef<HTMLDivElement>(null);

  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const reactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  // Vị trí fixed cho dropdown — thoát khỏi overflow:hidden của PostCard
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);

  const isCommentOwner = currentUser?.username === comment.username;
  const isPostOwner = currentUser?.username === postUsername;
  const canEdit = isCommentOwner;
  const canDelete = isCommentOwner || isPostOwner;

  const handleMenuToggle = () => {
    if (!showMenu && menuBtnRef.current) {
      const rect = menuBtnRef.current.getBoundingClientRect();
      const dropdownHeight = (canEdit ? 1 : 0) * 36 + (canDelete ? 1 : 0) * 36 + 8;
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < dropdownHeight) {
        // Mở lên trên
        setMenuPos({ top: rect.top - dropdownHeight, left: rect.right - 144 });
      } else {
        // Mở xuống dưới
        setMenuPos({ top: rect.bottom + 4, left: rect.right - 144 });
      }
    }
    setShowMenu(v => !v);
  };

  const handleReaction = (type: string) => {
    dispatch(toggleCommentReaction({ postId, commentId: comment.id, type }));
    setShowReactions(false);
  };

  const handleQuickLike = () => {
    dispatch(toggleCommentReaction({ postId, commentId: comment.id, type: 'LIKE' }));
  };

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    await dispatch(createComment({ postId, content: replyContent.trim(), parentId: comment.id }));
    setReplyContent('');
    setShowReplyInput(false);
  };

  const handleUpdate = async () => {
    if (!editContent.trim() || editContent === comment.content) {
      setIsEditing(false);
      return;
    }
    await dispatch(updateComment({ postId, commentId: comment.id, content: editContent.trim() }));
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Xóa bình luận này?')) {
      dispatch(deleteComment({ postId, commentId: comment.id }));
    }
    setShowMenu(false);
  };

  return (
    <div className={`flex gap-2 ${depth > 0 ? 'ml-10 mt-2' : 'mt-3'}`}>
      {/* Avatar */}
      <Link to={`/profile/${comment.username}`} className="shrink-0">
        <img
          src={getAvatarSrc(comment.userAvatarUrl, comment.userFullName, 32)}
          alt="avatar"
          className="w-8 h-8 rounded-full object-cover"
        />
      </Link>

      <div className="flex-1 min-w-0">
        {/* Bubble */}
        <div className="relative inline-block max-w-full">
          {isEditing ? (
            <div className="flex gap-2 items-center">
              <input
                autoFocus
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleUpdate();
                  if (e.key === 'Escape') setIsEditing(false);
                }}
                className="bg-gray-100 rounded-2xl px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-fb-blue"
              />
              <button onClick={handleUpdate} className="text-fb-blue text-xs font-semibold">Lưu</button>
              <button onClick={() => setIsEditing(false)} className="text-gray-500 text-xs">Hủy</button>
            </div>
          ) : (
            <div className="bg-gray-100 rounded-2xl px-3 py-2 inline-block max-w-full">
              <Link to={`/profile/${comment.username}`} className="font-semibold text-sm hover:underline block">
                {comment.userFullName}
              </Link>
              <p className="text-sm whitespace-pre-wrap break-words">{comment.content}</p>
            </div>
          )}

          {/* Reaction badge */}
          {comment.reactionCount > 0 && (
            <div className="absolute -bottom-2 right-0 flex items-center gap-0.5 bg-white rounded-full shadow px-1 py-0.5 text-xs border border-gray-100">
              {comment.topReactionTypes?.slice(0, 2).map((t: string) => (
                <span key={t} className="leading-none">
                  {REACTIONS.find(r => r.type === t)?.emoji}
                </span>
              ))}
              <span className="text-gray-500 ml-0.5">{comment.reactionCount}</span>
            </div>
          )}
        </div>

        {/* Actions row */}
        <div className="flex items-center gap-3 mt-1 ml-1 text-xs text-gray-500">
          <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: vi })}</span>

          {/* Like with hover reactions */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
              reactionTimeout.current = setTimeout(() => setShowReactions(true), 400);
            }}
            onMouseLeave={() => {
              if (reactionTimeout.current) clearTimeout(reactionTimeout.current);
              reactionTimeout.current = setTimeout(() => setShowReactions(false), 200);
            }}
          >
            {showReactions && (
              <div className="absolute bottom-full left-0 z-40 mb-1">
                <div className="bg-white shadow-xl border rounded-full px-2 py-1.5 flex gap-1.5">
                  {REACTIONS.map(r => (
                    <button
                      key={r.type}
                      onClick={() => handleReaction(r.type)}
                      className="hover:scale-150 transition-transform duration-150 text-lg"
                      title={reactionLabel[r.type]}
                    >
                      {r.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              onClick={handleQuickLike}
              className={`font-semibold hover:underline ${
                comment.isLiked ? (reactionColor[comment.reactionType] || 'text-fb-blue') : ''
              }`}
            >
              {comment.isLiked ? (reactionLabel[comment.reactionType] || 'Thích') : 'Thích'}
            </button>
          </div>

          {/* Reply — chỉ top-level */}
          {depth === 0 && (
            <button
              onClick={() => setShowReplyInput(v => !v)}
              className="font-semibold hover:underline"
            >
              Phản hồi
            </button>
          )}

          {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
            <span className="italic text-gray-400">Đã chỉnh sửa</span>
          )}
        </div>

        {/* Reply input */}
        {showReplyInput && (
          <div className="flex gap-2 mt-2 ml-1 items-center">
            <img
              src={getAvatarSrc(currentUser?.avatarUrl, currentUser?.fullName || '', 28)}
              alt="me"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-1.5 gap-2">
              <input
                autoFocus
                value={replyContent}
                onChange={e => setReplyContent(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleReply(); }}
                placeholder={`Phản hồi ${comment.userFullName}...`}
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                onClick={handleReply}
                disabled={!replyContent.trim()}
                className="text-fb-blue disabled:text-gray-300"
              >
                <SendIcon size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Replies */}
        {comment.replies?.length > 0 && (
          <div>
            {comment.replies.map((reply: any) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                postUsername={postUsername}
                depth={1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Menu — hiện nếu có quyền edit hoặc delete */}
      {(canEdit || canDelete) && !isEditing && (
        <div className="relative shrink-0 self-start mt-1" ref={menuRef}>
          <button
            ref={menuBtnRef}
            onClick={handleMenuToggle}
            className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
          >
            <MoreHorizontalIcon size={16} />
          </button>

          {showMenu && menuPos && (
            <>
              <div className="fixed inset-0 z-[998]" onClick={() => setShowMenu(false)} />
              <div
                style={{ top: menuPos.top, left: menuPos.left }}
                className="fixed w-36 bg-white rounded-md shadow-lg border z-[999] py-1 text-sm"
              >
                {canEdit && (
                  <button
                    onClick={() => { setIsEditing(true); setShowMenu(false); }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 font-semibold"
                  >
                    Chỉnh sửa
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={handleDelete}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 font-semibold text-red-600"
                  >
                    Xóa
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Comment Section ────────────────────────────────────────────────────────
const CommentSection: React.FC<CommentSectionProps> = ({ postId, postUsername }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const comments = useSelector((state: RootState) => state.comment.commentsByPost[postId] || []);
  const loading = useSelector((state: RootState) => state.comment.loadingByPost[postId]);
  const [newComment, setNewComment] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchComments(postId));
  }, [postId, dispatch]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    await dispatch(createComment({ postId, content: newComment.trim(), parentId: null }));
    setNewComment('');
  };

  return (
    <div className="px-4 pb-3 border-t pt-2">
      {/* New comment input */}
      <div className="flex gap-2 items-center mt-1">
        <img
          src={getAvatarSrc(currentUser?.avatarUrl, currentUser?.fullName || '', 32)}
          alt="me"
          className="w-8 h-8 rounded-full object-cover shrink-0"
        />
        <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-2 gap-2">
          <input
            ref={inputRef}
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
            placeholder="Viết bình luận..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            disabled={!newComment.trim()}
            className="text-fb-blue disabled:text-gray-300 transition-colors"
          >
            <SendIcon size={16} />
          </button>
        </div>
      </div>

      {/* Comments list */}
      {loading && comments.length === 0 ? (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-fb-blue" />
        </div>
      ) : (
        <div>
          {comments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              postUsername={postUsername}
              depth={0}
            />
          ))}
          {!loading && comments.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-3">
              Chưa có bình luận nào. Hãy là người đầu tiên!
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
