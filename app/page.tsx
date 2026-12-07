"use client";
import { GeolocateControl, Map, Marker, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { distance, posts, radius } from "@/lib/posts";

async function send(url: string, body: object) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json();
}

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const [team, setTeam] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [pieces, setPieces] = useState<string[]>(posts.map(() => "_"));
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [won, setWon] = useState(false);

  const finished = step >= posts.length;
  const post = team === null || finished ? null : posts[(team + step) % posts.length];
  const meters = post && position ? Math.round(distance(position, post)) : null;

  useEffect(() => {
    setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

    const map = new Map({
      container: containerRef.current!,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [posts[0].lng, posts[0].lat],
      zoom: 16,
    });
    mapRef.current = map;

    const geolocate = new GeolocateControl({ trackUserLocation: true, positionOptions: { enableHighAccuracy: true } });
    geolocate.on("geolocate", (e) => setPosition({ lat: e.coords.latitude, lng: e.coords.longitude }));
    map.addControl(new NavigationControl(), "bottom-right");
    map.addControl(geolocate, "bottom-right");
    map.on("load", () => geolocate.trigger());

    return () => map.remove();
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !post) return;

    const marker = new Marker({ color: "#e11d48" }).setLngLat([post.lng, post.lat]).setPopup(new Popup({ offset: 35 }).setText(post.title)).addTo(map);
    map.flyTo({ center: [post.lng, post.lat], zoom: 17 });

    return () => {
      marker.remove();
    };
  }, [post]);

  useEffect(() => {
    if (team === null || won) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [team, won]);

  async function join() {
    const data = await send("/api/join", { code: input });
    if (data.error) return setMessage(data.error);
    setTeam(data.team);
    setStartedAt(Date.now());
    setNow(Date.now());
    setInput("");
    setMessage("");
  }

  async function answer() {
    if (!position) return setMessage("Venter på din position. Tillad lokation.");
    const data = await send("/api/answer", { team, step, answer: input, ...position });
    setMessage(data.ok ? data.hint : data.message);
    if (!data.ok) return;
    setPieces(pieces.map((p, i) => (i === data.index ? data.piece : p)));
    setStep(step + 1);
    setInput("");
  }

  async function finale() {
    const data = await send("/api/finale", { code: input });
    if (data.ok) setWon(true);
    else setMessage("Forkert kode. Tjek jeres kodebrikker.");
  }

  const box = "absolute left-4 right-4 mx-auto max-w-md rounded-xl bg-white p-4 shadow-lg";
  const field = "w-full rounded border p-2";
  const button = "mt-2 w-full rounded bg-sky-500 p-2 font-semibold text-white";

  return (
    <div className="relative flex-1">
      <div ref={containerRef} className="h-dvh w-full" />

      {team === null ? (
        <div className={`${box} top-1/3`}>
          <h1 className="mb-2 text-xl font-bold">Woop</h1>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Holdkode" className={field} />
          <button onClick={join} className={button}>Start</button>
          {message && <p className="mt-2 text-sm text-rose-600">{message}</p>}
        </div>
      ) : (
        <>
          <div className={`${box} top-4 flex justify-between`}>
            <span>Hold {team + 1}</span>
            <span className="font-mono">{formatTime(now - startedAt)}</span>
            <span className="font-mono tracking-widest">{pieces.join(" ")}</span>
          </div>

          <div className={`${box} bottom-6`}>
            {won ? (
              <p className="text-lg font-bold">Finalen er låst op! Tid: {formatTime(now - startedAt)}</p>
            ) : post ? (
              <>
                <h2 className="font-bold">{post.title}</h2>
                <p className="text-sm text-gray-500">{meters === null ? "Finder din position..." : meters <= radius ? "I er ved posten!" : `${meters} m væk`}</p>
                <p className="my-2">{post.question}</p>
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Jeres svar" className={field} />
                <button onClick={answer} className={button}>Svar</button>
              </>
            ) : (
              <>
                <h2 className="font-bold">Finale</h2>
                <p className="my-2">Skriv alle kodebrikkerne i rækkefølge.</p>
                <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Slutkode" className={field} />
                <button onClick={finale} className={button}>Lås op</button>
              </>
            )}
            {message && !won && <p className="mt-2 text-sm">{message}</p>}
          </div>
        </>
      )}
    </div>
  );
}
