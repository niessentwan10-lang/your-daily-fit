import React, { useState, useEffect, useCallback } from 'react';
import type { ClothingItem, FullOutfit } from './types';
import WardrobeManager from './components/WardrobeManager';
import SuggestionEngine from './components/SuggestionEngine';
import LaundryBasket from './components/LaundryBasket';
import BottomNav from './components/BottomNav';
import Onboarding from './components/Onboarding';

export type View = 'suggestion' | 'wardrobe' | 'laundry';

const App: React.FC = () => {
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [currentView, setCurrentView] = useState<View>('suggestion');
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [userStyles, setUserStyles] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);


  useEffect(() => {
    try {
      const storedWardrobe = localStorage.getItem('wardrobe');
      if (storedWardrobe) {
        setWardrobe(JSON.parse(storedWardrobe));
      }
      const storedOnboarded = localStorage.getItem('onboarded');
      const storedStyles = localStorage.getItem('userStyles');
      if (storedOnboarded === 'true' && storedStyles) {
          setIsOnboarded(true);
          setUserStyles(JSON.parse(storedStyles));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      try {
        localStorage.setItem('wardrobe', JSON.stringify(wardrobe));
      } catch (error) {
        console.error("Failed to save wardrobe to localStorage", error);
      }
    }
  }, [wardrobe, isReady]);

  const addClothingItem = useCallback((item: Omit<ClothingItem, 'id' | 'lastWorn' | 'status' | 'wearsSinceWash'>) => {
    const newItem: ClothingItem = {
      ...item,
      id: Date.now().toString(),
      lastWorn: null,
      status: 'in_closet',
      wearsSinceWash: 0,
    };
    setWardrobe((prev) => [...prev, newItem]);
  }, []);

  const removeClothingItem = useCallback((id: string) => {
    setWardrobe((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const confirmOutfitWorn = useCallback((outfit: FullOutfit) => {
    const today = new Date().toISOString();
    const outfitIds = Object.values(outfit).filter(Boolean).map(item => item?.id);
    
    setWardrobe(prev => prev.map(item => {
      if (outfitIds.includes(item.id)) {
        return { 
          ...item, 
          lastWorn: today,
          status: 'in_laundry',
          wearsSinceWash: item.wearsSinceWash + 1,
        };
      }
      return item;
    }));
    alert("Draagdatum bijgewerkt en items aan wasmand toegevoegd! Geniet van je dag!");
    setCurrentView('laundry');
  }, []);

  const washAllItems = useCallback(() => {
    setWardrobe(prev => prev.map(item => 
      item.status === 'in_laundry' 
        ? { ...item, status: 'in_closet', wearsSinceWash: 0 } 
        : item
    ));
    alert("Alles is weer fris en schoon!");
  }, []);
  
  const handleOnboardingComplete = useCallback((styles: string[]) => {
      localStorage.setItem('onboarded', 'true');
      localStorage.setItem('userStyles', JSON.stringify(styles));
      setUserStyles(styles);
      setIsOnboarded(true);
  }, []);

  if (!isReady) {
    return <div className="min-h-screen flex items-center justify-center"><p>Laden...</p></div>;
  }

  if (!isOnboarded) {
      return <Onboarding onOnboardingComplete={handleOnboardingComplete} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'suggestion':
        return <SuggestionEngine wardrobe={wardrobe} onConfirmOutfit={confirmOutfitWorn} userStyles={userStyles} setCurrentView={setCurrentView} />;
      case 'wardrobe':
        return <WardrobeManager wardrobe={wardrobe} onAddItem={addClothingItem} onRemoveItem={removeClothingItem} />;
      case 'laundry':
        return <LaundryBasket wardrobe={wardrobe} onWashAll={washAllItems} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 font-sans pb-40">
      <main className="container mx-auto max-w-md p-4">
        {renderContent()}
      </main>
      {currentView !== 'suggestion' && <BottomNav currentView={currentView} setCurrentView={setCurrentView} />}
    </div>
  );
};

export default App;