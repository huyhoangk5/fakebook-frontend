import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';
import { PlusCircle, Image as ImageIcon, StickyNote, Mic, Send, Smile } from 'lucide-react';

interface MessageInputProps {
  conversationId: number;
}

const MessageInput: React.FC<MessageInputProps> = ({ conversationId }) => {
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const { sendMessage, sendTyping, isConnected } = useChat();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    const text = content.trim();
    if (!text || sending) return;

    setSending(true);
    setContent('');
    try {
      await sendMessage(conversationId, text);
    } catch (error) {
      // Restore content if send failed
      setContent(text);
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    if (e.target.value.length > 0) {
      sendTyping(conversationId);
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, [conversationId]);

  const canSend = content.trim().length > 0 && !sending;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 text-blue-600">
          <button type="button" className="p-2 hover:bg-gray-100 rounded-full transition-all active:scale-95">
            <PlusCircle size={22} />
          </button>
          <div className="hidden sm:flex items-center gap-1">
            <button type="button" className="p-2 hover:bg-gray-100 rounded-full transition-all active:scale-95">
              <ImageIcon size={22} />
            </button>
            <button type="button" className="p-2 hover:bg-gray-100 rounded-full transition-all active:scale-95">
              <StickyNote size={22} />
            </button>
            <button type="button" className="p-2 hover:bg-gray-100 rounded-full transition-all active:scale-95">
              <Mic size={22} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
          <input
            ref={inputRef}
            type="text"
            value={content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Aa"
            className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-sm py-0.5 placeholder-gray-400 text-gray-900"
          />
          <button type="button" className="p-1 text-blue-600 hover:bg-gray-200 rounded-full transition-all">
            <Smile size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={`p-2.5 rounded-full transition-all ${
            canSend
              ? 'text-blue-600 hover:bg-blue-50 active:scale-90 cursor-pointer'
              : 'text-gray-300 cursor-not-allowed'
          }`}
        >
          <Send size={22} fill={canSend ? "currentColor" : "none"} />
        </button>
      </div>
      {!isConnected && (
        <p className="text-[10px] text-amber-500 font-medium ml-12">
          ⚡ Đang kết nối lại... Tin nhắn vẫn được gửi qua API.
        </p>
      )}
    </div>
  );
};

export default MessageInput;
