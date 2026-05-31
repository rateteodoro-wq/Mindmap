import { useCallback, useState, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
} from 'reactflow';
import type { Connection, Edge, Node } from 'reactflow';
import 'reactflow/dist/style.css';
import { v4 as uuidv4 } from 'uuid';

import CustomNode from './components/CustomNode';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import type { Project } from './components/Sidebar';
import { parseMarkdownToNodesEdges } from './utils/markdownParser';
import { applyVisibility } from './utils/visibility';

const nodeTypes = {
  custom: CustomNode,
};

function MindMap() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('Novo Mapa Mental');

  useEffect(() => {
    const saved = localStorage.getItem('mindmap-projects');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProjects(parsed);
        if (parsed.length > 0) {
          const mostRecent = parsed.sort((a: Project, b: Project) => b.updatedAt - a.updatedAt)[0];
          loadProject(mostRecent);
        } else {
          handleNewProject();
        }
      } catch(e) {}
    } else {
      // Legacy migration
      const oldSaved = localStorage.getItem('mindmap-data');
      if (oldSaved) {
        try {
          const data = JSON.parse(oldSaved);
          const legacy: Project = {
            id: uuidv4(),
            name: 'Meu Primeiro Mapa',
            nodes: data.nodes || [],
            edges: data.edges || [],
            collapsedIds: data.collapsedIds || [],
            updatedAt: Date.now()
          };
          setProjects([legacy]);
          loadProject(legacy);
        } catch(e) {}
      } else {
        handleNewProject();
      }
    }
  }, []);

  const loadProject = (p: Project) => {
    setCurrentProjectId(p.id);
    setProjectName(p.name);
    setNodes(p.nodes);
    setEdges(p.edges);
    setCollapsedIds(new Set(p.collapsedIds));
  };

  const handleNewProject = () => {
    setCurrentProjectId(null);
    setProjectName('Novo Mapa Mental');
    setNodes([
      { id: uuidv4(), type: 'custom', position: { x: window.innerWidth / 2 - 200, y: window.innerHeight / 2 - 50 }, data: { label: 'Ideia Central', level: 0 } }
    ]);
    setEdges([]);
    setCollapsedIds(new Set());
  };

  const handleSave = () => {
    const id = currentProjectId || uuidv4();
    const updatedProject: Project = {
      id,
      name: projectName,
      nodes,
      edges,
      collapsedIds: Array.from(collapsedIds),
      updatedAt: Date.now()
    };

    let newProjects = [...projects];
    const existingIndex = newProjects.findIndex(p => p.id === id);
    if (existingIndex >= 0) {
      newProjects[existingIndex] = updatedProject;
    } else {
      newProjects.push(updatedProject);
    }

    setProjects(newProjects);
    setCurrentProjectId(id);
    localStorage.setItem('mindmap-projects', JSON.stringify(newProjects));
    alert('Projeto salvo com sucesso!');
  };

  const handleDeleteProject = (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar este projeto?')) {
      const newProjects = projects.filter(p => p.id !== id);
      setProjects(newProjects);
      localStorage.setItem('mindmap-projects', JSON.stringify(newProjects));
      if (currentProjectId === id) {
        if (newProjects.length > 0) {
          loadProject(newProjects[0]);
        } else {
          handleNewProject();
        }
      }
    }
  };

  const onConnect = useCallback((params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const handleAddNode = () => {
    const newNode: Node = {
      id: uuidv4(),
      type: 'custom',
      position: { x: window.innerWidth / 2, y: window.innerHeight / 2 + 100 },
      data: { label: 'New Node', level: 1 },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const handleClear = () => {
    setNodes([]);
    setEdges([]);
    setCollapsedIds(new Set());
  };

  const handleImportMarkdown = async (file: File) => {
    const text = await file.text();
    const { nodes: newNodes, edges: newEdges } = await parseMarkdownToNodesEdges(text);
    setNodes(newNodes);
    setEdges(newEdges);
    setCollapsedIds(new Set());
  };

  const handleToggleCollapse = useCallback((nodeId: string) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const { nodes: visibleNodes, edges: visibleEdges } = applyVisibility(nodes, edges, collapsedIds);

  const finalNodes = visibleNodes.map(n => ({
    ...n,
    data: {
      ...n.data,
      onToggleCollapse: handleToggleCollapse
    }
  }));

  return (
    <div className="app-container">
      <Sidebar 
        projects={projects}
        currentProjectId={currentProjectId}
        onLoadProject={loadProject}
        onNewProject={handleNewProject}
        onDeleteProject={handleDeleteProject}
      />
      <div className="canvas-container">
        <ReactFlow
          nodes={finalNodes}
          edges={visibleEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#334155" gap={16} />
          <Controls />
          <MiniMap nodeColor="#3b82f6" maskColor="rgba(15, 23, 42, 0.7)" />
        </ReactFlow>
        
        <Toolbar 
          projectName={projectName}
          onChangeProjectName={setProjectName}
          onAddNode={handleAddNode}
          onClear={handleClear}
          onImportMarkdown={handleImportMarkdown}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <MindMap />
    </ReactFlowProvider>
  );
}
