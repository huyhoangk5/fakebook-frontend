import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateAvatar, updateCover } from '../features/profileSlice';
import { fetchUserPosts, clearPosts } from '../features/postSlice';
import { updateUserAvatar } from '../features/authSlice';
import { type AppDispatch, type RootState } from '../features/store';
import { CameraIcon, BookmarkIcon, MoreHorizontal, Search, UserMinus, UserPlus } from 'lucide-react';
import EditProfileModal from '../components/ui/EditProfileModal';
import CreatePost from '../components/post/CreatePost';
import PostCard from '../components/post/PostCard';
import AddFriendButton from '../components/ui/AddFriendButton';
import { MessageSquare, X, Briefcase, GraduationCap, Home, Heart, Palette, Clock, Play } from 'lucide-react';
import Lightbox from '../components/common/Lightbox';
import { getOrCreateConversation } from '../features/chatSlice';

const isVideo = (url: string) => {
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
  return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
};
import friendApi from '../services/friendApi';
import { postApi } from '../services/postApi';
import { userApi } from '../services/userApi';

const ProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { currentProfile, loading, error } = useSelector((state: RootState) => state.profile);
  const { userPosts: posts } = useSelector((state: RootState) => state.post);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [friends, setFriends] = useState<any[]>([]);
  const [friendsPage, setFriendsPage] = useState(1);
  const [hasMoreFriends, setHasMoreFriends] = useState(true);
  const [friendSearch, setFriendSearch] = useState('');
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [showPrivacyDropdown, setShowPrivacyDropdown] = useState(false);
  const [friendsToShow, setFriendsToShow] = useState(10);
  const [friendSort, setFriendSort] = useState<'name' | 'mutual'>('name');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (username) {
      dispatch(fetchProfile(username));
      dispatch(fetchUserPosts(username));
      setFriendsPage(1);
      setFriends([]);
    }
    return () => {
      dispatch(clearPosts());
    };
  }, [username, dispatch]);

  useEffect(() => {
    if (currentProfile?.id) {
      loadFriends(true);
    }
  }, [currentProfile?.id]);

  useEffect(() => {
    if (activeTab === 'saved' && currentProfile?.ownAccount) {
      fetchSavedPosts();
    }
  }, [activeTab, currentProfile?.ownAccount]);

  const fetchSavedPosts = async () => {
    try {
      const response = await postApi.getSavedPosts();
      setSavedPosts(response.data.data);
    } catch (error) {
      console.error("Failed to fetch saved posts", error);
    }
  };

  const loadFriends = async (reset = false) => {
    if (!currentProfile?.id) return;
    try {
      const response = await friendApi.getFriends(currentProfile.id);
      const allFriends = response.data.data;
      setFriends(allFriends);
      setHasMoreFriends(false); // For now, the API returns all, adjust if pagination is added
    } catch (error) {
      console.error("Failed to fetch friends", error);
    }
  };

  const handleUpdatePrivacy = async (privacy: string) => {
    try {
      await userApi.updateProfile({ ...currentProfile, privacyStatus: privacy });
      dispatch(fetchProfile(username!));
      setShowPrivacyDropdown(false);
    } catch (error) {
      console.error("Failed to update privacy", error);
    }
  };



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
      <div className="bg-fb-white shadow-sm rounded-b-xl overflow-hidden">
        <div className="max-w-5xl mx-auto">
          {/* Cover Photo */}
          <div 
            className="relative h-48 lg:h-96 bg-gray-300 rounded-b-xl overflow-hidden group cursor-pointer"
            onClick={() => currentProfile.coverUrl && setSelectedImage(`http://localhost:8080${currentProfile.coverUrl}`)}
          >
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
            <div className="relative group cursor-pointer" onClick={() => setSelectedImage(currentProfile.avatarUrl ? `http://localhost:8080${currentProfile.avatarUrl}` : `https://ui-avatars.com/api/?name=${currentProfile.fullName}&background=random&size=150`)}>
              <div className="w-40 h-40 rounded-full border-4 border-fb-white overflow-hidden bg-gray-200 shadow-lg">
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
                {/* Friend avatars summary could go here */}
              </div>
              
              <div className="flex gap-2 mt-4 md:mt-0 relative">
                {currentProfile.ownAccount ? (
                  <>
                    <button 
                      onClick={() => setIsEditingProfile(true)}
                      className="bg-gray-200 text-black px-4 py-2 rounded-md font-semibold flex items-center gap-2 hover:bg-gray-300 transition-colors"
                    >
                      Chỉnh sửa trang cá nhân
                    </button>
                    <div className="relative">
                      <button 
                        onClick={() => setShowPrivacyDropdown(!showPrivacyDropdown)}
                        className="bg-gray-200 p-2 rounded-md hover:bg-gray-300 transition-colors"
                      >
                        <MoreHorizontal size={20} />
                      </button>
                      {showPrivacyDropdown && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl border z-50 p-1">
                          <p className="text-xs font-bold text-gray-500 px-3 py-2 border-b">QUYỀN RIÊNG TƯ</p>
                          <button onClick={() => handleUpdatePrivacy('PUBLIC')} className={`w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm ${currentProfile.privacyStatus === 'PUBLIC' ? 'bg-blue-50 text-fb-blue font-bold' : ''}`}>Công khai</button>
                          <button onClick={() => handleUpdatePrivacy('FRIENDS')} className={`w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm ${currentProfile.privacyStatus === 'FRIENDS' ? 'bg-blue-50 text-fb-blue font-bold' : ''}`}>Bạn bè</button>
                          <button onClick={() => handleUpdatePrivacy('PRIVATE')} className={`w-full text-left px-3 py-2 hover:bg-gray-100 rounded-md text-sm ${currentProfile.privacyStatus === 'PRIVATE' ? 'bg-blue-50 text-fb-blue font-bold' : ''}`}>Chỉ mình tôi</button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <AddFriendButton userId={currentProfile.id} />
                    <button 
                      onClick={async () => {
                        try {
                          await dispatch(getOrCreateConversation(currentProfile.id)).unwrap();
                          navigate('/messages');
                        } catch (error) {
                          console.error("Failed to start conversation", error);
                        }
                      }}
                      className="bg-fb-blue text-white hover:bg-blue-600 px-4 py-2 rounded-md font-semibold flex items-center gap-2 transition-all active:scale-95"
                    >
                      <MessageSquare size={18} />
                      Nhắn tin
                    </button>
                    <button className="bg-gray-200 p-2 rounded-md hover:bg-gray-300 transition-colors">
                      <MoreHorizontal size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="border-t border-gray-200 mt-2">
             <div className="flex gap-1 px-4 overflow-x-auto no-scrollbar">
                {[
                  { id: 'posts', label: 'Bài viết' },
                  { id: 'about', label: 'Giới thiệu' },
                  { id: 'friends', label: 'Bạn bè' },
                  { id: 'photos', label: 'Ảnh' },
                  ...(currentProfile.ownAccount ? [{ id: 'saved', label: 'Đã lưu' }] : [])
                ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-4 font-semibold relative transition-colors hover:bg-gray-100 rounded-md ${activeTab === tab.id ? 'text-fb-blue' : 'text-fb-gray'}`}
                  >
                    {tab.label}
                    {activeTab === tab.id && <div className="absolute bottom-0 left-4 right-4 h-1 bg-fb-blue rounded-t-full" />}
                  </button>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto mt-4 p-4 min-h-[400px]">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Left Column */}
            <div className="md:col-span-2 flex flex-col gap-4">
              {/* Intro Box */}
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
                    
                    <div className="flex flex-col gap-4 text-sm text-gray-700">
                      {currentProfile.occupation && (
                        <div className="flex items-center gap-3">
                          <Briefcase size={20} className="text-gray-500" />
                          <span>Làm việc tại <span className="font-bold text-gray-900">{currentProfile.occupation}</span></span>
                        </div>
                      )}
                      {currentProfile.education && (
                        <div className="flex items-center gap-3">
                          <GraduationCap size={20} className="text-gray-500" />
                          <span>Từng học tại <span className="font-bold text-gray-900">{currentProfile.education}</span></span>
                        </div>
                      )}
                      {currentProfile.address && (
                        <div className="flex items-center gap-3">
                          <Home size={20} className="text-gray-500" />
                          <span>Sống tại <span className="font-bold text-gray-900">{currentProfile.address}</span></span>
                        </div>
                      )}
                      <div 
                        onClick={() => setActiveTab('about')}
                        className="flex items-center gap-3 group cursor-pointer"
                      >
                        <Clock size={20} className="text-gray-500" />
                        <span className="text-fb-blue font-semibold hover:underline">Xem thông tin giới thiệu của {currentProfile.fullName}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Photos Box */}
              <div className="bg-fb-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-xl font-bold text-gray-900">Ảnh</h2>
                  <button onClick={() => setActiveTab('photos')} className="text-fb-blue hover:bg-gray-100 px-2 py-1 rounded-md text-sm font-medium">Xem tất cả ảnh</button>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
                  {posts.flatMap(p => p.mediaUrls.map(url => ({ url, postId: p.id }))).slice(0, 9).map((item, i) => (
                    <Link 
                      key={i} 
                      to={`/post/${item.postId}`}
                      className="aspect-square cursor-pointer hover:brightness-90 transition-all relative group bg-gray-100"
                    >
                      {isVideo(item.url) ? (
                        <div className="w-full h-full flex items-center justify-center relative">
                           <video src={`http://localhost:8080${item.url}`} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                              <Play size={24} className="text-white fill-white opacity-80" />
                           </div>
                        </div>
                      ) : (
                        <img src={`http://localhost:8080${item.url}`} alt="" className="w-full h-full object-cover" />
                      )}
                    </Link>
                  ))}
                  {posts.flatMap(p => p.mediaUrls).length === 0 && (
                    <div className="col-span-3 py-8 text-center text-fb-gray text-sm italic">Chưa có ảnh nào.</div>
                  )}
                </div>
              </div>

              {/* Friends Box */}
              <div className="bg-fb-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-1">
                  <h2 className="text-xl font-bold text-gray-900">Bạn bè</h2>
                  <button onClick={() => setActiveTab('friends')} className="text-fb-blue hover:bg-gray-100 px-2 py-1 rounded-md text-sm font-medium">Xem tất cả bạn bè</button>
                </div>
                <p className="text-fb-gray text-sm mb-3">{currentProfile.friendCount} người bạn</p>
                <div className="grid grid-cols-3 gap-2">
                  {friends.slice(0, 6).map((friend: any) => (
                    <Link key={friend.id} to={`/profile/${friend.username}`} className="flex flex-col gap-1">
                      <div className="aspect-square rounded-lg overflow-hidden bg-gray-200">
                        <img 
                          src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${friend.fullName}&background=random`} 
                          alt={friend.fullName} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs font-bold truncate">{friend.fullName}</span>
                    </Link>
                  ))}
                  {friends.length === 0 && (
                    <div className="col-span-3 py-8 text-center text-fb-gray text-sm italic">Chưa có bạn bè nào.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Posts */}
            <div className="md:col-span-3">
              {currentProfile.ownAccount && <CreatePost />}
              
              <div className="flex flex-col gap-4">
                <div className="bg-fb-white p-4 rounded-lg shadow-sm flex justify-between items-center">
                  <h2 className="text-xl font-bold">Bài viết</h2>
                  <div className="flex gap-2">
                    <button className="bg-gray-200 hover:bg-gray-300 px-3 py-1.5 rounded-md flex items-center gap-2 text-sm font-semibold">
                      <span>⚙️</span> Bộ lọc
                    </button>
                    <button className="bg-gray-200 hover:bg-gray-300 px-3 py-1.5 rounded-md flex items-center gap-2 text-sm font-semibold">
                      <span>📋</span> Quản lý bài viết
                    </button>
                  </div>
                </div>

                {posts.length > 0 ? (
                  posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                ) : (
                  <div className="bg-fb-white p-12 rounded-lg shadow-sm text-center text-fb-gray">
                    <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                       <BookmarkIcon size={32} />
                    </div>
                    <p className="font-bold text-lg text-black">Chưa có bài viết nào</p>
                    <p>Khi {currentProfile.fullName} đăng bài viết, bài viết sẽ xuất hiện tại đây.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="bg-fb-white rounded-xl shadow-sm p-8 space-y-10">
            <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-gray-100">Giới thiệu</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {/* Overview Group */}
              <section className="space-y-6">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Tổng quan</h3>
                <div className="space-y-6">
                  {currentProfile.occupation && (
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-fb-blue shadow-sm border border-gray-100">
                        <Briefcase size={22} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Công ty: {currentProfile.occupation}</p>
                        <p className="text-xs text-gray-500 font-medium">Nơi làm việc hiện tại</p>
                      </div>
                    </div>
                  )}
                  {currentProfile.education && (
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-fb-blue shadow-sm border border-gray-100">
                        <GraduationCap size={22} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Học vấn: {currentProfile.education}</p>
                        <p className="text-xs text-gray-500 font-medium">Trường học</p>
                      </div>
                    </div>
                  )}
                  {currentProfile.address && (
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-fb-blue shadow-sm border border-gray-100">
                        <Home size={22} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Sống tại {currentProfile.address}</p>
                        <p className="text-xs text-gray-500 font-medium">Tỉnh/Thành phố</p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Relationship & Personal */}
              <section className="space-y-6">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Mối quan hệ & Thông tin cá nhân</h3>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-fb-blue shadow-sm border border-gray-100">
                      <Heart size={22} />
                    </div>
                    <div className="flex-1 flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-gray-900">{currentProfile.relationshipStatus || 'Chưa cập nhật'}</p>
                        <p className="text-xs text-gray-500 font-medium">Tình trạng mối quan hệ</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-fb-blue shadow-sm border border-gray-100">
                      <Palette size={22} />
                    </div>
                    <div className="flex-1 flex justify-between items-center">
                      <div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(currentProfile.hobbies?.split(',') || []).map((h: string) => (
                            <span key={h} className="text-xs font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-md">{h.trim()}</span>
                          ))}
                          {!currentProfile.hobbies && <span className="text-xs text-gray-400 italic">Chưa cập nhật sở thích</span>}
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-1">Sở thích</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* No additional edit buttons as per request */}
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="bg-fb-white rounded-xl shadow-sm p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b border-gray-50 pb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Bạn bè</h2>
                <span className="text-gray-500 font-medium">({friends.length})</span>
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                   <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                   <input 
                    type="text" 
                    placeholder="Tìm kiếm trong danh sách bạn bè" 
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-fb-blue/20 transition-all text-sm"
                    value={friendSearch}
                    onChange={(e) => setFriendSearch(e.target.value)}
                   />
                </div>
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setFriendSort('name')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${friendSort === 'name' ? 'bg-white shadow-sm text-fb-blue' : 'text-gray-500 hover:bg-gray-200'}`}
                  >
                    Tên
                  </button>
                  <button 
                    onClick={() => setFriendSort('mutual')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${friendSort === 'mutual' ? 'bg-white shadow-sm text-fb-blue' : 'text-gray-500 hover:bg-gray-200'}`}
                  >
                    Bạn chung
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {friends
                .filter(f => f.fullName.toLowerCase().includes(friendSearch.toLowerCase()))
                .sort((a, b) => {
                  if (friendSort === 'name') return a.fullName.localeCompare(b.fullName);
                  return (b.mutualFriends || 0) - (a.mutualFriends || 0);
                })
                .slice(0, friendsToShow)
                .map((friend) => (
                  <div key={friend.id} className="flex items-center gap-4 p-4 border border-gray-50 rounded-xl hover:bg-gray-50 transition-all bg-white shadow-sm">
                    <Link to={`/profile/${friend.username}`} className="flex-shrink-0">
                       <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 border border-gray-50">
                          <img 
                            src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${friend.fullName}&background=random`} 
                            alt={friend.fullName} 
                            className="w-full h-full object-cover"
                          />
                       </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                       <Link to={`/profile/${friend.username}`} className="font-bold text-lg text-gray-900 hover:text-fb-blue hover:underline block truncate mb-0.5">
                          {friend.fullName}
                       </Link>
                       <p className="text-sm text-gray-500 font-normal">{friend.mutualFriends || 0} bạn chung</p>
                    </div>
                    <div className="flex-shrink-0 ml-2">
                       {currentProfile.ownAccount ? (
                          <button 
                            onClick={() => friendApi.unfriend(friend.id).then(() => loadFriends())}
                            className="bg-gray-100 hover:bg-red-50 hover:text-red-600 px-4 py-2 rounded-lg font-bold text-sm transition-all border border-gray-200 hover:border-red-100"
                          >
                             Hủy kết bạn
                          </button>
                       ) : (
                          <AddFriendButton userId={friend.id} />
                       )}
                    </div>
                  </div>
                ))}
            </div>
            {friends.length > friendsToShow && (
              <button 
                onClick={() => setFriendsToShow(prev => prev + 10)}
                className="w-full mt-8 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl font-bold text-gray-500 border border-gray-100 transition-all"
              >
                Xem thêm bạn bè
              </button>
            )}
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="bg-fb-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-8 border-b border-gray-50 pb-6">
              <h2 className="text-2xl font-bold text-gray-900">Ảnh & Video</h2>
            </div>
            
            <div className="space-y-12">
               {(() => {
                 const allMedia = posts.flatMap(p => p.mediaUrls.map(url => ({ url, postId: p.id, date: new Date(p.createdAt) })));
                 const groups: { [key: string]: { url: string; postId: number; date: Date }[] } = {};
                 
                 allMedia.forEach(m => {
                   const key = `${m.date.getMonth() + 1}/${m.date.getFullYear()}`;
                   if (!groups[key]) groups[key] = [];
                   groups[key].push(m);
                 });

                 return Object.entries(groups).sort((a, b) => {
                   const [m1, y1] = a[0].split('/').map(Number);
                   const [m2, y2] = b[0].split('/').map(Number);
                   return y2 - y1 || m2 - m1;
                 }).map(([key, mediaList]) => {
                   const [month, year] = key.split('/');
                   return (
                     <div key={key} className="space-y-4">
                       <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                         Tháng {month} năm {year}
                         <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{mediaList.length} ảnh/video</span>
                       </h3>
                       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                         {mediaList.map((m, i) => (
                           <Link 
                             key={i} 
                             to={`/post/${m.postId}`}
                             className="aspect-square rounded-xl overflow-hidden bg-gray-100 cursor-pointer group relative shadow-inner"
                           >
                             {isVideo(m.url) ? (
                               <div className="w-full h-full flex items-center justify-center relative bg-gray-200">
                                  <video src={`http://localhost:8080${m.url}`} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center group-hover:bg-black/20 transition-all">
                                     <Play size={28} className="text-white fill-white opacity-90 shadow-2xl" />
                                  </div>
                               </div>
                             ) : (
                               <>
                                 <img src={`http://localhost:8080${m.url}`} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                                 <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                               </>
                             )}
                           </Link>
                         ))}
                       </div>
                     </div>
                   );
                 });
               })()}
               {posts.flatMap(p => p.mediaUrls).length === 0 && (
                  <div className="py-20 text-center text-gray-400 font-medium italic">Chưa có ảnh nào được đăng.</div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'saved' && currentProfile.ownAccount && (
          <div className="bg-fb-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-white">
              <h2 className="text-2xl font-bold text-gray-900">Bài viết đã lưu</h2>
              <p className="text-sm text-gray-500 mt-1">Chỉ bạn mới có thể xem những bài viết này</p>
            </div>
            <div className="p-6 bg-gray-50/30 space-y-4">
              {savedPosts.length > 0 ? (
                savedPosts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                <div className="bg-white p-20 rounded-xl shadow-sm text-center text-gray-400 border border-gray-100">
                   <BookmarkIcon size={48} className="mx-auto mb-4 opacity-10" />
                   <p className="text-lg font-bold text-gray-900">Chưa có bài viết nào được lưu</p>
                   <p className="text-sm mt-1">Khi bạn lưu bài viết, chúng sẽ xuất hiện ở đây để bạn dễ dàng tìm lại.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {isEditingProfile && (
        <EditProfileModal user={currentProfile} onClose={() => setIsEditingProfile(false)} />
      )}

      {selectedImage && (
        <Lightbox imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />
      )}
    </div>
  );
};

export default ProfilePage;
