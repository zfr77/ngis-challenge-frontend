import './App.css';
import { useState, useRef } from 'react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import type { Store } from './types';
import { StoreMarkers } from './components/StoreMarkers';
import { StoreList } from './components/StoreList';
import { fetchStores } from './api/backend';
import { calculateDistancesToCBD } from './api/googleMaps'
import { DEFAULT_ZOOM, DEFAULT_CENTER} from './config/constants';

function App() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  // Store distances to CBD can only be calculated after map is loaded
  const handleMapsLoaded = async () => {
    let data = await fetchStores();
    data = await calculateDistancesToCBD(data)
    setStores(data);
  };

  const handleListClick = (store: Store | null) => {
    setSelectedStore(store);
    if (mapRef.current && store) {
      mapRef.current.panTo({ lat: store.lat, lng: store.lng });
      mapRef.current.setZoom(DEFAULT_ZOOM);
    }
  };


  return (
    <APIProvider
      apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      libraries={['geometry', 'places']}
      onLoad={handleMapsLoaded}
    >
      <StoreList stores={stores} selectedStore={selectedStore} onSelect={handleListClick} />

      <Map defaultZoom={DEFAULT_ZOOM} defaultCenter={DEFAULT_CENTER} mapId="DEMO_MAP_ID" clickableIcons={false}>
        <StoreMarkers
          stores={stores}
          selectedStore={selectedStore}
          onStoreClick={handleListClick}
          mapRef={mapRef}
        />
      </Map>
    </APIProvider>
  );
}

export default App;