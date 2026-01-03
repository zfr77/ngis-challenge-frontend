/**
 * Represents a store location that can be displayed on the map.
 */
export type Store = {
  /** Unique identifier for the store */
  id: string;

  /** Name of the store */
  name: string;

  /** Full street address of the store */
  address: string;

  /** Latitude coordinate of the store location */
  lat: number;

  /** Longitude coordinate of the store location */
  lng: number;

  /** Store opening hours (human-readable format) */
  openingHours: string;

  /**
   * Walking distance from the store to the CBD.
   * Optional: Calculated on the frontend after Google Maps loads.
   * Human readable format including units
   */
  distanceToCBD?: string;
};
