import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorSource from 'ol/source/Vector';
import { Heatmap as HeatmapLayer } from 'ol/layer';
import { fromLonLat, toLonLat } from 'ol/proj';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';

export default function NabhaMap() {
  const centerLonLat = [76.1100, 30.3814]; // [lng, lat]
  const mapRef = useRef(null);
  const mapElementRef = useRef(null);
  const vectorSourceRef = useRef(null);
  const [points, setPoints] = useState([]);
  const [address, setAddress] = useState('');
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState(null);

  useEffect(() => {
    vectorSourceRef.current = new VectorSource();

    const heatmap = new HeatmapLayer({
      source: vectorSourceRef.current,
      blur: 25,
      radius: 12,
    });

    mapRef.current = new Map({
      target: mapElementRef.current,
      layers: [
        new TileLayer({ source: new OSM() }),
        heatmap,
      ],
      view: new View({
        center: fromLonLat(centerLonLat),
        zoom: 13,
      }),
    });

    const clickHandler = (evt) => {
      const [lng, lat] = toLonLat(evt.coordinate);
      const feature = new Feature({
        geometry: new Point(fromLonLat([lng, lat])),
        weight: 1,
      });
      vectorSourceRef.current.addFeature(feature);
      setPoints((p) => [...p, [lat, lng]]);
    };

    mapRef.current.on('singleclick', clickHandler);

    return () => {
      mapRef.current.un('singleclick', clickHandler);
      mapRef.current.setTarget(null);
      mapRef.current = null;
    };
  }, []);

  const geocodeAddress = async (q) => {
    setGeocodeError(null);
    if (!q || !q.trim()) return null;
    setGeocodeLoading(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      if (!res.ok) throw new Error('Geocode request failed');
      const data = await res.json();
      if (!data || data.length === 0) {
        setGeocodeError('No results');
        return null;
      }
      const item = data[0];
      const lat = parseFloat(item.lat);
      const lng = parseFloat(item.lon);
      return [lng, lat];
    } catch (err) {
      setGeocodeError(err.message || String(err));
      return null;
    } finally {
      setGeocodeLoading(false);
    }
  };

  const addHeatAtCoords = (lng, lat) => {
    if (!vectorSourceRef.current) return;
    const feature = new Feature({
      geometry: new Point(fromLonLat([lng, lat])),
      weight: 1,
    });
    vectorSourceRef.current.addFeature(feature);
    setPoints((p) => [...p, [lat, lng]]);
    if (mapRef.current) mapRef.current.getView().animate({ center: fromLonLat([lng, lat]), duration: 600 });
  };


  const copyPoints = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(points));
    } catch (e) {
      console.warn('Copy failed', e);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Nabha Sanitation Heatmap (OpenLayers)</h2>
      <p>Click on the map to mark a patient location. Heatmap updates automatically.</p>
      <div ref={mapElementRef} style={{ height: '75vh', width: '100%' }} />

      <div style={{ marginTop: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
        <div><strong>Points:</strong> {points.length}</div>
      </div>
    </div>
  );
}
