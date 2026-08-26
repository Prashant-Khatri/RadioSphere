'use client'
import { usePlayerStore } from "@/store/usePlayerStore"
import { useEffect, useRef } from "react"
import toast from "react-hot-toast"

function AudioPlayerProvider() {
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const currentStation = usePlayerStore((state) => state.currentStation)
    const isPlaying = usePlayerStore((state) => state.isPlaying)
    const isMuted = usePlayerStore((state) => state.isMuted)
    const volume = usePlayerStore((state) => state.volume)
    const setIsLoading = usePlayerStore((state) => state.setIsLoading)
    const setError = usePlayerStore((state) => state.setError)
    useEffect(() => {
        const audio = audioRef.current
        if (!audio) return
        if (currentStation?.url) {
            audio.src = currentStation.url
            audio.load()
            if (isPlaying) {
                audio
                    .play()
                    .catch((error) => {
                        console.log("Error in playimg station  : ", error)
                        setError('Failed to load live stream. Stream may be offline.')
                        toast.error('Failed to load live stream. Stream may be offline.')
                    })
            } else {
                audio.pause()
                audio.removeAttribute('src')
                audio.load()
            }
        } else {
            audio.pause()
            audio.src = ''
        }
    }, [currentStation])
    useEffect(() => {
        const audio = audioRef.current
        if (!audio || !currentStation) return
        if (isPlaying) {
            if (!audio.src || audio.src !== currentStation.url) {
                audio.src = currentStation.url
                audio.load()
            }
            audio
                .play()
                .catch((err) => setError('Unable to resume playback.'))
        } else {
            audio.pause()
        }
    }, [isPlaying])
    useEffect(() => {
        const audio = audioRef.current
        if (!audio || !currentStation) return
        audio.volume = isMuted ? 0 : volume
    }, [volume, isMuted])
    return (
        <audio
            ref={audioRef}
            onLoadStart={() => setIsLoading(true)}
            onWaiting={() => setIsLoading(true)}
            onCanPlay={() => setIsLoading(false)}
            onError={() => setError('Live stream is currently unreachable.')}
            className="hidden"
        />
    )
}

export default AudioPlayerProvider