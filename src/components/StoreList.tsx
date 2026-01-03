import type { Store } from '../types';

/**
 * Props for the StoreList component.
 */
export interface StoreListProps {
  /**
   * List of stores to display.
   */
  stores: Store[];

  /**
   * Currently selected store, if any.
   */
  selectedStore: Store | null;

  /**
   * Callback fired when a store is selected from the list.
   *
   * @param store - The store that was clicked
   */
  onSelect: (store: Store) => void;
}

/**
 * Displays a clickable list of stores.
 *
 * Clicking a store triggers the `onSelect` callback.
 *
 * @param props - Component props
 * @returns A list of stores
 */
export const StoreList = ({ stores, selectedStore, onSelect }: StoreListProps) => (
  <ul>
    {stores.map((store) => (
      <li
        key={store.id}
        onClick={() => onSelect(store)}
        className={selectedStore?.id === store.id ? 'selected' : ''}
      >
        {store.name}
      </li>
    ))}
  </ul>
);
