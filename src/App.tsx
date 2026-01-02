
import './App.css'
import { useEffect, useState, useCallback, useRef } from "react";
import {APIProvider, Map, type MapCameraChangedEvent, InfoWindow,AdvancedMarker,Pin, useMap} from '@vis.gl/react-google-maps';


type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  openingHours: string;
};

function App() {
  const [stores, setStores] = useState<Store[]>([]);


  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await fetch("http://localhost:3001/stores");
        const data: Store[] = await response.json();
        setStores(data);
      } catch (error) {
        console.error("Failed to fetch stores", error);
      } 
    };

    fetchStores();
  }, []);
  
  return (
    <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY} onLoad={() => console.log('Maps API has loaded.')}>
      <ul>
        {stores.map((store) => (
          <li key={store.id}>{store.name}</li>
        ))}
      </ul>
      <Map
        defaultZoom={13} 
        defaultCenter={ { lat: 53.33991446530839, lng: -6.261542094032387 } }
        mapId='DEMO_MAP_ID'
        clickableIcons={false}
        onCameraChanged={ (ev: MapCameraChangedEvent) =>
          console.log('camera changed:', ev.detail.center, 'zoom:', ev.detail.zoom)
        }>
        <StoreMarkers stores={stores} />
      </Map>
    </APIProvider>
  )
}

const StoreMarkers = (props: {stores: Store[]}) => {
  const map = useMap();

  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  // Keep a ref for each marker. This is needed to keep tra InfoWindow on clicks
  const markerRefs = useRef<Record<string, any>>({});

  const handleClick = useCallback(
    (store: Store) => {
      if (!map) return;

      const position = { lat: store.lat, lng: store.lng };
      console.log("marker clicked:", position);

      setSelectedStore(store);
      map.panTo(position);
    },
    [map]
  );

  return (
    <>
      {props.stores.map( (store: Store) => (
        <AdvancedMarker
          key={store.id}
          ref={(el) => (markerRefs.current[store.id] = el)}
          position={{lat: store.lat, lng: store.lng}}
          clickable={true}
          onClick={() => handleClick(store)}
        >
          <Pin background={'#20ff20'} glyphColor={'#000'} borderColor={'#000'} />
        </AdvancedMarker>
      ))}

      {selectedStore && (
        <InfoWindow
          anchor={markerRefs.current[selectedStore.id]}
          onCloseClick={() => setSelectedStore(null)}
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
