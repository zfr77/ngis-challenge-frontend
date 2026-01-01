
import './App.css'
import { useEffect, useState } from "react";
import {APIProvider, Map, type MapCameraChangedEvent} from '@vis.gl/react-google-maps';


type Store = {
  id: string;
  name: string;
  address: string;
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
        defaultCenter={ { lat: -33.860664, lng: 151.208138 } }
        onCameraChanged={ (ev: MapCameraChangedEvent) =>
          console.log('camera changed:', ev.detail.center, 'zoom:', ev.detail.zoom)
        }>
      </Map>
    </APIProvider>
  )
}

export default App
