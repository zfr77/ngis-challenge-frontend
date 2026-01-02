import { CBD_LAT_LNG } from '../config/constants';
import type { Store } from '../types';

// Add the walking distance to CBD to all stores in array
export const calculateDistancesToCBD = async (stores: Store[]): Promise<Store[]> => {
  const storesWithDistances = await Promise.all(
    stores.map(async (store) => {
      const distance = await getWalkingDistanceToCBD(store.lat, store.lng);
      return { ...store, distanceToCBD: distance };
    }),
  );
  return storesWithDistances;
};

// Calculate walking distance using Google Maps API
const getWalkingDistanceToCBD = (lat: number, lng: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!window.google) return resolve('N/A');

    const directionsService = new google.maps.DirectionsService();
    directionsService.route(
      {
        origin: new google.maps.LatLng(lat, lng),
        destination: new google.maps.LatLng(CBD_LAT_LNG.lat, CBD_LAT_LNG.lng),
        travelMode: google.maps.TravelMode.WALKING,
      },
      (result, status) => {
        if (status === 'OK') {
          const distanceText = result?.routes?.[0]?.legs?.[0]?.distance?.text;
          if (distanceText) {
            resolve(distanceText);
            return;
          }
        }
        resolve('N/A');
      },
    );
  });
};
