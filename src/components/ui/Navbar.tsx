import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../features/authSlice';
import { type AppDispatch, type RootState } from '../../features/store';
import { 
  LogOutIcon, 
  Users, 
  Search, 
  Home, 
  Video, 
  Store, 
  Grid, 
  MessageCircle, 
  Bell, 
  ChevronDown 
} from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-fb-white shadow-sm sticky top-0 z-50 px-4 h-14 flex items-center justify-between border-b border-gray-200">
      {/* Left: Logo & Search */}
      <div className="flex items-center gap-2 flex-1">
        <Link to="/" className="text-fb-blue transition-transform hover:scale-105">
          <svg viewBox="0 0 36 36" className="w-10 h-10" fill="currentColor">
            <path d="M18 35.07c9.428 0 17.07-7.642 17.07-17.07C35.07 8.572 27.428.93 18 .93 8.572.93.93 8.572.93 18c0 9.428 7.642 17.07 17.07 17.07z" fill="#1877F2"/>
            <path d="M22.51 18.06h-3.08v10.14h-4.2V18.06H13.2v-3.57h2.03v-2.31c0-2.84 1.71-4.39 4.26-4.39 1.22 0 2.27.09 2.57.13v2.98h-1.76c-1.38 0-1.64.66-1.64 1.61v2.17h3.31l-.46 3.57z" fill="#FFF"/>
          </svg>
        </Link>
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border-none bg-gray-100 rounded-full text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-fb-blue transition-all"
            placeholder="Tìm kiếm trên Fakebook"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {/* Center: Navigation Icons */}
      <div className="flex items-center gap-1 flex-[1.5] justify-center h-full">
        <Link 
          to="/" 
          className={`flex items-center justify-center w-24 h-full border-b-4 transition-all ${isActive('/') ? 'border-fb-blue text-fb-blue' : 'border-transparent text-fb-gray hover:bg-gray-100 rounded-lg h-[90%]'}`}
          title="Trang chủ"
        >
          <Home size={28} className={isActive('/') ? 'fill-current' : ''} />
        </Link>
        <div className="hidden lg:flex h-full items-center gap-1">
           <Link to="/" className="flex items-center justify-center w-24 h-[90%] text-fb-gray hover:bg-gray-100 rounded-lg transition-all" title="Video">
            <Video size={28} />
          </Link>
          <Link to="/" className="flex items-center justify-center w-24 h-[90%] text-fb-gray hover:bg-gray-100 rounded-lg transition-all" title="Marketplace">
            <Store size={28} />
          </Link>
          <Link 
            to="/friends" 
            className={`flex items-center justify-center w-24 h-full border-b-4 transition-all ${isActive('/friends') ? 'border-fb-blue text-fb-blue' : 'border-transparent text-fb-gray hover:bg-gray-100 rounded-lg h-[90%]'}`}
            title="Bạn bè"
          >
            <Users size={28} className={isActive('/friends') ? 'fill-current' : ''} />
          </Link>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center justify-end flex-1 gap-2">
        {user && (
          <>
            <Link to="/" className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full text-black transition-colors hidden sm:block">
              <Grid size={20} />
            </Link>
            <Link to="/messages" className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full text-black transition-colors">
              <MessageCircle size={20} />
            </Link>
            <Link to="/" className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full text-black transition-colors">
              <Bell size={20} />
            </Link>
            
            <div className="relative">
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className={`p-1 pl-1 pr-2 hover:bg-gray-300 rounded-full text-black transition-colors flex items-center gap-1 ${showDropdown ? 'bg-blue-100 text-fb-blue' : 'bg-gray-200'}`}
              >
                <div className="w-8 h-8 rounded-full overflow-hidden">
                   <img 
                    src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user.fullName}&background=random`} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <ChevronDown size={16} />
              </button>

              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)}></div>
                  <div className="absolute right-0 top-11 w-72 bg-white shadow-2xl rounded-xl border border-gray-200 p-2 z-50 animate-in fade-in zoom-in duration-150 origin-top-right">
                    <Link 
                      to={`/profile/${user.username}`}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 border border-gray-100">
                        <img 
                          src={user.avatarUrl ? `http://localhost:8080${user.avatarUrl}` : `https://ui-avatars.com/api/?name=${user.fullName}&background=random`} 
                          alt="Avatar" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 truncate">{user.fullName}</p>
                        <p className="text-xs text-gray-500">Xem trang cá nhân của bạn</p>
                      </div>
                    </Link>
                    <hr className="my-2" />
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-sm font-bold text-gray-700"
                    >
                      <div className="bg-gray-200 p-2 rounded-full">
                        <LogOutIcon size={20} />
                      </div>
                      Đăng xuất
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
