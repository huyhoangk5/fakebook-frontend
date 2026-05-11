import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSavedPosts } from '../features/postSlice';
import { type AppDispatch, type RootState } from '../features/store';
import Navbar from '../components/ui/Navbar';
import PostCard from '../components/post/PostCard';
import { BookmarkIcon } from 'lucide-react';

const SavedPostsPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { savedPosts: posts, loading } = useSelector((state: RootState) => state.post);

  useEffect(() => {
    dispatch(fetchSavedPosts());
  }, [dispatch]);

  return (
    <div className="bg-fb-bg min-h-screen">
      <Navbar />
      <div className="max-w-xl mx-auto py-4 px-2">
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4 flex items-center gap-3">
          <div className="bg-yellow-100 p-2 rounded-full text-yellow-600">
            <BookmarkIcon size={24} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Bài viết đã lưu</h1>
            <p className="text-fb-gray text-sm">Chỉ bạn mới có thể xem danh sách này</p>
          </div>
        </div>

        {loading && posts.length === 0 ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fb-blue"></div>
          </div>
        ) : (
          <div className="flex flex-col">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            
            {!loading && posts.length === 0 && (
              <div className="bg-fb-white p-8 rounded-lg text-center text-fb-gray shadow-sm">
                <p className="text-lg font-semibold text-fb-gray">Bạn chưa lưu bài viết nào.</p>
                <p>Hãy lưu những bài viết quan trọng để xem lại sau!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedPostsPage;
