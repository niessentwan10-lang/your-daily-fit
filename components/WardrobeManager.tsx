import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ClothingItem } from '../types';
import { CLOTHING_TYPES, MATERIALS, SEASONS, STYLES } from '../constants';
import { ClothingType, Material, Season } from '../types';

interface WardrobeManagerProps {
  wardrobe: ClothingItem[];
  onAddItem: (item: Omit<ClothingItem, 'id' | 'lastWorn' | 'status' | 'wearsSinceWash'>) => void;
  onRemoveItem: (id: string) => void;
}

const CameraModal: React.FC<{onClose: () => void; onCapture: (dataUrl: string) => void;}> = ({ onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let stream: MediaStream | null = null;
        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                alert("Kon camera niet openen. Controleer je permissies.");
                onClose();
            }
        };
        startCamera();
        return () => {
            stream?.getTracks().forEach(track => track.stop());
        };
    }, [onClose]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            onCapture(canvas.toDataURL('image/jpeg'));
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4">
            <video ref={videoRef} autoPlay playsInline className="w-full max-w-lg rounded-lg mb-4" />
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex space-x-4">
                <button onClick={handleCapture} className="bg-gray-900 text-white font-bold py-3 px-6 rounded-full text-lg hover:bg-gray-700">Maak Foto</button>
                <button onClick={onClose} className="bg-gray-600 text-white font-bold py-3 px-6 rounded-full text-lg">Annuleren</button>
            </div>
        </div>
    );
};


const ClothingItemForm: React.FC<{ onAddItem: WardrobeManagerProps['onAddItem'] }> = ({ onAddItem }) => {
    const [name, setName] = useState('');
    const [type, setType] = useState<ClothingType>(ClothingType.TShirt);
    const [color, setColor] = useState('');
    const [material, setMaterial] = useState<Material>(Material.Cotton);
    const [formality, setFormality] = useState(3);
    const [season, setSeason] = useState<Season>(Season.All);
    const [styles, setStyles] = useState<string[]>([]);
    const [image, setImage] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImage(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleStyleChange = (style: string) => {
        setStyles(prev => 
            prev.includes(style) 
            ? prev.filter(s => s !== style)
            : [...prev, style]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !color || !image) {
            setError('Vul alle velden in en voeg een afbeelding toe.');
            return;
        }
        onAddItem({ name, type, color, material, formality, season, styles, imageUrl: image });
        // Reset form
        setName(''); setType(ClothingType.TShirt); setColor(''); setMaterial(Material.Cotton);
        setFormality(3); setSeason(Season.All); setStyles([]); setImage(null); setError('');
        if(fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md space-y-4">
            <h2 className="text-xl font-bold text-center">Nieuw Kledingstuk</h2>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            
            <input type="text" placeholder="Naam (bv. Blauwe Levis Jeans)" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Kleur" value={color} onChange={e => setColor(e.target.value)} className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md" />
                <select value={type} onChange={e => setType(e.target.value as ClothingType)} className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">
                    {CLOTHING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <select value={material} onChange={e => setMaterial(e.target.value as Material)} className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">
                    {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={season} onChange={e => setSeason(e.target.value as Season)} className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">
                    {SEASONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm">Formaliteit: {formality} <span className="text-gray-500">(1=Casual, 5=Formeel)</span></label>
                <input type="range" min="1" max="5" value={formality} onChange={e => setFormality(Number(e.target.value))} className="w-full" />
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">Stijlen</label>
                <div className="flex flex-wrap gap-2">
                    {STYLES.map(style => (
                        <button type="button" key={style} onClick={() => handleStyleChange(style)} className={`px-3 py-1 text-sm rounded-full ${styles.includes(style) ? 'bg-gray-900 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                            {style}
                        </button>
                    ))}
                </div>
            </div>
            <div className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-center">
                 {image ? (
                     <img src={image} alt="Preview" className="w-24 h-24 object-cover rounded-md mx-auto mb-2" />
                 ) : (
                    <p className="text-sm text-gray-500">Voeg een foto toe</p>
                 )}
                 <div className="flex justify-center gap-2 mt-2">
                    <button type="button" onClick={() => setIsCameraOpen(true)} className="text-sm bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700">Maak Foto</button>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600">Upload</button>
                    <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} className="hidden"/>
                 </div>
            </div>
            <button type="submit" className="w-full bg-gray-900 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors">Toevoegen aan Kledingkast</button>
            {isCameraOpen && <CameraModal onCapture={dataUrl => setImage(dataUrl)} onClose={() => setIsCameraOpen(false)} />}
        </form>
    );
};

const WardrobeGrid: React.FC<{ wardrobe: ClothingItem[]; onRemoveItem: (id: string) => void }> = ({ wardrobe, onRemoveItem }) => (
    <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Mijn Kledingkast ({wardrobe.length})</h2>
        {wardrobe.length === 0 ? (
            <div className="text-center text-gray-500 py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <p className="font-semibold">Je kledingkast is leeg.</p>
              <p className="text-sm">Voeg hierboven je eerste item toe!</p>
            </div>
        ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {wardrobe.map(item => (
                    <div key={item.id} className="relative bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden group animate-fade-in">
                        <div className={`absolute top-2 left-2 px-2 py-0.5 text-xs font-semibold rounded-full z-10 ${item.status === 'in_laundry' ? 'bg-yellow-400 text-yellow-900' : 'bg-green-400 text-green-900'}`}>
                            {item.status === 'in_laundry' ? 'Wasmand' : 'Klaar'}
                        </div>
                        <img src={item.imageUrl} alt={item.name} className="w-full h-32 md:h-40 object-cover" />
                        <div className="p-2 text-center">
                            <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{item.type}</p>
                        </div>
                        <button onClick={() => onRemoveItem(item.id)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs z-10">
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        )}
    </div>
);


const WardrobeManager: React.FC<WardrobeManagerProps> = ({ wardrobe, onAddItem, onRemoveItem }) => {
  return (
    <div className="space-y-6">
      <ClothingItemForm onAddItem={onAddItem} />
      <WardrobeGrid wardrobe={wardrobe} onRemoveItem={onRemoveItem} />
    </div>
  );
};

export default WardrobeManager;