import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import AppShell from '../../components/AppShell/AppShell';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import ChatWindow from '../../components/Chat/ChatWindow';
import ChatInput from '../../components/Chat/ChatInput';
import { useChatStore } from '../../store/chatStore';

export default function ConversationPage() {
  const router = useRouter();
  const { id } = router.query;
  const { loadConversation } = useChatStore();

  useEffect(() => {
    if (id) {
      loadConversation(id);
    }
  }, [id, loadConversation]);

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
