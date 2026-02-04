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

  useEffect(() => {
    // initialize vector source and heatmap layer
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

    // handle click to add a point: convert map coordinate to lon/lat with toLonLat
    const clickHandler = (evt) => {
      const [lng, lat] = toLonLat(evt.coordinate);
      // create feature in map projection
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

  // click handling is attached during initialization (singleclick) above;
  // no additional handlers are needed here.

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

      <div ref={mapElementRef} style={{ height: '70vh', width: '100%' }} />

      <div style={{ marginTop: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
        <div><strong>Points:</strong> {points.length}</div>
        <button onClick={copyPoints}>Copy points JSON</button>
        <button onClick={() => { vectorSourceRef.current?.clear(); setPoints([]); }}>Clear</button>
      </div>
    </div>
  );
}
