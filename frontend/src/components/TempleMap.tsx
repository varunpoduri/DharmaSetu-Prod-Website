import React, { useEffect, useRef, useState } from 'react';
import { Temple } from '../types';
import { loadLeaflet } from '../utils/loadLeaflet';

declare var L: any; // Leaflet from CDN, loaded on demand by loadLeaflet()

const escapeHtml = (value: string) =>
    String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string));

interface LeafletMarker {
    getLatLng: () => any;
}

interface TempleMapProps {
    temples: Temple[];
    userLocation?: { lat: number, lng: number };
    onMarkerClick?: (temple: Temple) => void;
    selectedTempleIds?: number[];
}

export const TempleMap = ({ temples, userLocation, onMarkerClick, selectedTempleIds }: TempleMapProps) => {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<any>(null);
    const markersLayer = useRef<any>(null);
    const [mapReady, setMapReady] = useState(false);

    // Effect for initializing the map and cleaning it up on unmount
    useEffect(() => {
        let cancelled = false;
        loadLeaflet().then(() => {
            if (cancelled || !mapContainer.current || map.current) return;

            map.current = L.map(mapContainer.current).setView([20.5937, 78.9629], 5); // Centered on India

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map.current);

            markersLayer.current = L.layerGroup().addTo(map.current);
            setMapReady(true);
        }).catch(() => { /* map unavailable offline */ });

        // Cleanup function to remove map on component unmount
        return () => {
            cancelled = true;
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []); // Empty dependency array ensures this runs only once on mount

    // Effect for updating markers when temple data changes
    useEffect(() => {
        if (!map.current || !markersLayer.current) {
            return;
        }

        // Clear existing markers
        markersLayer.current.clearLayers();

        if (userLocation) {
            L.circleMarker([userLocation.lat, userLocation.lng], {
                radius: 8,
                color: '#E7C056',
                weight: 2,
                fillColor: '#440523',
                fillOpacity: 1
            }).addTo(markersLayer.current)
                .bindPopup('Your location');
        }


        const newMarkers = temples.map(temple => {
            if (temple.lat && temple.lng) {
                const isSelected = selectedTempleIds?.includes(temple.id);
                // Brand pin: maroon disc, gold ring (ivory ring when selected).
                const iconColor = '#6B1717';
                const ringColor = isSelected ? '#FFFDF9' : '#E7C056';

                const templeIcon = L.divIcon({
                    html: `
                        <div style="background-color: ${iconColor}; width: 2rem; height: 2rem; border-radius: 50%; display: flex; justify-content: center; align-items: center; border: 2px solid ${ringColor}; box-shadow: 0 2px 6px rgba(66,43,28,0.35); cursor: pointer;">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#FFFDF9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true">
                                <path d="M4 22h16"/><path d="M2 10l10-9 10 9"/><path d="M6 10v12h12v-12"/><path d="M10 16h4"/><path d="M12 22V10"/><path d="M18 10l-6-5-6 5"/>
                            </svg>
                        </div>`,
                    className: '',
                    iconSize: [32, 32],
                    iconAnchor: [16, 32],
                    popupAnchor: [0, -32]
                });

                const marker = L.marker([temple.lat, temple.lng], { icon: templeIcon })
                    .bindPopup(`<strong style="font-family: 'Cormorant Garamond', serif; font-size: 16px; color: #3B0F0F;">${escapeHtml(temple.name)}</strong><br><span style="color: #5C4A3A;">${escapeHtml(temple.location)}</span>`);

                if (onMarkerClick) {
                    marker.on('click', () => onMarkerClick(temple));
                }

                return marker;
            }
            return null;
        }).filter((m): m is LeafletMarker => m !== null);

        if (newMarkers.length > 0 || userLocation) {
            const allPointsForBounds = newMarkers.map(m => m.getLatLng());
            if (userLocation) {
                allPointsForBounds.push(L.latLng(userLocation.lat, userLocation.lng));
            }

            newMarkers.forEach(marker => markersLayer.current.addLayer(marker));

            // Zoom to fit all markers
            const group = L.featureGroup(newMarkers);
            if (userLocation) {
                group.addLayer(L.marker([userLocation.lat, userLocation.lng]));
            }

            if (newMarkers.length === 1 && !userLocation) {
                // A single temple: show the town around it rather than the rooftop.
                map.current.setView(newMarkers[0].getLatLng(), 12);
            } else if (newMarkers.length > 0 || userLocation) {
                map.current.fitBounds(group.getBounds().pad(0.5));
            }
        }

    }, [mapReady, temples, userLocation, selectedTempleIds, onMarkerClick]);

    return <div ref={mapContainer} className="leaflet-container h-full w-full bg-ds-parchment" role="region" aria-label="Map" />;
};
