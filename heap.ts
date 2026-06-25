import { Issue } from '../types';

/**
 * A Binary Max-Heap implementation for prioritizing tasks.
 * Stores unassigned backlog issues.
 * Supports O(1) peek, O(log N) insertion, and O(log N) extractMax.
 * Incorporates a secondary criteria (createdAt timestamp) to ensure deterministic tie-breaking.
 */
export class MaxHeap {
  private heap: Issue[] = [];

  constructor(initialItems: Issue[] = []) {
    // Build heap from initial array
    this.heap = [...initialItems];
    if (this.heap.length > 1) {
      for (let i = Math.floor(this.heap.length / 2) - 1; i >= 0; i--) {
        this.siftDown(i);
      }
    }
  }

  /**
   * Get the current elements of the heap array.
   */
  public toArray(): Issue[] {
    return [...this.heap];
  }

  /**
   * Insert a new issue into the Max-Heap.
   */
  public insert(issue: Issue): void {
    this.heap.push(issue);
    this.siftUp(this.heap.length - 1);
  }

  /**
   * Peek at the maximum element without extracting it.
   */
  public peek(): Issue | null {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  /**
   * Extract (pop) the maximum element from the heap.
   */
  public extractMax(): Issue | null {
    if (this.heap.length === 0) return null;
    
    const max = this.heap[0];
    const last = this.heap.pop()!;
    
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.siftDown(0);
    }
    
    return max;
  }

  /**
   * Remove an item from the heap by ID (if modified or manually deleted).
   */
  public remove(id: string): boolean {
    const index = this.heap.findIndex(item => item.id === id);
    if (index === -1) return false;

    if (index === this.heap.length - 1) {
      this.heap.pop();
      return true;
    }

    const last = this.heap.pop()!;
    this.heap[index] = last;

    // Determine whether to sift up or sift down
    const parentIdx = Math.floor((index - 1) / 2);
    if (index > 0 && this.compare(this.heap[index], this.heap[parentIdx]) > 0) {
      this.siftUp(index);
    } else {
      this.siftDown(index);
    }
    return true;
  }

  /**
   * Size of the heap.
   */
  public size(): number {
    return this.heap.length;
  }

  /**
   * Compare two nodes. Returns positive if a > b, negative if a < b, 0 if equal.
   * Priority (higher weight = higher priority) is primary.
   * Timestamp (older = higher priority) is secondary.
   */
  private compare(a: Issue, b: Issue): number {
    if (a.priority !== b.priority) {
      return a.priority - b.priority; // Positive means a is higher priority
    }
    // Tie-breaker: older creation time comes first (higher priority in heap)
    return b.createdAt - a.createdAt; // If b is newer, b.createdAt - a.createdAt > 0 (wait, older timestamp has smaller value, so we want smaller to be higher. a.createdAt < b.createdAt means a is older. If a.createdAt < b.createdAt, then b.createdAt - a.createdAt > 0, so we return b - a to bubble up the older one.)
  }

  private siftUp(index: number): void {
    let current = index;
    while (current > 0) {
      const parentIdx = Math.floor((current - 1) / 2);
      if (this.compare(this.heap[current], this.heap[parentIdx]) > 0) {
        this.swap(current, parentIdx);
        current = parentIdx;
      } else {
        break;
      }
    }
  }

  private siftDown(index: number): void {
    let current = index;
    const length = this.heap.length;

    while (true) {
      const leftIdx = 2 * current + 1;
      const rightIdx = 2 * current + 2;
      let largestIdx = current;

      if (leftIdx < length && this.compare(this.heap[leftIdx], this.heap[largestIdx]) > 0) {
        largestIdx = leftIdx;
      }

      if (rightIdx < length && this.compare(this.heap[rightIdx], this.heap[largestIdx]) > 0) {
        largestIdx = rightIdx;
      }

      if (largestIdx !== current) {
        this.swap(current, largestIdx);
        current = largestIdx;
      } else {
        break;
      }
    }
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}
