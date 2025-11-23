import React, { useState, useRef } from 'react';
import KonvaPreview from './KonvaPreview';

const PRESET_POSITIONS = {
  'Top Left': { x: 200, y: 200 },
  'Top Right': { x: 880, y: 200 },
  'Center': { x: 540, y: 960 },
  'Bottom Left': { x: 200, y: 1720 },
  'Bottom Right': { x: 880, y: 1720 }
};

const FONT_FAMILIES = ['Inter', 'Arial', 'Helvetica', 'Georgia', 'Times New Roman', 'Courier New'];

export default function EditorModal({ item, onSave, onClose, onApplyToSelected }) {
  const [overlays, setOverlays] = useState(item.overlays);
  const [previewScale, setPreviewScale] = useState(0.3);
  const logoInputRef = useRef(null);
  
  const handleTextChange = (field, value) => {
    setOverlays(prev => ({
      ...prev,
      text: {
        ...prev.text,
        [field]: value
      }
    }));
  };
  
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setOverlays(prev => ({
      ...prev,
      logo: {
        file,
        filename: file.name,
        position: { x: 900, y: 1840 },
        scale: 0.8,
        opacity: 1.0,
        rotation: 0
      }
    }));
  };
  
  const handleLogoChange = (field, value) => {
    setOverlays(prev => ({
      ...prev,
      logo: {
        ...prev.logo,
        [field]: value
      }
    }));
  };
  
  const handlePresetPosition = (preset) => {
    const position = PRESET_POSITIONS[preset];
    if (position) {
      handleTextChange('position', position);
    }
  };
  
  const handleSave = () => {
    onSave({ ...item, overlays });
    onClose();
  };
  
  const handleApplyToSelected = () => {
    if (onApplyToSelected) {
      onApplyToSelected(overlays);
    }
  };
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content editor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header flex justify-between items-center mb-3">
          <h2>Edit: {item.filename}</h2>
          <button className="small secondary" onClick={onClose}>✕ Close</button>
        </div>
        
        <div className="editor-layout">
          {/* Preview Panel */}
          <div className="editor-preview">
            <div className="mb-2 flex justify-between items-center">
              <label className="text-sm">Preview</label>
              <div className="flex gap-2 items-center">
                <label className="text-xs">Zoom:</label>
                <input
                  type="range"
                  min="0.2"
                  max="0.5"
                  step="0.05"
                  value={previewScale}
                  onChange={(e) => setPreviewScale(parseFloat(e.target.value))}
                  style={{ width: '100px' }}
                />
                <span className="text-xs">{Math.round(previewScale * 100)}%</span>
              </div>
            </div>
            
            <KonvaPreview
              videoFile={item.file}
              overlays={overlays}
              width={1080}
              height={1920}
              scale={previewScale}
              onTransform={setOverlays}
            />
          </div>
          
          {/* Controls Panel */}
          <div className="editor-controls">
            <div className="panel">
              <h3 className="mb-3">Text Overlay</h3>
              
              <div className="form-group mb-3">
                <label>Text Content (multiline)</label>
                <textarea
                  value={overlays.text?.value || ''}
                  onChange={(e) => handleTextChange('value', e.target.value)}
                  placeholder="Enter text (use line breaks for multiple lines)"
                  rows={4}
                />
              </div>
              
              <div className="form-group mb-3">
                <label>Font Family</label>
                <select
                  value={overlays.text?.fontFamily || 'Inter'}
                  onChange={(e) => handleTextChange('fontFamily', e.target.value)}
                >
                  {FONT_FAMILIES.map(font => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-row mb-3">
                <div className="form-group">
                  <label>Font Size: {overlays.text?.fontSize || 64}px</label>
                  <input
                    type="range"
                    min="20"
                    max="200"
                    value={overlays.text?.fontSize || 64}
                    onChange={(e) => handleTextChange('fontSize', parseInt(e.target.value))}
                  />
                </div>
                
                <div className="form-group">
                  <label>Line Height: {overlays.text?.lineHeight || 1.12}</label>
                  <input
                    type="range"
                    min="0.8"
                    max="2"
                    step="0.05"
                    value={overlays.text?.lineHeight || 1.12}
                    onChange={(e) => handleTextChange('lineHeight', parseFloat(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="form-row mb-3">
                <div className="form-group">
                  <label>Shadow X: {overlays.text?.shadow?.x || 2}px</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={overlays.text?.shadow?.x || 2}
                    onChange={(e) => handleTextChange('shadow', { 
                      ...overlays.text.shadow, 
                      x: parseInt(e.target.value) 
                    })}
                  />
                </div>
                
                <div className="form-group">
                  <label>Shadow Y: {overlays.text?.shadow?.y || 2}px</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={overlays.text?.shadow?.y || 2}
                    onChange={(e) => handleTextChange('shadow', { 
                      ...overlays.text.shadow, 
                      y: parseInt(e.target.value) 
                    })}
                  />
                </div>
              </div>
              
              <div className="form-group mb-3">
                <label>Preset Positions</label>
                <div className="preset-buttons">
                  {Object.keys(PRESET_POSITIONS).map(preset => (
                    <button
                      key={preset}
                      className="small secondary"
                      onClick={() => handlePresetPosition(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="form-row mb-3">
                <div className="form-group">
                  <label>X Position</label>
                  <input
                    type="number"
                    value={overlays.text?.position?.x || 540}
                    onChange={(e) => handleTextChange('position', {
                      ...overlays.text.position,
                      x: parseInt(e.target.value)
                    })}
                  />
                </div>
                
                <div className="form-group">
                  <label>Y Position</label>
                  <input
                    type="number"
                    value={overlays.text?.position?.y || 1700}
                    onChange={(e) => handleTextChange('position', {
                      ...overlays.text.position,
                      y: parseInt(e.target.value)
                    })}
                  />
                </div>
              </div>
            </div>
            
            <div className="panel mt-3">
              <h3 className="mb-3">Logo Overlay</h3>
              
              <div className="form-group mb-3">
                <button 
                  className="secondary"
                  onClick={() => logoInputRef.current?.click()}
                >
                  {overlays.logo ? '📷 Change Logo' : '📷 Upload Logo'}
                </button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                />
                {overlays.logo && (
                  <p className="text-xs text-muted mt-1">{overlays.logo.filename}</p>
                )}
              </div>
              
              {overlays.logo && (
                <>
                  <div className="form-group mb-3">
                    <label>Scale: {overlays.logo.scale?.toFixed(2) || 0.8}</label>
                    <input
                      type="range"
                      min="0.1"
                      max="2"
                      step="0.05"
                      value={overlays.logo.scale || 0.8}
                      onChange={(e) => handleLogoChange('scale', parseFloat(e.target.value))}
                    />
                  </div>
                  
                  <div className="form-group mb-3">
                    <label>Opacity: {overlays.logo.opacity?.toFixed(2) || 1.0}</label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={overlays.logo.opacity || 1.0}
                      onChange={(e) => handleLogoChange('opacity', parseFloat(e.target.value))}
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>X Position</label>
                      <input
                        type="number"
                        value={overlays.logo.position?.x || 900}
                        onChange={(e) => handleLogoChange('position', {
                          ...overlays.logo.position,
                          x: parseInt(e.target.value)
                        })}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Y Position</label>
                      <input
                        type="number"
                        value={overlays.logo.position?.y || 1840}
                        onChange={(e) => handleLogoChange('position', {
                          ...overlays.logo.position,
                          y: parseInt(e.target.value)
                        })}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="modal-footer flex gap-2 mt-3">
          <button onClick={handleSave}>💾 Save Changes</button>
          {onApplyToSelected && (
            <button className="secondary" onClick={handleApplyToSelected}>
              📋 Apply to Selected
            </button>
          )}
          <button className="secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

