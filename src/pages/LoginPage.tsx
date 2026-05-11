import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../features/authSlice';
import { type AppDispatch, type RootState } from '../features/store';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(login({ username, password }));
    if (login.fulfilled.match(result)) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-fb-bg flex flex-col lg:flex-row items-center justify-center p-4 gap-10 lg:gap-24">
      {/* Left side: Brand */}
      <div className="text-center lg:text-left max-w-md">
        <h1 className="text-fb-blue text-5xl lg:text-6xl font-bold mb-4">fakebook</h1>
        <p className="text-2xl font-medium leading-tight">
          Fakebook giúp bạn kết nối và chia sẻ với mọi người trong cuộc sống của bạn.
        </p>
      </div>

      {/* Right side: Login Form */}
      <div className="w-full max-w-md flex flex-col gap-4">
        <div className="bg-fb-white p-4 rounded-lg shadow-md border border-gray-200">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm text-center">
                {error}
              </div>
            )}
            <input
              type="text"
              placeholder="Email hoặc số điện thoại"
              className="p-3 border border-gray-300 rounded-md focus:outline-none focus:border-fb-blue focus:ring-1 focus:ring-fb-blue"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Mật khẩu"
              className="p-3 border border-gray-300 rounded-md focus:outline-none focus:border-fb-blue focus:ring-1 focus:ring-fb-blue"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-fb-blue text-white text-xl font-bold py-3 rounded-md hover:bg-blue-600 transition-colors disabled:bg-blue-300"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
            <div className="text-center">
              <Link to="/forgot-password" title="forgot" className="text-fb-blue text-sm hover:underline">
                Quên mật khẩu?
              </Link>
            </div>
            <hr className="my-2 border-gray-200" />
            <div className="text-center pt-2">
              <Link
                to="/register"
                className="bg-green-500 text-white font-bold py-3 px-4 rounded-md hover:bg-green-600 transition-colors inline-block"
              >
                Tạo tài khoản mới
              </Link>
            </div>
          </form>
        </div>
        <p className="text-center text-sm mt-4">
          <span className="font-bold hover:underline cursor-pointer">Tạo Trang</span> dành cho người nổi tiếng, thương hiệu hoặc doanh nghiệp.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
