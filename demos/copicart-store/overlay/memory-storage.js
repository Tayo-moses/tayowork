// localStorage and sessionStorage kept in memory, so the demo never writes to the portfolio's storage
// and a reload starts it fresh.
class MemoryStorage {
  #items = new Map()
  get length() {
    return this.#items.size
  }
  key(index) {
    return [...this.#items.keys()][index] ?? null
  }
  getItem(key) {
    const k = String(key)
    return this.#items.has(k) ? this.#items.get(k) : null
  }
  setItem(key, value) {
    this.#items.set(String(key), String(value))
  }
  removeItem(key) {
    this.#items.delete(String(key))
  }
  clear() {
    this.#items.clear()
  }
}

export function installMemoryStorage() {
  for (const name of ['localStorage', 'sessionStorage']) {
    const store = new MemoryStorage()
    try {
      Object.defineProperty(window, name, { configurable: true, enumerable: true, get: () => store })
    } catch (err) {
      console.warn(`[demo] Could not replace ${name}`, err)
    }
  }
}
