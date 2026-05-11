import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../../features/authSlice';
import { type AppDispatch, type RootState } from '../../features/store';
import { LogOutIcon, UserIcon, HomeIcon } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  console.log('Navbar User Info:', user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="bg-fb-white shadow-md sticky top-0 z-50 px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-fb-blue text-3xl font-bold">fakebook</Link>
      </div>

      <div className="flex items-center gap-2">
        {user && (
          <>
            <Link 
              to={`/profile/${user.username}`}
              className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-full transition-colors"
            >
              <div className="bg-gray-200 p-1 rounded-full">
                <UserIcon size={20} />
              </div>
              <span className="font-semibold hidden sm:inline">{user.fullName}</span>
            </Link>
            
            <button 
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-full text-fb-gray"
              title="Đăng xuất"
            >
              <LogOutIcon size={20} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
