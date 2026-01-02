import type { Store } from '../types';

interface StoreListProps {
  stores: Store[];
  selectedStore: Store | null;
  onSelect: (store: Store) => void;
}

// List of stores that's displayed abouve the map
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
