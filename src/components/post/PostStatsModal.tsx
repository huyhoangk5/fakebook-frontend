import React, { useEffect, useState } from 'react';
import { X, ThumbsUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { postApi } from '../../services/postApi';

interface PostStatsModalProps {
  postId: number;
  type: 'reactions' | 'shares';
  onClose: () => void;
}

const PostStatsModal: React.FC<PostStatsModalProps> = ({ postId, type, onClose }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = type === 'reactions' 
          ? await postApi.getReactions(postId)
          : await postApi.getShares(postId);
        setData(response.data.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [postId, type]);

  const getEmoji = (reactionType: string) => {
    switch (reactionType) {
      case 'LIKE': return '👍';
      case 'LOVE': return '❤️';
      case 'HAHA': return '😆';
      case 'WOW': return '😮';
      case 'SAD': return '😢';
      case 'ANGRY': return '😡';
      default: return '👍';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">
            {type === 'reactions' ? 'Người đã bày tỏ cảm xúc' : 'Người đã chia sẻ'}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fb-blue"></div>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8 text-fb-gray">
              Chưa có dữ liệu.
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {data.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <Link 
                    to={`/profile/${item.username}`} 
                    onClick={onClose}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <div className="relative shrink-0">
                      <img 
                        src={item.avatarUrl ? `http://localhost:8080${item.avatarUrl}` : `https://ui-avatars.com/api/?name=${item.fullName}&background=random`} 
                        alt={item.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-gray-100"
                      />
                      {type === 'reactions' && (
                        <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                          <span className="text-xs leading-none">{getEmoji(item.type)}</span>
                        </div>
                      )}
                    </div>
                    <span className="font-bold text-gray-900 truncate">{item.fullName}</span>
                  </Link>
                  
                  {/* Add Friend / Message buttons could go here */}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostStatsModal;
