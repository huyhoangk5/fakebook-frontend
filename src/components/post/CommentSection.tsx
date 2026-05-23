import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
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
import MentionSelector from './MentionSelector';
import type { UserResponse } from '../../types/UserResponse';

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

// ─── Flatten deeply nested replies (Facebook-style threading) ────────────────
// All replies are rendered at visual depth 1 regardless of tree depth.
// Each reply shows "replying to @parentUsername" for context.
function flattenReplies(replies: any[]): any[] {
  const result: any[] = [];
  for (const reply of replies) {
    result.push(reply);
    if (reply.replies?.length > 0) {
      result.push(...flattenReplies(reply.replies));
    }
  }
  return result;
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
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionedUsers, setMentionedUsers] = useState<UserResponse[]>([]);
  const replyInputRef = useRef<HTMLInputElement>(null);

  const isCommentOwner = currentUser?.username === comment.username;
  const isPostOwner = currentUser?.username === postUsername;
  const canEdit = isCommentOwner;
  const canDelete = isCommentOwner || isPostOwner;

  // Indentation logic: shift for the first four levels of replies to reach level 5.
  const getMarginLeft = () => {
    if (depth === 1) return '24px';
    if (depth >= 2 && depth <= 4) return '16px';
    return '0';
  };

  const avatarSize = depth === 0 ? 32 : (depth === 1 ? 28 : (depth <= 3 ? 24 : 20));

  const handleMenuToggle = () => {
    if (!showMenu && menuBtnRef.current) {
      const rect = menuBtnRef.current.getBoundingClientRect();
      const dropdownHeight = (canEdit ? 1 : 0) * 36 + (canDelete ? 1 : 0) * 36 + 8;
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < dropdownHeight) {
        setMenuPos({ top: rect.top - dropdownHeight, left: rect.right - 144 });
      } else {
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
    await dispatch(createComment({ 
      postId, 
      content: replyContent.trim(), 
      parentId: comment.id,
      mentionedUserIds: mentionedUsers.map(u => u.id)
    }));
    setReplyContent('');
    setMentionedUsers([]);
    setShowReplyInput(false);
  };

  const handleReplyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setReplyContent(value);

    const selectionStart = e.target.selectionStart || 0;
    const lastAtPos = value.lastIndexOf('@', selectionStart - 1);

    if (lastAtPos !== -1) {
      const textAfterAt = value.substring(lastAtPos + 1, selectionStart);
      if (!textAfterAt.includes(' ')) {
        setMentionQuery(textAfterAt);
        return;
      }
    }
    setMentionQuery(null);
  };

  const handleSelectMention = (user: UserResponse) => {
    const value = replyContent;
    const selectionStart = replyInputRef.current?.selectionStart || 0;
    const lastAtPos = value.lastIndexOf('@', selectionStart - 1);
    
    const beforeAt = value.substring(0, lastAtPos);
    const afterMention = value.substring(selectionStart);
    
    const newContent = `${beforeAt}@${user.fullName} ${afterMention}`;
    setReplyContent(newContent);
    setMentionQuery(null);
    
    if (!mentionedUsers.some(u => u.id === user.id)) {
      setMentionedUsers([...mentionedUsers, user]);
    }

    setTimeout(() => {
      if (replyInputRef.current) {
        const newPos = beforeAt.length + user.fullName.length + 2;
        replyInputRef.current.focus();
        replyInputRef.current.setSelectionRange(newPos, newPos);
      }
    }, 0);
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
    toast((t) => (
      <div className="flex flex-col gap-3">
        <span className="font-semibold text-gray-800">Xóa bình luận này?</span>
        <div className="flex gap-2 justify-end">
          <button 
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
          >
            Hủy
          </button>
          <button 
            onClick={() => {
              dispatch(deleteComment({ postId, commentId: comment.id }));
              toast.dismiss(t.id);
              toast.success('Đã xóa bình luận');
            }}
            className="px-3 py-1 text-sm bg-red-500 text-white hover:bg-red-600 rounded-md"
          >
            Xóa
          </button>
        </div>
      </div>
    ), { duration: 5000, position: 'top-center' });
    setShowMenu(false);
  };

  return (
    <div className={`flex gap-2 mt-3`} style={{ marginLeft: getMarginLeft() }}>
      {/* Avatar */}
      <Link to={`/profile/${comment.username}`} className="shrink-0">
        <img
          src={getAvatarSrc(comment.userAvatarUrl, comment.userFullName, avatarSize)}
          alt="avatar"
          style={{ width: avatarSize, height: avatarSize }}
          className="rounded-full object-cover"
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
              <Link to={`/profile/${comment.username}`} className="font-semibold text-sm hover:underline inline">
                {comment.userFullName}
              </Link>
              
              {/* Replying to context — especially useful for flattened deep replies */}
              {comment.parentUsername && depth > 0 && (
                <span className="text-sm ml-1">
                  trả lời <Link to={`/profile/${comment.parentUsername}`} className="font-semibold text-fb-blue hover:underline">@{comment.parentUsername}</Link>
                </span>
              )}

              <p className="text-sm whitespace-pre-wrap break-words mt-0.5">
                {(() => {
                  if (!comment.mentionedUsers || comment.mentionedUsers.length === 0) return comment.content;
                  
                  const sortedUsers = [...comment.mentionedUsers].sort((a: any, b: any) => b.fullName.length - a.fullName.length);
                  const names = sortedUsers.map((u: any) => u.fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
                  const regex = new RegExp(`(@(?:${names}))`, 'g');
                  const parts = comment.content.split(regex);
                  
                  return parts.map((part: string, i: number) => {
                    if (part.startsWith('@')) {
                      const name = part.substring(1);
                      const user = comment.mentionedUsers.find((u: any) => u.fullName === name);
                      if (user) {
                        return (
                          <Link key={i} to={`/profile/${user.username}`} className="font-bold text-fb-blue hover:underline">
                            {part}
                          </Link>
                        );
                      }
                    }
                    return part;
                  });
                })()}
              </p>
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

          <button
              onClick={() => setShowReplyInput(v => !v)}
              className="font-semibold hover:underline"
            >
              Phản hồi
            </button>

          {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
            <span className="italic text-gray-400">Đã chỉnh sửa</span>
          )}
        </div>

        {/* Reply input */}
        {showReplyInput && (
          <div className="flex gap-2 mt-2 ml-1 items-center">
            <img
              src={getAvatarSrc(currentUser?.avatarUrl, currentUser?.fullName || '', 20)}
              alt="me"
              className="w-5 h-5 rounded-full object-cover shrink-0"
            />
            <div className="flex-1 flex flex-col relative">
              <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-1.5 gap-2">
                <input
                  ref={replyInputRef}
                  autoFocus
                  value={replyContent}
                  onChange={handleReplyChange}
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
              {mentionQuery !== null && (
                <MentionSelector 
                  query={mentionQuery} 
                  onSelect={handleSelectMention} 
                  onClose={() => setMentionQuery(null)} 
                />
              )}
            </div>
          </div>
        )}

        {/* Replies rendering strategy:
            - Levels 0 to 4: Render child replies recursively (indented).
            - Level 5+: Flatten all descendants to avoid extreme indentation while keeping hierarchy visible via @username.
        */}
        {comment.replies?.length > 0 && depth <= 4 && (
          <div className="mt-1">
            {depth < 4 ? (
              // Indent next level
              comment.replies.map((reply: any) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  postUsername={postUsername}
                  depth={depth + 1}
                />
              ))
            ) : (
              // Level 4: Flatten all descendants and render them at depth 5.
              // We stop further recursion inside these items via the 'depth <= 4' check above.
              flattenReplies(comment.replies).map((reply: any) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  postUsername={postUsername}
                  depth={depth + 1}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Menu */}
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
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionedUsers, setMentionedUsers] = useState<UserResponse[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchComments(postId));
  }, [postId, dispatch]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    await dispatch(createComment({ 
      postId, 
      content: newComment.trim(), 
      parentId: null,
      mentionedUserIds: mentionedUsers.map(u => u.id)
    }));
    setNewComment('');
    setMentionedUsers([]);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewComment(value);

    const selectionStart = e.target.selectionStart || 0;
    const lastAtPos = value.lastIndexOf('@', selectionStart - 1);

    if (lastAtPos !== -1) {
      const textAfterAt = value.substring(lastAtPos + 1, selectionStart);
      if (!textAfterAt.includes(' ')) {
        setMentionQuery(textAfterAt);
        return;
      }
    }
    setMentionQuery(null);
  };

  const handleSelectMention = (user: UserResponse) => {
    const value = newComment;
    const selectionStart = inputRef.current?.selectionStart || 0;
    const lastAtPos = value.lastIndexOf('@', selectionStart - 1);
    
    const beforeAt = value.substring(0, lastAtPos);
    const afterMention = value.substring(selectionStart);
    
    const newContent = `${beforeAt}@${user.fullName} ${afterMention}`;
    setNewComment(newContent);
    setMentionQuery(null);
    
    if (!mentionedUsers.some(u => u.id === user.id)) {
      setMentionedUsers([...mentionedUsers, user]);
    }

    setTimeout(() => {
      if (inputRef.current) {
        const newPos = beforeAt.length + user.fullName.length + 2;
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newPos, newPos);
      }
    }, 0);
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
        <div className="flex-1 flex flex-col relative">
          <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3 py-2 gap-2">
            <input
              ref={inputRef}
              value={newComment}
              onChange={handleInputChange}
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
          {mentionQuery !== null && (
            <MentionSelector 
              query={mentionQuery} 
              onSelect={handleSelectMention} 
              onClose={() => setMentionQuery(null)} 
            />
          )}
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
