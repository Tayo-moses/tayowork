// Stands in for localStorage in the demo build: the sample store, the session and the mode live in memory,
// so each load of the demo starts fresh and nothing is left in the visitor's browser.
const data = new Map<string, string>()

const memoryStorage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => void data.set(key, String(value)),
  removeItem: (key: string) => void data.delete(key),
  clear: () => data.clear(),
  key: (index: number) => [...data.keys()][index] ?? null,
  get length() {
    return data.size
  },
}

export default memoryStorage
