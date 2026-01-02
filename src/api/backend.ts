import { BACKEND_URI } from '../config/constants';
import type { Store } from '../types';

// Fetch all stores from backend and calculate walking distances
export const fetchStores = async (): Promise<Store[]> => {
  try {
    const response = await fetch(BACKEND_URI + "stores");
    const data: Store[] = await response.json();


    return data;
  } catch (err) {
    console.error('Failed to fetch stores', err);
    alert('Failed to fetch stores. Make sure the backend is running')
    return [];
  }
};



// Send PUT request to select a store
export const selectStoreApi = async (storeId: string) => {
  try {
    const response = await fetch(BACKEND_URI+'stores/'+storeId, {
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