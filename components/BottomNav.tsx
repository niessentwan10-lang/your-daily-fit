import React from 'react';
import type { View } from '../App';

interface BottomNavProps {
    currentView: View;
    setCurrentView: (view: View) => void;
}

const NavButton: React.FC<{
    onClick: () => void;
    label: string;
    isActive: boolean;
    children: React.ReactNode;
}> = ({ onClick, label, isActive, children }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors ${isActive ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'}`}>
        {children}
        <span className={`text-xs font-medium ${isActive ? 'text-gray-900 dark:text-gray-200' : ''}`}>{label}</span>
    </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ currentView, setCurrentView }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-around items-center z-20">
            <NavButton
                onClick={() => setCurrentView('suggestion')}
                label="Suggestie"
                isActive={currentView === 'suggestion'}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
            </NavButton>
            <NavButton
                onClick={() => setCurrentView('wardrobe')}
                label="Kledingkast"
                isActive={currentView === 'wardrobe'}
            >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2" />
                </svg>
            </NavButton>
            <NavButton
                onClick={() => setCurrentView('laundry')}
                label="Wasmand"
                isActive={currentView === 'laundry'}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                   <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
            </NavButton>
        </nav>
    );
};

export default BottomNav;