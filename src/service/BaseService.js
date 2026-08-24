export class BaseService {
  constructor(storageKey) {
    this.storageKey = `${storageKey}` 
    // casting to string to ensure it's a string  
  }

  // =========================
  // GET DATA
  // =========================
  getData() {
    const data = localStorage.getItem(this.storageKey)

    if (!data) {
      return []
    }

    try {
      const parsedData = JSON.parse(data)

      return Array.isArray(parsedData) ? parsedData : []
    } catch (error) {
      console.error(
        `Invalid data in localStorage for ${this.storageKey}:`,
        error
      )

      return []
    }
  }

  // =========================
  // SAVE DATA
  // =========================
  saveData(data) {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(data)
    )
  }

  // =========================
  // GET ALL
  // =========================
  getAll() {
    return this.getData()
  }

  // =========================
  // GET BY ID
  // =========================
  getById(id) {
    const data = this.getData()

    return (
      data.find(
        item => String(item.id) === String(id)
      ) || null
    )
  }

  // =========================
  // DELETE BY ID
  // =========================
  deleteById(id) {
    const data = this.getData()

    const exists = data.some(
      item => String(item.id) === String(id)
    )

    if (!exists) {
      throw new Error('Item not found')
    }

    const updatedData = data.filter(
      item => String(item.id) !== String(id)
    )

    this.saveData(updatedData)

    return updatedData
  }

  // =========================
  // DELETE MULTIPLE
  // =========================
  deleteMany(ids) {
    const data = this.getData()

    const idsToDelete = ids.map(id => String(id))

    const updatedData = data.filter(
      item => !idsToDelete.includes(String(item.id))
    )

    this.saveData(updatedData)

    return updatedData
  }

  // =========================
  // DELETE ALL
  // =========================
  deleteAll() {
    this.saveData([])

    return []
  }

  // =========================
  // CLEAR STORAGE
  // =========================
  clear() {
    localStorage.removeItem(this.storageKey)

    return []
  }

  // =========================
  // COUNT
  // =========================
  getCount() {
    return this.getData().length
  }

  // =========================
  // EXISTS
  // =========================
  exists(id) {
    const data = this.getData()

    return data.some(
      item => String(item.id) === String(id)
    )
  }
}