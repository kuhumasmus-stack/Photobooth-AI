import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera } from './components/Camera';
import { LayoutEditor } from './components/LayoutEditor';
import { Sidebar } from './components/Sidebar';
import { Photo, LayoutElement, Template } from './types';
import { TEMPLATES } from './constants';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<Template | null>(null);
  const [elements, setElements] = useState<LayoutElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [uploadedStickers, setUploadedStickers] = useState<string[]>(() => {
    const saved = localStorage.getItem('fallstudio-stickers');
    return saved ? JSON.parse(saved) : [];
  });
  const [uploadedBackgrounds, setUploadedBackgrounds] = useState<string[]>(() => {
    const saved = localStorage.getItem('fallstudio-backgrounds');
    return saved ? JSON.parse(saved) : [];
  });
  const stageRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('fallstudio-stickers', JSON.stringify(uploadedStickers));
  }, [uploadedStickers]);

  useEffect(() => {
    localStorage.setItem('fallstudio-backgrounds', JSON.stringify(uploadedBackgrounds));
  }, [uploadedBackgrounds]);

  const handleCapture = (url: string) => {
    if (!currentTemplate) return;
    const newPhoto: Photo = {
      id: `photo-${Date.now()}`,
      url
    };
    setPhotos(prev => [newPhoto, ...prev]);
    setIsCameraOpen(false);
    
    // Auto-fill the first empty photo slot if available
    const emptySlotIndex = elements.findIndex(el => el.type === 'photo' && !el.photoId);
    if (emptySlotIndex !== -1) {
      const newElements = [...elements];
      newElements[emptySlotIndex] = { ...newElements[emptySlotIndex], photoId: newPhoto.id };
      setElements(newElements);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setCurrentTemplate(template);
    setElements(template.elements);
    setSelectedElementId(null);
  };

  const handleUpdateElement = (id: string, updates: Partial<LayoutElement>) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const handleAddPhoto = (photoId: string) => {
    if (!currentTemplate) return;
    // If a fixed photo slot is selected, update it
    if (selectedElementId) {
      const selectedEl = elements.find(el => el.id === selectedElementId);
      if (selectedEl && selectedEl.type === 'photo') {
        setElements(prev => prev.map(el => 
          el.id === selectedElementId ? { ...el, photoId } : el
        ));
        return;
      }
    }

    // Otherwise add as a new floating element
    const newElement: LayoutElement = {
      id: `el-${Date.now()}`,
      type: 'photo',
      photoId,
      x: 50,
      y: 50,
      width: 300,
      height: 200,
      rotation: 0
    };
    setElements(prev => [...prev, newElement]);
  };

  const handleAddText = () => {
    const content = "NEW TEXT";
    const newElement: LayoutElement = {
      id: `el-${Date.now()}`,
      type: 'text',
      content,
      x: 100,
      y: 100,
      width: 200,
      height: 50,
      rotation: 0,
      fontSize: 24,
      color: '#000000',
      fontFamily: 'Libre Baskerville',
      textAlign: 'center',
      verticalAlign: 'middle'
    };
    setElements(prev => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const handleAddSticker = (sticker: string) => {
    const newElement: LayoutElement = {
      id: `el-${Date.now()}`,
      type: 'sticker',
      content: sticker,
      x: 150,
      y: 150,
      width: 100,
      height: 100,
      rotation: 0
    };
    setElements(prev => [...prev, newElement]);
  };

  const handleUploadSticker = (sticker: string) => {
    setUploadedStickers(prev => [sticker, ...prev]);
    handleAddSticker(sticker);
  };

  const handleDeleteUploadedSticker = (idx: number) => {
    setUploadedStickers(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    if (selectedElementId === id) setSelectedElementId(null);
  };

  const handleReorderElement = (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => {
    setElements(prev => {
      const index = prev.findIndex(el => el.id === id);
      if (index === -1) return prev;
      
      const newElements = [...prev];
      const element = newElements.splice(index, 1)[0];
      
      if (direction === 'up') {
        newElements.splice(Math.min(newElements.length, index + 1), 0, element);
      } else if (direction === 'down') {
        newElements.splice(Math.max(0, index - 1), 0, element);
      } else if (direction === 'top') {
        newElements.push(element);
      } else if (direction === 'bottom') {
        newElements.unshift(element);
      }
      
      return newElements;
    });
  };

  const handleDownload = useCallback(() => {
    // 1. Clear selection
    setSelectedElementId(null);
    
    // 2. Wait for the state update and re-render to complete
    // We use a slightly longer timeout to ensure React has committed the state change 
    // and Konva has finished its batch draw.
    setTimeout(() => {
      if (stageRef.current) {
        try {
          // Explicitly draw the stage to ensure it's up to date
          stageRef.current.batchDraw();
          
          // Use high pixelRatio for better quality
          const uri = stageRef.current.toDataURL({ pixelRatio: 3 }); 
          const link = document.createElement('a');
          link.download = `photobooth-${Date.now()}.png`;
          link.href = uri;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#000000', '#FFFFFF', '#CCCCCC']
          });
        } catch (err) {
          console.error('Download failed:', err);
          alert('Gagal mendownload gambar. Pastikan semua gambar yang diupload sudah benar.');
        }
      }
    }, 300);
  }, []);

  const handleColorChange = (color: string) => {
    setCurrentTemplate(prev => ({ ...prev, backgroundColor: color, backgroundImage: undefined }));
  };

  const handleBackgroundUpload = (bg: string) => {
    setUploadedBackgrounds(prev => [bg, ...prev]);
    setCurrentTemplate(prev => ({ ...prev, backgroundImage: bg }));
  };

  const handleDeleteBackground = (idx: number) => {
    setUploadedBackgrounds(prev => prev.filter((_, i) => i !== idx));
  };

  const handleBackgroundSelect = (bg: string) => {
    setCurrentTemplate(prev => ({ ...prev, backgroundImage: bg }));
  };

  const firstPhotoElement = currentTemplate?.elements.find(el => el.type === 'photo');
  const targetAspectRatio = firstPhotoElement ? firstPhotoElement.width / firstPhotoElement.height : 1.4;

  return (
    <div className="flex h-screen w-full bg-sketch-white overflow-hidden font-sans text-sketch-black">
      <Sidebar 
        photos={photos}
        currentTemplate={currentTemplate}
        elements={elements}
        selectedElementId={selectedElementId}
        uploadedStickers={uploadedStickers}
        uploadedBackgrounds={uploadedBackgrounds}
        onTemplateSelect={handleTemplateSelect}
        onAddPhoto={handleAddPhoto}
        onAddText={handleAddText}
        onAddSticker={handleAddSticker}
        onUploadSticker={handleUploadSticker}
        onDeleteUploadedSticker={handleDeleteUploadedSticker}
        onUploadBackground={handleBackgroundUpload}
        onDeleteBackground={handleDeleteBackground}
        onSelectBackground={handleBackgroundSelect}
        onUpdateElement={handleUpdateElement}
        onDeleteElement={handleDeleteElement}
        onReorderElement={handleReorderElement}
        onDownload={handleDownload}
        onOpenCamera={() => setIsCameraOpen(true)}
        onColorChange={handleColorChange}
        onSelectElement={setSelectedElementId}
      />
      
      <main className="flex-1 flex flex-col relative bg-sketch-gray/30">
        <LayoutEditor 
          elements={elements}
          width={currentTemplate?.width || 400}
          height={currentTemplate?.height || 1200}
          backgroundColor={currentTemplate?.backgroundColor || '#ffffff'}
          backgroundImage={currentTemplate?.backgroundImage}
          photos={photos}
          onElementsChange={setElements}
          onSelect={setSelectedElementId}
          selectedId={selectedElementId}
          stageRef={stageRef}
          isTemplateSelected={!!currentTemplate}
        />

        <AnimatePresence>
          {isCameraOpen && (
            <Camera 
              onCapture={handleCapture}
              onClose={() => setIsCameraOpen(false)}
              targetAspectRatio={targetAspectRatio}
            />
          )}
        </AnimatePresence>

        <div className="absolute bottom-10 right-10 pointer-events-none">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black text-white px-8 py-4 font-mono text-xs border-2 border-black italic rounded-sm"
          >
            EST. 2026 // FALL_STUDIO_SKETCH_EDITION
          </motion.div>
        </div>
      </main>
    </div>
  );
}
