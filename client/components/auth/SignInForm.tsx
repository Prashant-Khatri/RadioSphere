'use client'
import { useAuthModalStore } from "@/store/useAuthModalStore";
import { useSignIn } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";

function SignInForm() {
    const { signIn } = useSignIn()
    const [identifier, setIdentifier] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const closeAuthModal = useAuthModalStore((state) => state.closeAuthModal)
    const [oauthLoader, setOauthLoader] = useState<boolean>(false)
    const [submitLoader, setSubmitLoader] = useState<boolean>(false)
    const handleGoogleAuth = async () => {
        if (!signIn) return
        setOauthLoader(true)
        await signIn.sso({
            strategy: 'oauth_google',
            redirectCallbackUrl: '/sso-callback',
            redirectUrl: '/'
        })
        setOauthLoader(false)
    }

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!signIn) return
        try {
            setSubmitLoader(true)
            const res = await signIn.password({
                identifier,
                password
            })
            if (res.error) {
                toast.error(res.error.message)
                return
            }
            if (signIn.status === 'complete') {
                await signIn.finalize()
                closeAuthModal()
            }
        } catch (error) {
            console.log("Error in signin : ", error)
        } finally {
            setSubmitLoader(false)
        }
    }
    return (
        <div className="flex flex-col gap-4">
            <button
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 bg-gray-800 hover:bg-gray-700 text-white rounded-xl border border-gray-700 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                disabled={oauthLoader}
            >
                {oauthLoader ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Connecting...</span>
                    </>
                ) : (
                    <>
                        <FcGoogle className="w-4 h-4" />
                        <span>Sign in with Google</span>
                    </>
                )}
            </button>

            <div className="relative flex items-center justify-center my-1">
                <div className="w-full border-t border-gray-800"></div>
                <span className="absolute bg-gray-900 px-3 text-xs text-gray-500">OR</span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input
                    type="text"
                    placeholder="Username or Email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                    required
                    autoComplete="username"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                    required
                    autoComplete="current-password"
                />

                <button
                    type="submit"
                    disabled={submitLoader}
                    className="w-full h-11 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {submitLoader ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin text-white shrink-0" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        "Sign in"
                    )}
                </button>
            </form>
        </div>
    )
}

export default SignInForm