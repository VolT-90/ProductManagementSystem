import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000'
})

export const ProductService = {
  async getProducts() {
    const response = await api.get('/products')
    return response.data
  },

  async createProduct(product) {
    const response = await api.post('/products', product)
    return response.data
  },

  async updateProduct(id, product) {
    const response = await api.put(`/products/${id}`, product)
    return response.data
  },

  async deleteProduct(id) {
    await api.delete(`/products/${id}`)
  }
}