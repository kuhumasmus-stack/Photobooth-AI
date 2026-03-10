import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage, Text as KonvaText, Transformer } from 'react-konva';
import useImage from 'use-image';
import { LayoutElement, Photo } from '../types';

interface ElementProps {
  element: LayoutElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (newAttrs: LayoutElement) => void;
  photoUrl?: string;
}

const PhotoElement: React.FC<ElementProps> = ({ element, isSelected, onSelect, onChange, photoUrl }) => {
  const [img] = useImage(photoUrl || 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?q=80&w=1000&auto=format&fit=crop', 'anonymous');
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);

  const [crop, setCrop] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => {
    if (img) {
      const imgWidth = img.width;
      const imgHeight = img.height;
      const targetWidth = element.width;
      const targetHeight = element.height;

      const imgRatio = imgWidth / imgHeight;
      const targetRatio = targetWidth / targetHeight;

      let cropWidth, cropHeight, cropX, cropY;

      if (imgRatio > targetRatio) {
        // Image is wider than target
        cropHeight = imgHeight;
        cropWidth = imgHeight * targetRatio;
        cropX = (imgWidth - cropWidth) / 2;
        cropY = 0;
      } else {
        // Image is taller than target
        cropWidth = imgWidth;
        cropHeight = imgWidth / targetRatio;
        cropX = 0;
        cropY = (imgHeight - cropHeight) / 2;
      }

      setCrop({ x: cropX, y: cropY, width: cropWidth, height: cropHeight });
    }
  }, [img, element.width, element.height]);

  useEffect(() => {
    if (isSelected && !element.isFixed && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected, element.isFixed]);

  return (
    <>
      <KonvaImage
        onClick={onSelect}
        onTap={onSelect}
        ref={shapeRef}
        image={img}
        {...element}
        crop={crop}
        draggable={!element.isFixed}
        onDragEnd={(e) => {
          if (element.isFixed) return;
          onChange({
            ...element,
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          if (element.isFixed) return;
          const node = shapeRef.current;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            ...element,
            x: node.x(),
            y: node.y(),
            width: Math.max(5, node.width() * scaleX),
            height: Math.max(node.height() * scaleY),
            rotation: node.rotation(),
          });
        }}
      />
      {isSelected && (
        element.isFixed ? (
          <Rect
            x={element.x}
            y={element.y}
            width={element.width}
            height={element.height}
            rotation={element.rotation}
            stroke="#000000"
            strokeWidth={4}
            dash={[10, 5]}
            listening={false}
          />
        ) : (
          <Transformer
            ref={trRef}
            anchorFill="#000000"
            anchorStroke="#000000"
            anchorSize={8}
            borderStroke="#000000"
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox;
              }
              return newBox;
            }}
          />
        )
      )}
    </>
  );
};

const TextElement: React.FC<ElementProps> = ({ element, isSelected, onSelect, onChange }) => {
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);

  useEffect(() => {
    if (isSelected && !element.isFixed && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected, element.isFixed]);

  return (
    <>
      <KonvaText
        onClick={onSelect}
        onTap={onSelect}
        ref={shapeRef}
        text={element.content}
        {...element}
        fontSize={element.fontSize || 24}
        fontFamily={element.fontFamily || "Libre Baskerville"}
        fill={element.color || "#000000"}
        align={element.textAlign || "center"}
        verticalAlign={element.verticalAlign || "middle"}
        draggable={!element.isFixed}
        onDragEnd={(e) => {
          if (element.isFixed) return;
          onChange({
            ...element,
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          if (element.isFixed) return;
          const node = shapeRef.current;
          const scaleX = node.scaleX();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            ...element,
            x: node.x(),
            y: node.y(),
            width: Math.max(5, node.width() * scaleX),
            rotation: node.rotation(),
          });
        }}
      />
      {isSelected && !element.isFixed && (
        <Transformer
          ref={trRef}
          anchorFill="#000000"
          anchorStroke="#000000"
          anchorSize={8}
          borderStroke="#000000"
          enabledAnchors={['middle-left', 'middle-right']}
          boundBoxFunc={(oldBox, newBox) => {
            newBox.width = Math.max(30, newBox.width);
            return newBox;
          }}
        />
      )}
    </>
  );
};

const StickerElement: React.FC<ElementProps> = ({ element, isSelected, onSelect, onChange }) => {
  const isImage = element.content?.startsWith('http') || element.content?.startsWith('data:image');
  const [img] = useImage(isImage ? element.content! : '', 'anonymous');
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);

  const [crop, setCrop] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => {
    if (img) {
      const imgWidth = img.width;
      const imgHeight = img.height;
      const targetWidth = element.width;
      const targetHeight = element.height;

      const imgRatio = imgWidth / imgHeight;
      const targetRatio = targetWidth / targetHeight;

      let cropWidth, cropHeight, cropX, cropY;

      if (imgRatio > targetRatio) {
        cropHeight = imgHeight;
        cropWidth = imgHeight * targetRatio;
        cropX = (imgWidth - cropWidth) / 2;
        cropY = 0;
      } else {
        cropWidth = imgWidth;
        cropHeight = imgWidth / targetRatio;
        cropX = 0;
        cropY = (imgHeight - cropHeight) / 2;
      }

      setCrop({ x: cropX, y: cropY, width: cropWidth, height: cropHeight });
    }
  }, [img, element.width, element.height]);

  useEffect(() => {
    if (isSelected && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  if (isImage) {
    return (
      <>
        <KonvaImage
          onClick={onSelect}
          onTap={onSelect}
          ref={shapeRef}
          image={img}
          {...element}
          crop={crop}
          draggable
          onDragEnd={(e) => {
            onChange({
              ...element,
              x: e.target.x(),
              y: e.target.y(),
            });
          }}
          onTransformEnd={() => {
            const node = shapeRef.current;
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            node.scaleX(1);
            node.scaleY(1);
            onChange({
              ...element,
              x: node.x(),
              y: node.y(),
              width: Math.max(5, node.width() * scaleX),
              height: Math.max(5, node.height() * scaleY),
              rotation: node.rotation(),
            });
          }}
        />
        {isSelected && (
          <Transformer
            ref={trRef}
            anchorFill="#000000"
            anchorStroke="#000000"
            anchorSize={8}
            borderStroke="#000000"
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox;
              }
              return newBox;
            }}
          />
        )}
      </>
    );
  }

  return (
    <>
      <KonvaText
        onClick={onSelect}
        onTap={onSelect}
        ref={shapeRef}
        text={element.content}
        {...element}
        fontSize={60}
        draggable
        onDragEnd={(e) => {
          onChange({
            ...element,
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = shapeRef.current;
          const scaleX = node.scaleX();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            ...element,
            x: node.x(),
            y: node.y(),
            width: Math.max(5, node.width() * scaleX),
            rotation: node.rotation(),
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          anchorFill="#000000"
          anchorStroke="#000000"
          anchorSize={8}
          borderStroke="#000000"
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 5 || newBox.height < 5) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
};

interface LayoutEditorProps {
  elements: LayoutElement[];
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string;
  photos: Photo[];
  onElementsChange: (elements: LayoutElement[]) => void;
  onSelect: (id: string | null) => void;
  selectedId: string | null;
  stageRef: React.RefObject<any>;
  isTemplateSelected: boolean;
}

export const LayoutEditor: React.FC<LayoutEditorProps> = ({ 
  elements, 
  width, 
  height, 
  backgroundColor, 
  backgroundImage,
  photos,
  onElementsChange,
  onSelect,
  selectedId,
  stageRef,
  isTemplateSelected
}) => {
  const [bgImg] = useImage(backgroundImage || '', 'anonymous');

  const checkDeselect = (e: any) => {
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      onSelect(null);
    }
  };

  const handleSelect = (id: string) => {
    onSelect(id);
  };

  const handleElementChange = (newAttrs: LayoutElement) => {
    const newElements = elements.map((el) => (el.id === newAttrs.id ? newAttrs : el));
    onElementsChange(newElements);
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-sketch-gray/30 overflow-auto p-12">
      {!isTemplateSelected ? (
        <div className="text-center p-12 border-4 border-dashed border-black/10 rounded-sm bg-white/50 max-w-md">
          <h2 className="font-display text-3xl text-black mb-4">Welcome to Fall Studio</h2>
          <p className="font-serif italic text-black/60 mb-6">
            Please select a layout (strip) from the sidebar to start creating your memories.
          </p>
          <div className="flex justify-center gap-4">
            <div className="w-12 h-32 border-2 border-black/20 rounded-sm bg-white" />
            <div className="w-12 h-32 border-2 border-black/20 rounded-sm bg-white" />
          </div>
        </div>
      ) : (
        <div className="border-2 border-black bg-white rounded-sm overflow-hidden">
          <Stage
            width={width}
            height={height}
            onMouseDown={checkDeselect}
            onTouchStart={checkDeselect}
            ref={stageRef}
          >
            <Layer>
              <Rect
                width={width}
                height={height}
                fill={backgroundColor}
              />
              {bgImg && (
                <KonvaImage
                  image={bgImg}
                  width={width}
                  height={height}
                />
              )}
              {elements.map((el) => {
                const isSelected = el.id === selectedId;
                const onSelect = () => handleSelect(el.id);
                const onChange = handleElementChange;

                if (el.type === 'photo') {
                  const photo = photos.find(p => p.id === el.photoId);
                  return (
                    <PhotoElement
                      key={el.id}
                      element={el}
                      isSelected={isSelected}
                      onSelect={onSelect}
                      onChange={onChange}
                      photoUrl={photo?.url}
                    />
                  );
                }
                if (el.type === 'text') {
                  return (
                    <TextElement
                      key={el.id}
                      element={el}
                      isSelected={isSelected}
                      onSelect={onSelect}
                      onChange={onChange}
                    />
                  );
                }
                if (el.type === 'sticker') {
                  return (
                    <StickerElement
                      key={el.id}
                      element={el}
                      isSelected={isSelected}
                      onSelect={onSelect}
                      onChange={onChange}
                    />
                  );
                }
                return null;
              })}
            </Layer>
          </Stage>
        </div>
      )}
    </div>
  );
};
