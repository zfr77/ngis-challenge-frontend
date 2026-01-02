
import './App.css'
import { useEffect, useState, useRef } from "react";
import {APIProvider, Map, type MapCameraChangedEvent, InfoWindow,AdvancedMarker,Pin, useMap} from '@vis.gl/react-google-maps';


type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  openingHours: string;
};

const defaultZoom = 13

function App() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await fetch("http://localhost:3010/stores");
        const data: Store[] = await response.json();
        setStores(data);
      } catch (error) {
        console.error("Failed to fetch stores", error);
      } 
    };

    fetchStores();
  }, []);

  const handleListClick = (store: Store) => {
    setSelectedStore(store);
    if (mapRef.current) {
      mapRef.current.panTo({ lat: store.lat, lng: store.lng });
      mapRef.current.setZoom(defaultZoom);
    }
  };

  return (
    <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} onLoad={() => console.log('Maps API has loaded.')}>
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
        defaultCenter={ { lat: 53.33991446530839, lng: -6.261542094032387 } }
        mapId='DEMO_MAP_ID'
        clickableIcons={false}
        onCameraChanged={ (ev: MapCameraChangedEvent) =>
          console.log('camera changed:', ev.detail.center, 'zoom:', ev.detail.zoom)
        }>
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
          <Pin background={'#20ff20'} glyphColor={'#000'} borderColor={'#000'} />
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
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export default App
