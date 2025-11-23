import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Text, Image as KonvaImage, Transformer, Rect } from 'react-konva';

function LogoImage({ logoFile, config, isSelected, onSelect, onChange }) {
  const [image, setImage] = useState(null);
  const shapeRef = useRef();
  const trRef = useRef();
  
  useEffect(() => {
    if (!logoFile) return;
    
    // Create image element
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      console.log('LogoImage: Image loaded successfully', img.width, 'x', img.height);
      setImage(img);
    };
    
    img.onerror = (e) => {
      console.error('LogoImage: Failed to load image', e);
    };
    
    // Create object URL and load
    const url = URL.createObjectURL(logoFile);
    img.src = url;
    
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [logoFile]);
  
  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);
  
  if (!logoFile) {
    console.log('LogoImage: No logo file provided');
    return null;
  }
  
  if (!image) {
    console.log('LogoImage: Image not loaded yet, waiting...');
    return null;
  }
  
  console.log('LogoImage: Rendering logo at', config.position.x, config.position.y);
  
  return (
    <>
      <KonvaImage
        ref={shapeRef}
        image={image}
        x={config.position.x}
        y={config.position.y}
        scaleX={config.scale}
        scaleY={config.scale}
        rotation={config.rotation}
        opacity={config.opacity}
        offsetX={image.width / 2}
        offsetY={image.height / 2}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            ...config,
            position: {
              x: e.target.x(),
              y: e.target.y()
            }
          });
        }}
        onTransformEnd={(e) => {
          const node = shapeRef.current;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          
          onChange({
            ...config,
            scale: (scaleX + scaleY) / 2,
            rotation: node.rotation()
          });
          
          // Reset scale after applying
          node.scaleX(config.scale);
          node.scaleY(config.scale);
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}

export default function KonvaPreview({ 
  videoFile, 
  overlays, 
  width = 1080, 
  height = 1920,
  onTransform,
  scale = 1
}) {
  const [selectedId, setSelectedId] = useState(null);
  const videoRef = useRef(null);
  const [videoElement, setVideoElement] = useState(null);
  const stageRef = useRef(null);
  
  useEffect(() => {
    if (videoFile) {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(videoFile);
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.currentTime = 1;
      
      video.onloadeddata = () => {
        setVideoElement(video);
        video.play().catch(e => console.warn('Video autoplay failed:', e));
      };
      
      videoRef.current = video;
      
      return () => {
        video.pause();
        URL.revokeObjectURL(video.src);
      };
    }
  }, [videoFile]);
  
  const handleTextChange = (newConfig) => {
    if (onTransform) {
      onTransform({
        ...overlays,
        text: {
          ...overlays.text,
          ...newConfig
        }
      });
    }
  };
  
  const handleLogoChange = (newConfig) => {
    if (onTransform) {
      onTransform({
        ...overlays,
        logo: {
          ...overlays.logo,
          ...newConfig
        }
      });
    }
  };
  
  const handleStageClick = (e) => {
    // Deselect when clicking on empty area
    if (e.target === e.target.getStage()) {
      setSelectedId(null);
    }
  };
  
  return (
    <div className="konva-preview-container">
      <div 
        className="konva-preview-wrapper"
        style={{
          width: width * scale,
          height: height * scale,
          position: 'relative'
        }}
      >
        {videoElement && (
          <video
            ref={videoRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none'
            }}
            src={videoElement.src}
            muted
            loop
            playsInline
          />
        )}
        
        <Stage
          ref={stageRef}
          width={width}
          height={height}
          scaleX={scale}
          scaleY={scale}
          onClick={handleStageClick}
          onTap={handleStageClick}
        >
          <Layer>
            {/* Safe area guides */}
            <Rect
              x={0}
              y={0}
              width={width}
              height={height}
              stroke="rgba(86, 182, 246, 0.3)"
              strokeWidth={2}
              dash={[10, 5]}
            />
            
            {/* Individual text overlay (white with black shadow) */}
            {overlays.text && overlays.text.value && (
              <Text
                text={overlays.text.value}
                x={width / 2}
                y={overlays.text.position.y}
                width={width * 0.7}
                fontSize={overlays.text.fontSize}
                fontFamily={overlays.text.fontFamily}
                fontStyle="900 italic"
                fill="#FFFFFF"
                stroke="#FFFFFF"
                strokeWidth={overlays.text.fontSize * 0.02}
                shadowColor="#000000"
                shadowBlur={overlays.text.fontSize * 0.12}
                shadowOffsetX={overlays.text.fontSize * 0.05}
                shadowOffsetY={overlays.text.fontSize * 0.05}
                shadowOpacity={1}
                align="center"
                lineHeight={overlays.text.lineHeight}
                letterSpacing={overlays.text.letterSpacing}
                rotation={overlays.text.rotation}
                offsetX={(width * 0.7) / 2}
                wrap="word"
                draggable
                onClick={() => setSelectedId('text')}
                onTap={() => setSelectedId('text')}
                onDragEnd={(e) => {
                  handleTextChange({
                    ...overlays.text,
                    position: {
                      x: width / 2,
                      y: e.target.y()
                    }
                  });
                }}
              />
            )}
            
            {/* Global text overlay (red with black shadow - same style as caption) */}
            {overlays.globalText && overlays.globalText.value && (
              <Text
                text={overlays.globalText.value}
                x={width / 2}
                y={overlays.globalText.position.y}
                width={width * 0.7}
                fontSize={overlays.globalText.fontSize}
                fontFamily={overlays.globalText.fontFamily}
                fontStyle="900 italic"
                fill="#FF0000"
                stroke="#FF0000"
                strokeWidth={overlays.globalText.fontSize * 0.02}
                shadowColor="#000000"
                shadowBlur={overlays.globalText.fontSize * 0.12}
                shadowOffsetX={overlays.globalText.fontSize * 0.05}
                shadowOffsetY={overlays.globalText.fontSize * 0.05}
                shadowOpacity={1}
                align="center"
                lineHeight={overlays.globalText.lineHeight}
                letterSpacing={overlays.globalText.letterSpacing}
                rotation={overlays.globalText.rotation}
                offsetX={(width * 0.7) / 2}
                wrap="word"
                draggable
                onClick={() => setSelectedId('globalText')}
                onTap={() => setSelectedId('globalText')}
                onDragEnd={(e) => {
                  if (onTransform) {
                    onTransform({
                      ...overlays,
                      globalText: {
                        ...overlays.globalText,
                        position: {
                          x: width / 2,
                          y: e.target.y()
                        }
                      }
                    });
                  }
                }}
              />
            )}
            
            {/* Logo overlay */}
            {overlays.logo && (overlays.logo.file || overlays.logo.filename) && (
              <LogoImage
                logoFile={overlays.logo.file}
                config={overlays.logo}
                isSelected={selectedId === 'logo'}
                onSelect={() => setSelectedId('logo')}
                onChange={handleLogoChange}
              />
            )}
          </Layer>
        </Stage>
      </div>
      
      <div className="konva-preview-info text-xs text-muted mt-2">
        <p>Click and drag overlays to reposition. {selectedId && 'Selected: ' + selectedId}</p>
      </div>
    </div>
  );
}

