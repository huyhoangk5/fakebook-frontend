import React from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/reduxHooks';
import { setActiveConversation } from '../../features/chatSlice';

const ConversationList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { conversations, activeConversationId } = useAppSelector(state => state.chat);

  if (conversations.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm space-y-2">
        <div className="text-4xl">💬</div>
        <p>Chưa có cuộc trò chuyện nào</p>
        <p className="text-xs">Hãy nhắn tin cho bạn bè để bắt đầu!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {conversations.map((conv) => {
        const isActive = activeConversationId === conv.id;
        const avatarUrl = conv.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.name || 'U')}&background=0084ff&color=fff&size=96`;

        return (
          <div
            key={conv.id}
            onClick={() => dispatch(setActiveConversation(conv.id))}
            className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
              isActive
                ? 'bg-blue-50'
                : 'hover:bg-gray-50'
            }`}
          >
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-12 h-12 rounded-full overflow-hidden">
                <img
                  src={avatarUrl}
                  alt={conv.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {conv.isOnline && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <h3 className={`text-sm truncate ${
                  (conv.unreadCount || 0) > 0 ? 'font-bold text-gray-900' : 'font-medium text-gray-800'
                }`}>
                  {conv.name}
                </h3>
                {conv.lastMessageAt && (
                  <span className="text-[11px] text-gray-400 whitespace-nowrap ml-2">
                    {formatTimeAgo(conv.lastMessageAt)}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center mt-0.5">
                <p className={`text-xs truncate ${
                  (conv.unreadCount || 0) > 0 ? 'font-semibold text-gray-700' : 'text-gray-500'
                }`}>
                  {conv.lastMessageContent || 'Bắt đầu cuộc trò chuyện'}
                </p>
                {(conv.unreadCount || 0) > 0 && (
                  <div className="bg-blue-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center ml-2">
                    {conv.unreadCount}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

function formatTimeAgo(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'Vừa xong';
    if (diffMin < 60) return `${diffMin} ph`;
    if (diffHr < 24) return `${diffHr} giờ`;
    if (diffDay < 7) return `${diffDay} ngày`;
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
}

export default ConversationList;
