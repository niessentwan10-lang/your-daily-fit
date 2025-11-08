import React from 'react';
import type { ClothingItem } from '../types';

interface LaundryBasketProps {
  wardrobe: ClothingItem[];
  onWashAll: () => void;
}

const LaundryBasket: React.FC<LaundryBasketProps> = ({ wardrobe, onWashAll }) => {
  const laundryItems = wardrobe.filter(item => item.status === 'in_laundry');

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Slimme Wasmand ({laundryItems.length})</h2>
        {laundryItems.length > 0 && (
          <button
            onClick={onWashAll}
            className="bg-gray-900 text-white font-bold py-2 px-5 rounded-full hover:bg-gray-700 transition-colors shadow"
          >
            Alles Wassen
          </button>
        )}
      </div>

      {laundryItems.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
            <p className="font-semibold text-lg">Je wasmand is leeg!</p>
            <p className="text-sm">Goed bezig met de was.</p>
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
            Hier zijn de items die je hebt gedragen. Druk op 'Alles Wassen' om ze weer beschikbaar te maken.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {laundryItems.map(item => (
              <div key={item.id} className="relative bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm overflow-hidden border-2 border-yellow-400 animate-fade-in">
                <img src={item.imageUrl} alt={item.name} className="w-full h-32 md:h-40 object-cover opacity-70" />
                <div className="p-2 text-center">
                  <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {item.wearsSinceWash}x gedragen
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LaundryBasket;