import React, { useState } from 'react';
import VideoCard from './VideoCard';

export default function BatchGrid({ items, onEdit, onRemove, onApplyTemplate }) {
  const [selectedIds, setSelectedIds] = useState(new Set());
  
  const handleSelect = (itemId) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };
  
  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(item => item.id)));
    }
  };
  
  const handleApplyTemplate = () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one video');
      return;
    }
    
    // Get the first selected item as template
    const templateItem = items.find(item => selectedIds.has(item.id));
    if (templateItem && onApplyTemplate) {
      onApplyTemplate(templateItem.overlays, Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };
  
  if (items.length === 0) {
    return (
      <div className="batch-grid-empty">
        <p className="text-muted">No videos uploaded yet. Drop files above to get started.</p>
      </div>
    );
  }
  
  return (
    <div className="batch-grid-container">
      <div className="batch-grid-header flex justify-between items-center mb-3">
        <div>
          <h2>Videos ({items.length})</h2>
          {selectedIds.size > 0 && (
            <p className="text-sm text-muted">{selectedIds.size} selected</p>
          )}
        </div>
        
        <div className="flex gap-2">
          <button 
            className="small secondary"
            onClick={handleSelectAll}
          >
            {selectedIds.size === items.length ? 'Deselect All' : 'Select All'}
          </button>
          
          {selectedIds.size > 1 && (
            <button 
              className="small"
              onClick={handleApplyTemplate}
            >
              Apply Template to Selected
            </button>
          )}
        </div>
      </div>
      
      <div className="batch-grid">
        {items.map(item => (
          <VideoCard
            key={item.id}
            item={item}
            onEdit={onEdit}
            onRemove={onRemove}
            onSelect={handleSelect}
            isSelected={selectedIds.has(item.id)}
          />
        ))}
      </div>
    </div>
  );
}

