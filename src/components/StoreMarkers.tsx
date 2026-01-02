import { useEffect } from 'react';
import { AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import type { Store } from '../types';
import { selectStoreApi } from '../api/backend';

interface StoreMarkersProps {
  stores: Store[];
  selectedStore: Store | null;
  onStoreClick: (store: Store | null) => void;
  mapInstance: google.maps.Map | null;
  setMapInstance: React.Dispatch<React.SetStateAction<google.maps.Map | null>>;
  markerRefs: React.RefObject<Record<string, google.maps.marker.AdvancedMarkerElement | null>>;
}

// Marker pins that appear on the map
export const StoreMarkers = ({
  stores,
  selectedStore,
  onStoreClick,
  mapInstance,
  setMapInstance,
  markerRefs,
}: StoreMarkersProps) => {

  const map = useMap();

  // This has to be put in useEffect, so it's not done during rendering
  useEffect(() => {
    if (map && !mapInstance) {
      setMapInstance(map);
    }
  }, [map, mapInstance, setMapInstance]);

  return (
    <>
      {stores.map((store) => (
        <AdvancedMarker
          key={store.id}
          ref={(el) => {
            markerRefs.current[store.id] = el;
          }}
          position={{ lat: store.lat, lng: store.lng }}
          clickable
          onClick={() => onStoreClick(store)}
        >
          <Pin
            background={selectedStore?.id === store.id ? '#20ff20' : '#707020'}
            glyphColor="#000"
            borderColor="#000"
          />
        </AdvancedMarker>
      ))}

      {selectedStore && markerRefs.current[selectedStore.id] && (
        <InfoWindow
          anchor={markerRefs.current[selectedStore.id]}
          onCloseClick={() => onStoreClick(null)}
        >
          <div style={{ minWidth: 220 }}>
            <strong>{selectedStore.name}</strong>
            <div>{selectedStore.address}</div>
            <div>Opening hours: {selectedStore.openingHours}</div>
            <div>Walking distance to CBD: {selectedStore.distanceToCBD || 'Calculating...'}</div>
            <button style={{ marginTop: 8 }} onClick={() => selectStoreApi(selectedStore.id)}>
              Mark Store As Desired
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
};
