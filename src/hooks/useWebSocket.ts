import { useEffect } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useAppDispatch } from './reduxHooks';
import { fetchPendingRequests } from '../features/friendSlice';

export const useWebSocket = (username: string | undefined) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!username) return;

    const socket = new SockJS('http://localhost:8080/ws');
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {}; // Disable debug logging

    stompClient.connect({}, () => {
      stompClient.subscribe(`/user/${username}/queue/friend-requests`, (message) => {
        if (message.body === 'NEW_REQUEST') {
          dispatch(fetchPendingRequests());
        }
      });
    }, (error) => {
      console.error('WebSocket connection error:', error);
    });

    return () => {
      if (stompClient.connected) {
        stompClient.disconnect(() => {});
      }
    };
  }, [username, dispatch]);
};
