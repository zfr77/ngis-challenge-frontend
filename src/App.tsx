
import './App.css'
import { useState, useRef } from "react";
import {APIProvider, Map, InfoWindow,AdvancedMarker,Pin, useMap} from '@vis.gl/react-google-maps';


type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  openingHours: string;
  distanceToCBD?: string;
};

const backendUri = 'http://localhost:3010/'

const defaultZoom = 13

const defaultCenter = { lat: 53.33991446530839, lng: -6.261542094032387 }
const cbdLatLng = { lat: 53.3498121361201, lng: -6.260266429837762 };

const getWalkingDistanceToCBD = (lat: number, lng: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!window.google) return resolve("N/A");

    const directionsService = new google.maps.DirectionsService();
    directionsService.route(
      {
        origin: new google.maps.LatLng(lat, lng),
        destination: new google.maps.LatLng(cbdLatLng.lat, cbdLatLng.lng),
        travelMode: google.maps.TravelMode.WALKING,
      },
      (result, status) => {
        if (status === "OK") {
          const distanceText = result?.routes?.[0]?.legs?.[0]?.distance?.text;
          if (distanceText) {
            resolve(distanceText);
            return;
          }
        }
        resolve("N/A");
      }
    );
  });
};

function App() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);

  const handleListClick = (store: Store) => {
    setSelectedStore(store);
    if (mapRef.current) {
      mapRef.current.panTo({ lat: store.lat, lng: store.lng });
      mapRef.current.setZoom(defaultZoom);
    }
  };

  const handleMapsLoaded = async () => {
  try {
      const response = await fetch(backendUri + "stores");
      const data: Store[] = await response.json();

      const storesWithDistances = await Promise.all(
        data.map(async (store) => {
          const distance = await getWalkingDistanceToCBD(store.lat, store.lng);
          return { ...store, distanceToCBD: distance };
        })
      );

      setStores(storesWithDistances);
    } catch (error) {
      console.error("Failed to fetch stores", error);
    }
  };



  return (
    <APIProvider 
      apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} 
      libraries={['geometry', 'places']}
      onLoad={handleMapsLoaded}
      >
      <ul>
        {stores.map((store) => (
            <li
            key={store.id}
            onClick={() => handleListClick(store)}
            style={{
              cursor: "pointer",
              padding: "4px 0",
              fontWeight: selectedStore?.id === store.id ? "bold" : "normal",
            }}
          >
            {store.name}
          </li>
        ))}
      </ul>
      <Map
        defaultZoom={defaultZoom} 
        defaultCenter={defaultCenter}
        mapId='DEMO_MAP_ID'
        clickableIcons={false}
      >
        <StoreMarkers
          stores={stores}
          selectedStore={selectedStore}
          onStoreClick={setSelectedStore}
          setMapInstance={(map) => (mapRef.current = map)}
        />      
      </Map>
    </APIProvider>
  )
}

const StoreMarkers = ({
    stores,
    selectedStore,
    onStoreClick,
    setMapInstance,
  }: {
    stores: Store[];
    selectedStore: Store | null;
    onStoreClick: (store: Store | null) => void;
    setMapInstance: (map: google.maps.Map) => void;
  }) => {

  const map = useMap();

  // Store the map instance once it's available
  if (map) setMapInstance(map);

  // Keep a ref for each marker. This is needed to keep track InfoWindow on clicks
  const markerRefs = useRef<Record<string, any>>({});
  const handleClick = (store: Store) => {
    onStoreClick(store);
    if (map) {
      map.panTo({ lat: store.lat, lng: store.lng });
      map.setZoom(defaultZoom);
    }
  };

  const selectStore = async (storeId: string) => {
    try {
      const response = await fetch(backendUri+'stores/'+storeId, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();
      console.log("Select store response:", result);
    } catch (error) {
      console.error("Failed to select store", error);
    }
  };

  return (
    <>


      {stores.map( (store: Store) => (
        <AdvancedMarker
          key={store.id}
          ref={(el) => {(markerRefs.current[store.id] = el)}}
          position={{lat: store.lat, lng: store.lng}}
          clickable={true}
          onClick={() => handleClick(store)}
        >
          <Pin 
            background={selectedStore?.id === store.id ? "#20ff20" : "#707020"}
            glyphColor={'#000'} 
            borderColor={'#000'} 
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
            <div>Walking distance to CBD: {selectedStore.distanceToCBD || "Calculating..."}</div>
            <button
              style={{ marginTop: 8 }}
              onClick={() => selectStore(selectedStore.id)}
            >
              Select Store
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export default App
