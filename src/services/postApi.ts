import axiosInstance from './axiosInstance';

export const postApi = {
  createPost: (data: { content: string; mediaUrls: string[]; privacyStatus: string }) => 
    axiosInstance.post('/posts', data),

  updatePost: (id: number, data: { content: string; mediaUrls: string[]; privacyStatus: string }) =>
    axiosInstance.put(`/posts/${id}`, data),
  
  getAllPosts: () => 
    axiosInstance.get('/posts'),
    
  getUserPosts: (username: string) => 
    axiosInstance.get(`/posts/user/${username}`),
    
  toggleReaction: (postId: number, type: string) =>
    axiosInstance.post(`/posts/${postId}/reaction?type=${type}`),
    
  toggleSavePost: (postId: number) =>
    axiosInstance.post(`/posts/${postId}/save`),

  getSavedPosts: () =>
    axiosInstance.get('/posts/saved'),
    
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
    
  deletePost: (postId: number) => 
    axiosInstance.delete(`/posts/${postId}`),
};
