import React, { useEffect } from 'react';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import ChatWindow from '../../components/Chat/ChatWindow';
import ChatInput from '../../components/Chat/ChatInput';
import { useChatStore } from '../../store/chatStore';

export default function ChatPage() {
  const { startNewChat } = useChatStore();

  useEffect(() => {
    // Fresh chat session on /chat
    startNewChat();
  }, [startNewChat]);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] max-w-5xl w-full mx-auto">
          <ChatWindow />
          <ChatInput />
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
