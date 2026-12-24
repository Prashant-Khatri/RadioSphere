import { createApiClient } from "@/lib/apiClient";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface RadioAnalysisResult {
  type: "song" | "instrumental" | "news_talk" | "ad" | "unclear";
  language: string;
  name: string | null;
  artist: string | null;
  summary: string | null;
  confidence: "high" | "medium" | "low";
  status_note: string | null;
}

interface AiContextStoreInterface {
    showAIContextButton: boolean;
    clicked: boolean;
    showContextResponse : boolean;
    context : RadioAnalysisResult | null;
    analysingContext : boolean;
    setShowAIContextButton: (flag: boolean) => void;
    closeContextResponseDialog : ()=>void;
    setClickedButton: (flag: boolean) => void;
    reset : ()=>void
    send: (token: string | null) => Promise<void>;
    cancel: (token: string | null) => Promise<void>;
    start: (token: string | null, stationUrl: string) => Promise<void>;
}

export const useAiContextStore = create<AiContextStoreInterface>(
    (set, get) => ({
        showAIContextButton: false,
        clicked: false,
        showContextResponse : false,
        context : null,
        analysingContext : false,
        setShowAIContextButton: (flag: boolean) => {
            set({
                showAIContextButton: flag
            })
        },
        setClickedButton: (flag: boolean) => {
            set({
                clicked: flag
            })
        },
        closeContextResponseDialog : ()=>{
            set({
                context : null,
                showContextResponse : false
            })
        },
        reset : ()=>{
            set({
                clicked : false,
                analysingContext : false,
                context : null,
                showAIContextButton : false
            })
        },
        send: async (token: string | null) => {
            if (get().analysingContext) return
            try {
                set({
                    clicked: false,
                    analysingContext : true
                })
                const api = createApiClient(token)
                const res=await api.post('/api/v1/aicontext/send',{},{timeout : 35_000})
                set({
                    analysingContext : false,
                    context : res.data.result as RadioAnalysisResult,
                    showContextResponse : true,
                })
            } catch (error) {
                set({
                    analysingContext : false
                })
                const axiosError = error as AxiosError
                const axiosData = axiosError.response?.data as { success: boolean, message: string }
                console.log("Error in sending recording : ", axiosData.message)
                toast.error(axiosData.message)
            }
        },
        cancel: async (token: string | null) => {
            try {
                set({
                    clicked: false
                })
                const api = createApiClient(token)
                await api.post('/api/v1/aicontext/cancel')
            } catch (error) {
                console.log("Error in canceling : ",error)
            }
        },
        start: async (token: string | null, stationUrl: string) => {
            try {
                set({
                    clicked: true
                })
                const api = createApiClient(token)
                await api.post('/api/v1/aicontext/start', {
                    stationUrl
                })
            } catch (error) {
                set({
                    clicked: false
                })
                const axiosError = error as AxiosError
                console.log("Error in starting recording : ", axiosError)
                toast.error("Error in starting recording")
            }
        }
    })
)