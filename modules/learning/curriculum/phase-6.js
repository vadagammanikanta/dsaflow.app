// Auto-split Phase 6 curriculum module
export const phase6Curriculum = [
  {
    "id": "dijkstra-algo",
    "title": "Dijkstra's Algorithm",
    "category": "Advanced Graphs",
    "phase": 6,
    "difficulty": "Advanced",
    "icon": "🗺️",
    "iconColor": "cyan",
    "summary": "Find the shortest path from a single source node to all other nodes in a graph with non-negative weights.",
    "readTime": "8 mins",
    "details": "\n      <h2>Dijkstra's Algorithm</h2>\n      <p>Dijkstra's is a greedy algorithm that uses a Min-Heap (Priority Queue) to consistently explore the closest unvisited node. It works strictly on graphs with <strong>non-negative edge weights</strong>.</p>\n\n      <h3>How it Works</h3>\n      <ol>\n        <li>Initialize a <code>dist</code> array with infinity, set <code>dist[source] = 0</code>.</li>\n        <li>Push <code>(0, source)</code> into a Min-Heap.</li>\n        <li>Extract the node with the minimum distance.</li>\n        <li>For each neighbor, if <code>curr_dist + edge_weight < dist[neighbor]</code>, update the distance and push it to the heap.</li>\n      </ol>\n\n      <table class=\"complexity-table\">\n        <thead><tr><th>Time Complexity</th><th>Space Complexity</th></tr></thead>\n        <tbody>\n          <tr><td><span class=\"complexity-badge complexity-green\">O((V + E) log V)</span></td><td><span class=\"complexity-badge complexity-yellow\">O(V)</span></td></tr>\n        </tbody>\n      </table>\n    ",
    "code": {
      "javascript": "function dijkstra(graph, V, src) {\n  const dist = new Array(V).fill(Infinity);\n  dist[src] = 0;\n  \n  // Using array as a naive priority queue for illustration\n  // In production, use a proper MinHeap class\n  const pq = [[0, src]]; // [distance, node]\n\n  while (pq.length > 0) {\n    pq.sort((a, b) => a[0] - b[0]); // Extract Min\n    const [d, u] = pq.shift();\n\n    if (d > dist[u]) continue; // Optimization\n\n    for (const [v, weight] of (graph[u] || [])) {\n      if (dist[u] + weight < dist[v]) {\n        dist[v] = dist[u] + weight;\n        pq.push([dist[v], v]);\n      }\n    }\n  }\n  return dist;\n}",
      "cpp": "vector<int> dijkstra(int V, vector<vector<pair<int, int>>>& adj, int src) {\n    vector<int> dist(V, INT_MAX);\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    \n    dist[src] = 0;\n    pq.push({0, src});\n    \n    while(!pq.empty()) {\n        int d = pq.top().first;\n        int u = pq.top().second;\n        pq.pop();\n        \n        if (d > dist[u]) continue;\n        \n        for(auto& edge : adj[u]) {\n            int v = edge.first;\n            int weight = edge.second;\n            \n            if (dist[u] + weight < dist[v]) {\n                dist[v] = dist[u] + weight;\n                pq.push({dist[v], v});\n            }\n        }\n    }\n    return dist;\n}",
      "java": "public int[] dijkstra(int V, List<List<int[]>> adj, int src) {\n    int[] dist = new int[V];\n    Arrays.fill(dist, Integer.MAX_VALUE);\n    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    \n    dist[src] = 0;\n    pq.offer(new int[]{0, src});\n    \n    while (!pq.isEmpty()) {\n        int[] curr = pq.poll();\n        int d = curr[0];\n        int u = curr[1];\n        \n        if (d > dist[u]) continue;\n        \n        for (int[] edge : adj.get(u)) {\n            int v = edge[0];\n            int weight = edge[1];\n            if (dist[u] + weight < dist[v]) {\n                dist[v] = dist[u] + weight;\n                pq.offer(new int[]{dist[v], v});\n            }\n        }\n    }\n    return dist;\n}",
      "python": "import heapq\n\ndef dijkstra(V, adj, src):\n    dist = [float('inf')] * V\n    dist[src] = 0\n    pq = [(0, src)]\n    \n    while pq:\n        d, u = heapq.heappop(pq)\n        \n        if d > dist[u]:\n            continue\n            \n        for v, weight in adj[u]:\n            if dist[u] + weight < dist[v]:\n                dist[v] = dist[u] + weight\n                heapq.heappush(pq, (dist[v], v))\n                \n    return dist"
    }
  },
  {
    "id": "bellman-ford",
    "title": "Bellman-Ford Algorithm",
    "category": "Advanced Graphs",
    "phase": 6,
    "difficulty": "Advanced",
    "icon": "📉",
    "iconColor": "rose",
    "summary": "Find shortest paths with negative weights and detect negative weight cycles.",
    "readTime": "7 mins",
    "details": "\n      <h2>Bellman-Ford Algorithm</h2>\n      <p>While Dijkstra's is fast, it breaks on graphs containing negative edge weights. Bellman-Ford resolves this via Dynamic Programming. It relaxes all edges <code>V - 1</code> times.</p>\n\n      <h3>Detecting Negative Cycles</h3>\n      <p>If there is a negative weight cycle, you could infinitely reduce the distance. To detect this, Bellman-Ford relaxes all edges one final time (the V-th time). If any distance updates during this pass, a negative cycle exists!</p>\n\n      <table class=\"complexity-table\">\n        <thead><tr><th>Time Complexity</th><th>Space Complexity</th></tr></thead>\n        <tbody>\n          <tr><td><span class=\"complexity-badge complexity-red\">O(V × E)</span></td><td><span class=\"complexity-badge complexity-yellow\">O(V)</span></td></tr>\n        </tbody>\n      </table>\n    ",
    "code": {
      "javascript": "// edges = [[u, v, weight], ...]\nfunction bellmanFord(V, edges, src) {\n  const dist = new Array(V).fill(1e8);\n  dist[src] = 0;\n\n  // Relax all edges V-1 times\n  for (let i = 0; i < V - 1; i++) {\n    for (const [u, v, w] of edges) {\n      if (dist[u] !== 1e8 && dist[u] + w < dist[v]) {\n        dist[v] = dist[u] + w;\n      }\n    }\n  }\n\n  // Final check for negative cycles\n  for (const [u, v, w] of edges) {\n    if (dist[u] !== 1e8 && dist[u] + w < dist[v]) {\n      return [-1]; // Negative cycle detected\n    }\n  }\n  return dist;\n}",
      "cpp": "vector<int> bellmanFord(int V, vector<vector<int>>& edges, int src) {\n    vector<int> dist(V, 1e8);\n    dist[src] = 0;\n    \n    for (int i = 0; i < V - 1; i++) {\n        for (auto& edge : edges) {\n            int u = edge[0];\n            int v = edge[1];\n            int w = edge[2];\n            if (dist[u] != 1e8 && dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n            }\n        }\n    }\n    \n    for (auto& edge : edges) {\n        int u = edge[0], v = edge[1], w = edge[2];\n        if (dist[u] != 1e8 && dist[u] + w < dist[v]) {\n            return {-1}; // Cycle detected\n        }\n    }\n    return dist;\n}",
      "java": "public int[] bellmanFord(int V, int[][] edges, int src) {\n    int[] dist = new int[V];\n    Arrays.fill(dist, (int)1e8);\n    dist[src] = 0;\n    \n    for (int i = 0; i < V - 1; i++) {\n        for (int[] edge : edges) {\n            int u = edge[0], v = edge[1], w = edge[2];\n            if (dist[u] != 1e8 && dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n            }\n        }\n    }\n    \n    for (int[] edge : edges) {\n        int u = edge[0], v = edge[1], w = edge[2];\n        if (dist[u] != 1e8 && dist[u] + w < dist[v]) {\n            return new int[]{-1};\n        }\n    }\n    return dist;\n}",
      "python": "def bellman_ford(V, edges, src):\n    dist = [int(1e8)] * V\n    dist[src] = 0\n    \n    for _ in range(V - 1):\n        for u, v, w in edges:\n            if dist[u] != int(1e8) and dist[u] + w < dist[v]:\n                dist[v] = dist[u] + w\n                \n    # Detect negative cycle\n    for u, v, w in edges:\n        if dist[u] != int(1e8) and dist[u] + w < dist[v]:\n            return [-1]\n            \n    return dist"
    }
  },
  {
    "id": "floyd-warshall",
    "title": "Floyd-Warshall Algorithm",
    "category": "Advanced Graphs",
    "phase": 6,
    "difficulty": "Advanced",
    "icon": "🗺️",
    "iconColor": "rose",
    "summary": "Find the shortest paths between ALL pairs of vertices using a matrix DP approach.",
    "readTime": "6 mins",
    "details": "\n      <h2>Floyd-Warshall Algorithm</h2>\n      <p>Instead of single-source, Floyd-Warshall finds the shortest path between <strong>every possible pair of nodes</strong>. It operates using an adjacency matrix and relies heavily on Dynamic Programming.</p>\n\n      <h3>Core Idea</h3>\n      <p>Can we shorten the path from <code>i</code> to <code>j</code> by routing it through an intermediate node <code>k</code>? We test this for every combination of i, j, and k.</p>\n\n      <table class=\"complexity-table\">\n        <thead><tr><th>Time Complexity</th><th>Space Complexity</th></tr></thead>\n        <tbody>\n          <tr><td><span class=\"complexity-badge complexity-red\">O(V³)</span></td><td><span class=\"complexity-badge complexity-red\">O(V²)</span></td></tr>\n        </tbody>\n      </table>\n    ",
    "code": {
      "javascript": "function floydWarshall(matrix, V) {\n  // matrix[i][j] contains initial weights, Infinity for no edge\n  for (let k = 0; k < V; k++) {\n    for (let i = 0; i < V; i++) {\n      for (let j = 0; j < V; j++) {\n        if (matrix[i][k] !== Infinity && matrix[k][j] !== Infinity) {\n          matrix[i][j] = Math.min(matrix[i][j], matrix[i][k] + matrix[k][j]);\n        }\n      }\n    }\n  }\n}",
      "cpp": "void floydWarshall(vector<vector<int>>& matrix) {\n    int n = matrix.size();\n    for (int k = 0; k < n; k++) {\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                if (matrix[i][k] != 1e9 && matrix[k][j] != 1e9) {\n                    matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j]);\n                }\n            }\n        }\n    }\n}",
      "java": "public void floydWarshall(int[][] matrix) {\n    int n = matrix.length;\n    for (int k = 0; k < n; k++) {\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                if (matrix[i][k] != (int)1e9 && matrix[k][j] != (int)1e9) {\n                    matrix[i][j] = Math.min(matrix[i][j], matrix[i][k] + matrix[k][j]);\n                }\n            }\n        }\n    }\n}",
      "python": "def floyd_warshall(matrix):\n    n = len(matrix)\n    for k in range(n):\n        for i in range(n):\n            for j in range(n):\n                if matrix[i][k] != float('inf') and matrix[k][j] != float('inf'):\n                    matrix[i][j] = min(matrix[i][j], matrix[i][k] + matrix[k][j])"
    }
  },
  {
    "id": "kruskal-mst",
    "title": "Kruskal's Algorithm (MST)",
    "category": "Advanced Graphs",
    "phase": 6,
    "difficulty": "Advanced",
    "icon": "🌲",
    "iconColor": "emerald",
    "summary": "Generate a Minimum Spanning Tree by sorting edges and leveraging the Disjoint Set (Union-Find).",
    "readTime": "7 mins",
    "details": "\n      <h2>Kruskal's Algorithm</h2>\n      <p>A Minimum Spanning Tree (MST) connects all nodes in an undirected, weighted graph with the minimum total edge weight, without forming any cycles.</p>\n\n      <h3>The Greedy Approach</h3>\n      <ol>\n        <li>Sort all edges by weight in ascending order.</li>\n        <li>Iterate through the edges. Check if adding the edge forms a cycle using a <strong>Disjoint Set (Union-Find)</strong>.</li>\n        <li>If no cycle is formed (they belong to different subsets), include the edge in the MST and <code>Union</code> them.</li>\n      </ol>\n      <p>Time Complexity is dominated by the sorting step: <strong>O(E log E)</strong>.</p>\n    ",
    "code": {
      "javascript": "// Relies on the UnionFind class from Phase 5\nfunction kruskalMST(V, edges) {\n  // Sort edges by weight\n  edges.sort((a, b) => a[2] - b[2]); \n  const uf = new UnionFind(V);\n  let mstWeight = 0;\n\n  for (const [u, v, weight] of edges) {\n    if (uf.union(u, v)) {\n      mstWeight += weight;\n    }\n  }\n  return mstWeight;\n}",
      "cpp": "// Assumes DisjointSet class exists\nint kruskalMST(int V, vector<vector<int>>& edges) {\n    sort(edges.begin(), edges.end(), [](const vector<int>& a, const vector<int>& b) {\n        return a[2] < b[2];\n    });\n    \n    DisjointSet ds(V);\n    int mstWeight = 0;\n    \n    for (auto& edge : edges) {\n        if (ds.unite(edge[0], edge[1])) {\n            mstWeight += edge[2];\n        }\n    }\n    return mstWeight;\n}",
      "java": "// Assumes UnionFind class exists\npublic int kruskalMST(int V, int[][] edges) {\n    Arrays.sort(edges, (a, b) -> a[2] - b[2]);\n    UnionFind uf = new UnionFind(V);\n    int mstWeight = 0;\n    \n    for (int[] edge : edges) {\n        if (uf.union(edge[0], edge[1])) {\n            mstWeight += edge[2];\n        }\n    }\n    return mstWeight;\n}",
      "python": "# Assumes UnionFind class exists\ndef kruskal_mst(V, edges):\n    edges.sort(key=lambda x: x[2])\n    uf = UnionFind(V)\n    mst_weight = 0\n    \n    for u, v, weight in edges:\n        if uf.union(u, v):\n            mst_weight += weight\n            \n    return mst_weight"
    }
  },
  {
    "id": "prim-mst",
    "title": "Prim's Algorithm (MST)",
    "category": "Advanced Graphs",
    "phase": 6,
    "difficulty": "Advanced",
    "icon": "🌲",
    "iconColor": "emerald",
    "summary": "Generate a Minimum Spanning Tree using a Node-based Greedy approach with a Min-Heap.",
    "readTime": "7 mins",
    "details": "\n      <h2>Prim's Algorithm</h2>\n      <p>While Kruskal's sorts edges, Prim's builds the MST node-by-node starting from a single arbitrary root, much like Dijkstra's.</p>\n\n      <h3>How it Works</h3>\n      <ol>\n        <li>Keep a <code>visited</code> array and a Min-Heap that stores <code>(weight, node)</code>.</li>\n        <li>Start at node 0. Push <code>(0, 0)</code> into the heap.</li>\n        <li>Pop the minimum weight node. If it's visited, ignore it.</li>\n        <li>Mark as visited, add the weight to the MST total, and push all its unvisited neighbors to the heap.</li>\n      </ol>\n      <p>Time Complexity: <strong>O(E log V)</strong>.</p>\n    ",
    "code": {
      "javascript": "function primMST(V, adj) {\n  const pq = [[0, 0]]; // [weight, node]\n  const visited = new Array(V).fill(false);\n  let sum = 0;\n\n  while (pq.length > 0) {\n    pq.sort((a, b) => a[0] - b[0]);\n    const [wt, node] = pq.shift();\n\n    if (visited[node]) continue;\n    visited[node] = true;\n    sum += wt;\n\n    for (const [adjNode, edgeWt] of (adj[node] || [])) {\n      if (!visited[adjNode]) {\n        pq.push([edgeWt, adjNode]);\n      }\n    }\n  }\n  return sum;\n}",
      "cpp": "int primMST(int V, vector<vector<pair<int, int>>>& adj) {\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    vector<bool> visited(V, false);\n    int sum = 0;\n    \n    pq.push({0, 0});\n    \n    while (!pq.empty()) {\n        int wt = pq.top().first;\n        int node = pq.top().second;\n        pq.pop();\n        \n        if (visited[node]) continue;\n        visited[node] = true;\n        sum += wt;\n        \n        for (auto& neighbor : adj[node]) {\n            int adjNode = neighbor.first;\n            int edgeWt = neighbor.second;\n            if (!visited[adjNode]) {\n                pq.push({edgeWt, adjNode});\n            }\n        }\n    }\n    return sum;\n}",
      "java": "public int primMST(int V, List<List<int[]>> adj) {\n    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);\n    boolean[] visited = new boolean[V];\n    int sum = 0;\n    \n    pq.offer(new int[]{0, 0}); // weight, node\n    \n    while (!pq.isEmpty()) {\n        int[] curr = pq.poll();\n        int wt = curr[0];\n        int node = curr[1];\n        \n        if (visited[node]) continue;\n        visited[node] = true;\n        sum += wt;\n        \n        for (int[] neighbor : adj.get(node)) {\n            int adjNode = neighbor[0];\n            int edgeWt = neighbor[1];\n            if (!visited[adjNode]) {\n                pq.offer(new int[]{edgeWt, adjNode});\n            }\n        }\n    }\n    return sum;\n}",
      "python": "import heapq\n\ndef prim_mst(V, adj):\n    pq = [(0, 0)] # weight, node\n    visited = [False] * V\n    mst_sum = 0\n    \n    while pq:\n        wt, node = heapq.heappop(pq)\n        \n        if visited[node]: continue\n        visited[node] = True\n        mst_sum += wt\n        \n        for adjNode, edgeWt in adj[node]:\n            if not visited[adjNode]:\n                heapq.heappush(pq, (edgeWt, adjNode))\n                \n    return mst_sum"
    }
  },
  {
    "id": "quiz-phase6",
    "type": "quiz",
    "phase": 6,
    "difficulty": "Intermediate",
    "title": "Phase 6 Quiz — Advanced Graphs & MST",
    "category": "Assessment",
    "icon": "🧪",
    "iconColor": "rose",
    "questions": [
      {
        "question": "Why does Dijkstra's Algorithm fail on graphs with negative edge weights?",
        "options": [
          "Min-Heaps cannot store negative numbers.",
          "It marks nodes as permanently visited the first time they are popped, ignoring paths that might become shorter later via negative edges.",
          "It causes an infinite loop automatically.",
          "It does not fail, it just takes longer."
        ],
        "answer": 1,
        "explanation": "Dijkstra is greedy. Once it extracts a node, it assumes it has definitively found the shortest path to that node. Negative edges destroy this assumption."
      },
      {
        "question": "What is the primary visual difference between Prim's and Kruskal's algorithms during execution?",
        "options": [
          "Prim's builds multiple separate trees that merge; Kruskal's grows a single tree outward from the root.",
          "Kruskal's builds multiple separate trees (a forest) that eventually merge; Prim's grows a single connected tree outward from a root.",
          "Prim's relies on a Disjoint Set; Kruskal's relies on a Min-Heap.",
          "There is no visual difference."
        ],
        "answer": 1,
        "explanation": "Kruskal's iterates over sorted edges globally, connecting disconnected components. Prim's expands like a puddle of water from one central node, always adding to a single contiguous tree."
      },
      {
        "question": "Bellman-Ford detects negative weight cycles by doing what?",
        "options": [
          "Using a DFS back-edge check.",
          "Counting the number of total edges.",
          "Running the V-1 edge relaxation loop one extra time (the V-th time) to see if distances still update.",
          "Using a Disjoint Set."
        ],
        "answer": 2,
        "explanation": "In a graph of V nodes, a simple shortest path has at most V-1 edges. If we can still find a shorter path on the V-th iteration, it mathematically proves a negative cycle exists."
      },
      {
        "question": "Floyd-Warshall is best used for which scenario?",
        "options": [
          "Finding the single shortest path on a massive, sparse graph.",
          "Finding the Minimum Spanning Tree of a network.",
          "Finding the shortest path between all pairs of nodes in a dense matrix.",
          "Topological sorting."
        ],
        "answer": 2,
        "explanation": "Floyd-Warshall solves the All-Pairs Shortest Path problem. It computes O(V³) operations, making it suitable for dense graphs modeled with an Adjacency Matrix."
      },
      {
        "question": "In Kruskal's Algorithm, what data structure guarantees we don't accidentally create a cycle?",
        "options": [
          "Stack",
          "Adjacency Matrix",
          "Disjoint Set (Union-Find)",
          "Binary Indexed Tree"
        ],
        "answer": 2,
        "explanation": "Before adding an edge (u, v) to the MST, we check if `find(u) == find(v)`. If they belong to the same subset, connecting them would create a cycle. Disjoint Sets do this in near O(1) time."
      }
    ]
  }
];
