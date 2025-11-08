import React, { useState, useEffect, useCallback } from 'react';
import type { ClothingItem, Weather, FullOutfit, ShoppingSuggestion } from '../types';
import { suggestOutfit, getShoppingSuggestion } from '../services/geminiService';
import { MOCK_WEATHER, STYLES } from '../constants';
import { View } from '../App';

interface SuggestionEngineProps {
  wardrobe: ClothingItem[];
  onConfirmOutfit: (outfit: FullOutfit) => void;
  userStyles: string[];
  setCurrentView: (view: View) => void;
}

const WeatherIcon: React.FC<{ condition: string; className?: string }> = ({ condition, className = "text-xl" }) => {
    if (condition.toLowerCase().includes('zon')) return <span className={className}>☀️</span>;
    if (condition.toLowerCase().includes('rain')) return <span className={className}>🌧️</span>;
    if (condition.toLowerCase().includes('wolk')) return <span className={className}>☁️</span>;
    if (condition.toLowerCase().includes('koud')) return <span className={className}>❄️</span>;
    return <span className={className}>🌡️</span>;
};

const ClothingCircle: React.FC<{ item: ClothingItem; size?: string; }> = ({ item, size = "w-32 h-32 md:w-36 md:h-36" }) => {
    return (
        <div className={`relative ${size} bg-white rounded-full shadow-md overflow-hidden border-2 border-white dark:border-gray-700`}>
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        </div>
    );
};

// Mock data updated to match the image
const mockEvents = ["Yoga Class", "Dinner with Sarah"];
const eventIcons: { [key: string]: React.ReactNode } = { 
    "Yoga Class": <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 8v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
    "Dinner with Sarah": <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>, // Placeholder icon
};
const mockTimes: { [key: string]: string } = {
    "Yoga Class": "7:00 AM",
    "Dinner with Sarah": "7:00 PM"
}


const ShoppingSuggestionCard: React.FC<{ suggestion: ShoppingSuggestion }> = ({ suggestion }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md space-y-3 animate-fade-in text-center">
        <h3 className="font-bold text-gray-800 dark:text-gray-200">GARDEROBE-ADVIES</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{suggestion.reason}</p>
        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg my-2">
            <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{suggestion.itemName}</p>
            <p className="text-sm text-gray-500 dark:text-gray-300">van {suggestion.brand}</p>
            <p className="text-xs mt-2">{suggestion.description}</p>
        </div>
         <div className="bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200 text-sm font-bold p-2 rounded-lg">
            🔥 {suggestion.deal}
        </div>
    </div>
);


const SuggestionEngine: React.FC<SuggestionEngineProps> = ({ wardrobe, onConfirmOutfit, userStyles, setCurrentView }) => {
  const [weather, setWeather] = useState<Weather | null>({temp: 18, condition: 'Rain', precipitationChance: 90, wind: 15});
  const [agenda, setAgenda] = useState<string>(mockEvents[1]); // Default to "Dinner with Sarah"
  const [selectedStyle, setSelectedStyle] = useState<string>(userStyles[0] || STYLES[0]);
  const [suggestion, setSuggestion] = useState<FullOutfit | null>(null);
  const [shoppingSuggestion, setShoppingSuggestion] = useState<ShoppingSuggestion | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const availableWardrobe = wardrobe.filter(item => item.status === 'in_closet');

  // Using a static weather to match the image
  // useEffect(() => {
  //   // Geolocation logic is removed to keep the UI static as per the image
  // }, []);

  const handleSuggest = useCallback(async (currentAgenda: string, isRegenerating: boolean = false) => {
    if (availableWardrobe.length < 3) {
      setError('Voeg minstens 3 items toe aan je kledingkast.');
      setLoading(false);
      return;
    }
    if (!weather) return;

    setLoading(true);
    setError(null);
    setSuggestion(null);
    setShoppingSuggestion(null);
    
    const adjustedWardrobe = isRegenerating && suggestion ? availableWardrobe.map(item => {
        const isSuggested = Object.values(suggestion).some(s => s && (s as ClothingItem).id === item.id);
        if (isSuggested) return { ...item, lastWorn: new Date().toISOString() };
        return item;
    }) : availableWardrobe;

    const resultIds = await suggestOutfit(adjustedWardrobe, weather, currentAgenda, selectedStyle);

    if (resultIds && (resultIds.topwear || resultIds.bottomwear)) {
      const findItem = (id: string | null) => wardrobe.find(item => item.id === id) || null;
      
      const newSuggestion: FullOutfit = {
        topwear: findItem(resultIds.topwear),
        bottomwear: findItem(resultIds.bottomwear),
        footwear: findItem(resultIds.footwear),
        outerwear: findItem(resultIds.outerwear),
        accessory: findItem(resultIds.accessory),
      };

      if (!newSuggestion.topwear && !(newSuggestion.bottomwear?.type === "Jurk")) {
         const shopSuggestion = await getShoppingSuggestion(availableWardrobe, weather, currentAgenda, selectedStyle);
         setShoppingSuggestion(shopSuggestion);
         setSuggestion(null);
      } else {
        setSuggestion(newSuggestion);
      }
    } else {
      const shopSuggestion = await getShoppingSuggestion(availableWardrobe, weather, currentAgenda, selectedStyle);
      setShoppingSuggestion(shopSuggestion);
      setSuggestion(null);
    }
    setLoading(false);
  }, [availableWardrobe, weather, suggestion, selectedStyle, wardrobe]);

  useEffect(() => {
      if (weather && agenda) {
          handleSuggest(agenda);
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weather, agenda, selectedStyle]); 
  
  const today = new Date(2023, 9, 26); // Thursday, October 26
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
  const formattedDate = new Intl.DateTimeFormat('en-US', dateOptions).format(today);

  return (
    <div className="space-y-6">
       <header className="text-left animate-fade-in space-y-2">
            <div className='flex items-center space-x-2 text-gray-800 dark:text-gray-200'>
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M16 7a4 4 0 1 0-8 0" />
                    <path d="M3 13l1.75-1.75a4 4 0 0 1 2.83-1.17h10.84a4 4 0 0 1 2.83 1.17L21 13" />
                </svg>
                 <h1 className="text-2xl font-bold tracking-tight">YOUR DAILY FIT</h1>
            </div>
            {weather && (
                <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold tracking-wider flex items-center space-x-2">
                    <span>{formattedDate.toUpperCase()}</span>
                    <span>|</span>
                    <span>{weather.temp}°C & {weather.condition.toUpperCase()}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M15.75 8.25a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zM8.25 8.25a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zM4.5 9.75a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V9.75z" />
                        <path d="M5.165 4.162a.75.75 0 01.93.53l.25 1A.75.75 0 016 6.25h8a.75.75 0 01.656.54l.25-1a.75.75 0 01.93-.531 6.75 6.75 0 014.159 5.332.75.75 0 01-1.49.136 5.25 5.25 0 00-10.012 0 .75.75 0 01-1.49-.136A6.75 6.75 0 015.165 4.162z" />
                    </svg>
                </p>
            )}
      </header>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm space-y-1 animate-fade-in">
        <h2 className="font-bold text-gray-800 dark:text-gray-200 text-sm mb-2 px-2">TODAY'S AGENDA</h2>
        <ul className="space-y-1">
            {mockEvents.map((event, index) => (
                 <li key={event} 
                     onClick={() => setAgenda(event)}
                     className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all`}>
                    <span className="text-xl">{eventIcons[event] || '📅'}</span>
                    <div className='flex-grow'>
                        <p className="font-medium text-sm text-gray-700 dark:text-gray-300">{mockTimes[event]} - {event}</p>
                    </div>
                    { index < mockEvents.length - 1 && <div className='absolute bottom-0 left-12 right-4 h-px bg-gray-100 dark:bg-gray-700'/>}
                 </li>
            ))}
        </ul>
      </div>
      
      {loading && (
          <div className="text-center pt-10 space-y-4">
              <svg className="animate-spin h-8 w-8 text-gray-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Outfit wordt samengesteld...</p>
          </div>
      )}
      
      {!loading && error && <p className="text-red-500 text-sm text-center">{error}</p>}
      
      {!loading && shoppingSuggestion && <ShoppingSuggestionCard suggestion={shoppingSuggestion} />}

      {!loading && suggestion && (
        <div className="animate-fade-in space-y-4 pt-4">
          <h2 className="font-bold text-left text-gray-800 dark:text-gray-200 text-sm">YOUR OUTFIT SUGGESTION</h2>
          <div className="relative mx-auto w-full h-80 flex items-center justify-center">
             <div className="grid grid-cols-2 gap-4 w-64">
                {suggestion.topwear && <ClothingCircle item={suggestion.topwear} />}
                {suggestion.bottomwear && <ClothingCircle item={suggestion.bottomwear} />}
                {suggestion.footwear && <ClothingCircle item={suggestion.footwear} />}
                {suggestion.accessory && <ClothingCircle item={suggestion.accessory} />}
             </div>
              {suggestion.outerwear && (
                  <div className="absolute top-1/2 -translate-y-1/2 right-0 text-center">
                     <ClothingCircle item={suggestion.outerwear} size="w-24 h-24 md:w-28 md:h-28" />
                     <p className="text-xs text-center text-gray-500 mt-2 font-semibold">Optional<br/>Outerwear</p>
                  </div>
              )}
          </div>
        </div>
      )}
      
      {suggestion && (
        <div className="fixed bottom-0 left-0 right-0 p-4 z-10">
            <div className='max-w-md mx-auto'>
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full shadow-lg border border-gray-200 dark:border-gray-700 animate-fade-in flex justify-around items-center text-center p-2">
                    <button onClick={() => onConfirmOutfit(suggestion)} className="flex flex-col items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white p-1 space-y-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        <span className="text-xs font-bold">YOUR FIT TODAY</span>
                    </button>
                    <button onClick={() => handleSuggest(agenda, true)} className="text-gray-900 dark:text-white font-bold text-sm px-4 py-2 rounded-full">
                       &gt; NEW SUGGESTION
                    </button>
                    <button onClick={() => setCurrentView('wardrobe')} className="flex flex-col items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white p-1 space-y-1">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 16v-2m8-8h2M4 12H2m15.364 6.364l-1.414-1.414M6.05 6.05L4.636 4.636m12.728 0l-1.414 1.414M6.05 17.95l-1.414 1.414M12 18a6 6 0 100-12 6 6 0 000 12z" /></svg>
                        <span className="text-xs font-bold">CUSTOMIZE</span>
                    </button>
                </div>
                <p className="text-center text-xs text-gray-400 mt-2 font-medium">WhatToWearToday</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default SuggestionEngine;