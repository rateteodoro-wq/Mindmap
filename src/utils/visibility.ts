import type { Node, Edge } from 'reactflow';

export const applyVisibility = (nodes: Node[], edges: Edge[], collapsedIds: Set<string>) => {
  // Create a map of parent -> children
  const childrenMap = new Map<string, string[]>();
  edges.forEach(e => {
    if (!childrenMap.has(e.source)) childrenMap.set(e.source, []);
    childrenMap.get(e.source)!.push(e.target);
  });

  // Find root nodes (nodes with no incoming edges)
  const incomingEdgesCount = new Map<string, number>();
  nodes.forEach(n => incomingEdgesCount.set(n.id, 0));
  edges.forEach(e => {
    incomingEdgesCount.set(e.target, (incomingEdgesCount.get(e.target) || 0) + 1);
  });

  const roots = nodes.filter(n => incomingEdgesCount.get(n.id) === 0);
  
  const visibleNodeIds = new Set<string>();

  const traverse = (nodeId: string) => {
    visibleNodeIds.add(nodeId);
    if (!collapsedIds.has(nodeId)) {
      const children = childrenMap.get(nodeId) || [];
      children.forEach(childId => traverse(childId));
    }
  };

  // Traverse all roots
  roots.forEach(root => traverse(root.id));

  // If a node is completely disconnected (no incoming, no outgoing), just show it
  nodes.forEach(n => {
    if (incomingEdgesCount.get(n.id) === 0 && !childrenMap.has(n.id)) {
      visibleNodeIds.add(n.id);
    }
  });

  const finalNodes = nodes.map(n => ({
    ...n,
    hidden: !visibleNodeIds.has(n.id),
    data: {
      ...n.data,
      hasChildren: (childrenMap.get(n.id) || []).length > 0,
      isCollapsed: collapsedIds.has(n.id),
    }
  }));

  const finalEdges = edges.map(e => ({
    ...e,
    hidden: !visibleNodeIds.has(e.source) || !visibleNodeIds.has(e.target)
  }));

  return { nodes: finalNodes, edges: finalEdges };
};
