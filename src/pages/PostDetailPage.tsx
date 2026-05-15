import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PostCard from '../components/post/PostCard';
import { Home } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';

const PostDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/posts/${id}`);
        setPost(response.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không tìm thấy bài viết');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-8 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fb-blue"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center">
        <p className="text-fb-gray mb-4">{error || 'Bài viết không tồn tại'}</p>
        <button 
          onClick={() => navigate('/')}
          className="text-fb-blue font-semibold hover:underline"
        >
          Trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-4 px-2">
      <button 
        onClick={() => navigate('/')}
        className="flex items-center gap-2 mb-4 text-fb-gray hover:text-fb-blue transition-colors font-semibold"
      >
        <Home size={20} />
        Trang chủ
      </button>
      <PostCard post={post} />
    </div>
  );
};

export default PostDetailPage;
