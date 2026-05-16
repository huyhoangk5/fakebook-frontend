import axiosInstance from './axiosInstance';

const chatApi = {
  getConversations: (page = 0, size = 20) => 
    axiosInstance.get(`/chat/conversations?page=${page}&size=${size}`),
  
  getOrCreatePrivateConversation: (userId: number) => 
    axiosInstance.post(`/chat/conversations/private/${userId}`),
  
  createGroupConversation: (name: string, memberIds: number[]) => 
    axiosInstance.post('/chat/conversations/group', { name, memberIds }),
  
  getMessages: (conversationId: number, page = 0, size = 20) => 
    axiosInstance.get(`/chat/conversations/${conversationId}/messages?page=${page}&size=${size}`),
  
  sendMessage: (conversationId: number, data: any) => 
    axiosInstance.post(`/chat/conversations/${conversationId}/messages`, data),
  
  markAsRead: (conversationId: number) => 
    axiosInstance.put(`/chat/conversations/${conversationId}/read`),
  
  recallMessage: (messageId: number) => 
    axiosInstance.put(`/chat/messages/${messageId}/recall`),
  
  deleteMessageForMe: (messageId: number) => 
    axiosInstance.delete(`/chat/messages/${messageId}`),
  
  getUnreadCount: () => 
    axiosInstance.get('/chat/unread-count'),
};

export default chatApi;
