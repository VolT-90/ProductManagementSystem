<template>
  <!-- Modals -->
  <ProductModal
  :categories="categories"
  :mode="productModalMode"
  :product="selectedProduct"
  v-model:visible="createAndUpdateVisible"
  @saved="handleProductSaved"
/>
  <DeleteModal
    v-model:visible="deleteVisible"
    :product-id="deleteProductId"
    @confirm="deleteProduct"/>

  <section class="product-catalog-container !my-4 p-6 rounded-xl relative">
    <!-- Header -->
    <header class="text-center md:text-left">
      <h2 class="font-bold text-xl">Products</h2>
      <p class="text-sm text-slate-600">Manage your product catalog</p>
    </header>

    <!-- Options -->

    <div
      class="options !my-3 p-4 rounded-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      <!-- Buttons -->
      <div class="buttons-section flex gap-2 shrink-0">
        <Button class="md:!px-7 md:!py-1 grow-1" severity="success" @click="add()"> + New </Button>
      </div>

      <!-- Search -->
      <div class="search-section w-full md:w-auto md:min-w-0">
        <IconField class="w-full md:w-80">
          <InputIcon>
            <Search />
          </InputIcon>

          <InputText
            v-model="value1"
            type="text"
            placeholder="Search Products..."
            class="w-full focus-within:!border-slate-500"
          />
        </IconField>
      </div>
    </div>

    <!-- Table -->
    <div class="w-full">
      <DataTable
        :value="filteredProducts"
        paginator
        :rows="5"
        :rowsPerPageOptions="[5, 10, 20]"
        class="products-table"
      >

        <!-- CODE -->
        <Column field="code" header="Code" class="code-column" />

        <!-- NAME -->
        <Column header="Name" class="name-column">
          <template #body="{ data }">
            <span class="font-semibold text-slate-800" v-html="highlightText(data.name)"></span>
          </template>
        </Column>

        <!-- CATEGORY -->
        <Column header="Category" class="category-column">
          <template #body="{ data }">
            <span class="text-slate-700">
              {{ data.category }}
            </span>
          </template>
        </Column>

        <!-- PRICE -->
        <Column header="Price" class="price-column">
          <template #body="{ data }">
            <span class="font-semibold text-slate-800"> ${{ data.price }} </span>
          </template>
        </Column>

        <!-- RATING -->
        <Column header="Rating">
          <template #body="{ data }">
            <div class="flex gap-0.5">
              <i
                v-for="star in 5"
                :key="star"
                class="pi text-xs [-webkit-text-stroke:1px_#f59e0b]"
                :class="
                  star <= data.rating ? 'pi-star-fill text-amber-500' : 'pi-star text-slate-300'
                "
              ></i>
            </div>
          </template>
        </Column>

        <!-- STATUS -->
        <Column header="Status" class="status-column">
          <template #body="{ data }">
            <Tag
              :value="getSeverityLabel(data.inventoryStatus)"
              :severity="getSeverity(data.inventoryStatus)"
              class="!rounded-xl !px-3"
            />
          </template>
        </Column>

        <!-- ACTIONS -->
        <Column header="Actions" class="actions-column">
          <template #body="{ data }">
            <div class="flex items-center gap-2">
              <Button
                icon="pi pi-pencil"
                type="button"
                severity="info"
                variant="text"
                class="!bg-blue-100 !h-8 !w-8 hover:!bg-blue-300"
                 @click="editProduct(data)"
              />

              <Button
                icon="pi pi-trash"
                @click="openDeleteModal(data.id)"
                type="button"
                severity="danger"
                variant="text"
                class="!bg-red-100 !h-8 !w-8 hover:!bg-red-300"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </section>

  <!-- Footer Text -->
  <div class="footer w-full flex justify-center absolute bottom-2">
    <div class="inner">
      <p class="text-slate-400 italic text-sm">
        Fig. 1 — Product list (PrimeVue DataTable) with toolbar, search, status tags, and pagination
      </p>
    </div>
  </div>
</template>

<script setup>
import {
  Button,
  Column,
  DataTable,
  InputIcon,
  InputText,
  Tag,
} from 'primevue'
import { ref ,computed} from 'vue'
import { onMounted } from 'vue'
import { ProductService } from '@/service/ProductService'
import ProductModal from '@/components/productModal.vue'
import DeleteModal from '@/components/deleteModal.vue'

const value1 = ref('')

const products = ref([])
const filteredProducts = computed(() => {
  const search = value1.value.trim().toLowerCase()

  if (!search) {
    return products.value
  }

  return products.value.filter((product) =>
    String(product.name || '')
      .toLowerCase()
      .includes(search)
  )
})

const highlightText = (text) => {
  if (!value1.value.trim()) {
    return text
  }

  const search = value1.value.trim()

  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  const regex = new RegExp(`(${escapedSearch})`, 'gi')

  return String(text).replace(
    regex,
    '<mark class="bg-yellow-200 text-slate-900 rounded px-0.5">$1</mark>'
  )
}

const deleteVisible = ref(false)
const deleteProductId = ref(null) 

const productService = new ProductService()

const createAndUpdateVisible = ref(false)
const productModalMode = ref('create')
const selectedProduct = ref(null)



const categories = ref(['Accessories', 'Electronics', 'Clothing', 'Fitness', 'Home'])

const fu = ref()

//open delete modal
const openDeleteModal = (productId) => {
  deleteProductId.value = productId
  deleteVisible.value = true
}

const deleteProduct = (productId) => {
  try {
    products.value = productService.deleteProduct(productId)

    deleteProductId.value = null
    deleteVisible.value = false
  } catch (error) {
    console.error('Failed to delete product:', error)
  }
}


// Product Form

const productForm = ref({
  name: '',
  description: '',
  category: null,
  price: '',
  quantity: '',
  inventoryStatus: 'InStock',
  rating: 0,
  image: '',
})

const add = () => {
  productModalMode.value = 'create'
  selectedProduct.value = null
  createAndUpdateVisible.value = true
}

const editProduct = (product) => {
  productModalMode.value = 'update'
  selectedProduct.value = { ...product }
  createAndUpdateVisible.value = true
}

const handleProductSaved = (savedProduct) => {
  products.value = productService.getProducts()
}

const getSeverity = (status) => {
  switch (status) {
    case 'INSTOCK':
    case 'InStock':
      return 'success'

    case 'LOWSTOCK':
    case 'LowStock':
      return 'warn'

    case 'OUTOFSTOCK':
    case 'OutStock':
      return 'danger'

    default:
      return 'secondary'
  }
}
const getSeverityLabel = (status) => {
  switch (status) {
    case 'INSTOCK':
      return 'In Stock'
    case 'LOWSTOCK':
      return 'Low Stock'
    case 'OUTOFSTOCK':
      return 'Out of Stock'
    default:
      return status
  }
}


onMounted(() => {
  productService.initializeData()

  products.value = productService.getProducts()
})
</script>

<style scoped></style>
