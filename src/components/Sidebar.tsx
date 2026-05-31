import { Plus, Trash2, Folder } from 'lucide-react';
import type { Node, Edge } from 'reactflow';

export interface Project {
  id: string;
  name: string;
  nodes: Node[];
  edges: Edge[];
  collapsedIds: string[];
  updatedAt: number;
}

interface SidebarProps {
  projects: Project[];
  currentProjectId: string | null;
  onLoadProject: (p: Project) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
}

export default function Sidebar({ projects, currentProjectId, onLoadProject, onNewProject, onDeleteProject }: SidebarProps) {
  // Sort projects by recent first
  const sortedProjects = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="sidebar glass-panel">
      <div className="sidebar-header">
        <h2 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Folder size={18} /> Projetos
        </h2>
        <button className="collapse-btn" onClick={onNewProject} style={{ marginTop: 0 }} title="Novo Projeto">
          <Plus size={14} />
        </button>
      </div>
      
      <div className="project-list">
        {sortedProjects.map(p => (
          <div key={p.id} className={`project-item ${p.id === currentProjectId ? 'active' : ''}`}>
            <div className="project-info" onClick={() => onLoadProject(p)}>
              <span className="project-name">{p.name}</span>
              <span className="project-date">{new Date(p.updatedAt).toLocaleString()}</span>
            </div>
            <button 
              className="delete-btn"
              onClick={(e) => { e.stopPropagation(); onDeleteProject(p.id); }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {projects.length === 0 && (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            Nenhum projeto salvo.
          </div>
        )}
      </div>
    </div>
  );
}
