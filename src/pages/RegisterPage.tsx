import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../features/authSlice';
import { type AppDispatch, type RootState } from '../features/store';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    gender: 'OTHER'
  });
  
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(register(formData));
    if (register.fulfilled.match(result)) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-fb-bg flex flex-col items-center justify-center p-4">
      <div className="mb-8">
        <h1 className="text-fb-blue text-5xl font-bold">fakebook</h1>
      </div>

      <div className="w-full max-w-md bg-fb-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="mb-4">
          <h2 className="text-2xl font-bold">Tạo tài khoản mới</h2>
          <p className="text-gray-500 text-sm">Nhanh chóng và dễ dàng.</p>
        </div>
        <hr className="mb-4" />
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm text-center">
              {error}
            </div>
          )}
          
          <input
            type="text"
            name="fullName"
            placeholder="Họ và tên"
            className="p-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <div className="flex gap-3">
            <input
              type="text"
              name="username"
              placeholder="Tên người dùng"
              className="w-1/2 p-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none"
              value={formData.username}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Mật khẩu"
              className="w-1/2 p-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="p-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none"
            value={formData.email}
            onChange={handleChange}
          />

          <input
            type="text"
            name="phone"
            placeholder="Số điện thoại"
            className="p-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none"
            value={formData.phone}
            onChange={handleChange}
          />

          <div className="mt-2">
            <p className="text-xs text-gray-500 mb-1">Giới tính</p>
            <div className="flex gap-4">
              <label className="flex-1 flex justify-between items-center p-2 border border-gray-300 rounded-md cursor-pointer">
                <span className="text-sm">Nữ</span>
                <input type="radio" name="gender" value="FEMALE" onChange={handleChange} checked={formData.gender === 'FEMALE'} />
              </label>
              <label className="flex-1 flex justify-between items-center p-2 border border-gray-300 rounded-md cursor-pointer">
                <span className="text-sm">Nam</span>
                <input type="radio" name="gender" value="MALE" onChange={handleChange} checked={formData.gender === 'MALE'} />
              </label>
              <label className="flex-1 flex justify-between items-center p-2 border border-gray-300 rounded-md cursor-pointer">
                <span className="text-sm">Khác</span>
                <input type="radio" name="gender" value="OTHER" onChange={handleChange} checked={formData.gender === 'OTHER'} />
              </label>
            </div>
          </div>

          <p className="text-[11px] text-gray-500 mt-2">
            Bằng cách nhấp vào Đăng ký, bạn đồng ý với Điều khoản, Chính sách quyền riêng tư và Chính sách cookie của chúng tôi.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white text-lg font-bold py-2 px-12 rounded-md hover:bg-green-700 transition-colors self-center mt-4 min-w-[200px]"
          >
            {loading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>

          <div className="text-center mt-4">
            <Link to="/login" className="text-fb-blue text-sm hover:underline">
              Bạn đã có tài khoản ư?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
