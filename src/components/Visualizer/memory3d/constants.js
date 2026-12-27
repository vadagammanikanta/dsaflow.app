// Static constants and multi-language algorithm snippets for MemoryVisualizer3D.

export const ADDRESSES = ['0x1A2B', '0x3C4D', '0x5E6F', '0x7G8H', '0x9I0J', '0x2K3L', '0x4M5N', '0x6O7P', '0x8Q9R', '0x0S1T', '0x1V2W', '0x3X4Y', '0x5Z6A', '0x7B8C', '0x9D0E'];

export const GRAPH_EDGES = [
  { u: '0x1A2B', v: '0x3C4D', weight: 4 }, // A - B
  { u: '0x1A2B', v: '0x5E6F', weight: 2 }, // A - C
  { u: '0x3C4D', v: '0x7G8H', weight: 5 }, // B - D
  { u: '0x5E6F', v: '0x7G8H', weight: 8 }, // C - D
];

// Multilingual Code Snippets mapped to algorithms and operational steps
export const ALGO_CODE = {
  list: {
    insert: {
      cpp: [
        "void insertHead(Node*& head, int val) {",
        "  Node* temp = new Node(val);",
        "  temp->next = head;",
        "  head = temp;",
        "}"
      ],
      python: [
        "def insert_head(self, val):",
        "    temp = Node(val)",
        "    temp.next = self.head",
        "    self.head = temp"
      ],
      js: [
        "function insertHead(val) {",
        "  const temp = new Node(val);",
        "  temp.next = this.head;",
        "  this.head = temp;",
        "}"
      ],
      java: [
        "public void insertHead(int val) {",
        "  Node temp = new Node(val);",
        "  temp.next = head;",
        "  head = temp;",
        "}"
      ]
    },
    delete: {
      cpp: [
        "void deleteHead(Node*& head) {",
        "  if (!head) return;",
        "  Node* temp = head;",
        "  head = head->next;",
        "  delete temp;",
        "}"
      ],
      python: [
        "def delete_head(self):",
        "    if not self.head: return",
        "    temp = self.head",
        "    self.head = self.head.next",
        "    del temp"
      ],
      js: [
        "function deleteHead() {",
        "  if (!this.head) return;",
        "  const temp = this.head;",
        "  this.head = this.head.next;",
        "}"
      ],
      java: [
        "public void deleteHead() {",
        "  if (head == null) return;",
        "  Node temp = head;",
        "  head = head.next;",
        "}"
      ]
    }
  },
  doubly: {
    insert: {
      cpp: [
        "void insertHead(Node*& head, int val) {",
        "  Node* temp = new Node(val);",
        "  temp->next = head;",
        "  if (head) head->prev = temp;",
        "  head = temp;",
        "}"
      ],
      python: [
        "def insert_head(self, val):",
        "    temp = Node(val)",
        "    temp.next = self.head",
        "    if self.head: self.head.prev = temp",
        "    self.head = temp"
      ],
      js: [
        "function insertHead(val) {",
        "  const temp = new Node(val);",
        "  temp.next = this.head;",
        "  if (this.head) this.head.prev = temp;",
        "  this.head = temp;",
        "}"
      ],
      java: [
        "public void insertHead(int val) {",
        "  Node temp = new Node(val);",
        "  temp.next = head;",
        "  if (head != null) head.prev = temp;",
        "  head = temp;",
        "}"
      ]
    },
    delete: {
      cpp: [
        "void deleteHead(Node*& head) {",
        "  if (!head) return;",
        "  Node* temp = head;",
        "  head = head->next;",
        "  if (head) head->prev = nullptr;",
        "  delete temp;",
        "}"
      ],
      python: [
        "def delete_head(self):",
        "    if not self.head: return",
        "    temp = self.head",
        "    self.head = self.head.next",
        "    if self.head: self.head.prev = None",
        "    del temp"
      ],
      js: [
        "function deleteHead() {",
        "  if (!this.head) return;",
        "  const temp = this.head;",
        "  this.head = this.head.next;",
        "  if (this.head) this.head.prev = null;",
        "}"
      ],
      java: [
        "public void deleteHead() {",
        "  if (head == null) return;",
        "  Node temp = head;",
        "  head = head.next;",
        "  if (head != null) head.prev = null;",
        "}"
      ]
    }
  },
  stack: {
    push: {
      cpp: [
        "void push(int val) {",
        "  Node* temp = new Node(val);",
        "  temp->next = top;",
        "  top = temp;",
        "}"
      ],
      python: [
        "def push(self, val):",
        "    temp = Node(val)",
        "    temp.next = self.top",
        "    self.top = temp"
      ],
      js: [
        "push(val) {",
        "  const temp = new Node(val);",
        "  temp.next = this.top;",
        "  this.top = temp;",
        "}"
      ],
      java: [
        "public void push(int val) {",
        "  Node temp = new Node(val);",
        "  temp.next = top;",
        "  top = temp;",
        "}"
      ]
    },
    pop: {
      cpp: [
        "void pop() {",
        "  if (!top) return;",
        "  Node* temp = top;",
        "  top = top->next;",
        "  delete temp;",
        "}"
      ],
      python: [
        "def pop(self):",
        "    if not self.top: return",
        "    temp = self.top",
        "    self.top = self.top.next",
        "    del temp"
      ],
      js: [
        "pop() {",
        "  if (!this.top) return;",
        "  const temp = this.top;",
        "  this.top = this.top.next;",
        "}"
      ],
      java: [
        "public void pop() {",
        "  if (top == null) return;",
        "  Node temp = top;",
        "  top = top.next;",
        "}"
      ]
    }
  },
  queue: {
    enqueue: {
      cpp: [
        "void enqueue(int val) {",
        "  Node* temp = new Node(val);",
        "  if (!rear) { front = rear = temp; return; }",
        "  rear->next = temp;",
        "  rear = temp;",
        "}"
      ],
      python: [
        "def enqueue(self, val):",
        "    temp = Node(val)",
        "    if not self.rear:",
        "        self.front = self.rear = temp",
        "        return",
        "    self.rear.next = temp",
        "    self.rear = temp"
      ],
      js: [
        "enqueue(val) {",
        "  const temp = new Node(val);",
        "  if (!this.rear) { this.front = this.rear = temp; return; }",
        "  this.rear.next = temp;",
        "  this.rear = temp;",
        "}"
      ],
      java: [
        "public void enqueue(int val) {",
        "  Node temp = new Node(val);",
        "  if (rear == null) { front = rear = temp; return; }",
        "  rear.next = temp;",
        "  rear = temp;",
        "}"
      ]
    },
    dequeue: {
      cpp: [
        "void dequeue() {",
        "  if (!front) return;",
        "  Node* temp = front;",
        "  front = front->next;",
        "  if (!front) rear = nullptr;",
        "  delete temp;",
        "}"
      ],
      python: [
        "def dequeue(self):",
        "    if not self.front: return",
        "    temp = self.front",
        "    self.front = self.front.next",
        "    if not self.front: self.rear = None",
        "    del temp"
      ],
      js: [
        "dequeue() {",
        "  if (!this.front) return;",
        "  const temp = this.front;",
        "  this.front = this.front.next;",
        "  if (!this.front) this.rear = null;",
        "}"
      ],
      java: [
        "public void dequeue() {",
        "  if (front == null) return;",
        "  Node temp = front;",
        "  front = front.next;",
        "  if (front == null) rear = null;",
        "}"
      ]
    }
  },
  bst: {
    insert: {
      cpp: [
        "Node* insert(Node* root, int val) {",
        "  if (!root) return new Node(val);",
        "  if (val < root->val)",
        "    root->left = insert(root->left, val);",
        "  else",
        "    root->right = insert(root->right, val);",
        "  return root;",
        "}"
      ],
      python: [
        "def insert(self, root, val):",
        "    if not root: return Node(val)",
        "    if val < root.val:",
        "        root.left = self.insert(root.left, val)",
        "    else:",
        "        root.right = self.insert(root.right, val)",
        "    return root"
      ],
      js: [
        "insert(root, val) {",
        "  if (!root) return new TreeNode(val);",
        "  if (val < root.val)",
        "    root.left = this.insert(root.left, val);",
        "  else",
        "    root.right = this.insert(root.right, val);",
        "  return root;",
        "}"
      ],
      java: [
        "public Node insert(Node root, int val) {",
        "  if (root == null) return new Node(val);",
        "  if (val < root.val)",
        "    root.left = insert(root.left, val);",
        "  else",
        "    root.right = insert(root.right, val);",
        "  return root;",
        "}"
      ]
    },
    delete: {
      cpp: [
        "Node* remove(Node* root, int val) {",
        "  if (!root) return root;",
        "  if (val < root->val) root->left = remove(root->left, val);",
        "  else if (val > root->val) root->right = remove(root->right, val);",
        "  else {",
        "    if (!root->left) { Node* temp = root->right; delete root; return temp; }",
        "    if (!root->right) { Node* temp = root->left; delete root; return temp; }",
        "    Node* temp = minValueNode(root->right);",
        "    root->val = temp->val;",
        "    root->right = remove(root->right, temp->val);",
        "  }",
        "  return root;",
        "}"
      ],
      python: [
        "def remove(self, root, val):",
        "    if not root: return root",
        "    if val < root.val: root.left = self.remove(root.left, val)",
        "    elif val > root.val: root.right = self.remove(root.right, val)",
        "    else:",
        "        if not root.left: return root.right",
        "        if not root.right: return root.left",
        "        temp = self.minValueNode(root.right)",
        "        root.val = temp.val",
        "        root.right = self.remove(root.right, temp.val)",
        "    return root"
      ],
      js: [
        "remove(root, val) {",
        "  if (!root) return root;",
        "  if (val < root.val) root.left = this.remove(root.left, val);",
        "  else if (val > root.val) root.right = this.remove(root.right, val);",
        "  else {",
        "    if (!root.left) return root.right;",
        "    if (!root.right) return root.left;",
        "    let temp = this.minValueNode(root.right);",
        "    root.val = temp.val;",
        "    root.right = this.remove(root.right, temp.val);",
        "  }",
        "  return root;",
        "}"
      ],
      java: [
        "public Node remove(Node root, int val) {",
        "  if (root == null) return root;",
        "  if (val < root.val) root.left = remove(root.left, val);",
        "  else if (val > root.val) root.right = remove(root.right, val);",
        "  else {",
        "    if (root.left == null) return root.right;",
        "    if (root.right == null) return root.left;",
        "    Node temp = minValueNode(root.right);",
        "    root.val = temp.val;",
        "    root.right = remove(root.right, temp.val);",
        "  }",
        "  return root;",
        "}"
      ]
    },
    traverse: {
      cpp: [
        "void inorder(Node* root) {",
        "  if (!root) return;",
        "  inorder(root->left);",
        "  print(root->val);",
        "  inorder(root->right);",
        "}"
      ],
      python: [
        "def inorder(self, root):",
        "    if not root: return",
        "    self.inorder(root.left)",
        "    print(root.val)",
        "    self.inorder(root.right)"
      ],
      js: [
        "inorder(root) {",
        "  if (!root) return;",
        "  this.inorder(root.left);",
        "  console.log(root.val);",
        "  this.inorder(root.right);",
        "}"
      ],
      java: [
        "public void inorder(Node root) {",
        "  if (root == null) return;",
        "  inorder(root.left);",
        "  System.out.println(root.val);",
        "  inorder(root.right);",
        "}"
      ]
    }
  },
  avl: {
    insert: {
      cpp: [
        "Node* insert(Node* node, int val) {",
        "  if (!node) return new Node(val);",
        "  if (val < node->val) node->left = insert(node->left, val);",
        "  else node->right = insert(node->right, val);",
        "  int bf = getBalance(node);",
        "  if (bf > 1 && val < node->left->val) return rightRotate(node);",
        "  if (bf < -1 && val > node->right->val) return leftRotate(node);",
        "  if (bf > 1) { node->left = leftRotate(node->left); return rightRotate(node); }",
        "  if (bf < -1) { node->right = rightRotate(node->right); return leftRotate(node); }",
        "  return node;",
        "}"
      ],
      python: [
        "def insert(self, root, val):",
        "    if not root: return Node(val)",
        "    if val < root.val: root.left = self.insert(root.left, val)",
        "    else: root.right = self.insert(root.right, val)",
        "    bf = self.getBalance(root)",
        "    if bf > 1 and val < root.left.val: return self.rightRotate(root)",
        "    if bf < -1 and val > root.right.val: return self.leftRotate(root)",
        "    if bf > 1:",
        "        root.left = self.leftRotate(root.left); return self.rightRotate(root)",
        "    if bf < -1:",
        "        root.right = self.rightRotate(root.right); return self.leftRotate(root)",
        "    return root"
      ],
      js: [
        "insert(root, val) {",
        "  if (!root) return new TreeNode(val);",
        "  if (val < root.val) root.left = this.insert(root.left, val);",
        "  else root.right = this.insert(root.right, val);",
        "  let bf = this.getBalance(root);",
        "  if (bf > 1 && val < root.left.val) return this.rightRotate(root);",
        "  if (bf < -1 && val > root.right.val) return this.leftRotate(root);",
        "  if (bf > 1) { root.left = this.leftRotate(root.left); return this.rightRotate(root); }",
        "  if (bf < -1) { root.right = this.rightRotate(root.right); return this.leftRotate(root); }",
        "  return root;",
        "}"
      ],
      java: [
        "public Node insert(Node node, int val) {",
        "  if (node == null) return new Node(val);",
        "  if (val < node.val) node.left = insert(node.left, val);",
        "  else node.right = insert(node.right, val);",
        "  int bf = getBalance(node);",
        "  if (bf > 1 && val < node.left.val) return rightRotate(node);",
        "  if (bf < -1 && val > node.right.val) return leftRotate(node);",
        "  if (bf > 1) { node.left = leftRotate(node.left); return rightRotate(node); }",
        "  if (bf < -1) { node.right = rightRotate(node.right); return leftRotate(node); }",
        "  return node;",
        "}"
      ]
    }
  },
  heap: {
    insert: {
      cpp: [
        "void insert(int val) {",
        "  heap.push_back(val);",
        "  int i = heap.size() - 1;",
        "  while (i > 0 && heap[parent(i)] > heap[i]) {",
        "    swap(heap[parent(i)], heap[i]);",
        "    i = parent(i);",
        "  }",
        "}"
      ],
      python: [
        "def insert(self, val):",
        "    self.heap.append(val)",
        "    i = len(self.heap) - 1",
        "    while i > 0 and self.heap[self.parent(i)] > self.heap[i]:",
        "        self.swap(self.parent(i), i)",
        "        i = self.parent(i)"
      ],
      js: [
        "insert(val) {",
        "  this.heap.push(val);",
        "  let i = this.heap.length - 1;",
        "  while (i > 0 && this.heap[this.parent(i)] > this.heap[i]) {",
        "    this.swap(this.parent(i), i);",
        "    i = this.parent(i);",
        "  }",
        "}"
      ],
      java: [
        "public void insert(int val) {",
        "  heap.add(val);",
        "  int i = heap.size() - 1;",
        "  while (i > 0 && heap.get(parent(i)) > heap.get(i)) {",
        "    swap(parent(i), i);",
        "    i = parent(i);",
        "  }",
        "}"
      ]
    },
    extract: {
      cpp: [
        "int extractMin() {",
        "  int rootVal = heap[0];",
        "  heap[0] = heap.back(); heap.pop_back();",
        "  heapifyDown(0);",
        "  return rootVal;",
        "}"
      ],
      python: [
        "def extract_min(self):",
        "    root_val = self.heap[0]",
        "    self.heap[0] = self.heap.pop()",
        "    self.heapify_down(0)",
        "    return root_val"
      ],
      js: [
        "extractMin() {",
        "  const rootVal = this.heap[0];",
        "  this.heap[0] = this.heap.pop();",
        "  this.heapifyDown(0);",
        "  return rootVal;",
        "}"
      ],
      java: [
        "public int extractMin() {",
        "  int rootVal = heap.get(0);",
        "  heap.set(0, heap.remove(heap.size() - 1));",
        "  heapifyDown(0);",
        "  return rootVal;",
        "}"
      ]
    }
  },
  graph: {
    bfs: {
      cpp: [
        "void bfs(Node* start) {",
        "  queue<Node*> q; q.push(start);",
        "  visited[start] = true;",
        "  while (!q.empty()) {",
        "    Node* curr = q.front(); q.pop();",
        "    for (Node* nbr : curr->neighbors) {",
        "      if (!visited[nbr]) { visited[nbr] = true; q.push(nbr); }",
        "    }",
        "  }",
        "}"
      ],
      python: [
        "def bfs(self, start):",
        "    q = [start]",
        "    visited = {start}",
        "    while q:",
        "        curr = q.pop(0)",
        "        for nbr in curr.neighbors:",
        "            if nbr not in visited:",
        "                visited.add(nbr); q.append(nbr)"
      ],
      js: [
        "bfs(start) {",
        "  const q = [start];",
        "  const visited = new Set([start]);",
        "  while (q.length > 0) {",
        "    const curr = q.shift();",
        "    for (let nbr of curr.neighbors) {",
        "      if (!visited.has(nbr)) { visited.add(nbr); q.push(nbr); }",
        "    }",
        "  }",
        "}"
      ],
      java: [
        "public void bfs(Node start) {",
        "  Queue<Node> q = new LinkedList<>(); q.add(start);",
        "  Set<Node> visited = new HashSet<>(); visited.add(start);",
        "  while (!q.isEmpty()) {",
        "    Node curr = q.poll();",
        "    for (Node nbr : curr.neighbors) {",
        "      if (!visited.contains(nbr)) { visited.add(nbr); q.add(nbr); }",
        "    }",
        "  }",
        "}"
      ]
    }
  },
  array: {
    bubble: {
      cpp: [
        "void bubbleSort(int arr[], int n) {",
        "  for (int i = 0; i < n; i++) {",
        "    for (int j = 0; j < n - i - 1; j++) {",
        "      if (arr[j] > arr[j+1]) swap(arr[j], arr[j+1]);",
        "    }",
        "  }",
        "}"
      ],
      python: [
        "def bubble_sort(arr):",
        "    n = len(arr)",
        "    for i in range(n):",
        "        for j in range(n - i - 1):",
        "            if arr[j] > arr[j+1]:",
        "                arr[j], arr[j+1] = arr[j+1], arr[j]"
      ],
      js: [
        "function bubbleSort(arr) {",
        "  const n = arr.length;",
        "  for (let i = 0; i < n; i++) {",
        "    for (let j = 0; j < n - i - 1; j++) {",
        "      if (arr[j] > arr[j+1]) [arr[j], arr[j+1]] = [arr[j+1], arr[j]];",
        "    }",
        "  }",
        "}"
      ],
      java: [
        "public void bubbleSort(int[] arr) {",
        "  int n = arr.length;",
        "  for (int i = 0; i < n; i++) {",
        "    for (int j = 0; j < n - i - 1; j++) {",
        "      if (arr[j] > arr[j+1]) {",
        "        int temp = arr[j]; arr[j] = arr[j+1]; arr[j+1] = temp;",
        "      }",
        "    }",
        "  }",
        "}"
      ]
    }
  }
};
