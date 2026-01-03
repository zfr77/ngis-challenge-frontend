import './App.css';
import { useState, useRef } from 'react';
import { APIProvider, Map } from '@vis.gl/react-google-maps';
import type { Store } from './types';
import { StoreMarkers } from './components/StoreMarkers';
import { StoreList } from './components/StoreList';
import { fetchStores } from './api/backend';
import { calculateDistancesToCBD } from './api/googleMaps';
import { DEFAULT_ZOOM, DEFAULT_CENTER } from './config/constants';

/**
 * Root application component.
 *
 */
function App() {
  /**
   * List of stores fetched from the backend.
   */
  const [stores, setStores] = useState<Store[]>([]);

  /**
   * Currently selected store.
   * Used to control map focus and InfoWindow visibility.
   */
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  /**
   * Google Maps instance.
   * Stored in state so it can be accessed by event handlers outside the map.
   */
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);

  /**
   * References to marker instances keyed by store ID.
   * Required for anchoring InfoWindows to the correct marker.
   */
  const markerRefs = useRef<Record<string, google.maps.marker.AdvancedMarkerElement | null>>({});

  /**
   * Called once the Google Maps API has finished loading.
   *
   * Use APIs to get list of stores from backend
   * and distances to CBD
   *
   * This is all done once the map is loaded so that distances can belculated
   *
   * However, in the future, this could be split so store data from backend
   * loads earlier and distances are calculated lazily.
   */
  const handleMapsLoaded = async () => {
    let data = await fetchStores();
    data = await calculateDistancesToCBD(data);
    setStores(data);
  };

  /**
   * Handles selection of a store from either the list or the map.
   *
   * - Updates the selected store
   * - Pans and zooms the map to the store location
   *
   * @param store - The selected store, or null to clear selection
   */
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
      <h2>STORES:</h2>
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
