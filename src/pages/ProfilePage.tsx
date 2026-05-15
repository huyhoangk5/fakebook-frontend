import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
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
import { MessageSquare, X } from 'lucide-react';
import Lightbox from '../components/common/Lightbox';
import friendApi from '../services/friendApi';
import { postApi } from '../services/postApi';
import { userApi } from '../services/userApi';

const ProfilePage = () => {
  const { username } = useParams<{ username: string }>();
  const dispatch = useDispatch<AppDispatch>();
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
                    <button className="bg-fb-blue text-white hover:bg-blue-600 px-4 py-2 rounded-md font-semibold flex items-center gap-2">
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
                    
                    <div className="flex flex-col gap-3 text-sm">
                      {currentProfile.occupation && (
                        <div className="flex items-center gap-2">
                          <span className="text-xl">💼</span>
                          <span>Làm việc tại <span className="font-bold">{currentProfile.occupation}</span></span>
                        </div>
                      )}
                      {currentProfile.education && (
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🎓</span>
                          <span>Từng học tại <span className="font-bold">{currentProfile.education}</span></span>
                        </div>
                      )}
                      {currentProfile.address && (
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🏠</span>
                          <span>Sống tại <span className="font-bold">{currentProfile.address}</span></span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-xl">📱</span>
                        <span className="text-fb-blue hover:underline cursor-pointer">Xem thông tin giới thiệu của {currentProfile.fullName}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Photos Box */}
              <div className="bg-fb-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-xl font-bold hover:underline cursor-pointer" onClick={() => setActiveTab('photos')}>Ảnh</h2>
                  <button onClick={() => setActiveTab('photos')} className="text-fb-blue hover:bg-gray-100 px-2 py-1 rounded-md text-sm">Xem tất cả ảnh</button>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
                  {posts.flatMap(p => p.mediaUrls).slice(0, 9).map((url, i) => (
                    <div 
                      key={i} 
                      className="aspect-square cursor-pointer hover:brightness-90 transition-all"
                      onClick={() => setSelectedImage(`http://localhost:8080${url}`)}
                    >
                      <img src={`http://localhost:8080${url}`} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  {posts.flatMap(p => p.mediaUrls).length === 0 && (
                    <div className="col-span-3 py-8 text-center text-fb-gray text-sm italic">Chưa có ảnh nào.</div>
                  )}
                </div>
              </div>

              {/* Friends Box */}
              <div className="bg-fb-white p-4 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-1">
                  <h2 className="text-xl font-bold hover:underline cursor-pointer" onClick={() => setActiveTab('friends')}>Bạn bè</h2>
                  <button onClick={() => setActiveTab('friends')} className="text-fb-blue hover:bg-gray-100 px-2 py-1 rounded-md text-sm">Xem tất cả bạn bè</button>
                </div>
                <p className="text-fb-gray text-sm mb-3">{currentProfile.friendCount} người bạn</p>
                <div className="grid grid-cols-3 gap-2">
                  {friends.slice(0, 9).map((friend) => (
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
          <div className="bg-fb-white rounded-lg shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
            <div className="w-full md:w-1/3 border-r border-gray-200 p-2 bg-fb-white">
              <h2 className="text-xl font-bold p-3">Giới thiệu</h2>
              <div className="flex flex-col gap-1">
                {[
                  { id: 'overview', label: 'Tổng quan' },
                  { id: 'work', label: 'Công việc và học vấn' },
                  { id: 'places', label: 'Nơi từng sống' },
                  { id: 'contact', label: 'Thông tin liên hệ và cơ bản' },
                  { id: 'family', label: 'Gia đình và các mối quan hệ' },
                  { id: 'details', label: 'Chi tiết về ' + currentProfile.fullName },
                ].map(item => (
                  <button 
                    key={item.id}
                    className={`w-full text-left p-3 rounded-md font-semibold transition-colors ${item.id === 'overview' ? 'bg-blue-50 text-fb-blue' : 'text-fb-gray hover:bg-gray-100'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 p-6 space-y-8">
               <section>
                  <h3 className="text-lg font-bold mb-4">Tổng quan</h3>
                  <div className="flex flex-col gap-6">
                     {currentProfile.occupation && (
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">💼</div>
                          <p className="font-semibold text-gray-800">Làm việc tại <span className="text-fb-blue hover:underline cursor-pointer">{currentProfile.occupation}</span></p>
                       </div>
                     )}
                     {currentProfile.education && (
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">🎓</div>
                          <p className="font-semibold text-gray-800">Từng học tại <span className="text-fb-blue hover:underline cursor-pointer">{currentProfile.education}</span></p>
                       </div>
                     )}
                     {currentProfile.address && (
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">🏠</div>
                          <p className="font-semibold text-gray-800">Sống tại <span className="text-fb-blue hover:underline cursor-pointer">{currentProfile.address}</span></p>
                       </div>
                     )}
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">🚻</div>
                        <div>
                           <p className="font-semibold text-gray-800">{currentProfile.gender === 'MALE' ? 'Nam' : currentProfile.gender === 'FEMALE' ? 'Nữ' : 'Khác'}</p>
                           <p className="text-xs text-fb-gray font-medium uppercase tracking-tight">Giới tính</p>
                        </div>
                     </div>
                  </div>
               </section>

               <section className="pt-6 border-t border-gray-100">
                  <h3 className="text-lg font-bold mb-4">Gia đình và các mối quan hệ</h3>
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">❤️</div>
                     <div>
                        <p className="font-semibold text-gray-800">Độc thân</p>
                        <p className="text-xs text-fb-gray font-medium uppercase tracking-tight">Tình trạng mối quan hệ</p>
                     </div>
                  </div>
               </section>

               <section className="pt-6 border-t border-gray-100">
                  <h3 className="text-lg font-bold mb-4">Sở thích</h3>
                  <div className="flex flex-wrap gap-2">
                     {['Âm nhạc', 'Du lịch', 'Bóng đá', 'Code', 'Gaming'].map(hobby => (
                        <span key={hobby} className="px-4 py-2 bg-gray-100 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-200 cursor-pointer transition-colors">
                           {hobby}
                        </span>
                     ))}
                     {currentProfile.ownAccount && (
                        <button className="px-4 py-2 border border-fb-blue text-fb-blue rounded-full text-sm font-bold hover:bg-blue-50 transition-colors">
                           + Thêm sở thích
                        </button>
                     )}
                  </div>
               </section>
            </div>
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="bg-fb-white rounded-lg shadow-sm p-4">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <h2 className="text-xl font-bold">Bạn bè</h2>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                   <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-fb-gray" />
                   <input 
                    type="text" 
                    placeholder="Tìm kiếm bạn bè" 
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:ring-1 focus:ring-fb-blue"
                    value={friendSearch}
                    onChange={(e) => setFriendSearch(e.target.value)}
                   />
                </div>
                <button className="text-fb-blue font-semibold hover:bg-blue-50 px-3 py-2 rounded-md">Lời mời kết bạn</button>
                <button className="text-fb-blue font-semibold hover:bg-blue-50 px-3 py-2 rounded-md">Tìm bạn bè</button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {friends
                .filter(f => f.fullName.toLowerCase().includes(friendSearch.toLowerCase()))
                .map((friend) => (
                  <div key={friend.id} className="flex flex-col border rounded-xl overflow-hidden hover:shadow-lg transition-all bg-fb-white group">
                    <Link to={`/profile/${friend.username}`} className="relative">
                       <div className="aspect-square bg-gray-200">
                          <img 
                            src={friend.avatarUrl ? `http://localhost:8080${friend.avatarUrl}` : `https://ui-avatars.com/api/?name=${friend.fullName}&background=random`} 
                            alt={friend.fullName} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                       </div>
                    </Link>
                    <div className="p-3 flex flex-col gap-3">
                       <Link to={`/profile/${friend.username}`} className="font-bold hover:underline truncate block text-center">
                          {friend.fullName}
                       </Link>
                       <div className="flex flex-col gap-2">
                          {currentProfile.ownAccount ? (
                             <button 
                               onClick={() => friendApi.unfriend(friend.id).then(() => loadFriends())}
                               className="w-full bg-gray-200 hover:bg-red-50 hover:text-red-600 px-3 py-1.5 rounded-md font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                             >
                                <UserMinus size={14} />
                                Hủy kết bạn
                             </button>
                          ) : (
                             <AddFriendButton userId={friend.id} />
                          )}
                       </div>
                    </div>
                  </div>
                ))}
            </div>
            {friends.length === 0 && (
              <div className="py-20 text-center text-fb-gray italic">Không tìm thấy bạn bè nào.</div>
            )}
            {hasMoreFriends && (
              <button 
                onClick={() => loadFriends()}
                className="w-full mt-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-md font-bold text-fb-gray"
              >
                Xem thêm
              </button>
            )}
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="bg-fb-white rounded-lg shadow-sm p-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Ảnh</h2>
              <div className="flex gap-2">
                 <button className="text-fb-blue font-semibold hover:bg-blue-50 px-3 py-2 rounded-md">Thêm ảnh/video</button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
               {posts.flatMap(p => p.mediaUrls).map((url, i) => (
                 <div 
                  key={i} 
                  className="aspect-square rounded-md overflow-hidden bg-gray-200 cursor-pointer group relative"
                  onClick={() => setSelectedImage(`http://localhost:8080${url}`)}
                 >
                    <img src={`http://localhost:8080${url}`} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                       <button className="bg-white/20 p-2 rounded-full text-white backdrop-blur-sm">
                          <Search size={20} />
                       </button>
                    </div>
                 </div>
               ))}
               {posts.flatMap(p => p.mediaUrls).length === 0 && (
                  <div className="col-span-full py-20 text-center text-fb-gray italic">Chưa có ảnh nào được đăng.</div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'saved' && currentProfile.ownAccount && (
          <div className="flex flex-col gap-4">
            <div className="bg-fb-white p-4 rounded-lg shadow-sm">
              <h2 className="text-xl font-bold">Bài viết đã lưu</h2>
            </div>
            {savedPosts.length > 0 ? (
              savedPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="bg-fb-white p-20 rounded-lg shadow-sm text-center text-fb-gray">
                 <BookmarkIcon size={48} className="mx-auto mb-4 opacity-20" />
                 <p className="text-lg font-bold text-black">Chưa có bài viết nào được lưu</p>
                 <p>Khi bạn lưu bài viết, chúng sẽ xuất hiện ở đây để bạn dễ dàng tìm lại.</p>
              </div>
            )}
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
