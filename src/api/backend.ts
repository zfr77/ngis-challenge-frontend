import { BACKEND_URI } from '../config/constants';
import type { Store } from '../types';

/**
 * Fetches the list of stores from the backend API.
 *
 * This function calls the `/stores` endpoint and returns
 * an array of {@link Store} objects.
 *
 * If the request fails (e.g. backend not running or network error),
 * an empty array is returned and an error is logged.
 *
 * @returns Promise resolving to an array of stores
 */
export const fetchStores = async (): Promise<Store[]> => {
  try {
    const response = await fetch(BACKEND_URI + 'stores');
    const data: Store[] = await response.json();

    return data;
  } catch (err) {
    console.error('Failed to fetch stores', err);
    alert('Failed to fetch stores. Make sure the backend is running');
    return [];
  }
};

/**
 * Marks a store as selected on the backend.
 *
 * Sends a PUT request to `/stores/:id` to notify the backend
 * that the user has selected a specific store.
 *
 * The backend response is logged and displayed to the user.
 *
 * @param storeId - The unique ID of the store to select
 * @returns Promise<void>
 */
export const selectStoreApi = async (storeId: string) => {
  try {
    const response = await fetch(BACKEND_URI + 'stores/' + storeId, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
    });
    const result = await response.json();

    console.log('Select store response:', result);
    alert('Server Response:' + JSON.stringify(result));
  } catch (error) {
    console.error('Failed to select store', error);
    alert('Failed to select store. Make sure the backend is running correctly');
  }
};
