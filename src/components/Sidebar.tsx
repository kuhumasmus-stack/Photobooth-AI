import React, { useState, useRef } from 'react';
import { 
  Layout, 
  Image as ImageIcon, 
  Type as TypeIcon, 
  Smile, 
  Trash2, 
  Plus,
  Download,
  Camera as CameraIcon,
  Palette,
  Check,
  Upload,
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlignCenterVertical,
  AlignStartVertical,
  AlignEndVertical,
  Maximize,
  ArrowLeftRight,
  ArrowUpFromLine,
  LayoutGrid,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown
} from 'lucide-react';
import { TEMPLATES, STICKERS, FRAMES } from '../constants';
import { LayoutElement, Photo, Template } from '../types';
import { motion } from 'motion/react';

interface SidebarProps {
  photos: Photo[];
  currentTemplate: Template | null;
  elements: LayoutElement[];
  selectedElementId: string | null;
  uploadedStickers: string[];
  uploadedBackgrounds: string[];
  onTemplateSelect: (template: Template) => void;
  onAddPhoto: (photoId: string) => void;
  onAddText: () => void;
  onAddSticker: (sticker: string) => void;
  onUploadSticker: (sticker: string) => void;
  onDeleteUploadedSticker: (idx: number) => void;
  onUploadBackground: (bg: string) => void;
  onDeleteBackground: (idx: number) => void;
  onSelectBackground: (bg: string) => void;
  onUpdateElement: (id: string, updates: Partial<LayoutElement>) => void;
  onDeleteElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  onDownload: () => void;
  onOpenCamera: () => void;
  onColorChange: (color: string) => void;
  onSelectElement: (id: string | null) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  photos,
  currentTemplate,
  elements,
  selectedElementId,
  uploadedStickers,
  uploadedBackgrounds,
  onTemplateSelect,
  onAddPhoto,
  onAddText,
  onAddSticker,
  onUploadSticker,
  onDeleteUploadedSticker,
  onUploadBackground,
  onDeleteBackground,
  onSelectBackground,
  onUpdateElement,
  onDeleteElement,
  onReorderElement,
  onDownload,
  onOpenCamera,
  onColorChange,
  onSelectElement
}) => {
  const [activeTab, setActiveTab] = useState<'templates' | 'photos' | 'text' | 'stickers' | 'config'>('templates');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const selectedElement = elements.find(el => el.id === selectedElementId);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onUploadSticker(base64);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onUploadBackground(base64);
      if (bgInputRef.current) bgInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-80 h-full bg-white border-r-2 border-black flex flex-col z-20">
      <div className="p-6 border-b-2 border-black bg-black">
        <h1 className="font-display text-3xl text-white italic tracking-tight">Fall Studio</h1>
      </div>

      <div className="flex border-b-2 border-black bg-sketch-gray">
        {[
          { id: 'templates', icon: Layout },
          { id: 'photos', icon: ImageIcon },
          { id: 'text', icon: TypeIcon },
          { id: 'stickers', icon: Smile },
          { id: 'config', icon: Palette },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 p-4 flex justify-center hover:bg-black/5 transition-all ${
              activeTab === tab.id ? 'bg-black text-white' : 'text-black'
            }`}
          >
            <tab.icon size={22} />
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {activeTab === 'templates' && (
          <div className="space-y-4">
            <h3 className="font-display text-xl text-black">Choose Layout</h3>
            <div className="grid grid-cols-1 gap-4">
              {TEMPLATES.map((t) => (
                <motion.button
                  key={t.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onTemplateSelect(t)}
                  className={`p-4 text-left border-2 rounded-sm transition-all relative overflow-hidden group ${
                    currentTemplate?.id === t.id 
                      ? 'border-black bg-black text-white' 
                      : 'border-black/20 bg-white hover:border-black/50 hover:bg-black/5'
                  }`}
                >
                  <div className="flex justify-between items-center relative z-10">
                    <div>
                      <p className={`font-bold text-base ${currentTemplate?.id === t.id ? 'text-white' : 'text-black'}`}>{t.name}</p>
                      <p className={`text-xs font-mono opacity-70 ${currentTemplate?.id === t.id ? 'text-white' : 'text-black'}`}>{t.width}x{t.height}</p>
                    </div>
                    {currentTemplate?.id === t.id && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="bg-white text-black rounded-full p-1"
                      >
                        <Check size={16} strokeWidth={3} />
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-black">Your Photos</h3>
              <button 
                onClick={onOpenCamera} 
                disabled={!currentTemplate}
                className={`sketch-btn-primary p-2 rounded-full ${!currentTemplate ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                title={!currentTemplate ? 'Please select a layout first' : 'Open Camera'}
              >
                <CameraIcon size={20} />
              </button>
            </div>

            {!currentTemplate && (
              <div className="p-4 border-2 border-dashed border-black/20 rounded-sm bg-sketch-gray/20 text-center">
                <p className="text-xs font-mono text-black/60 italic">
                  Please select a layout (strip) in the "Choose Frame" tab before adding photos.
                </p>
              </div>
            )}

            {selectedElement && selectedElement.type === 'photo' && !selectedElement.isFixed && (
              <div className="p-4 border-2 border-black rounded-sm bg-sketch-gray/50 space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-xs font-mono uppercase font-bold">Editing Selected Photo</p>
                  <button 
                    onClick={() => onSelectElement(null)}
                    className="text-[10px] font-mono uppercase bg-black text-white px-2 py-0.5 rounded-sm"
                  >
                    Deselect
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { x: (currentTemplate.width - selectedElement.width) / 2 })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                  >
                    Center H
                  </button>
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { y: (currentTemplate.height - selectedElement.height) / 2 })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                  >
                    Center V
                  </button>
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { 
                      x: (currentTemplate.width - selectedElement.width) / 2,
                      y: (currentTemplate.height - selectedElement.height) / 2
                    })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1"
                  >
                    <Maximize size={10} /> Both
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-mono uppercase font-bold mb-1">Layering</p>
                  <div className="grid grid-cols-4 gap-1">
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'top')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronsUp size={14} />
                      <span className="text-[8px]">Front</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'up')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronUp size={14} />
                      <span className="text-[8px]">Up</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'down')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronDown size={14} />
                      <span className="text-[8px]">Down</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'bottom')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronsDown size={14} />
                      <span className="text-[8px]">Back</span>
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => onDeleteElement(selectedElement.id)}
                  className="w-full flex items-center justify-center gap-2 text-red-600 font-bold text-sm hover:bg-red-50 p-2 rounded-sm transition-colors border-2 border-red-600/20 mt-2"
                >
                  <Trash2 size={14} /> Delete Floating Photo
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {photos.map((p) => (
                <div key={p.id} className={`relative group border-2 border-black rounded-sm overflow-hidden aspect-square bg-white ${!currentTemplate ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}>
                  <img src={p.url} className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
                  <button
                    onClick={() => onAddPhoto(p.id)}
                    disabled={!currentTemplate}
                    className={`absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white font-bold ${!currentTemplate ? 'hidden' : ''}`}
                  >
                    <Plus size={28} />
                  </button>
                </div>
              ))}
              {photos.length === 0 && (
                <div className="col-span-2 text-center py-16 border-2 border-dashed border-black/30 rounded-sm">
                  <p className="text-sm opacity-50 italic font-serif text-black">
                    No photos captured yet.<br/>Smile for the camera!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="space-y-4">
            <h3 className="font-display text-xl text-black">Text</h3>
            
            {selectedElement && selectedElement.type === 'text' ? (
              <div className="p-4 border-2 border-black rounded-sm bg-sketch-gray/50 space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-xs font-mono uppercase font-bold">Editing Selected Text</p>
                  <button 
                    onClick={() => onSelectElement(null)}
                    className="text-[10px] font-mono uppercase bg-black text-white px-2 py-0.5 rounded-sm"
                  >
                    Deselect
                  </button>
                </div>
                
                <textarea 
                  value={selectedElement.content}
                  onChange={(e) => onUpdateElement(selectedElement.id, { content: e.target.value })}
                  className="w-full p-2 border-2 border-black rounded-sm bg-white font-serif italic text-lg focus:outline-none"
                  rows={3}
                />

                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-mono uppercase font-bold mb-1">Text Color</p>
                    <div className="flex gap-2 flex-wrap">
                      {['#000000', '#FFFFFF', '#FF0000', '#0000FF', '#00FF00', '#FFD700'].map(c => (
                        <button 
                          key={c}
                          onClick={() => onUpdateElement(selectedElement.id, { color: c })}
                          className={`w-6 h-6 rounded-full border border-black/20 ${selectedElement.color === c ? 'ring-2 ring-black ring-offset-1' : ''}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <input 
                        type="color" 
                        value={selectedElement.color || '#000000'}
                        onChange={(e) => onUpdateElement(selectedElement.id, { color: e.target.value })}
                        className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1">
                      <p className="text-[10px] font-mono uppercase font-bold mb-1">Align H</p>
                      <div className="flex border-2 border-black rounded-sm overflow-hidden">
                        {[
                          { id: 'left', icon: AlignLeft },
                          { id: 'center', icon: AlignCenter },
                          { id: 'right', icon: AlignRight }
                        ].map(align => (
                          <button 
                            key={align.id}
                            onClick={() => onUpdateElement(selectedElement.id, { textAlign: align.id as any })}
                            className={`flex-1 p-1 flex justify-center ${selectedElement.textAlign === align.id ? 'bg-black text-white' : 'bg-white text-black'}`}
                          >
                            <align.icon size={14} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-mono uppercase font-bold mb-1">Align V</p>
                      <div className="flex border-2 border-black rounded-sm overflow-hidden">
                        {[
                          { id: 'top', icon: AlignStartVertical },
                          { id: 'middle', icon: AlignCenterVertical },
                          { id: 'bottom', icon: AlignEndVertical }
                        ].map(align => (
                          <button 
                            key={align.id}
                            onClick={() => onUpdateElement(selectedElement.id, { verticalAlign: align.id as any })}
                            className={`flex-1 p-1 flex justify-center ${selectedElement.verticalAlign === align.id ? 'bg-black text-white' : 'bg-white text-black'}`}
                          >
                            <align.icon size={14} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-mono uppercase font-bold mb-1">Canvas Positioning</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => onUpdateElement(selectedElement.id, { x: (currentTemplate.width - selectedElement.width) / 2 })}
                        className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                        title="Center Horizontally"
                      >
                        Center H
                      </button>
                      <button 
                        onClick={() => onUpdateElement(selectedElement.id, { y: (currentTemplate.height - selectedElement.height) / 2 })}
                        className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                        title="Center Vertically"
                      >
                        Center V
                      </button>
                      <button 
                        onClick={() => onUpdateElement(selectedElement.id, { 
                          x: (currentTemplate.width - selectedElement.width) / 2,
                          y: (currentTemplate.height - selectedElement.height) / 2
                        })}
                        className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1"
                        title="Center Both"
                      >
                        <Maximize size={10} /> Both
                      </button>
                    </div>

                    <div className="mt-3">
                      <p className="text-[10px] font-mono uppercase font-bold mb-1">Layering</p>
                      <div className="grid grid-cols-4 gap-1">
                        <button 
                          onClick={() => onReorderElement(selectedElement.id, 'top')}
                          className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                          title="Bring to Front"
                        >
                          <ChevronsUp size={14} />
                          <span className="text-[8px]">Front</span>
                        </button>
                        <button 
                          onClick={() => onReorderElement(selectedElement.id, 'up')}
                          className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                          title="Bring Forward"
                        >
                          <ChevronUp size={14} />
                          <span className="text-[8px]">Up</span>
                        </button>
                        <button 
                          onClick={() => onReorderElement(selectedElement.id, 'down')}
                          className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                          title="Send Backward"
                        >
                          <ChevronDown size={14} />
                          <span className="text-[8px]">Down</span>
                        </button>
                        <button 
                          onClick={() => onReorderElement(selectedElement.id, 'bottom')}
                          className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                          title="Send to Back"
                        >
                          <ChevronsDown size={14} />
                          <span className="text-[8px]">Back</span>
                        </button>
                      </div>
                    </div>

                    {(currentTemplate.id === 'classic-strip-4' || currentTemplate.id === 'classic-strip-3') && (
                      <div className="mt-2">
                        <p className="text-[10px] font-mono uppercase font-bold mb-1">Snap to Photo Slot</p>
                        <div className="grid grid-cols-4 gap-1">
                          {currentTemplate.id === 'classic-strip-4' ? (
                            [1, 2, 3, 4].map(slot => (
                              <button 
                                key={slot}
                                onClick={() => {
                                  const yMap = [25, 300, 575, 850];
                                  onUpdateElement(selectedElement.id, { 
                                    x: 25, 
                                    y: yMap[slot-1], 
                                    width: 350, 
                                    height: 250 
                                  });
                                }}
                                className="p-1 border-2 border-black rounded-sm text-[10px] font-mono hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1"
                              >
                                <LayoutGrid size={10} /> {slot}
                              </button>
                            ))
                          ) : (
                            [1, 2, 3].map(slot => (
                              <button 
                                key={slot}
                                onClick={() => {
                                  const yMap = [50, 430, 810];
                                  onUpdateElement(selectedElement.id, { 
                                    x: 25, 
                                    y: yMap[slot-1], 
                                    width: 350, 
                                    height: 330 
                                  });
                                }}
                                className="p-1 border-2 border-black rounded-sm text-[10px] font-mono hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1"
                              >
                                <LayoutGrid size={10} /> {slot}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1">
                      <p className="text-[10px] font-mono uppercase font-bold mb-1">Size</p>
                      <input 
                        type="number" 
                        value={selectedElement.fontSize || 24}
                        onChange={(e) => onUpdateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
                        className="w-full p-1 border-2 border-black rounded-sm text-sm"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] font-mono uppercase font-bold mb-1">Font Family</p>
                      <select 
                        value={selectedElement.fontFamily || 'Libre Baskerville'}
                        onChange={(e) => onUpdateElement(selectedElement.id, { fontFamily: e.target.value })}
                        className="w-full p-1 border-2 border-black rounded-sm text-xs font-mono"
                      >
                        <option value="Libre Baskerville">Serif (Libre Baskerville)</option>
                        <option value="Inter">Sans (Inter)</option>
                        <option value="JetBrains Mono">Mono (JetBrains Mono)</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Arial">Arial</option>
                      </select>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => onDeleteElement(selectedElement.id)}
                  className="w-full flex items-center justify-center gap-2 text-red-600 font-bold text-sm hover:bg-red-50 p-2 rounded-sm transition-colors border-2 border-red-600/20 mt-2"
                >
                  <Trash2 size={14} /> Delete Text Box
                </button>
              </div>
            ) : (
              <button onClick={onAddText} className="w-full sketch-btn-primary flex items-center justify-center gap-2 py-3">
                <Plus size={18} /> New Text Box
              </button>
            )}

            <div className="space-y-3">
              <p className="text-xs font-mono uppercase font-bold opacity-50">All Text Elements</p>
              {elements.filter(el => el.type === 'text').map(el => (
                <div 
                  key={el.id} 
                  onClick={() => onSelectElement(el.id)}
                  className={`flex items-center gap-3 p-3 border-2 rounded-sm cursor-pointer transition-all ${
                    selectedElementId === el.id ? 'border-black bg-black text-white' : 'border-black/20 bg-white hover:border-black'
                  }`}
                >
                  <span className="flex-1 truncate text-sm font-serif italic">{el.content}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stickers' && (
          <div className="space-y-4">
            <h3 className="font-display text-xl text-black">Stickers</h3>
            
            {selectedElement && selectedElement.type === 'sticker' && (
              <div className="p-4 border-2 border-black rounded-sm bg-sketch-gray/50 space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-xs font-mono uppercase font-bold">Editing Selected Sticker</p>
                  <button 
                    onClick={() => onSelectElement(null)}
                    className="text-[10px] font-mono uppercase bg-black text-white px-2 py-0.5 rounded-sm"
                  >
                    Deselect
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { x: (currentTemplate.width - selectedElement.width) / 2 })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                  >
                    Center H
                  </button>
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { y: (currentTemplate.height - selectedElement.height) / 2 })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors"
                  >
                    Center V
                  </button>
                  <button 
                    onClick={() => onUpdateElement(selectedElement.id, { 
                      x: (currentTemplate.width - selectedElement.width) / 2,
                      y: (currentTemplate.height - selectedElement.height) / 2
                    })}
                    className="p-1 border-2 border-black rounded-sm text-[10px] font-mono uppercase hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-1"
                  >
                    <Maximize size={10} /> Both
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-mono uppercase font-bold mb-1">Layering</p>
                  <div className="grid grid-cols-4 gap-1">
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'top')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronsUp size={14} />
                      <span className="text-[8px]">Front</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'up')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronUp size={14} />
                      <span className="text-[8px]">Up</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'down')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronDown size={14} />
                      <span className="text-[8px]">Down</span>
                    </button>
                    <button 
                      onClick={() => onReorderElement(selectedElement.id, 'bottom')}
                      className="p-1 border-2 border-black rounded-sm flex flex-col items-center justify-center hover:bg-black hover:text-white transition-colors"
                    >
                      <ChevronsDown size={14} />
                      <span className="text-[8px]">Back</span>
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => onDeleteElement(selectedElement.id)}
                  className="w-full flex items-center justify-center gap-2 text-red-600 font-bold text-sm hover:bg-red-50 p-2 rounded-sm transition-colors border-2 border-red-600/20 mt-2"
                >
                  <Trash2 size={14} /> Delete Sticker
                </button>
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*" 
              className="hidden" 
            />
            
            <div className="bg-black/5 p-3 rounded-sm border-2 border-dashed border-black/20">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full sketch-btn flex items-center justify-center gap-2 py-3 mb-2"
              >
                <Upload size={18} /> Upload Custom Sticker
              </button>
              <p className="text-[10px] font-mono text-black/60 italic text-center leading-tight">
                Gunakan file PNG transparan (tanpa background) untuk hasil terbaik.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {uploadedStickers.map((url, idx) => (
                <div key={`uploaded-${idx}`} className="relative group aspect-square">
                  <button
                    onClick={() => onAddSticker(url)}
                    className="w-full h-full p-1 border-2 border-black rounded-sm bg-white hover:bg-black/10 hover:scale-110 transition-all flex items-center justify-center overflow-hidden"
                  >
                    <img src={url} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteUploadedSticker(idx);
                    }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity border border-black"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
              {STICKERS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onAddSticker(s.url)}
                  className="text-3xl p-2 border-2 border-black rounded-sm bg-white hover:bg-black/10 hover:scale-110 transition-all"
                >
                  {s.url}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <div className="space-y-4">
            <h3 className="font-display text-xl text-black">Background</h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono uppercase font-bold mb-2">Background Color</p>
                <div className="grid grid-cols-5 gap-3">
                  {['#FFFFFF', '#F0F0F0', '#000000', '#333333', '#666666'].map((c) => (
                    <button
                      key={c}
                      onClick={() => onColorChange(c)}
                      className={`w-full aspect-square border-2 border-black rounded-sm transition-transform hover:scale-110 ${
                        currentTemplate?.backgroundColor === c && !currentTemplate?.backgroundImage ? 'ring-2 ring-black ring-offset-2' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-mono uppercase font-bold mb-2">Custom RGB Color</p>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={currentTemplate?.backgroundColor || '#ffffff'}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="w-12 h-12 border-2 border-black rounded-sm cursor-pointer bg-transparent"
                  />
                  <input 
                    type="text" 
                    value={currentTemplate?.backgroundColor?.toUpperCase() || '#FFFFFF'}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="flex-1 p-2 border-2 border-black rounded-sm font-mono text-sm uppercase focus:outline-none"
                    placeholder="#000000"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-black/10">
                <p className="text-xs font-mono uppercase font-bold mb-2">Custom Background Image</p>
                
                <input 
                  type="file" 
                  ref={bgInputRef} 
                  onChange={handleBgUpload} 
                  accept="image/*" 
                  className="hidden" 
                />

                <button 
                  onClick={() => bgInputRef.current?.click()}
                  className="w-full sketch-btn flex items-center justify-center gap-2 py-3 mb-4"
                >
                  <Upload size={18} /> Upload Background
                </button>

                <div className="grid grid-cols-2 gap-3">
                  {uploadedBackgrounds.map((url, idx) => (
                    <div key={`bg-${idx}`} className="relative group aspect-video border-2 border-black rounded-sm overflow-hidden bg-white">
                      <img 
                        src={url} 
                        className="w-full h-full object-cover cursor-pointer" 
                        onClick={() => onSelectBackground(url)}
                        referrerPolicy="no-referrer" 
                      />
                      {currentTemplate?.backgroundImage === url && (
                        <div className="absolute top-1 right-1 bg-black text-white rounded-full p-0.5 border border-white">
                          <Check size={10} />
                        </div>
                      )}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteBackground(idx);
                        }}
                        className="absolute bottom-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity border border-black"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
                
                {uploadedBackgrounds.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-black/10 rounded-sm">
                    <p className="text-[10px] font-mono text-black/40 italic">No custom backgrounds uploaded.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t-2 border-black bg-sketch-gray">
        <button 
          onClick={onDownload}
          className="w-full sketch-btn-primary flex items-center justify-center gap-3 py-4 text-lg"
        >
          <Download size={24} />
          Save Design
        </button>
      </div>
    </div>
  );
};
