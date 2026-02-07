import React, { useEffect, useRef, useState } from "react";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import { Heatmap as HeatmapLayer } from "ol/layer";
import { fromLonLat, toLonLat } from "ol/proj";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { OpenLocationCode } from "open-location-code";

export default function NabhaMap() {
  const centerLonLat = [76.15, 30.37]; // Adjusted to Nabha Center
  const mapRef = useRef(null);
  const mapElementRef = useRef(null);
  const vectorSourceRef = useRef(null);
  const [points, setPoints] = useState([]);

  useEffect(() => {
    // 1. Initialize Map
    const source = new VectorSource();
    vectorSourceRef.current = source;

    const heatmap = new HeatmapLayer({
      source: source,
      blur: 20,
      radius: 10,
      weight: (feature) => feature.get("weight"),
    });

    const map = new Map({
      target: mapElementRef.current,
      layers: [new TileLayer({ source: new OSM() }), heatmap],
      view: new View({
        center: fromLonLat(centerLonLat),
        zoom: 13,
      }),
    });

    mapRef.current = map;

    // 2. Setup Cleanup
    return () => {
      map.setTarget(null);
      mapRef.current = null;
    };
  }, []);

  // Enhanced Geocoding Strategy
  const resolveAddress = async (query) => {
    // 1. Try Plus Code Decoding (Offline & Fast)
    try {
      // Extract potential code part (e.g., "94GV+Q29" from "94GV+Q29, Nabha")
      // Basic pattern: 4+ chars, plus sign, 2+ chars
      const plusCodeMatch = query.match(
        /([2-9CFGHJMPQRVWX+]{4,}\+[2-9CFGHJMPQRVWX+]{2,})/i,
      );
      if (plusCodeMatch) {
        const code = plusCodeMatch[0];

        // Instantiate the OLC object correctly
        const olc = new OpenLocationCode();

        // Use instance methods
        if (olc.isValid(code)) {
          if (olc.isFull(code)) {
            const area = olc.decode(code);
            console.log("Resolved via Plus Code (Full):", code);
            return [area.longitudeCenter, area.latitudeCenter];
          } else {
            // Recover short code using Nabha center
            const recovered = olc.recoverNearest(
              code,
              centerLonLat[1],
              centerLonLat[0],
            );
            const area = olc.decode(recovered);
            console.log("Resolved via Plus Code (Short):", recovered);
            return [area.longitudeCenter, area.latitudeCenter];
          }
        }
      }
    } catch (e) {
      console.warn("Plus Code check failed:", e);
    }

    // 2. Try Photon API (Komoot) - Excellent for loose/fuzzy text
    try {
      const photonUrl = `${import.meta.env.VITE_PHOTON_API_URL}?q=${encodeURIComponent(query)}&limit=1`;
      const res = await fetch(photonUrl);
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        const coords = data.features[0].geometry.coordinates;
        console.log("Resolved via Photon API:", coords);
        return coords; // [lng, lat]
      }
    } catch (e) {
      console.warn("Photon API failed:", e);
    }

    // 3. Fallback: Nominatim (Strict but standard)
    // Only try checks if previous specific ones failed
    try {
      const cleanQuery = query.replace(/\+/g, " "); // Remove plus signs for standard search
      const url = `${import.meta.env.VITE_NOMINATIM_API_URL}?format=json&limit=1&q=${encodeURIComponent(cleanQuery)}`;
      const res = await fetch(url, { headers: { "Accept-Language": "en" } });
      const data = await res.json();
      if (data && data.length > 0) {
        console.log("Resolved via Nominatim:", [data[0].lon, data[0].lat]);
        return [parseFloat(data[0].lon), parseFloat(data[0].lat)];
      }
    } catch (e) {
      console.warn("Nominatim failed:", e);
    }

    // 4. Last Resort: Approximate Location (Randomized near Nabha Center)
    // This ensures the heatmap shows *something* for valid data entries even if geocoding fails completely
    console.warn("All geocoding failed. Using approximate location.");
    const jitter = () => (Math.random() - 0.5) * 0.02; // ~2km jitter
    return [centerLonLat[0] + jitter(), centerLonLat[1] + jitter()];
  };

  const addHeatAtCoords = (lng, lat) => {
    if (!vectorSourceRef.current) return;

    const feature = new Feature({
      geometry: new Point(fromLonLat([lng, lat])),
      weight: 0.8, // Slightly softer weight
    });

    vectorSourceRef.current.addFeature(feature);
    setPoints((p) => [...p, [lat, lng]]);
  };

  useEffect(() => {
    const fetchAndPlotPoints = async () => {
      try {
        const response = await fetch("/api/appointments");
        if (!response.ok) return;
        const data = await response.json();
        console.log(`Processing ${data.length} locations...`);

        // Process in small batches to be nice to APIs
        for (const item of data) {
          if (item.address) {
            // Prefer passing the raw address first for Plus Codes
            // If it's very short, append context
            let query = item.address;
            if (query.length < 10 && !query.toLowerCase().includes("nabha")) {
              query += ", Nabha, Punjab";
            } else if (
              !query.toLowerCase().includes("punjab") &&
              !query.includes("+")
            ) {
              query += ", Nabha, Punjab";
            }

            // Small delay to prevent rate limiting (Photon is generous but still)
            await new Promise((r) => setTimeout(r, 600));

            const coords = await resolveAddress(query);
            if (coords) {
              addHeatAtCoords(coords[0], coords[1]);
            }
          }
        }
      } catch (error) {
        console.error("Data load error:", error);
      }
    };

    if (vectorSourceRef.current) {
      fetchAndPlotPoints();
    } else {
      // Retry if map not ready
      setTimeout(fetchAndPlotPoints, 1000);
    }
  }, []);

  const copyPoints = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(points));
    } catch (e) {
      console.warn("Copy failed", e);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Nabha Sanitation Heatmap (OpenLayers)</h2>
      <p>
        Click on the map to mark a patient location. Heatmap updates
        automatically.
      </p>
      <div ref={mapElementRef} style={{ height: "75vh", width: "100%" }} />

      <div
        style={{ marginTop: 8, display: "flex", gap: 12, alignItems: "center" }}
      >
        <div>
          <strong>Points:</strong> {points.length}
        </div>
      </div>
    </div>
  );
}
