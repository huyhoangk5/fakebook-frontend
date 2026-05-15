import axiosInstance from './axiosInstance';

export const authApi = {
  login: (data: any) => axiosInstance.post('/auth/login', data),
  register: (data: any) => axiosInstance.post('/auth/register', data),
  refresh: (refreshToken: string) => axiosInstance.post('/auth/refresh', { refreshToken }),
  getMe: () => axiosInstance.get('/auth/me'),
};
