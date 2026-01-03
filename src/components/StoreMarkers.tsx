import { useEffect } from 'react';
import { AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import type { Store } from '../types';
import { selectStoreApi } from '../api/backend';

/**
 * Props for the StoreMarkers component.
 */
export interface StoreMarkersProps {
  /**
   * List of stores to render as map markers.
   */
  stores: Store[];

  /**
   * Currently selected store.
   * Used to highlight the marker and display the InfoWindow.
   */
  selectedStore: Store | null;

  /**
   * Callback fired when a marker is clicked or when selection is cleared.
   *
   * @param store - The selected store, or null to clear selection
   */
  onStoreClick: (store: Store | null) => void;

  /**
   * The current Google Maps instance.
   * Stored in App state so it can be controlled outside this component.
   */
  mapInstance: google.maps.Map | null;

  /**
   * Setter for the Google Maps instance.
   * Used once when the map becomes available.
   */
  setMapInstance: React.Dispatch<React.SetStateAction<google.maps.Map | null>>;

  /**
   * References to AdvancedMarker elements keyed by store ID.
   * Required to correctly anchor the InfoWindow without covering the marker.
   */
  markerRefs: React.RefObject<Record<string, google.maps.marker.AdvancedMarkerElement | null>>;
}

/**
 * Renders store markers on the Google Map along with an InfoWindow
 * for the currently selected store.
 *
 * Marker references are stored to allow precise anchoring of the InfoWindow.
 */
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
