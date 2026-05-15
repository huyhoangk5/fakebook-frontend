import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateAvatar, updateCover } from '../features/profileSlice';
import { fetchUserPosts, clearPosts } from '../features/postSlice';
import { updateUserAvatar } from '../features/authSlice';
import { type AppDispatch, type RootState } from '../features/store';
import { CameraIcon, PencilIcon, BookmarkIcon } from 'lucide-react';
import EditProfileModal from '../components/ui/EditProfileModal';
import CreatePost from '../components/post/CreatePost';
import PostCard from '../components/post/PostCard';
import AddFriendButton from '../components/ui/AddFriendButton';
import { MessageSquare } from 'lucide-react';

const ProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentProfile, loading, error } = useSelector((state: RootState) => state.profile);
  const { userPosts: posts } = useSelector((state: RootState) => state.post);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (username) {
      dispatch(fetchProfile(username));
      dispatch(fetchUserPosts(username));
    }
    return () => {
      dispatch(clearPosts());
    };
  }, [username, dispatch]);



  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const result = await dispatch(updateAvatar(file));
      if (updateAvatar.fulfilled.match(result)) {
        // Sync avatarUrl vào auth user để hiển thị đúng ở mọi nơi
        dispatch(updateUserAvatar(result.payload as string));
      }
      if (username) dispatch(fetchProfile(username));
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await dispatch(updateCover(file));
      if (username) dispatch(fetchProfile(username));
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Đang tải...</div>;
  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;
  if (!currentProfile) return null;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header Section */}
      <div className="bg-fb-white shadow-sm">
        <div className="max-w-5xl mx-auto">
          {/* Cover Photo */}
          <div className="relative h-48 lg:h-96 bg-gray-300 rounded-b-xl overflow-hidden group">
            {currentProfile.coverUrl ? (
              <img 
                src={`http://localhost:8080${currentProfile.coverUrl}`} 
                alt="Cover" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
            )}
            {currentProfile.ownAccount && (
              <>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    coverInputRef.current?.click();
                  }}
                  className="absolute bottom-4 right-4 bg-white px-3 py-2 rounded-md flex items-center gap-2 font-semibold text-sm shadow-md hover:bg-gray-100 z-20"
                >
                  <CameraIcon size={18} />
                  <span className="hidden md:inline">Thêm ảnh bìa</span>
                </button>
                <input 
                  type="file" 
                  ref={coverInputRef}
                  className="hidden" 
                  onChange={handleCoverChange} 
                  accept="image/*" 
                />
              </>
            )}
          </div>

          {/* Profile Info Summary */}
          <div className="px-4 pb-4 flex flex-col md:flex-row items-center md:items-end -mt-12 md:-mt-16 gap-4 md:gap-6 relative z-10">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-40 h-40 rounded-full border-4 border-fb-white overflow-hidden bg-gray-200">
                <img 
                  src={currentProfile.avatarUrl ? `http://localhost:8080${currentProfile.avatarUrl}` : `https://ui-avatars.com/api/?name=${currentProfile.fullName}&background=random&size=150`} 
                  alt="Avatar" 
                  className="w-full h-full object-cover" 
                />
              </div>
              {currentProfile.ownAccount && (
                <>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      avatarInputRef.current?.click();
                    }}
                    className="absolute bottom-2 right-2 bg-gray-200 p-2 rounded-full cursor-pointer hover:bg-gray-300 shadow-md z-20"
                  >
                    <CameraIcon size={20} />
                  </button>
                  <input 
                    type="file" 
                    ref={avatarInputRef}
                    className="hidden" 
                    onChange={handleAvatarChange} 
                    accept="image/*" 
                  />
                </>
              )}
            </div>

            {/* Name & Buttons */}
            <div className="flex-1 flex flex-col md:flex-row justify-between items-center md:items-end pb-4 w-full">
              <div className="text-center md:text-left">
                <h1 className="text-3xl font-bold">{currentProfile.fullName}</h1>
                <p className="text-fb-gray font-semibold">{currentProfile.friendCount} bạn bè</p>
              </div>
              
              <div className="flex gap-2 mt-4 md:mt-0">
                {currentProfile.ownAccount ? (
                  <>
                    <button 
                      onClick={() => setIsEditingProfile(true)}
                      className="bg-fb-blue text-white px-4 py-2 rounded-md font-semibold flex items-center gap-2 hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      <PencilIcon size={18} />
                      Chỉnh sửa trang cá nhân
                    </button>
                  </>
                ) : (
                  <>
                    <AddFriendButton userId={currentProfile.id} />
                    <button className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-md font-semibold flex items-center gap-2">
                      <MessageSquare size={18} />
                      Nhắn tin
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Tabs Navigation (Placeholder) */}
          <div className="border-t border-gray-200 mt-2">
             <div className="flex gap-4 px-4 overflow-x-auto no-scrollbar">
                <button className="py-4 border-b-4 border-fb-blue text-fb-blue font-semibold">Bài viết</button>
                <button className="py-4 text-fb-gray font-semibold hover:bg-gray-100 px-3 rounded-md">Giới thiệu</button>
                <button className="py-4 text-fb-gray font-semibold hover:bg-gray-100 px-3 rounded-md">Bạn bè</button>
                <button className="py-4 text-fb-gray font-semibold hover:bg-gray-100 px-3 rounded-md">Ảnh</button>
                {currentProfile.ownAccount && (
                  <Link
                    to="/saved-posts"
                    className="py-4 text-fb-gray font-semibold hover:bg-gray-100 px-3 rounded-md flex items-center gap-1.5"
                  >
                    <BookmarkIcon size={16} />
                    Đã lưu
                  </Link>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-4 mt-4 p-4">
        {/* Left Column: Intro */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="bg-fb-white p-4 rounded-lg shadow-sm">
            <h2 className="text-xl font-bold mb-3">Giới thiệu</h2>
            
            {(!currentProfile.ownAccount && currentProfile.privacyStatus !== 'PUBLIC' && currentProfile.friendshipStatus !== 'FRIENDS') ? (
              <div className="flex flex-col items-center py-8 text-fb-gray italic">
                <p>Thông tin trang cá nhân này là riêng tư.</p>
              </div>
            ) : (
              <>
                {currentProfile.bio ? (
                  <p className="text-center mb-4">{currentProfile.bio}</p>
                ) : (
                  currentProfile.ownAccount && <button onClick={() => setIsEditingProfile(true)} className="w-full bg-gray-100 hover:bg-gray-200 py-2 rounded-md font-semibold mb-4">Thêm tiểu sử</button>
                )}
                
                <div className="flex flex-col gap-3 text-sm">
                  {currentProfile.occupation && (
                    <div className="flex items-center gap-2">
                      <span className="text-fb-gray">💼</span>
                      <span>Làm việc tại <span className="font-bold">{currentProfile.occupation}</span></span>
                    </div>
                  )}
                  {currentProfile.education && (
                    <div className="flex items-center gap-2">
                      <span className="text-fb-gray">🎓</span>
                      <span>Từng học tại <span className="font-bold">{currentProfile.education}</span></span>
                    </div>
                  )}
                  {currentProfile.address && (
                    <div className="flex items-center gap-2">
                      <span className="text-fb-gray">🏠</span>
                      <span>Sống tại <span className="font-bold">{currentProfile.address}</span></span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Posts */}
        <div className="md:col-span-3">
          {currentProfile.ownAccount && <CreatePost />}
          
          <div className="flex flex-col">
            {posts.length > 0 ? (
              posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="bg-fb-white p-8 rounded-lg shadow-sm text-center text-fb-gray">
                <p className="font-semibold">Chưa có bài viết nào.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isEditingProfile && (
        <EditProfileModal user={currentProfile} onClose={() => setIsEditingProfile(false)} />
      )}
    </div>
  );
};

export default ProfilePage;
