import { ADDRESSES } from './constants.js';

export function layoutList(nodes) {
  const n = Math.max(1, nodes.length);
  if (n === 1) return [{ ...nodes[0], x: 44, y: 48 }];
  const start = 14;
  const span = Math.min(64, (n - 1) * 26);
  const step = span / (n - 1);
  return nodes.map((node, i) => ({
    ...node,
    x: start + i * step,
    y: 48,
  }));
}

export function layoutStack(nodes) {
  return nodes.map((node, i) => ({
    ...node,
    x: 50,
    y: 20 + i * 16,
  }));
}

export function layoutQueue(nodes) {
  const n = Math.max(1, nodes.length);
  if (n === 1) return [{ ...nodes[0], x: 44, y: 48 }];
  const start = 14;
  const span = Math.min(64, (n - 1) * 26);
  const step = span / (n - 1);
  return nodes.map((node, i) => ({
    ...node,
    x: start + i * step,
    y: 48,
  }));
}

export function computeTreeLayout(node, x = 50, y = 18, dx = 22, depth = 0) {
  if (!node) return [];
  const current = {
    addr: node.addr,
    val: node.val,
    left: node.left ? node.left.addr : 'NULL',
    right: node.right ? node.right.addr : 'NULL',
    x,
    y,
    delay: depth * 0.15,
  };
  const leftNodes = computeTreeLayout(node.left, x - dx, y + 18, dx * 0.5, depth + 1);
  const rightNodes = computeTreeLayout(node.right, x + dx, y + 18, dx * 0.5, depth + 1);
  return [current, ...leftNodes, ...rightNodes];
}

export function layoutHeapArray(arr) {
  return arr.map((val, i) => {
    const addr = ADDRESSES[i % ADDRESSES.length];
    const d = Math.floor(Math.log2(i + 1));
    const pos = i - (Math.pow(2, d) - 1);
    const num = Math.pow(2, d);
    const x = 50 + (pos - (num - 1) / 2) * (70 / Math.max(1, num));
    const y = 18 + d * 18;
    const leftIdx = 2 * i + 1;
    const rightIdx = 2 * i + 2;
    return {
      addr,
      val,
      left: leftIdx < arr.length ? ADDRESSES[leftIdx % ADDRESSES.length] : 'NULL',
      right: rightIdx < arr.length ? ADDRESSES[rightIdx % ADDRESSES.length] : 'NULL',
      x,
      y,
      delay: d * 0.15,
    };
  });
}

export function getNodeHeight(node) {
  if (!node) return 0;
  return 1 + Math.max(getNodeHeight(node.left), getNodeHeight(node.right));
}

export function getBalanceFactor(node) {
  if (!node) return 0;
  return getNodeHeight(node.left) - getNodeHeight(node.right);
}
