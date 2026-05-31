import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

const CustomNode = ({ id, data, isConnectable }: NodeProps) => {
  const levelClass = `node-level-${Math.min(data.level || 0, 4)}`;
  
  return (
    <div className={`custom-node ${levelClass}`}>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      
      <div
        contentEditable
        suppressContentEditableWarning
        className="node-input"
        onBlur={(evt) => {
          if (data.onChange) {
            data.onChange(evt.currentTarget.textContent || '');
          }
        }}
        data-placeholder="Digite aqui..."
      >
        {data.label}
      </div>
      
      {data.hasChildren && (
        <button 
          className="collapse-btn nodrag"
          onClick={() => data.onToggleCollapse(id)}
        >
          {data.isCollapsed ? '+' : '-'}
        </button>
      )}

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </div>
  );
};

export default memo(CustomNode);
