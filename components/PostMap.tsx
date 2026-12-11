// =====================================================================
// KORTET
// Viser kortet med en rød nål for hver post og en nål for holdets egen position.
// Bruges i app/page.tsx sådan her:  <PostMap selected={...} onPosition={...} />
// - selected:   nummeret på den post kortet skal flyve hen til (eller null)
// - onPosition: funktion der kaldes, hver gang telefonen melder en ny GPS-position
// Kortbiblioteket hedder MapLibre: https://maplibre.org/maplibre-gl-js/docs/
// =====================================================================
"use client"; // Kører i browseren, fordi kort og GPS kun findes dér

import { GeolocateControl, Map, Marker, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { posts } from "@/lib/posts";

// En position på kortet. Bruges også i app/page.tsx.
export type Position = { lat: number; lng: number };

// Det, som PostMap skal have med udefra (se toppen af filen)
type Props = {
  selected: number | null;
  onPosition?: (position: Position) => void;
};

export default function PostMap({ selected, onPosition }: Props) {
  // Gem den nyeste onPosition-funktion, så kortet ikke skal bygges forfra, hver gang siden opdaterer.
  // (useEffect uden liste til sidst kører efter HVER opdatering og holder referencen ajour.)
  const onPositionRef = useRef(onPosition);
  useEffect(() => {
    onPositionRef.current = onPosition;
  });

  // Referencer (useRef, på engelsk "refs") husker ting mellem opdateringer uden at tegne siden igen
  const containerRef = useRef<HTMLDivElement>(null); // <div>'en som kortet tegnes i
  const mapRef = useRef<Map | null>(null); // selve kortet
  const markersRef = useRef<Marker[]>([]); // de røde markers, én pr. post

  // ---- Kører ÉN gang, når siden åbner: byg kortet ----
  // Den tomme liste [] nederst i useEffect betyder "kør kun én gang".
  useEffect(() => {
    if (!containerRef.current) return; // <div>'en findes ikke endnu: gør ingenting

    // Fortæl MapLibre, hvor dens hjælpefil ligger. Skal blive – uden den kan kortet ikke tegnes.
    setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

    const map = new Map({
      container: containerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty", // gratis kort-udseende, kræver ingen nøgle
      center: [posts[0].lng, posts[0].lat], // start ved første post
      zoom: 16,
    });
    map.addControl(new NavigationControl(), "bottom-right"); // zoom-knapper
    map.addControl(new GeolocateControl({ trackUserLocation: true }), "bottom-right"); // "find mig"-knap
    mapRef.current = map;

    // Sæt en rød nål for hver post, med postens navn i et lille skilt.
    // posts.map laver én nål pr. post og samler dem i en liste, som gemmes i markersRef.
    // Bemærk: kortet bruger [lng, lat] (længdegrad først), modsat Google Maps.
    markersRef.current = posts.map((post) =>
      new Marker({ color: "#e11d48" })
        .setLngLat([post.lng, post.lat])
        .setPopup(new Popup({ offset: 35 }).setText(post.title))
        .addTo(map),
    );

    // Følg holdets GPS-position løbende: flyt nålen og giv app/page.tsx besked.
    // watchPosition kalder funktionen igen, hver gang telefonen flytter sig.
    // Browseren spørger selv brugeren om lov til at bruge lokation første gang.
    const me = new Marker().setPopup(new Popup({ offset: 35 }).setText("You are here :-)"));
    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (mapRef.current !== map) return; // kortet er lukket i mellemtiden
        me.setLngLat([coords.longitude, coords.latitude]).addTo(map);
        onPositionRef.current?.({ lat: coords.latitude, lng: coords.longitude });
      },
      (error) => console.log("Kunne ikke hente position:", error.message),
      { enableHighAccuracy: true }, // brug den mest præcise GPS
    );

    // Ryd op, når siden lukkes: stop GPS og fjern kortet
    return () => {
      navigator.geolocation.clearWatch(watchId);
      mapRef.current = null;
      map.remove();
    };
  }, []);

  // ---- Kører hver gang "selected" ændrer sig: flyv til posten og vis dens skilt ----
  // [selected] nederst betyder: kør denne kode igen, når selected får en ny værdi.
  useEffect(() => {
    if (selected === null) return; // ingen post valgt: lad kortet være

    const post = posts[selected];
    mapRef.current?.flyTo({ center: [post.lng, post.lat], zoom: 17 });

    for (const marker of markersRef.current) marker.getPopup().remove(); // luk alle skilte
    markersRef.current[selected].togglePopup(); // åbn den valgte posts skilt
  }, [selected]);

  // Selve kortet fylder hele skærmen
  return <div ref={containerRef} className="h-dvh w-full" />;
}
