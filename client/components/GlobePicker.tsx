'use client'

import { useGlobeStore } from "@/store/useGlobeStore";
import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { useAuth } from "@clerk/nextjs";
import dynamic from "next/dynamic";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false })

export interface IStation {
    _id: string;
    name: string;
    url: string;
    homepage?: string;
    favicon?: string;
    country?: string;
    countrycode: string;
    tags?: [string];
    votes: number;
    isFavorite: boolean;
    location: {
        type: "Point";
        coordinates: [number, number]
    }
}

function GlobePicker() {
    const globeRef = useRef<any>(null);
    const onLocationSelect = useGlobeStore((state) => state.onLocationSelect)
    const pinPoints = useGlobeStore((state) => state.pinPoints)
    const currentStation = usePlayerStore((state) => state.currentStation)
    const { getToken } = useAuth()
    useEffect(() => {
        if (!currentStation || !globeRef.current) return;
        const lat = currentStation.location.coordinates[1];
        const lng = currentStation.location.coordinates[0];
        globeRef.current.pointOfView(
            { lat, lng, altitude: 1.8 },
            1200
        );
    }, [currentStation]);
    const handleGlobeClick = async ({ lat, lng }: { lat: number, lng: number }) => {
        if (globeRef.current) {
            globeRef.current.pointOfView({ lat, lng, altitude: 1.8 }, 1000);
        }
        const token = await getToken()
        onLocationSelect(lat, lng, token)
    }
    return (
        <div className="relative w-full h-125 md:h-162.5 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/80 shadow-2xl shadow-sky-500/5 cursor-grab active:cursor-grabbing flex items-center justify-center">
            <Globe
                ref={globeRef}
                globeImageUrl="//assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/january/world.topo.bathy.200401.3x5400x2700.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                pointsData={pinPoints}
                onGlobeClick={handleGlobeClick}
                pointLat="lat"
                pointLng="lng"
                pointColor="color"
                pointRadius="size"
                pointAltitude={0.02}
                pointLabel="label"
                animateIn={true}
                onPointClick={() => { }}
            />
        </div>
    )
}

export default GlobePicker