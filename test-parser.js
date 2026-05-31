import { marked } from 'marked';

const text = `
# Sistema P.E.R.I.O. de Aprendizagem

## Mudança de Paradigma

### Abordagem Tradicional
- Técnicas isoladas
- Ciclo linear
- Repetição exaustiva

### Abordagem Sistêmica
- Processos coordenados
- Qualidade no processamento inicial

---

## P – Priming
- Ativação Prévia
- Ativar esquemas mentais
- Evita sobrecarga cognitiva
- Baixo esforço e rapidez

---

## E – Encoding
- Codificação Ativa

### Processamento Profundo
- Chunking
- Analogias intuitivas
- Conexão explícita

- Esforço e desconforto cognitivo
`;

const tokens = marked.lexer(text);
// mock uuid
let idCounter = 1;
const uuidv4 = () => String(idCounter++);

const root = { id: uuidv4(), label: 'Mind Map Root', level: 0, children: [] };
let currentPath = [root];
const nodes = [];
const edges = [];

try {
  tokens.forEach(token => {
    if (token.type === 'heading') {
      const level = token.depth;
      const newNode = { id: uuidv4(), label: token.text, level, children: [] };
      if (root.label === 'Mind Map Root' && root.children.length === 0 && level === 1) {
        root.label = token.text;
        return;
      }
      while (currentPath.length > 1 && currentPath[currentPath.length - 1].level >= level) {
        currentPath.pop();
      }
      const parent = currentPath[currentPath.length - 1];
      parent.children.push(newNode);
      currentPath.push(newNode);
    } else if (token.type === 'list') {
      const parent = currentPath[currentPath.length - 1];
      parseListToken(token, parent, parent.level + 1);
    }
  });

  function parseListToken(listToken, parentNode, currentLevel) {
    listToken.items.forEach((item) => {
      const label = item.text.split('\n')[0];
      const newNode = { id: uuidv4(), label, level: currentLevel, children: [] };
      parentNode.children.push(newNode);
      if (item.tokens) {
        item.tokens.forEach((t) => {
          if (t.type === 'list') {
            parseListToken(t, newNode, currentLevel + 1);
          }
        });
      }
    });
  }

  const traverse = (treeNode) => {
    nodes.push({ id: treeNode.id, data: { label: treeNode.label } });
    treeNode.children.forEach(child => {
      edges.push({ source: treeNode.id, target: child.id });
      traverse(child);
    });
  };
  traverse(root);
  console.log("SUCCESS. Nodes:", nodes.length, "Edges:", edges.length);
} catch (e) {
  console.error("ERROR:", e);
}
