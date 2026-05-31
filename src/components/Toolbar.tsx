import React, { useRef } from 'react';
import { Plus, Trash2, Upload, Save } from 'lucide-react';

interface ToolbarProps {
  projectName: string;
  onChangeProjectName: (name: string) => void;
  onAddNode: () => void;
  onClear: () => void;
  onImportMarkdown: (file: File) => void;
  onSave: () => void;
}

export default function Toolbar({ projectName, onChangeProjectName, onAddNode, onClear, onImportMarkdown, onSave }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportMarkdown(file);
    }
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="toolbar-container glass-panel">
      <input 
        type="text" 
        className="project-title-input" 
        value={projectName} 
        onChange={(e) => onChangeProjectName(e.target.value)} 
        placeholder="Nome do Projeto..."
      />
      <div style={{ width: '1px', background: 'var(--panel-border)', margin: '0 8px' }} />
      <button className="btn btn-primary" onClick={onSave}>
        <Save size={18} />
        Salvar
      </button>
      <div style={{ width: '1px', background: 'var(--panel-border)', margin: '0 8px' }} />
      <button className="btn" onClick={onAddNode}>
        <Plus size={18} />
        Add Node
      </button>
      <button className="btn" onClick={() => fileInputRef.current?.click()}>
        <Upload size={18} />
        Import MD
      </button>
      <input 
        type="file" 
        accept=".md,text/markdown" 
        style={{ display: 'none' }} 
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <div style={{ width: '1px', background: 'var(--panel-border)', margin: '0 8px' }} />
      <button className="btn" style={{ color: '#ef4444' }} onClick={onClear}>
        <Trash2 size={18} />
        Clear
      </button>
    </div>
  );
}
