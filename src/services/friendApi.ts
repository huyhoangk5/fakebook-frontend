import axiosInstance from './axiosInstance';
import type { ApiResponse } from '../types/ApiResponse';
import type { UserResponse } from '../types/UserResponse';

const friendApi = {
  sendRequest: (friendId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/request/${friendId}`),
  
  acceptRequest: (requesterId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/accept/${requesterId}`),
  
  declineRequest: (requesterId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/decline/${requesterId}`),
  
  cancelRequest: (friendId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/cancel/${friendId}`),
  
  unfriend: (friendId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/unfriend/${friendId}`),
  
  blockUser: (userId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/block/${userId}`),
  
  unblockUser: (userId: number) => 
    axiosInstance.post<ApiResponse<void>>(`/friendships/unblock/${userId}`),
  
  getFriends: (userId: number) => 
    axiosInstance.get<ApiResponse<UserResponse[]>>(`/friendships/friends/${userId}`),
  
  getPendingRequests: () => 
    axiosInstance.get<ApiResponse<UserResponse[]>>('/friendships/pending'),
  
  getFriendshipStatus: (userId: number) => 
    axiosInstance.get<ApiResponse<string>>(`/friendships/status/${userId}`),
  
  getMyFriends: () => 
    axiosInstance.get<ApiResponse<UserResponse[]>>('/friendships/my-friends'),
};

export default friendApi;
