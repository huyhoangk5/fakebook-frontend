import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllPosts } from '../features/postSlice';
import { type AppDispatch, type RootState } from '../features/store';
import Navbar from '../components/ui/Navbar';
import CreatePost from '../components/post/CreatePost';
import PostCard from '../components/post/PostCard';

const HomePage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { feedPosts: posts, loading } = useSelector((state: RootState) => state.post);

  useEffect(() => {
    dispatch(fetchAllPosts());
  }, [dispatch]);

  return (
    <div className="bg-fb-bg min-h-screen">
      <Navbar />
      <div className="max-w-xl mx-auto py-4 px-2">
        <CreatePost />
        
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
                <p className="text-lg font-semibold">Chưa có bài viết nào.</p>
                <p>Hãy là người đầu tiên chia sẻ điều gì đó!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
