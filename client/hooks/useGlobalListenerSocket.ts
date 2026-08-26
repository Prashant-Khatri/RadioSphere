import { socket } from "@/lib/socket"
import { useGlobalListenerCountStore } from "@/store/useGlobalListenerCountStore"
import { useEffect } from "react"

export const useGlobalListenerCountSocket = () => {
    const setGlobalListenerCount = useGlobalListenerCountStore((state) => state.setGlobalListenerCount)
    useEffect(() => {
        if (!socket.connected) {
            socket.connect();
        }
        socket.on('global_listener_count', (data: { count: number }) => {
            const { count } = data
            setGlobalListenerCount(count)
        })
        return () => {
            socket.off('global_listener_count')
        }
    }, [])
}