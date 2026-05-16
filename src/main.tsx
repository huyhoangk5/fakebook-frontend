import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './features/store';
import { ChatProvider } from './hooks/useChat';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ChatProvider>
        <App />
      </ChatProvider>
      <Toaster position="bottom-right" reverseOrder={false} />
    </Provider>
  </StrictMode>
);
