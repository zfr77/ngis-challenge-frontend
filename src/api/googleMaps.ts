import { CBD_LAT_LNG } from '../config/constants';
import type { Store } from '../types';

/**
 * Calculates the walking distance from each store to the CBD.
 *
 * This function iterates over the provided stores and fills the
 * `distanceToCBD` field, calculated using the Google Maps
 * Directions API with walking mode.
 *
 * If a distance cannot be calculated, `"N/A"` is used.
 *
 * @param stores - Array of stores to calculate distances for
 * @returns Promise resolving to the updated list of stores
 */
export const calculateDistancesToCBD = async (stores: Store[]): Promise<Store[]> => {
  const storesWithDistances = await Promise.all(
    stores.map(async (store) => {
      const distance = await getWalkingDistanceToCBD(store.lat, store.lng);
      return { ...store, distanceToCBD: distance };
    }),
  );
  return storesWithDistances;
};

/**
 * Calculates the walking distance from a given location to the CBD.
 *
 * Uses the Google Maps DirectionsService with `WALKING` travel mode.
 * The returned distance is a human-readable string (e.g. `"1.2 km"`).
 *
 * If the Google Maps API is not available or the route calculation fails,
 * the function resolves to `"N/A"`.
 *
 * @param lat - Latitude of the origin location
 * @param lng - Longitude of the origin location
 * @returns Promise resolving to a distance string or `"N/A"`
 */
const getWalkingDistanceToCBD = (lat: number, lng: number): Promise<string> => {
  return new Promise((resolve) => {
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
