import type { UserResponse } from './UserResponse';

export type ConversationType = 'PRIVATE' | 'GROUP';
export type MemberRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type MediaType = 'IMAGE' | 'VIDEO' | 'VOICE' | 'FILE';
export type MessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'VOICE' | 'FILE' | 'SYSTEM';

export interface Conversation {
  id: number;
  type: ConversationType;
  name?: string;
  avatarUrl?: string;
  lastMessageId?: number;
  lastMessageContent?: string;
  lastMessageAt?: string;
  unreadCount: number;
  isOnline?: boolean;
}

export interface Message {
  id: number;
  conversationId: number;
  sender: UserResponse;
  content: string;
  mediaUrl?: string;
  mediaType?: MediaType;
  messageType: MessageType;
  isRecalled: boolean;
  createdAt: string;
  isRead: boolean;
}
