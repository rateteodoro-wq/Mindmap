import type { Node, Edge } from 'reactflow';
import { marked } from 'marked';
import { v4 as uuidv4 } from 'uuid';
import { getLayoutedElements } from './autoLayout';

interface TreeNode {
  id: string;
  label: string;
  level: number;
  children: TreeNode[];
}

export const parseMarkdownToNodesEdges = async (text: string): Promise<{ nodes: Node[], edges: Edge[] }> => {
  const tokens = marked.lexer(text);
  
  const rootId = uuidv4();
  const root: TreeNode = { id: rootId, label: 'Mind Map Root', level: 0, children: [] };
  
  let currentPath: TreeNode[] = [root]; // Stack to keep track of hierarchy

  tokens.forEach(token => {
    if (token.type === 'heading') {
      const level = token.depth;
      const newNode: TreeNode = { id: uuidv4(), label: token.text, level, children: [] };
      
      // If root is generic "Root" and we find first H1, replace root label
      if (root.label === 'Mind Map Root' && root.children.length === 0 && level === 1) {
        root.label = token.text;
        return;
      }

      // Find parent by going up the stack until we find a node with level < current level
      // Note: root is level 0, so it will always be found.
      while (currentPath.length > 1 && currentPath[currentPath.length - 1].level >= level) {
        currentPath.pop();
      }
      
      const parent = currentPath[currentPath.length - 1];
      parent.children.push(newNode);
      currentPath.push(newNode);
    } else if (token.type === 'list') {
      // For lists, we assume they belong to the current heading (last item in path)
      const parent = currentPath[currentPath.length - 1];
      parseListToken(token, parent, parent.level + 1);
    }
  });

  // Convert tree to nodes and edges
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const traverse = (treeNode: TreeNode) => {
    nodes.push({
      id: treeNode.id,
      type: 'custom',
      position: { x: 0, y: 0 }, // Will be set by layout
      data: { label: treeNode.label, level: treeNode.level },
    });

    treeNode.children.forEach(child => {
      edges.push({
        id: `e-${treeNode.id}-${child.id}`,
        source: treeNode.id,
        target: child.id,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#94a3b8', strokeWidth: 2 }
      });
      traverse(child);
    });
  };

  traverse(root);

  return getLayoutedElements(nodes, edges);
};

const parseListToken = (listToken: any, parentNode: TreeNode, currentLevel: number) => {
  listToken.items.forEach((item: any) => {
    // extract first line text (ignore nested list raw text)
    const label = item.text.split('\n')[0];
    const newNode: TreeNode = { id: uuidv4(), label, level: currentLevel, children: [] };
    parentNode.children.push(newNode);
    
    // Check if item contains a nested list
    if (item.tokens) {
      item.tokens.forEach((t: any) => {
        if (t.type === 'list') {
          parseListToken(t, newNode, currentLevel + 1);
        }
      });
    }
  });
};
