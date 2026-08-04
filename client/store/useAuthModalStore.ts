import { create } from "zustand";

interface AuthModalStore{
    isOpen : boolean;
    mode : 'signin' | 'signup';
    openAuthModal : (mode? : 'signin' | 'signup')=>void;
    closeAuthModal : ()=>void;
    runAfterAuth : (isSignedIn : boolean | undefined,action : ()=>void,mode? : 'signin' | 'signup')=>void;
    setMode : (mode : 'signin' | 'signup')=>void
}

export const useAuthModalStore=create<AuthModalStore>((set,get)=>({
    isOpen : false,
    mode : 'signin',
    openAuthModal : (mode='signin')=>{
        set({isOpen : true,mode})
    },
    closeAuthModal : ()=>{
        set({isOpen : false,mode : 'signin'})
    },
    runAfterAuth : (isSignedIn,action,mode='signin')=>{
        if(!isSignedIn){
            set({isOpen : true,mode})
        }else{
            action()
        }
    },
    setMode : (mode)=>{
        set({mode})
    }
}))