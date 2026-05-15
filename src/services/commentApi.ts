import axiosInstance from './axiosInstance';

export const commentApi = {
  getComments: (postId: number) =>
    axiosInstance.get(`/posts/${postId}/comments`),

  createComment: (postId: number, data: { content: string; parentId?: number | null; mentionedUserIds?: number[] }) =>
    axiosInstance.post(`/posts/${postId}/comments`, data),

  updateComment: (commentId: number, data: { content: string }) =>
    axiosInstance.put(`/comments/${commentId}`, data),

  deleteComment: (commentId: number) =>
    axiosInstance.delete(`/comments/${commentId}`),

  toggleReaction: (commentId: number, type: string) =>
    axiosInstance.post(`/comments/${commentId}/reaction?type=${type}`),
};
