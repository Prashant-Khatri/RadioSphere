'use client'
import { useSignUp } from "@clerk/nextjs";
import React, {  useState } from "react";
import { useAuthModalStore } from "@/store/useAuthModalStore";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

function SignUpForm() {
    const { signUp } = useSignUp();
    const [email, setEmail] = useState<string>('');
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [code, setCode] = useState<string>('');
    const [pendingVerification, setPendingVerification] = useState<boolean>(false);
    const [oauthLoader, setOauthLoader] = useState<boolean>(false)
    const [submitLoader, setSubmitLoader] = useState<boolean>(false)
    const closeAuthModal = useAuthModalStore((state) => state.closeAuthModal)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!signUp) return;
        setSubmitLoader(true)
        const res = await signUp.create({
            emailAddress: email,
            username,
            password,
        });
        if (res.error) {
            toast.error(res.error.message)
            setSubmitLoader(false)
            return
        }
        await signUp.verifications.sendEmailCode();
        setSubmitLoader(false)
        setPendingVerification(true);
    };

    const handleGoogleAuth = async () => {
        if (!signUp) return;
        setOauthLoader(true)
        await signUp.create({})
        await signUp.sso({
            strategy: 'oauth_google',
            redirectCallbackUrl: '/sso-callback',
            redirectUrl: '/',
            oidcPrompt: 'select_account',
        });
        setOauthLoader(false)
    };

    const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!signUp) return;
        setSubmitLoader(true)
        const result = await signUp.verifications.verifyEmailCode({ code });
        if (result.error) {
            toast.error(result.error.message)
            setSubmitLoader(false)
            return
        }
        if (signUp.status === 'complete') {
            await signUp.finalize();
            setSubmitLoader(false)
            closeAuthModal();
        }
    };

    if (pendingVerification) {
        return (
            <form onSubmit={handleVerify} className="flex flex-col gap-3">
                <h3 className="text-lg font-semibold text-white">Verify your Email</h3>
                <p className="text-xs text-gray-400">Enter the 6-digit code sent to {email}.</p>

                <input
                    type="text"
                    placeholder="6-Digit Code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    autoComplete="one-time-code"
                    maxLength={6}
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white text-center text-lg tracking-widest focus:outline-none focus:border-blue-500"
                />

                <button
                    type="submit"
                    disabled={submitLoader}
                    className="w-full h-11 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {submitLoader ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin text-white shrink-0" />
                            <span>Verifying...</span>
                        </>
                    ) : (
                        "Verify & Complete"
                    )}
                </button>
            </form>
        );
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
                        <span>Sign up with Google</span>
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
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                    required
                />

                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-800 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500"
                    required
                />

                <button
                    type="submit"
                    disabled={submitLoader}
                    className="w-full h-11 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {submitLoader ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin text-white shrink-0" />
                            <span>Creating Account...</span>
                        </>
                    ) : (
                        "Create Account"
                    )}
                </button>
            </form>
        </div>
    );
}

export default SignUpForm;