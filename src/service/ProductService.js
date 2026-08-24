import db from '../../db.json'
import { BaseService } from './BaseService'

export class ProductService extends BaseService {
  constructor() {
    super('products')
  }

  // INITIALIZE DATA
  initializeData() {
    const existingData = localStorage.getItem(this.storageKey)

    if (existingData) {
      return this.getData()
    }

    const products = Array.isArray(db) ? db : db.products || []

    this.saveData(products)

    return products
  }

  // READ ALL PRODUCTS

  getProducts() {
    return this.getAll()
  }

  // READ ONE PRODUCT

  getProductById(id) {
    return this.getById(id)
  }

  // GENERATE PRODUCT CODE

  generateProductCode() {
    const products = this.getData()

    let code

    do {
      code = Math.random().toString(36).substring(2, 10).toUpperCase()
    } while (products.some((product) => product.code?.toUpperCase() === code))

    return code
  }

  // CREATE PRODUCT

  createProduct(product) {
    const products = this.getData()

    const code = product.code?.trim() || this.generateProductCode()

    // Check duplicate code
    const codeExists = products.some((item) => item.code?.toLowerCase() === code.toLowerCase())

    if (codeExists) {
      throw new Error('Product code already exists')
    }

    const newProduct = {
      ...product,

      id: Date.now(),

      code,
    }

    products.push(newProduct)

    this.saveData(products)

    return newProduct
  }

  // UPDATE PRODUCT

  updateProduct(id, product) {
    const products = this.getData()

    const index = products.findIndex((item) => String(item.id) === String(id))

    if (index === -1) {
      throw new Error('Product not found')
    }

    const currentProduct = products[index]

    const updatedCode = product.code?.trim() || currentProduct.code || this.generateProductCode()

    // Check duplicate code
    const codeExists = products.some(
      (item, itemIndex) =>
        itemIndex !== index && item.code?.toLowerCase() === updatedCode.toLowerCase(),
    )

    if (codeExists) {
      throw new Error('Product code already exists')
    }

    const updatedProduct = {
      ...currentProduct,

      ...product,

      id: currentProduct.id,

      code: updatedCode,
    }

    products[index] = updatedProduct

    this.saveData(products)

    return updatedProduct
  }

  // DELETE PRODUCT

  deleteProduct(id) {
    return this.deleteById(id)
  }

  // DELETE MULTIPLE PRODUCTS

  deleteProducts(ids) {
    return this.deleteMany(ids)
  }

  // DELETE ALL PRODUCTS

  deleteAllProducts() {
    return this.deleteAll()
  }

  // SEARCH PRODUCTS

  searchProducts(searchTerm) {
    const products = this.getData()

    if (!searchTerm?.trim()) {
      return products
    }

    const term = searchTerm.toLowerCase().trim()

    return products.filter(
      (product) =>
        String(product.name || '')
          .toLowerCase()
          .includes(term) ||
        String(product.code || '')
          .toLowerCase()
          .includes(term) ||
        String(product.category || '')
          .toLowerCase()
          .includes(term) ||
        String(product.description || '')
          .toLowerCase()
          .includes(term),
    )
  }

  // PRODUCT EXISTS

  productExists(id) {
    return this.exists(id)
  }

  // PRODUCTS COUNT

  getProductsCount() {
    return this.getCount()
  }
}
