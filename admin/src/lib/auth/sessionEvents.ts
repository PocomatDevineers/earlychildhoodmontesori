// Tiny event bus so any layer (interceptor, timer, guard) can trigger a global logout.
type Listener = () => void;

const listeners = new Set<Listener>();

export const sessionEvents = {
  onExpired(fn: Listener): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  emitExpired(): void {
    listeners.forEach((fn) => fn());
  },
};