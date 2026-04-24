const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = "tanmaybansal_02012005";
const EMAIL_ID = "tb0085@srmist.edu.in"; 
const COLLEGE_ROLL_NUMBER = "RA2311043010022";     

const EDGE_REGEX = /^[A-Z]->[A-Z]$/;

function validateEntry(raw) {
  const entry = raw.trim();
  if (!entry) return { valid: false, entry };
  if (!EDGE_REGEX.test(entry)) return { valid: false, entry };
  const [parent, child] = [entry[0], entry[3]];
  if (parent === child) return { valid: false, entry };
  return { valid: true, entry, parent, child };
}

function buildGraph(validEdges) {

  const children = {};
  const parentCount = {};
  const allNodes = new Set();

  for (const { parent, child } of validEdges) {
    if (!children[parent]) children[parent] = [];
    if (!children[child]) children[child] = [];
    if (parentCount[parent] === undefined) parentCount[parent] = 0;
    if (parentCount[child] === undefined) parentCount[child] = 0;

    children[parent].push(child);
    parentCount[child] = (parentCount[child] || 0) + 1;
    allNodes.add(parent);
    allNodes.add(child);
  }

  return { children, parentCount, allNodes };
}

function findConnectedGroups(allNodes, children) {
  const visited = new Set();
  const groups = [];

  const undirected = {};
  for (const node of allNodes) undirected[node] = new Set();
  for (const [node, kids] of Object.entries(children)) {
    for (const kid of kids) {
      undirected[node].add(kid);
      undirected[kid].add(node);
    }
  }

  for (const node of allNodes) {
    if (visited.has(node)) continue;
    const group = [];
    const queue = [node];
    while (queue.length) {
      const cur = queue.shift();
      if (visited.has(cur)) continue;
      visited.add(cur);
      group.push(cur);
      for (const nb of (undirected[cur] || [])) {
        if (!visited.has(nb)) queue.push(nb);
      }
    }
    groups.push(group);
  }

  return groups;
}

function hasCycle(nodes, children) {

  const nodeSet = new Set(nodes);
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = {};
  for (const n of nodes) color[n] = WHITE;

  function dfs(u) {
    color[u] = GRAY;
    for (const v of (children[u] || [])) {
      if (!nodeSet.has(v)) continue;
      if (color[v] === GRAY) return true;
      if (color[v] === WHITE && dfs(v)) return true;
    }
    color[u] = BLACK;
    return false;
  }

  for (const n of nodes) {
    if (color[n] === WHITE && dfs(n)) return true;
  }
  return false;
}

function buildTree(root, children, nodeSet) {
  
  function recurse(node, visited = new Set()) {
    if (visited.has(node)) return {}; 
    visited.add(node);
    const obj = {};
    for (const child of (children[node] || [])) {
      if (nodeSet.has(child)) {
        obj[child] = recurse(child, new Set(visited));
      }
    }
    return obj;
  }
  const tree = {};
  tree[root] = recurse(root);
  return tree;
}

function calcDepth(root, children, nodeSet) {
  function dfs(node, visited = new Set()) {
    if (visited.has(node)) return 0;
    visited.add(node);
    let max = 0;
    for (const child of (children[node] || [])) {
      if (nodeSet.has(child)) {
        max = Math.max(max, dfs(child, new Set(visited)));
      }
    }
    return max + 1;
  }
  return dfs(root);
}

app.post("/bfhl", (req, res) => {
  const { data = [] } = req.body;

  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const validEdges = [];

  const childParentMap = {};

  for (const raw of data) {
    const { valid, entry, parent, child } = validateEntry(raw);

    if (!valid) {
      invalidEntries.push(entry);
      continue;
    }

    const edgeKey = `${parent}->${child}`;

    if (seenEdges.has(edgeKey)) {
      if (!duplicateEdges.includes(edgeKey)) duplicateEdges.push(edgeKey);
      continue;
    }
    seenEdges.add(edgeKey);

    if (childParentMap[child] !== undefined && childParentMap[child] !== parent) {
      continue;
    }

    childParentMap[child] = parent;
    validEdges.push({ parent, child });
  }

  const { children, parentCount, allNodes } = buildGraph(validEdges);

  const groups = findConnectedGroups(allNodes, children);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;

  for (const group of groups) {
    const nodeSet = new Set(group);

    const roots = group.filter(n => !validEdges.some(e => e.child === n && nodeSet.has(e.parent)));

    const cycle = hasCycle(group, children);

    let root;
    if (roots.length > 0) {
      root = roots.sort()[0];
    } else {
      root = [...group].sort()[0];
    }

    if (cycle) {
      totalCycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      totalTrees++;
      const tree = buildTree(root, children, nodeSet);
      const depth = calcDepth(root, children, nodeSet);
      hierarchies.push({ root, tree, depth });
    }
  }

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  let largestTreeRoot = "";
  if (nonCyclic.length > 0) {
    const maxDepth = Math.max(...nonCyclic.map(h => h.depth));
    const candidates = nonCyclic.filter(h => h.depth === maxDepth).map(h => h.root).sort();
    largestTreeRoot = candidates[0];
  }

  return res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot,
    },
  });
});

app.get("/", (_, res) => res.send("BFHL API is live. POST to /bfhl"));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
