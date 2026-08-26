'use client'
import { useAuthModalStore } from "@/store/useAuthModalStore";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";

function AuthModal() {
    const closeAuthModal = useAuthModalStore((state) => state.closeAuthModal)
    const mode = useAuthModalStore((state) => state.mode)
    const isOpen = useAuthModalStore((state) => state.isOpen)
    const setMode = useAuthModalStore((state) => state.setMode)
    if (!isOpen) return null
    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-sm rounded-2xl bg-gray-900 border border-gray-800 p-6 shadow-2xl text-white">
                <button
                    onClick={closeAuthModal}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors text-sm"
                >
                    ✕
                </button>

                <div className="flex bg-gray-800/80 p-1 rounded-xl mb-6">
                    <button
                        onClick={() => setMode('signin')}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${mode === 'signin' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => setMode('signup')}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${mode === 'signup' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Sign Up
                    </button>
                </div>

                {mode === 'signin' ? (
                    <SignInForm />
                ) : (
                    <SignUpForm />
                )}
            </div>
        </div>
    )
}

export default AuthModal