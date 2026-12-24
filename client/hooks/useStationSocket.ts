import { socket } from "@/lib/socket"
import { ChatMessage, useChatStore } from "@/store/useChatStore"
import axios from "axios"
import { useEffect } from "react"

export const useStationSocket = (stationId: string | null) => {
    const setMessages = useChatStore((state) => state.setMessages)
    const setIsChatLoading = useChatStore((state) => state.setIsChatLoading)
    const addMessage = useChatStore((state) => state.addMessage)
    const setListenerCount = useChatStore((state) => state.setListenerCount)
    useEffect(() => {
        if (!stationId) return;
        if (!socket.connected) {
            socket.connect();
        }
        const fetchChatHistory = async () => {
            setIsChatLoading(true);
            try {
                const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
                const res = await axios.get(`${BACKEND_URL}/api/v1/messages/${stationId}`);
                setMessages(res.data.messages || []);
            } catch (error) {
                console.error("Error loading chat history:", error);
                setMessages([]);
            } finally {
                setIsChatLoading(false);
            }
        };

        fetchChatHistory();
        socket.emit("join_station", { stationId });
        const handleFeedMessage = (newMessage: ChatMessage) => {
            addMessage(newMessage);
        };

        const handleListenerCount = (data: { count: number }) => {
            setListenerCount(data.count);
        };

        socket.on("feed_message", handleFeedMessage);
        socket.on("listener_count_update", handleListenerCount);
        return () => {
            socket.emit("leave_station", { stationId });
            socket.off("feed_message", handleFeedMessage);
            socket.off("listener_count_update", handleListenerCount);
        };
    }, [stationId, addMessage, setMessages, setIsChatLoading, setListenerCount]);
    const sendMessage = (data: { message: string }) => {
        const { message } = data
        if (socket && stationId && message.trim()) {
            socket.emit('send_message', { stationId, message });
        }
    }
    return { sendMessage }
}