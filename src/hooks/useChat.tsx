import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useAppDispatch, useAppSelector } from './reduxHooks';
import { addMessage, setTyping } from '../features/chatSlice';
import chatApi from '../services/chatApi';

interface ChatContextType {
  sendMessage: (conversationId: number, content: string, mediaUrl?: string, mediaType?: 'IMAGE' | 'VIDEO' | 'VOICE' | 'FILE') => Promise<void>;
  sendTyping: (conversationId: number) => void;
  isConnected: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector(state => state.auth);
  const stompClient = useRef<Stomp.Client | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    if (!isAuthenticated || !user) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    console.log('🔄 Connecting to Chat WebSocket...');
    const socket = new SockJS('http://localhost:8080/ws');
    const client = Stomp.over(socket);
    client.debug = () => {}; // Suppress debug logs in production

    client.connect(
      { Authorization: `Bearer ${token}` },
      () => {
        console.log('✅ Chat WebSocket connected');
        stompClient.current = client;
        setIsConnected(true);

        // Subscribe to personal messages
        client.subscribe('/user/queue/messages', (frame) => {
          try {
            const payload = JSON.parse(frame.body);
            console.log('📩 Received WS message:', payload);
            dispatch(addMessage(payload));
          } catch (e) {
            console.error('Failed to parse message:', e);
          }
        });

        // Subscribe to typing indicators
        client.subscribe('/user/queue/typing', (frame) => {
          try {
            const { conversationId, username: typingUsername } = JSON.parse(frame.body);
            dispatch(setTyping({ conversationId, username: typingUsername, isTyping: true }));
            setTimeout(() => {
              dispatch(setTyping({ conversationId, username: typingUsername, isTyping: false }));
            }, 3000);
          } catch (e) {
            console.error('Failed to parse typing:', e);
          }
        });
      },
      (error) => {
        console.error('❌ Chat WebSocket error:', error);
        setIsConnected(false);
        stompClient.current = null;
        // Auto-reconnect after 5 seconds
        reconnectTimer.current = setTimeout(connect, 5000);
      }
    );

    return client;
  }, [isAuthenticated, user, dispatch]);

  useEffect(() => {
    const client = connect();

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (stompClient.current?.connected) {
        stompClient.current.disconnect(() => {});
        stompClient.current = null;
        setIsConnected(false);
      }
    };
  }, [connect]);

  // Send message via REST API (reliable)
  const sendMessage = useCallback(async (conversationId: number, content: string, mediaUrl?: string, mediaType?: 'IMAGE' | 'VIDEO' | 'VOICE' | 'FILE') => {
    try {
      const response = await chatApi.sendMessage(conversationId, {
        content,
        mediaUrl,
        mediaType,
        messageType: mediaUrl ? (mediaType === 'IMAGE' ? 'IMAGE' : mediaType === 'FILE' ? 'FILE' : 'TEXT') : 'TEXT',
      });
      // Immediately add the message to our own state
      const msg = response?.data?.data;
      if (msg && msg.conversationId) {
        dispatch(addMessage(msg));
      } else {
         console.warn("REST response msg invalid:", response.data);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }, [dispatch]);

  const sendTyping = useCallback((conversationId: number) => {
    if (stompClient.current?.connected) {
      stompClient.current.send('/app/chat.typing', {}, JSON.stringify({ conversationId }));
    }
  }, []);

  return (
    <ChatContext.Provider value={{ sendMessage, sendTyping, isConnected }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
