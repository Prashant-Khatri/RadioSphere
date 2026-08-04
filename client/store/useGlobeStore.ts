import { IStation } from "@/components/GlobePicker";
import { createApiClient } from "@/lib/apiClient";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { create } from "zustand";
import { usePlayerStore } from "./usePlayerStore";
import { createJSONStorage, persist } from "zustand/middleware";

export interface IAxiosError {
    success: boolean;
    message: string
}

export interface Pinpoint {
    lat: number;
    lng: number;
    label: string;
    station?: IStation;
    size: number;
    color: string;
}

export interface Pagination {
    totalStations: number;
    currentPage: number,
    totalPages: number,
    limit: number
}

interface GlobeStoreInterface {
    stations: IStation[];
    setStations: (stations: IStation[]) => void;
    onLocationSelect: (lat: number, lng: number, token: string | null) => Promise<void>;
    addToFavorite: (stationId: string, token: string | null) => Promise<void>;
    removeFromFavorite: (stationId: string, token: string | null) => Promise<void>;
    getStationsByCountryName: (country: string, token: string | null) => Promise<void>;
    pagination: Pagination | null;
    currentCountry: string | null;
    handlePagination: (page: number, token: string | null) => Promise<void>;
    getUserFavorites: (token: string | null) => Promise<void>;
    pinPoints: Pinpoint[];
    setPinPoints: (pinPoints: Pinpoint[]) => void;
    getUserHistory: (token: string | null) => Promise<void>;
    addToHistory: (token: string | null, stationId: string) => Promise<void>;
    clearHistory: (token: string | null) => Promise<void>;
    isHistoryFetched: boolean;
    isFavoritesFetched: boolean;
    syncFavAfterLogin: (token: string | null) => Promise<void>;
    syncAfterLogout: () => void;
    isStationsLoading: boolean;
    isMobileChatOpen: boolean;
    isMobileSidebarOpen: boolean;
    isChatMinimized: boolean;
    setIsMobileChatOpen: (flag: boolean) => void;
    setIsMobileSidebarOpen: (flag: boolean) => void;
    setIsChatMinimized: (flag: boolean) => void;
}

export const useGlobeStore = create<GlobeStoreInterface>()(
    persist(
        (set, get) => ({
            stations: [],
            pagination: null,
            currentCountry: null,
            setStations: (stations: IStation[]) => set({ stations }),
            pinPoints: [],
            isHistoryFetched: false,
            isFavoritesFetched: false,
            isStationsLoading: false,
            isMobileChatOpen: false,
            isMobileSidebarOpen: false,
            isChatMinimized: false,
            onLocationSelect: async (lat: number, lng: number, token: string | null) => {
                const oldPinpoints = get().pinPoints
                try {
                    set({ isStationsLoading: true })
                    const newPin: Pinpoint = {
                        lat,
                        lng,
                        label: "Your Pin",
                        color: "#ef4444",
                        size: 0.6
                    };
                    set({ pinPoints: [newPin] })
                    const api = createApiClient(token)
                    const res = await api.get(`/api/v1/stations/nearby?lat=${lat}&lng=${lng}`)
                    const stationPins: Pinpoint[] = res.data.data.map((s: IStation) => {
                        return {
                            lat: s.location.coordinates[1],
                            lng: s.location.coordinates[0],
                            label: s.name,
                            station: s,
                            color: "#3b82f6",
                            size: 0.3,
                        };
                    });
                    const pinPoints: Pinpoint[] = [newPin, ...stationPins];
                    set({ stations: res.data.data, currentCountry: null, pagination: null, isHistoryFetched: false, pinPoints, isFavoritesFetched: false })
                } catch (error) {
                    if (oldPinpoints && oldPinpoints.length > 1) {
                        set({ pinPoints: oldPinpoints })
                    }
                    const axiosError = (error as AxiosError).response?.data as IAxiosError
                    console.log(axiosError.message)
                    toast.error(axiosError.message)
                } finally {
                    set({ isStationsLoading: false })
                }
            },
            getStationsByCountryName: async (country: string, token: string | null) => {
                try {
                    set({ isStationsLoading: true })
                    const { stop, setCurrentStation } = usePlayerStore.getState();
                    const api = createApiClient(token)
                    const res = await api.get(`/api/v1/stations/country/${encodeURIComponent(country.toLowerCase())}`)
                    const pinPoints: Pinpoint[] = res.data.data.map((s: IStation) => {
                        return {
                            lat: s.location.coordinates[1],
                            lng: s.location.coordinates[0],
                            label: s.name,
                            station: s,
                            color: "#3b82f6",
                            size: 0.3,
                        };
                    });
                    stop()
                    set({ pinPoints, stations: res.data.data, pagination: res.data.pagination, currentCountry: country, isHistoryFetched: false, isFavoritesFetched: false , isMobileSidebarOpen : true})
                    setCurrentStation(get().stations[12])
                    setTimeout(() => {
                        stop()
                    }, 0.1)
                } catch (error) {
                    const axiosError = (error as AxiosError).response?.data as IAxiosError
                    console.log(axiosError.message)
                    toast.error(axiosError.message)
                } finally {
                    set({ isStationsLoading: false })
                }
            },
            handlePagination: async (page: number, token: string | null) => {
                try {
                    set({ isStationsLoading: true })
                    const api = createApiClient(token)
                    const currentCountry = get().currentCountry
                    if (!currentCountry) return
                    const res = await api.get(`/api/v1/stations/country/${encodeURIComponent(currentCountry.toLowerCase())}?page=${page}`)
                    set({ stations: res.data.data, pagination: res.data.pagination })
                    const pinPoints: Pinpoint[] = get().stations.map((s) => {
                        return {
                            lat: s.location.coordinates[1],
                            lng: s.location.coordinates[0],
                            label: s.name,
                            station: s,
                            color: "#3b82f6",
                            size: 0.3,
                        };
                    });
                    set({ pinPoints })
                } catch (error) {
                    const axiosError = (error as AxiosError).response?.data as IAxiosError
                    console.log(axiosError.message || "")
                } finally {
                    set({ isStationsLoading: false })
                }
            },
            addToFavorite: async (stationId: string, token: string | null) => {
                try {
                    const currStations: IStation[] = get().stations
                    if (!currStations || currStations.length <= 0) return
                    const freshStations = currStations.map((s: IStation) =>
                        s._id === stationId ? { ...s, isFavorite: true } : s
                    )
                    set({ stations: freshStations })
                    toast.success('Added to favorites')
                    const api = createApiClient(token)
                    await api.post(`api/v1/favorites/add/${stationId}`)
                } catch (error) {
                    const currStations: IStation[] = get().stations
                    const freshStations = currStations.map((s: IStation) =>
                        s._id === stationId ? { ...s, isFavorite: false } : s
                    )
                    set({ stations: freshStations })
                    const axiosError = (error as AxiosError).response?.data as IAxiosError
                    console.log(axiosError.message)
                }
            },
            removeFromFavorite: async (stationId: string, token: string | null) => {
                try {
                    const currStations: IStation[] = get().stations
                    if (!currStations || currStations.length <= 0) return
                    let freshStations;
                    if (get().isFavoritesFetched) {
                        freshStations = currStations.filter((s: IStation) => s._id !== stationId) as IStation[]
                    } else {
                        freshStations = currStations.map((s: IStation) => s._id === stationId ? { ...s, isFavorite: false } : s) as IStation[]
                    }
                    const { stop, currentStation } = usePlayerStore.getState()
                    if (currentStation && currentStation._id === stationId && currStations.length === 1 && get().isFavoritesFetched) {
                        stop()
                        set({ pinPoints: [], isFavoritesFetched: false })
                    }
                    set({ stations: freshStations })
                    toast.success('Removed from favorites')
                    const api = createApiClient(token)
                    await api.delete(`api/v1/favorites/remove/${stationId}`)
                } catch (error) {
                    const axiosError = (error as AxiosError).response?.data as IAxiosError
                    console.log(axiosError.message)
                }
            },
            getUserFavorites: async (token: string | null) => {
                try {
                    set({ isStationsLoading: true })
                    const { currentStation } = usePlayerStore.getState()
                    const api = createApiClient(token)
                    const res = await api.get(`/api/v1/favorites/all`)
                    if (res.data.favorites.length <= 0) {
                        toast.error('You have no favorite stations')
                    } else {
                        let pinPoints: Pinpoint[] = [];
                        if (currentStation) {
                            pinPoints = get().pinPoints.filter((p) => p.lat === currentStation.location.coordinates[1] && p.lng === currentStation.location.coordinates[0])
                        }
                        set({ pinPoints, pagination: null, currentCountry: null, stations: res.data.favorites, isHistoryFetched: false, isFavoritesFetched: true, isMobileSidebarOpen : true})
                    }
                } catch (error) {
                    const axiosError = (error as AxiosError)
                    console.log(axiosError)
                } finally {
                    set({ isStationsLoading: false })
                }
            },
            setPinPoints: (pinPoints: Pinpoint[]) => {
                set({ pinPoints })
            },
            getUserHistory: async (token: string | null) => {
                try {
                    set({ isStationsLoading: true })
                    const { currentStation } = usePlayerStore.getState()
                    const api = createApiClient(token)
                    const res = await api.get(`/api/v1/history/all`)
                    if (res.data.history.length <= 0) {
                        toast.error('Empty History')
                    } else {
                        let pinPoints: Pinpoint[] = [];
                        if (currentStation) {
                            pinPoints = get().pinPoints.filter((p) => p.lat === currentStation.location.coordinates[1] && p.lng === currentStation.location.coordinates[0])
                        }
                        set({ pinPoints, pagination: null, currentCountry: null, stations: res.data.history, isHistoryFetched: true, isFavoritesFetched: false, isMobileSidebarOpen : true})
                    }
                } catch (error) {
                    const axiosError = (error as AxiosError)
                    console.log(axiosError)
                } finally {
                    set({ isStationsLoading: false })
                }
            },
            addToHistory: async (token: string | null, stationId: string) => {
                try {
                    const api = createApiClient(token)
                    const res = await api.post(`/api/v1/history/add/${stationId}`)
                    if (get().isHistoryFetched) {
                        set({ stations: res.data.history })
                    }
                } catch (error) {
                    const axiosError = (error as AxiosError)
                    console.log(axiosError)
                    toast.error("Error in adding in history")
                }
            },
            clearHistory: async (token: string | null) => {
                try {
                    const api = createApiClient(token)
                    await api.delete(`/api/v1/history/clear`)
                    set({ stations: [], isHistoryFetched: false, isMobileSidebarOpen: false })
                    toast.success("History cleared successfully")
                } catch (error) {
                    const axiosError = (error as AxiosError)
                    console.log(axiosError)
                }
            },
            syncFavAfterLogin: async (token: string | null) => {
                try {
                    const stations = get().stations
                    if (stations.length <= 0) {
                        return
                    }
                    const api = createApiClient(token)
                    const res = await api.post(`/api/v1/favorites/sync-fav`, {
                        stations
                    })
                    set({ stations: res.data.data })
                } catch (error) {
                    const axiosError = error as AxiosError
                    console.log("Error in sync after login : ", axiosError.response?.data)
                }
            },

            syncAfterLogout: () => {
                const { isHistoryFetched, isFavoritesFetched, stations } = get()
                if (isHistoryFetched || isFavoritesFetched) {
                    set({ isHistoryFetched: false, isFavoritesFetched: false, stations: [] })
                } else {
                    const clearedFavs = stations.map((s) => ({ ...s, isFavorite: false }))
                    set({ stations: clearedFavs })
                }
            },
            setIsMobileChatOpen: (flag: boolean) =>{
                set({isMobileChatOpen : flag})
            },
            setIsMobileSidebarOpen: (flag: boolean) =>{
                set({isMobileSidebarOpen : flag})
            },
            setIsChatMinimized: (flag: boolean) => {
                set({isChatMinimized : flag})
            }
        }),
        {
            name: 'app-globe-storage',
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({
                stations: state.stations,
                pagination: state.pagination,
                currentCountry: state.currentCountry,
                pinPoints: state.pinPoints,
                isHistoryFetched: state.isHistoryFetched,
                isFavoritesFetched: state.isFavoritesFetched,
                isMobileChatOpen: state.isMobileChatOpen,
                isMobileSidebarOpen: state.isMobileSidebarOpen,
                isChatMinimized: state.isChatMinimized,
            }),
        }
    )
)