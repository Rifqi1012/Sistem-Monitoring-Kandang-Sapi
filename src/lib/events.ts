// Simple in-memory event emitter for SSE notifications
type Listener = () => void;

class DataEventEmitter {
  private listeners: Set<Listener> = new Set();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit() {
    this.listeners.forEach((listener) => listener());
  }
}

// Singleton — shared across API routes within the same process
const globalForEvents = globalThis as unknown as { dataEvents: DataEventEmitter };
export const dataEvents = globalForEvents.dataEvents || new DataEventEmitter();
globalForEvents.dataEvents = dataEvents;
