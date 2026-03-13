import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export interface ConversationWithDetails {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  last_message_at: string | null;
  listing: Record<string, unknown>;
  other_user: Record<string, unknown>;
  last_message?: { content: string; created_at: string; sender_id: string };
  unread_count: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
}

export const useConversations = () => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: async (): Promise<ConversationWithDetails[]> => {
      if (!user?.id) return [];
      const res = await apiFetch('/conversations');
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<ConversationWithDetails[]>(res);
      return data ?? [];
    },
    enabled: !!user?.id,
    staleTime: 15_000,
  });
};

export const useConversation = (conversationId: string) => {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      if (!conversationId) return null;
      const res = await apiFetch(`/conversations/${conversationId}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson(res);
    },
    enabled: !!conversationId && !!user?.id,
    staleTime: 30_000,
  });
};

export const useMessages = (conversationId: string) => {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async (): Promise<Message[]> => {
      if (!conversationId) return [];
      const res = await apiFetch(`/conversations/${conversationId}/messages`);
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<Message[]>(res);
      return data ?? [];
    },
    enabled: !!conversationId,
    staleTime: 5_000,
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      const res = await apiFetch('/conversations/messages', {
        method: 'POST',
        body: JSON.stringify({ conversationId, content }),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao enviar');
      }
      return apiJson<Message>(res);
    },
    onMutate: async ({ conversationId, content }) => {
      await queryClient.cancelQueries({ queryKey: ['messages', conversationId] });
      const previous = queryClient.getQueryData<Message[]>(['messages', conversationId]);
      const optimisticMsg: Message = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        sender_id: user!?.id,
        content,
        created_at: new Date().toISOString(),
        is_read: false,
      };
      queryClient.setQueryData<Message[]>(
        ['messages', conversationId],
        (old = []) => [...old, optimisticMsg]
      );
      return { previous, conversationId };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData(['messages', context.conversationId], context.previous);
      }
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
};

export const useStartConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ listingId, sellerId }: { listingId: string; sellerId: string }) => {
      const res = await apiFetch('/conversations/start', {
        method: 'POST',
        body: JSON.stringify({ listingId, sellerId }),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro');
      }
      return apiJson<{ id: string; isNew: boolean }>(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
};

export const useMarkMessagesAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (conversationId: string) => {
      const res = await apiFetch(`/conversations/${conversationId}/read`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Erro');
    },
    onSuccess: (_, conversationId) => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
};

export const useEditMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ messageId, content }: { messageId: string; content: string }) => {
      const res = await apiFetch(`/conversations/messages/${messageId}`, {
        method: 'PATCH',
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro');
      }
      return apiJson<Message>(res);
    },
    onSettled: (data) => {
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['messages', data.conversation_id] });
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    },
  });
};

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ messageId, conversationId }: { messageId: string; conversationId: string }) => {
      const res = await apiFetch(`/conversations/messages/${messageId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Erro');
      return { conversationId };
    },
    onMutate: async ({ messageId, conversationId }) => {
      await queryClient.cancelQueries({ queryKey: ['messages', conversationId] });
      const previous = queryClient.getQueryData<Message[]>(['messages', conversationId]);
      queryClient.setQueryData<Message[]>(
        ['messages', conversationId],
        (old = []) => old.filter((m) => m.id !== messageId)
      );
      return { previous, conversationId };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData(['messages', context.conversationId], context.previous);
      }
    },
    onSettled: (data) => {
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['messages', data.conversationId] });
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    },
  });
};
