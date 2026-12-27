// Auto-split Phase 5 curriculum module
export const phase5Curriculum = [
  {
    "id": "disjoint-set",
    "title": "Disjoint Set (Union-Find)",
    "category": "Advanced Data Structures",
    "phase": 5,
    "difficulty": "Advanced",
    "icon": "🔗",
    "iconColor": "cyan",
    "summary": "Manage merged sets with near O(1) operations using Path Compression and Union by Rank.",
    "readTime": "8 mins",
    "details": "\n      <h2>Disjoint Set (Union-Find)</h2>\n      <p>A Disjoint Set tracks a set of elements partitioned into a number of disjoint (non-overlapping) subsets. It is the absolute best data structure for dynamic connectivity problems, such as finding connected components in a network or detecting cycles in undirected graphs.</p>\n\n      <h3>Two Core Operations</h3>\n      <ul>\n        <li><strong>Find:</strong> Determine which subset an element belongs to.</li>\n        <li><strong>Union:</strong> Join two subsets into a single subset.</li>\n      </ul>\n\n      <h3>The Two Optimizations</h3>\n      <table class=\"complexity-table\">\n        <thead><tr><th>Optimization</th><th>How it works</th><th>Impact</th></tr></thead>\n        <tbody>\n          <tr><td><strong>Path Compression</strong></td><td>During <code>Find</code>, make every visited node point directly to the root.</td><td>Flattens the tree.</td></tr>\n          <tr><td><strong>Union by Rank/Size</strong></td><td>During <code>Union</code>, attach the smaller tree under the root of the larger tree.</td><td>Prevents the tree from becoming a linked list.</td></tr>\n        </tbody>\n      </table>\n\n      <h3>🎯 Time Complexity</h3>\n      <p>With both optimizations, operations take <strong>O(α(N))</strong> time, where α is the Inverse Ackermann function. For all practical values of N in the universe, α(N) ≤ 4, making it <strong>effectively O(1)</strong>.</p>\n    ",
    "code": {
      "javascript": "class UnionFind {\n  constructor(size) {\n    this.parent = Array.from({ length: size }, (_, i) => i);\n    this.rank = new Array(size).fill(1);\n  }\n\n  find(x) {\n    if (this.parent[x] !== x) {\n      // Path compression\n      this.parent[x] = this.find(this.parent[x]); \n    }\n    return this.parent[x];\n  }\n\n  union(x, y) {\n    let rootX = this.find(x);\n    let rootY = this.find(y);\n    if (rootX === rootY) return false; // Already connected\n\n    // Union by rank\n    if (this.rank[rootX] > this.rank[rootY]) {\n      this.parent[rootY] = rootX;\n    } else if (this.rank[rootX] < this.rank[rootY]) {\n      this.parent[rootX] = rootY;\n    } else {\n      this.parent[rootY] = rootX;\n      this.rank[rootX]++;\n    }\n    return true;\n  }\n}",
      "cpp": "class UnionFind {\n    vector<int> parent, rank;\npublic:\n    UnionFind(int n) {\n        parent.resize(n);\n        rank.resize(n, 1);\n        iota(parent.begin(), parent.end(), 0);\n    }\n    \n    int find(int x) {\n        if (parent[x] != x) {\n            parent[x] = find(parent[x]); // Path compression\n        }\n        return parent[x];\n    }\n    \n    bool unite(int x, int y) {\n        int rootX = find(x);\n        int rootY = find(y);\n        if (rootX == rootY) return false;\n        \n        if (rank[rootX] > rank[rootY]) {\n            parent[rootY] = rootX;\n        } else if (rank[rootX] < rank[rootY]) {\n            parent[rootX] = rootY;\n        } else {\n            parent[rootY] = rootX;\n            rank[rootX]++;\n        }\n        return true;\n    }\n};",
      "java": "class UnionFind {\n    private int[] parent;\n    private int[] rank;\n\n    public UnionFind(int size) {\n        parent = new int[size];\n        rank = new int[size];\n        for (int i = 0; i < size; i++) {\n            parent[i] = i;\n            rank[i] = 1;\n        }\n    }\n\n    public int find(int x) {\n        if (parent[x] != x) {\n            parent[x] = find(parent[x]); // Path compression\n        }\n        return parent[x];\n    }\n\n    public boolean union(int x, int y) {\n        int rootX = find(x);\n        int rootY = find(y);\n        if (rootX == rootY) return false;\n\n        if (rank[rootX] > rank[rootY]) {\n            parent[rootY] = rootX;\n        } else if (rank[rootX] < rank[rootY]) {\n            parent[rootX] = rootY;\n        } else {\n            parent[rootY] = rootX;\n            rank[rootX]++;\n        }\n        return true;\n    }\n}",
      "python": "class UnionFind:\n    def __init__(self, size):\n        self.parent = list(range(size))\n        self.rank = [1] * size\n\n    def find(self, x):\n        if self.parent[x] != x:\n            self.parent[x] = self.find(self.parent[x])  # Path compression\n        return self.parent[x]\n\n    def union(self, x, y):\n        root_x = self.find(x)\n        root_y = self.find(y)\n        if root_x == root_y:\n            return False\n\n        # Union by rank\n        if self.rank[root_x] > self.rank[root_y]:\n            self.parent[root_y] = root_x\n        elif self.rank[root_x] < self.rank[root_y]:\n            self.parent[root_x] = root_y\n        else:\n            self.parent[root_y] = root_x\n            self.rank[root_x] += 1\n        return True"
    }
  },
  {
    "id": "segment-tree",
    "title": "Segment Trees",
    "category": "Advanced Data Structures",
    "phase": 5,
    "difficulty": "Advanced",
    "icon": "📏",
    "iconColor": "emerald",
    "summary": "Perform fast O(log N) range queries (sum, min, max) and array updates simultaneously.",
    "readTime": "10 mins",
    "details": "\n      <h2>Segment Trees</h2>\n      <p>When you need to answer range queries (like \"what is the sum from index L to R?\") AND update elements frequently, Prefix Sum arrays fail because updates take O(N). Segment Trees solve this by offering <strong>O(log N) for both updates and queries</strong>.</p>\n\n      <h3>How it Works</h3>\n      <p>A Segment Tree is a binary tree where the root represents the entire array range <code>[0, N-1]</code>. Each child represents half of the parent's range. The leaves represent single elements.</p>\n\n      <table class=\"complexity-table\">\n        <thead><tr><th>Operation</th><th>Time</th><th>Space</th></tr></thead>\n        <tbody>\n          <tr><td>Build Tree</td><td><span class=\"complexity-badge complexity-green\">O(N)</span></td><td><span class=\"complexity-badge complexity-yellow\">O(4N)</span></td></tr>\n          <tr><td>Point Update</td><td><span class=\"complexity-badge complexity-green\">O(log N)</span></td><td>O(1)</td></tr>\n          <tr><td>Range Query</td><td><span class=\"complexity-badge complexity-green\">O(log N)</span></td><td>O(1)</td></tr>\n        </tbody>\n      </table>\n\n      <h3>🎯 Key Interview Insight</h3>\n      <p>Segment Trees are overkill if there are no updates (use Prefix Sums or Sparse Tables). They are ideal for dynamic Range Minimum Queries (RMQ) or Range Sum Queries.</p>\n    ",
    "code": {
      "javascript": "class SegmentTree {\n  constructor(arr) {\n    this.n = arr.length;\n    this.tree = new Array(4 * this.n);\n    this.build(arr, 0, 0, this.n - 1);\n  }\n\n  build(arr, node, start, end) {\n    if (start === end) {\n      this.tree[node] = arr[start];\n    } else {\n      const mid = (start + end) >> 1;\n      this.build(arr, 2 * node + 1, start, mid);\n      this.build(arr, 2 * node + 2, mid + 1, end);\n      this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];\n    }\n  }\n\n  update(index, val, node = 0, start = 0, end = this.n - 1) {\n    if (start === end) {\n      this.tree[node] = val;\n    } else {\n      const mid = (start + end) >> 1;\n      if (index <= mid) this.update(index, val, 2 * node + 1, start, mid);\n      else this.update(index, val, 2 * node + 2, mid + 1, end);\n      this.tree[node] = this.tree[2 * node + 1] + this.tree[2 * node + 2];\n    }\n  }\n\n  query(L, R, node = 0, start = 0, end = this.n - 1) {\n    if (R < start || L > end) return 0; // Completely outside\n    if (L <= start && end <= R) return this.tree[node]; // Completely inside\n    const mid = (start + end) >> 1;\n    const leftSum = this.query(L, R, 2 * node + 1, start, mid);\n    const rightSum = this.query(L, R, 2 * node + 2, mid + 1, end);\n    return leftSum + rightSum;\n  }\n}",
      "cpp": "class SegmentTree {\n    vector<int> tree;\n    int n;\n\n    void build(vector<int>& arr, int node, int start, int end) {\n        if (start == end) {\n            tree[node] = arr[start];\n        } else {\n            int mid = start + (end - start) / 2;\n            build(arr, 2 * node + 1, start, mid);\n            build(arr, 2 * node + 2, mid + 1, end);\n            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n        }\n    }\n\npublic:\n    SegmentTree(vector<int>& arr) {\n        n = arr.size();\n        tree.resize(4 * n);\n        build(arr, 0, 0, n - 1);\n    }\n\n    void update(int node, int start, int end, int idx, int val) {\n        if (start == end) {\n            tree[node] = val;\n        } else {\n            int mid = start + (end - start) / 2;\n            if (start <= idx && idx <= mid) {\n                update(2 * node + 1, start, mid, idx, val);\n            } else {\n                update(2 * node + 2, mid + 1, end, idx, val);\n            }\n            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n        }\n    }\n\n    int query(int node, int start, int end, int l, int r) {\n        if (r < start || end < l) return 0;\n        if (l <= start && end <= r) return tree[node];\n        int mid = start + (end - start) / 2;\n        return query(2 * node + 1, start, mid, l, r) + \n               query(2 * node + 2, mid + 1, end, l, r);\n    }\n};",
      "java": "class SegmentTree {\n    private int[] tree;\n    private int n;\n\n    public SegmentTree(int[] arr) {\n        n = arr.length;\n        tree = new int[4 * n];\n        build(arr, 0, 0, n - 1);\n    }\n\n    private void build(int[] arr, int node, int start, int end) {\n        if (start == end) {\n            tree[node] = arr[start];\n        } else {\n            int mid = start + (end - start) / 2;\n            build(arr, 2 * node + 1, start, mid);\n            build(arr, 2 * node + 2, mid + 1, end);\n            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n        }\n    }\n\n    public void update(int index, int val, int node, int start, int end) {\n        if (start == end) {\n            tree[node] = val;\n        } else {\n            int mid = start + (end - start) / 2;\n            if (index <= mid) update(index, val, 2 * node + 1, start, mid);\n            else update(index, val, 2 * node + 2, mid + 1, end);\n            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n        }\n    }\n\n    public int query(int L, int R, int node, int start, int end) {\n        if (R < start || L > end) return 0;\n        if (L <= start && end <= R) return tree[node];\n        int mid = start + (end - start) / 2;\n        return query(L, R, 2 * node + 1, start, mid) + query(L, R, 2 * node + 2, mid + 1, end);\n    }\n}",
      "python": "class SegmentTree:\n    def __init__(self, arr):\n        self.n = len(arr)\n        self.tree = [0] * (4 * self.n)\n        self.build(arr, 0, 0, self.n - 1)\n\n    def build(self, arr, node, start, end):\n        if start == end:\n            self.tree[node] = arr[start]\n        else:\n            mid = (start + end) // 2\n            self.build(arr, 2 * node + 1, start, mid)\n            self.build(arr, 2 * node + 2, mid + 1, end)\n            self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]\n\n    def update(self, index, val, node=0, start=0, end=None):\n        if end is None: end = self.n - 1\n        if start == end:\n            self.tree[node] = val\n        else:\n            mid = (start + end) // 2\n            if start <= index <= mid:\n                self.update(index, val, 2 * node + 1, start, mid)\n            else:\n                self.update(index, val, 2 * node + 2, mid + 1, end)\n            self.tree[node] = self.tree[2 * node + 1] + self.tree[2 * node + 2]\n\n    def query(self, L, R, node=0, start=0, end=None):\n        if end is None: end = self.n - 1\n        if R < start or L > end:\n            return 0\n        if L <= start and end <= R:\n            return self.tree[node]\n        mid = (start + end) // 2\n        return self.query(L, R, 2 * node + 1, start, mid) +                self.query(L, R, 2 * node + 2, mid + 1, end)"
    }
  },
  {
    "id": "fenwick-tree",
    "title": "Fenwick Tree (BIT)",
    "category": "Advanced Data Structures",
    "phase": 5,
    "difficulty": "Advanced",
    "icon": "🌲",
    "iconColor": "emerald",
    "summary": "Binary Indexed Tree for computing prefix sums and updates in an incredibly tight memory footprint.",
    "readTime": "7 mins",
    "details": "\n      <h2>Fenwick Tree (Binary Indexed Tree)</h2>\n      <p>A Fenwick Tree solves the exact same problem as a Segment Tree (Range Queries + Updates), but it takes substantially less code and strictly <strong>O(N) memory</strong> instead of O(4N).</p>\n\n      <h3>The Bitwise Magic</h3>\n      <p>The core concept is isolating the lowest set bit using Two's Complement: <code>index & (-index)</code>. This tells us the size of the range the current node is responsible for.</p>\n      <ul>\n        <li><strong>Update:</strong> Add <code>index & (-index)</code> to move <em>up</em> the tree, updating all ranges that contain the index.</li>\n        <li><strong>Query:</strong> Subtract <code>index & (-index)</code> to move <em>down</em> the tree, summing up pre-calculated sub-ranges.</li>\n      </ul>\n      <p>Note: Fenwick Trees are inherently <strong>1-indexed</strong>.</p>\n    ",
    "code": {
      "javascript": "class FenwickTree {\n  constructor(size) {\n    this.tree = new Array(size + 1).fill(0); // 1-indexed\n  }\n\n  // Add 'delta' to element at 'i' (1-indexed)\n  update(i, delta) {\n    while (i < this.tree.length) {\n      this.tree[i] += delta;\n      i += i & (-i);\n    }\n  }\n\n  // Sum from 1 to i\n  query(i) {\n    let sum = 0;\n    while (i > 0) {\n      sum += this.tree[i];\n      i -= i & (-i);\n    }\n    return sum;\n  }\n\n  rangeSum(left, right) {\n    return this.query(right) - this.query(left - 1);\n  }\n}",
      "cpp": "class FenwickTree {\n    vector<int> tree;\npublic:\n    FenwickTree(int size) {\n        tree.assign(size + 1, 0); // 1-indexed\n    }\n\n    void update(int i, int delta) {\n        while (i < tree.size()) {\n            tree[i] += delta;\n            i += i & (-i);\n        }\n    }\n\n    int query(int i) {\n        int sum = 0;\n        while (i > 0) {\n            sum += tree[i];\n            i -= i & (-i);\n        }\n        return sum;\n    }\n};",
      "java": "class FenwickTree {\n    private int[] tree;\n\n    public FenwickTree(int size) {\n        tree = new int[size + 1]; // 1-indexed\n    }\n\n    public void update(int i, int delta) {\n        while (i < tree.length) {\n            tree[i] += delta;\n            i += i & (-i);\n        }\n    }\n\n    public int query(int i) {\n        int sum = 0;\n        while (i > 0) {\n            sum += tree[i];\n            i -= i & (-i);\n        }\n        return sum;\n    }\n}",
      "python": "class FenwickTree:\n    def __init__(self, size):\n        self.tree = [0] * (size + 1) # 1-indexed\n\n    def update(self, i, delta):\n        while i < len(self.tree):\n            self.tree[i] += delta\n            i += i & (-i)\n\n    def query(self, i):\n        total = 0\n        while i > 0:\n            total += self.tree[i]\n            i -= i & (-i)\n        return total\n\n    def range_sum(self, left, right):\n        return self.query(right) - self.query(left - 1)"
    }
  },
  {
    "id": "lru-cache",
    "title": "LRU Cache Design",
    "category": "Advanced Data Structures",
    "phase": 5,
    "difficulty": "Advanced",
    "icon": "💾",
    "iconColor": "purple",
    "summary": "Combine a Doubly Linked List with a HashMap to achieve O(1) Get and Put operations.",
    "readTime": "9 mins",
    "details": "\n      <h2>LRU Cache (Least Recently Used)</h2>\n      <p>An LRU cache evicts the least recently accessed item when it reaches capacity. It is one of the most frequently asked system design and DS questions in elite interviews.</p>\n\n      <h3>The Dual-Structure Architecture</h3>\n      <table class=\"complexity-table\">\n        <thead><tr><th>Data Structure</th><th>Purpose</th><th>Complexity</th></tr></thead>\n        <tbody>\n          <tr><td><strong>HashMap</strong></td><td>Map the <code>key</code> to the physical Node address in memory.</td><td>O(1) lookup</td></tr>\n          <tr><td><strong>Doubly Linked List</strong></td><td>Maintain the chronological access order (Head = MRU, Tail = LRU).</td><td>O(1) removal/insertion</td></tr>\n        </tbody>\n      </table>\n\n      <h3>Key Algorithm</h3>\n      <ul>\n        <li><strong>Get:</strong> If key exists, move the node to the front (Most Recently Used), return value.</li>\n        <li><strong>Put:</strong> If key exists, update value and move to front. If new, insert at front. If over capacity, remove node at the tail and delete from map.</li>\n      </ul>\n    ",
    "code": {
      "javascript": "class Node {\n  constructor(key, val) {\n    this.key = key;\n    this.val = val;\n    this.prev = null;\n    this.next = null;\n  }\n}\n\nclass LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.cache = new Map();\n    this.head = new Node(-1, -1); // Dummy head\n    this.tail = new Node(-1, -1); // Dummy tail\n    this.head.next = this.tail;\n    this.tail.prev = this.head;\n  }\n\n  _removeNode(node) {\n    node.prev.next = node.next;\n    node.next.prev = node.prev;\n  }\n\n  _addNodeToHead(node) {\n    node.next = this.head.next;\n    node.prev = this.head;\n    this.head.next.prev = node;\n    this.head.next = node;\n  }\n\n  get(key) {\n    if (!this.cache.has(key)) return -1;\n    let node = this.cache.get(key);\n    this._removeNode(node);\n    this._addNodeToHead(node);\n    return node.val;\n  }\n\n  put(key, value) {\n    if (this.cache.has(key)) {\n      let node = this.cache.get(key);\n      node.val = value;\n      this._removeNode(node);\n      this._addNodeToHead(node);\n    } else {\n      if (this.cache.size === this.capacity) {\n        let lruNode = this.tail.prev;\n        this.cache.delete(lruNode.key);\n        this._removeNode(lruNode);\n      }\n      let newNode = new Node(key, value);\n      this.cache.set(key, newNode);\n      this._addNodeToHead(newNode);\n    }\n  }\n}",
      "cpp": "struct Node {\n    int key, val;\n    Node *prev, *next;\n    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}\n};\n\nclass LRUCache {\n    int capacity;\n    unordered_map<int, Node*> cache;\n    Node *head, *tail;\n\n    void removeNode(Node* node) {\n        node->prev->next = node->next;\n        node->next->prev = node->prev;\n    }\n\n    void addToHead(Node* node) {\n        node->next = head->next;\n        node->prev = head;\n        head->next->prev = node;\n        head->next = node;\n    }\n\npublic:\n    LRUCache(int cap) {\n        capacity = cap;\n        head = new Node(-1, -1);\n        tail = new Node(-1, -1);\n        head->next = tail;\n        tail->prev = head;\n    }\n\n    int get(int key) {\n        if (cache.find(key) == cache.end()) return -1;\n        Node* resNode = cache[key];\n        removeNode(resNode);\n        addToHead(resNode);\n        return resNode->val;\n    }\n\n    void put(int key, int value) {\n        if (cache.find(key) != cache.end()) {\n            Node* existingNode = cache[key];\n            existingNode->val = value;\n            removeNode(existingNode);\n            addToHead(existingNode);\n        } else {\n            if (cache.size() == capacity) {\n                Node* lru = tail->prev;\n                cache.erase(lru->key);\n                removeNode(lru);\n                delete lru;\n            }\n            Node* newNode = new Node(key, value);\n            cache[key] = newNode;\n            addToHead(newNode);\n        }\n    }\n};",
      "java": "class LRUCache {\n    class Node {\n        int key, val;\n        Node prev, next;\n        Node(int key, int val) { this.key = key; this.val = val; }\n    }\n\n    private int capacity;\n    private Map<Integer, Node> cache;\n    private Node head, tail;\n\n    public LRUCache(int capacity) {\n        this.capacity = capacity;\n        cache = new HashMap<>();\n        head = new Node(-1, -1);\n        tail = new Node(-1, -1);\n        head.next = tail;\n        tail.prev = head;\n    }\n\n    private void removeNode(Node node) {\n        node.prev.next = node.next;\n        node.next.prev = node.prev;\n    }\n\n    private void addToHead(Node node) {\n        node.next = head.next;\n        node.prev = head;\n        head.next.prev = node;\n        head.next = node;\n    }\n\n    public int get(int key) {\n        if (!cache.containsKey(key)) return -1;\n        Node node = cache.get(key);\n        removeNode(node);\n        addToHead(node);\n        return node.val;\n    }\n\n    public void put(int key, int value) {\n        if (cache.containsKey(key)) {\n            Node node = cache.get(key);\n            node.val = value;\n            removeNode(node);\n            addToHead(node);\n        } else {\n            if (cache.size() == capacity) {\n                Node lru = tail.prev;\n                cache.remove(lru.key);\n                removeNode(lru);\n            }\n            Node newNode = new Node(key, value);\n            cache.put(key, newNode);\n            addToHead(newNode);\n        }\n    }\n}",
      "python": "class Node:\n    def __init__(self, key, val):\n        self.key = key\n        self.val = val\n        self.prev = None\n        self.next = None\n\nclass LRUCache:\n    def __init__(self, capacity: int):\n        self.cap = capacity\n        self.cache = {}\n        self.head = Node(-1, -1)\n        self.tail = Node(-1, -1)\n        self.head.next = self.tail\n        self.tail.prev = self.head\n\n    def _remove(self, node):\n        node.prev.next = node.next\n        node.next.prev = node.prev\n\n    def _add_to_head(self, node):\n        node.next = self.head.next\n        node.prev = self.head\n        self.head.next.prev = node\n        self.head.next = node\n\n    def get(self, key: int) -> int:\n        if key not in self.cache:\n            return -1\n        node = self.cache[key]\n        self._remove(node)\n        self._add_to_head(node)\n        return node.val\n\n    def put(self, key: int, value: int) -> None:\n        if key in self.cache:\n            node = self.cache[key]\n            node.val = value\n            self._remove(node)\n            self._add_to_head(node)\n        else:\n            if len(self.cache) == self.cap:\n                lru = self.tail.prev\n                del self.cache[lru.key]\n                self._remove(lru)\n            new_node = Node(key, value)\n            self.cache[key] = new_node\n            self._add_to_head(new_node)"
    }
  },
  {
    "id": "bitwise-trie",
    "title": "Bitwise Tries (Max XOR)",
    "category": "Advanced Data Structures",
    "phase": 5,
    "difficulty": "Advanced",
    "icon": "🔠",
    "iconColor": "purple",
    "summary": "Using Tries to store binary representations of numbers to solve Maximum XOR array problems.",
    "readTime": "7 mins",
    "details": "\n      <h2>Bitwise Tries</h2>\n      <p>Standard Tries store characters (a-z). A Bitwise Trie stores the bits (0 and 1) of integers from Most Significant Bit (MSB) to Least Significant Bit (LSB). It is specifically used to solve variations of the <strong>\"Maximum XOR of Two Numbers in an Array\"</strong> problem.</p>\n\n      <h3>The XOR Logic</h3>\n      <p>XOR evaluates to 1 if the bits are different. To maximize XOR, we traverse the Trie and greedily try to pick the <strong>opposite bit</strong> of our current number's bit.</p>\n\n      <table class=\"complexity-table\">\n        <thead><tr><th>Operation</th><th>Time Complexity</th></tr></thead>\n        <tbody>\n          <tr><td>Insert Number</td><td><span class=\"complexity-badge complexity-green\">O(32)</span> = O(1)</td></tr>\n          <tr><td>Find Max XOR</td><td><span class=\"complexity-badge complexity-green\">O(32)</span> = O(1)</td></tr>\n        </tbody>\n      </table>\n    ",
    "code": {
      "javascript": "class TrieNode {\n  constructor() {\n    this.children = [null, null];\n  }\n}\n\nclass BitwiseTrie {\n  constructor() {\n    this.root = new TrieNode();\n  }\n\n  insert(num) {\n    let node = this.root;\n    for (let i = 31; i >= 0; i--) {\n      let bit = (num >> i) & 1;\n      if (!node.children[bit]) {\n        node.children[bit] = new TrieNode();\n      }\n      node = node.children[bit];\n    }\n  }\n\n  getMaxXor(num) {\n    let node = this.root;\n    let maxXor = 0;\n    for (let i = 31; i >= 0; i--) {\n      let bit = (num >> i) & 1;\n      let opposite = 1 - bit;\n      if (node.children[opposite]) {\n        maxXor = maxXor | (1 << i);\n        node = node.children[opposite];\n      } else {\n        node = node.children[bit];\n      }\n    }\n    return maxXor;\n  }\n}",
      "cpp": "struct TrieNode {\n    TrieNode* child[2] = {nullptr, nullptr};\n};\n\nclass BitwiseTrie {\n    TrieNode* root;\npublic:\n    BitwiseTrie() { root = new TrieNode(); }\n    \n    void insert(int num) {\n        TrieNode* node = root;\n        for (int i = 31; i >= 0; i--) {\n            int bit = (num >> i) & 1;\n            if (!node->child[bit]) node->child[bit] = new TrieNode();\n            node = node->child[bit];\n        }\n    }\n    \n    int getMaxXor(int num) {\n        TrieNode* node = root;\n        int maxXor = 0;\n        for (int i = 31; i >= 0; i--) {\n            int bit = (num >> i) & 1;\n            if (node->child[1 - bit]) {\n                maxXor |= (1 << i);\n                node = node->child[1 - bit];\n            } else {\n                node = node->child[bit];\n            }\n        }\n        return maxXor;\n    }\n};",
      "java": "class TrieNode {\n    TrieNode[] children = new TrieNode[2];\n}\n\nclass BitwiseTrie {\n    private TrieNode root = new TrieNode();\n    \n    public void insert(int num) {\n        TrieNode node = root;\n        for (int i = 31; i >= 0; i--) {\n            int bit = (num >> i) & 1;\n            if (node.children[bit] == null) {\n                node.children[bit] = new TrieNode();\n            }\n            node = node.children[bit];\n        }\n    }\n    \n    public int getMaxXor(int num) {\n        TrieNode node = root;\n        int maxXor = 0;\n        for (int i = 31; i >= 0; i--) {\n            int bit = (num >> i) & 1;\n            int opposite = 1 - bit;\n            if (node.children[opposite] != null) {\n                maxXor |= (1 << i);\n                node = node.children[opposite];\n            } else {\n                node = node.children[bit];\n            }\n        }\n        return maxXor;\n    }\n}",
      "python": "class TrieNode:\n    def __init__(self):\n        self.children = {}\n\nclass BitwiseTrie:\n    def __init__(self):\n        self.root = TrieNode()\n\n    def insert(self, num):\n        node = self.root\n        for i in range(31, -1, -1):\n            bit = (num >> i) & 1\n            if bit not in node.children:\n                node.children[bit] = TrieNode()\n            node = node.children[bit]\n\n    def get_max_xor(self, num):\n        node = self.root\n        max_xor = 0\n        for i in range(31, -1, -1):\n            bit = (num >> i) & 1\n            opposite = 1 - bit\n            if opposite in node.children:\n                max_xor |= (1 << i)\n                node = node.children[opposite]\n            else:\n                node = node.children[bit]\n        return max_xor"
    }
  },
  {
    "id": "quiz-phase5",
    "type": "quiz",
    "phase": 5,
    "difficulty": "Intermediate",
    "title": "Phase 5 Quiz — Advanced Data Structures",
    "category": "Assessment",
    "icon": "🧪",
    "iconColor": "purple",
    "questions": [
      {
        "question": "Which two optimizations make Disjoint Sets (Union-Find) operate in nearly O(1) time?",
        "options": [
          "Memoization and Tabulation",
          "Path Compression and Union by Rank",
          "Binary Jumping and Range Minimums",
          "Hashing and Probing"
        ],
        "answer": 1,
        "explanation": "Path Compression flattens the tree during the 'find' operation, and Union by Rank ensures smaller trees are appended to the roots of larger trees, keeping height minimal."
      },
      {
        "question": "What is the key advantage of a Fenwick Tree (BIT) over a Segment Tree?",
        "options": [
          "It can handle updates to strings.",
          "It uses O(N) memory instead of O(4N) and is much simpler to code.",
          "It supports O(1) range queries.",
          "It works natively with floating-point indices."
        ],
        "answer": 1,
        "explanation": "While both trees offer O(log N) updates and queries, Fenwick Trees are constructed directly inside an array of size N+1, making them highly memory-efficient and easy to implement."
      },
      {
        "question": "In an LRU Cache, why is a Doubly Linked List paired with a Hash Map?",
        "options": [
          "To allow sorting of keys alphabetically.",
          "Because Hash Maps alone cannot store custom objects.",
          "To achieve O(1) lookup (Hash Map) and O(1) removal/movement of the oldest or newest accessed element (DLL).",
          "To prevent Hash Map collisions."
        ],
        "answer": 2,
        "explanation": "A Hash Map provides instant access to the Node, while a DLL allows us to sever and reconnect pointers instantly in O(1) time to move that node to the 'Most Recently Used' position."
      },
      {
        "question": "In a Bitwise Trie, what is the maximum depth of the tree for 32-bit integers?",
        "options": [
          "N (number of elements)",
          "32",
          "log N",
          "256"
        ],
        "answer": 1,
        "explanation": "A Bitwise Trie evaluates elements bit-by-bit from MSB to LSB. Since a 32-bit integer has exactly 32 bits, the trie will never exceed a depth of 32."
      },
      {
        "question": "What does the operation `x & (-x)` yield in Binary Indexed Trees?",
        "options": [
          "The largest power of 2 less than x.",
          "The inverted binary string.",
          "The lowest set bit (rightmost 1-bit) of x.",
          "Zero."
        ],
        "answer": 2,
        "explanation": "Due to Two's Complement arithmetic, `-x` flips all bits of `x` and adds 1. When bitwise AND-ed with `x`, it perfectly isolates the lowest set bit. This calculates the range segment size in a BIT."
      }
    ]
  }
];
