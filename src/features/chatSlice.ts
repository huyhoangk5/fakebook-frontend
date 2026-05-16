import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import chatApi from '../services/chatApi';
import type { Conversation, Message } from '../types/chat';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: number | null;
  messages: Record<number, Message[]>; // conversationId -> messages
  typingUsers: Record<number, string[]>; // conversationId -> usernames
  onlineUsers: number[];
  totalUnread: number;
  loading: boolean;
  error: string | null;
}

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  messages: {},
  typingUsers: {},
  onlineUsers: [],
  totalUnread: 0,
  loading: false,
  error: null,
};

export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatApi.getConversations();
      return response.data.data.content;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch conversations');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ conversationId, page }: { conversationId: number; page?: number }, { rejectWithValue }) => {
    try {
      const response = await chatApi.getMessages(conversationId, page);
      return { conversationId, messages: response.data.data.content };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const getOrCreateConversation = createAsyncThunk(
  'chat/getOrCreateConversation',
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await chatApi.getOrCreatePrivateConversation(userId);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create conversation');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveConversation: (state, action: PayloadAction<number | null>) => {
      state.activeConversationId = action.payload;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const msg = action.payload;
      const convId = msg.conversationId;

      if (!state.messages[convId]) {
        state.messages[convId] = [];
      }

      // Prevent duplicates (same message from REST response and WebSocket)
      const exists = state.messages[convId].some(m => m.id === msg.id);
      if (!exists) {
        state.messages[convId].push(msg);

        // Update conversation's last message info
        const conversation = state.conversations.find(c => c.id === convId);
        if (conversation) {
          conversation.lastMessageContent = msg.content;
          conversation.lastMessageAt = msg.createdAt;

          // Only increment unread if it's not the active conversation
          if (state.activeConversationId !== convId) {
            conversation.unreadCount = (conversation.unreadCount || 0) + 1;
            state.totalUnread += 1;
          }
        }
      }
    },
    setTyping: (state, action: PayloadAction<{ conversationId: number; username: string; isTyping: boolean }>) => {
      const { conversationId, username, isTyping } = action.payload;
      if (!state.typingUsers[conversationId]) {
        state.typingUsers[conversationId] = [];
      }
      if (isTyping) {
        if (!state.typingUsers[conversationId].includes(username)) {
          state.typingUsers[conversationId].push(username);
        }
      } else {
        state.typingUsers[conversationId] = state.typingUsers[conversationId].filter(u => u !== username);
      }
    },
    clearUnread: (state, action: PayloadAction<number>) => {
      const convId = action.payload;
      const conversation = state.conversations.find(c => c.id === convId);
      if (conversation) {
        state.totalUnread -= conversation.unreadCount || 0;
        conversation.unreadCount = 0;
      }
    },
    updateOnlineUsers: (state, action: PayloadAction<number[]>) => {
      state.onlineUsers = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loading = false;
        const newConversations = action.payload || [];

        // Preserve active conversation if it's not in the new list
        if (state.activeConversationId) {
          const active = state.conversations.find(c => c.id === state.activeConversationId);
          if (active && !newConversations.find((c: Conversation) => c.id === state.activeConversationId)) {
            newConversations.unshift(active);
          }
        }

        state.conversations = newConversations;
        state.totalUnread = newConversations.reduce((sum: number, c: Conversation) => sum + (c.unreadCount || 0), 0);
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const { conversationId, messages } = action.payload;
        state.messages[conversationId] = messages || [];
      })
      .addCase(getOrCreateConversation.fulfilled, (state, action) => {
        const conversation = action.payload;
        if (!state.conversations.find(c => c.id === conversation.id)) {
          state.conversations.unshift(conversation);
        }
        state.activeConversationId = conversation.id;
      });
  },
});

export const { setActiveConversation, addMessage, setTyping, clearUnread, updateOnlineUsers } = chatSlice.actions;
export default chatSlice.reducer;
