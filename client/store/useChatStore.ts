import { create } from "zustand";

export interface ChatMessage {
    id: string;
    stationId: string;
    userName: string;
    avatarUrl?: string;
    timestamp: string;
    userId: string;
    message: string
}

interface ChatStoreInterface {
    messages: ChatMessage[];
    listenerCount: number;
    isChatLoading: boolean;
    setMessages: (messages: ChatMessage[]) => void;
    addMessage: (message: ChatMessage) => void;
    setListenerCount: (count: number) => void;
    clearChat: () => void
    setIsChatLoading: (flag: boolean) => void
}

export const useChatStore = create<ChatStoreInterface>((set, get) => ({
    messages: [],
    listenerCount: 0,
    isChatLoading: false,
    setMessages: (messages: ChatMessage[]) => set({ messages }),
    setListenerCount: (count: number) => set({ listenerCount: count }),
    clearChat: () => set({ messages: [], listenerCount: 0 }),
    addMessage: (message: ChatMessage) =>
        set((state) => {
            if (state.messages.some((m) => m.id === message.id)) {
                return state;
            }
            return {
                messages: [...state.messages, message],
            };
        }),
    setIsChatLoading: (flag: boolean) => set({ isChatLoading: flag })
}))

