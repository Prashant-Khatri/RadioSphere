'use client'
import { addAuthInSocket } from "@/lib/socket"
import { useGlobeStore } from "@/store/useGlobeStore"
import { useAuth, useUser } from "@clerk/nextjs"
import { useEffect, useRef } from "react"

function AuthStateHandler() {
    const syncFavAfterLogin = useGlobeStore((state) => state.syncFavAfterLogin)
    const syncAfterLogout = useGlobeStore((state) => state.syncAfterLogout)
    const prevIsSignedIn = useRef<boolean | undefined>(undefined)
    const { isSignedIn, isLoaded } = useUser()
    const { getToken } = useAuth()
    useEffect(() => {
        const handleAuthState = async () => {
            if (!isLoaded) return
            if (isSignedIn) {
                const token = await getToken()
                if (sessionStorage.getItem("was_guest") === "true") {
                    sessionStorage.removeItem("was_guest")
                    syncFavAfterLogin(token)
                }
                addAuthInSocket(token)
            }
            if (!isSignedIn) {
                sessionStorage.setItem("was_guest", "true")
                if (prevIsSignedIn.current === true) {
                    syncAfterLogout()
                    addAuthInSocket(null)
                }
            }
            prevIsSignedIn.current = isSignedIn
        }
        handleAuthState()
    }, [isSignedIn, isLoaded, getToken, syncFavAfterLogin, syncAfterLogout])
    return null
}

export default AuthStateHandler