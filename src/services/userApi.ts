import axiosInstance from './axiosInstance';

export const userApi = {
  getProfile: (username: string) => axiosInstance.get(`/users/${username}?t=${new Date().getTime()}`),
  getMyProfile: () => axiosInstance.get('/users/me'),
  updateProfile: (data: any) => axiosInstance.put('/users/update', data),
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance.post('/users/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadCover: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance.post('/users/upload-cover', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getSuggestions: () => axiosInstance.get('/users/suggestions'),
  searchUsers: (query: string) => axiosInstance.get(`/users/search?q=${query}`),
};
