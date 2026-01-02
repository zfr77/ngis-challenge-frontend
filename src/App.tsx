import './App.css';
import { useState, useRef } from 'react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import type { Store } from './types';
import { StoreMarkers } from './components/StoreMarkers';
import { StoreList } from './components/StoreList';
import { fetchStores } from './api/backend';
import { calculateDistancesToCBD } from './api/googleMaps';
import { DEFAULT_ZOOM, DEFAULT_CENTER } from './config/constants';

function App() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);
  const markerRefs = useRef<Record<string, google.maps.marker.AdvancedMarkerElement | null>>({});

  // Store distances to CBD can only be calculated after map is loaded
  // That's why all async api calls are put here
  // In the future it might be a good idea to separate these so that some calls
  // are made before/while map is loaded 
  const handleMapsLoaded = async () => {
    let data = await fetchStores();
    data = await calculateDistancesToCBD(data);
    setStores(data);
  };

  // move and zoom to clicked store
  const handleListClick = (store: Store | null) => {
    setSelectedStore(store);

    if (mapInstance && store) {
      mapInstance.panTo({ lat: store.lat, lng: store.lng });
      mapInstance.setZoom(DEFAULT_ZOOM);
    }
  };

  return (
    <APIProvider
      apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      libraries={['geometry', 'places']}
      onLoad={handleMapsLoaded}
    >
      <StoreList stores={stores} selectedStore={selectedStore} onSelect={handleListClick} />

      <Map
        defaultZoom={DEFAULT_ZOOM}
        defaultCenter={DEFAULT_CENTER}
        mapId="DEMO_MAP_ID"
        clickableIcons={false}
      >
        <StoreMarkers
          stores={stores}
          selectedStore={selectedStore}
          onStoreClick={handleListClick}
          mapInstance={mapInstance}
          setMapInstance={setMapInstance}
          markerRefs={markerRefs}
        />
      </Map>
    </APIProvider>
  );
}

export default App;
