import type { Node, Edge } from 'reactflow';
import dagre from 'dagre';

export const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
  const isComplex = nodes.length > 15;

  if (isComplex) {
    return getRadialLayout(nodes, edges);
  } else {
    return getHorizontalLayout(nodes, edges);
  }
};

const getHorizontalLayout = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const nodeWidth = 180;
  const nodeHeight = 80;
  
  dagreGraph.setGraph({ rankdir: 'LR', ranksep: 120, nodesep: 60 }); // Left to Right

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

const getRadialLayout = (nodes: Node[], edges: Edge[]) => {
  const childrenMap = new Map<string, string[]>();
  edges.forEach(e => {
    if (!childrenMap.has(e.source)) childrenMap.set(e.source, []);
    childrenMap.get(e.source)!.push(e.target);
  });

  const rootNode = nodes.find(n => (n.data?.level || 0) === 0) || nodes[0];
  if (!rootNode) return { nodes, edges };

  const layoutedNodes: Node[] = [];
  const centerX = window.innerWidth / 2 - 90;
  const centerY = window.innerHeight / 2 - 40;

  const traverse = (nodeId: string, level: number, startAngle: number, endAngle: number) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    if (level === 0) {
      layoutedNodes.push({ ...node, position: { x: centerX, y: centerY } });
    } else {
      const radius = level * 280; // Distance between levels
      const angle = (startAngle + endAngle) / 2;
      layoutedNodes.push({
        ...node,
        position: {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
        }
      });
    }

    const children = childrenMap.get(nodeId) || [];
    if (children.length > 0) {
      const angleRange = endAngle - startAngle;
      const anglePerChild = angleRange / children.length;
      children.forEach((childId, index) => {
        traverse(childId, level + 1, startAngle + index * anglePerChild, startAngle + (index + 1) * anglePerChild);
      });
    }
  };

  // Start traversing with the full circle (0 to 2*PI)
  traverse(rootNode.id, 0, 0, 2 * Math.PI);

  return { nodes: layoutedNodes, edges };
};
