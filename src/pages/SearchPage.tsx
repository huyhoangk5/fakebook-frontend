import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { userApi } from '../services/userApi';
import { postApi } from '../services/postApi';
import type { UserResponse } from '../types/UserResponse';
import type { PostResponse } from '../features/postSlice';
import PostCard from '../components/post/PostCard';
import AddFriendButton from '../components/ui/AddFriendButton';
import { Users, FileText, Search } from 'lucide-react';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'users' | 'posts'>('all');

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const [userRes, postRes] = await Promise.all([
        userApi.searchUsers(query),
        postApi.searchPosts(query)
      ]);
      setUsers(userRes.data.data);
      setPosts(postRes.data.data);
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 p-2 rounded-full text-fb-blue">
            <Search size={24} />
          </div>
          <h1 className="text-2xl font-bold">Kết quả tìm kiếm cho "{query}"</h1>
        </div>

        <div className="flex border-b border-gray-200">
          <button 
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'all' ? 'border-fb-blue text-fb-blue' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('all')}
          >
            Tất cả
          </button>
          <button 
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'users' ? 'border-fb-blue text-fb-blue' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('users')}
          >
            Mọi người
          </button>
          <button 
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'posts' ? 'border-fb-blue text-fb-blue' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('posts')}
          >
            Bài viết
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-fb-blue"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Users Section */}
          {(activeTab === 'all' || activeTab === 'users') && users.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex items-center gap-2 mb-4 text-gray-700">
                <Users size={20} />
                <h2 className="text-lg font-bold">Mọi người</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                       <Link to={`/profile/${user.username}`}>
                        <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-200">
                          <img 
                            src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user.fullName}&background=random`} 
                            alt={user.fullName} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </Link>
                      <div>
                        <Link to={`/profile/${user.username}`} className="font-bold hover:underline">
                          {user.fullName}
                        </Link>
                        <p className="text-sm text-gray-500">@{user.username}</p>
                      </div>
                    </div>
                    <AddFriendButton userId={user.id} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Posts Section */}
          {(activeTab === 'all' || activeTab === 'posts') && posts.length > 0 && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg shadow-sm p-4 mb-2 flex items-center gap-2 text-gray-700">
                <FileText size={20} />
                <h2 className="text-lg font-bold">Bài viết</h2>
              </div>
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {/* No results */}
          {users.length === 0 && posts.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-500">
              <Search size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-xl font-semibold">Không tìm thấy kết quả nào</p>
              <p>Hãy thử tìm kiếm với từ khóa khác.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
