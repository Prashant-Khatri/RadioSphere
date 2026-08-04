import { create } from "zustand"

interface GlobalListenerCountStore{
    globalListenerCount : number,
    setGlobalListenerCount : (count : number)=>void
}

export const useGlobalListenerCountStore=create<GlobalListenerCountStore>((set,get)=>({
    globalListenerCount : 0,
    setGlobalListenerCount : (count : number)=>set({globalListenerCount : count})
}))