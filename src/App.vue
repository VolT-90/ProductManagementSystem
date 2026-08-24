<script setup>
import {
  Button,
  Column,
  DataTable,
  Dialog,
  FileUpload,
  InputIcon,
  InputText,
  Label,
  Tag,
  Select,
  Message,
} from 'primevue'
import RadioButton from 'primevue/radiobutton'
import Search from '@primeicons/vue/search'
import IconField from 'primevue/iconfield'
import CloudUpload from '@primeicons/vue/cloud-upload'
import Times from '@primeicons/vue/times'
import { ref } from 'vue'
import { onMounted } from 'vue'
import { ProductService } from '@/service/ProductService'

const value1 = ref('')

const products = ref([])

const deleteVisible = ref(false)

const createAndUpdateVisible = ref(false)

const category = ref(null)

const categories = ref(['Accessories', 'Electronics', 'Clothing', 'Fitness', 'Home'])

const fu = ref()

const productService = new ProductService()

const productForm = ref({
  name: '',
  description: '',
  category: null,
  price: '',
  quantity: '',
  inventoryStatus: 'INSTOCK',
  rating: 0,
  image: '',
})

// Image selection and upload
const selectedImage = ref(null)

const handleImageSelect = (event) => {
  const file = event.files?.[0]

  if (!file) {
    selectedImage.value = null
    return
  }

  const reader = new FileReader()

  reader.onload = () => {
    selectedImage.value = reader.result
  }

  reader.readAsDataURL(file)
}

const resetProductForm = () => {
  productForm.value = {
    name: '',
    description: '',
    category: null,
    price: '',
    quantity: '',
    inventoryStatus: 'INSTOCK',
    rating: 0,
    image: '',
  }

  selectedImage.value = null

  if (fu.value) {
    fu.value.clear()
  }
}

const createProduct = () => {
  try {
    const newProduct = productService.createProduct({
      name: productForm.value.name.trim(),
      description: productForm.value.description.trim(),
      category: productForm.value.category,
      price: Number(productForm.value.price),
      quantity: Number(productForm.value.quantity),
      inventoryStatus: productForm.value.inventoryStatus,
      rating: Number(productForm.value.rating),
      image: selectedImage.value,
    })

    products.value = [...products.value, newProduct]

    createAndUpdateVisible.value = false

    resetProductForm()
  } catch (error) {
    console.error('Failed to create product:', error)
  }
}

// Delete Function
const deleteProductId = ref(null)

const deleteProduct = (productId) => {
  try {
    productService.deleteProduct(productId)

    products.value = products.value.filter((product) => String(product.id) !== String(productId))

    deleteProductId.value = null
    deleteVisible.value = false
  } catch (error) {
    console.error('Failed to delete product:', error)
  }
}

const getSeverity = (status) => {
  switch (status) {
    case 'INSTOCK':
      return 'success'
    case 'LOWSTOCK':
      return 'warn'
    case 'OUTOFSTOCK':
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

// Image Upload
const onChoose = () => {
  fu.value.choose()
}
const onUpload = () => {
  fu.value.upload()
}
const onClear = () => {
  fu.value.clear()
}
const formatSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

onMounted(() => {
  productService.initializeData()

  products.value = productService.getProducts()
})
</script>

<template>
  <section class="product-catalog-container !my-4 p-6 rounded-xl relative">
    <!-- Header -->
    <header class="text-center md:text-left">
      <h2 class="font-bold text-xl">Products</h2>
      <p class="text-sm text-slate-600">Manage your product catalog</p>
    </header>

    <!-- Options -->.

    <div
      class="options !my-3 p-4 rounded-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      <!-- Buttons -->
      <div class="buttons-section flex gap-2 shrink-0">
        <Button
          class="md:!px-7 md:!py-1 grow-1"
          severity="success"
          @click="createAndUpdateVisible = true"
        >
          + New
        </Button>

        <Button class="md:!px-7 md:!py-1 grow-1" severity="danger"> Delete </Button>

        <Button
          class="md:!px-7 md:!py-1 grow-1 !bg-slate-200 hover:!bg-slate-300"
          severity="secondary"
        >
          Export
        </Button>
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
        :value="products"
        paginator
        :rows="5"
        :rowsPerPageOptions="[5, 10, 20]"
        class="products-table"
      >
        <!-- IMAGE -->
        <Column header="Image" class="image-column">
          <template #body="{ data }">
            <img
              :src="
                data.image?.startsWith('data:')
                  ? data.image
                  : `https://primefaces.org/cdn/primevue/images/product/${data.image}`
              "
              :alt="data.name"
              class="h-10 w-10 rounded-md object-cover"
            />
          </template>
        </Column>

        <!-- CODE -->
        <Column field="code" header="Code" class="code-column" />

        <!-- NAME -->
        <Column header="Name" class="name-column">
          <template #body="{ data }">
            <span class="font-semibold text-slate-800">
              {{ data.name }}
            </span>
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
                @click="createAndUpdateVisible = true"
              />

              <Button
                icon="pi pi-trash"
                type="button"
                severity="danger"
                variant="text"
                @click="((deleteProductId = data.id), (deleteVisible = true))"
                class="!bg-red-100 !h-8 !w-8 hover:!bg-red-300"
              />
            </div>
          </template>
        </Column>
      </DataTable>

      <!-- Dialouges -->
      <!-- Delete Dialouges -->
      <Dialog
        v-model:visible="deleteVisible"
        modal
        :closable="false"
        header="Delete Product"
        :style="{ width: '26rem' }"
      >
        <div class="flex flex-col gap-4">
          <p class="text-surface-500 dark:text-surface-400 text-sm mt-0 mb-0">
            This action cannot be undone. Are you really sure you want to delete the product?
          </p>
          <div class="flex justify-end gap-2">
            <Button severity="secondary" @click="deleteVisible = false">Cancel</Button>
            <Button type="button" severity="danger" @click="deleteProduct(deleteProductId)"
              >Delete</Button
            >
          </div>
        </div>
      </Dialog>

      <!-- Create and Update Product Dialouge -->
      <Dialog
        v-model:visible="createAndUpdateVisible"
        modal
        header="Product Details"
        :draggable="false"
        class="w-[95vw] sm:w-[90vw] md:w-[680px] lg:w-[760px] max-w-[760px] !rounded-lg overflow-hidden"
        :pt="{
          root: {
            class: 'max-h-[90vh]',
          },
          header: {
            class: 'px-5 py-4 sm:px-6 sm:py-5',
          },
          content: {
            class: 'px-5 py-4 sm:px-6 sm:py-5 overflow-y-auto',
          },
          footer: {
            class: 'px-5 py-4 sm:px-6 sm:py-5',
          },
        }"
      >
        <div class="w-full min-w-0 overflow-x-hidden">
          <!-- Image + Name + Description -->
          <div class="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-5 sm:gap-6">
            <!-- Image -->
            <div class="w-[150px] shrink-0">
              <FileUpload
                ref="fu"
                name="image"
                :multiple="false"
                accept="image/*"
                :maxFileSize="1000000"
                mode="advanced"
                @select="handleImageSelect"
                :pt="{
                  root: {
                    class:
                      '!w-[68px] !h-[68px] !border !border-dashed !border-slate-300 !rounded-md !bg-slate-50',
                  },
                  header: {
                    class: 'hidden!',
                  },
                  content: {
                    class: '!p-0 !w-full !h-full !border-0',
                  },
                }"
              >
                <!-- Selected File -->
                <template #content="{ files, removeFileCallback, messages }">
                  <!-- Errors -->
                  <div
                    v-if="messages?.length"
                    class="absolute left-0 top-full z-10 mt-1 w-[200px] flex flex-col gap-1"
                  >
                    <Message
                      v-for="msg of messages"
                      :key="msg"
                      severity="error"
                      class="!text-[10px]"
                    >
                      {{ msg }}
                    </Message>
                  </div>

                  <!-- Selected Image -->
                  <div v-if="files.length" class="relative w-full h-full">
                    <img
                      :src="files[0].objectURL"
                      :alt="files[0].name"
                      class="w-full h-full object-cover rounded-md"
                    />

                    <Button
                      type="button"
                      iconOnly
                      rounded
                      severity="danger"
                      size="small"
                      class="!absolute !-right-2 !-top-2 !w-5 !h-5 !p-0"
                      @click="removeFileCallback(0)"
                    >
                      <Times :size="10" />
                    </Button>
                  </div>
                </template>

                <!-- Empty -->
                <template #empty>
                  <div
                    class="w-full h-full flex items-center justify-center cursor-pointer"
                    @click="onChoose"
                  >
                    <CloudUpload :size="22" class="text-slate-400" />
                  </div>
                </template>
              </FileUpload>

              <!-- File Name -->
              <p
                v-if="fu?.files?.length"
                class="mt-1 w-[68px] text-[9px] text-slate-500 text-center truncate"
                :title="fu.files[0].name"
              >
                {{ fu.files[0].name }}
              </p>

              <p v-else class="mt-1 w-[68px] text-[9px] text-slate-400 text-center truncate">
                product-image.jpg
              </p>
            </div>

            <!-- Name + Description -->
            <div class="flex flex-col gap-4 min-w-0">
              <div class="flex flex-col gap-1.5">
                <Label class="text-sm font-semibold"> Name </Label>

                <InputText
                  placeholder="e.g. Bamboo Watch"
                  v-model="productForm.name"
                  class="!w-full !h-10 !text-sm"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <Label class="text-sm font-semibold"> Description </Label>

                <InputText
                  placeholder="Product description..."
                  v-model="productForm.description"
                  rows="5"
                  class="!w-full !resize-none !text-sm"
                />
              </div>
            </div>
          </div>

          <!-- Category + Price -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mt-5">
            <div class="flex flex-col gap-1.5 min-w-0">
              <Label class="text-sm font-semibold"> Category </Label>

              <Select
                v-model="productForm.category"
                :options="categories"
                placeholder="Select a category"
                class="!w-full"
              />
            </div>

            <div class="flex flex-col gap-1.5 min-w-0">
              <Label class="text-sm font-semibold"> Price </Label>

              <InputText v-model="productForm.price" class="!w-full !h-10 !text-sm" />
            </div>
          </div>

          <!-- Quantity + Inventory -->
          <div class="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-4 sm:gap-5 mt-5">
            <!-- Quantity -->
            <div class="flex flex-col gap-1.5 min-w-0">
              <Label class="text-sm font-semibold"> Quantity </Label>

              <InputText v-model="productForm.quantity" class="!w-full !h-10 !text-sm" />
            </div>

            <!-- Inventory Status -->
            <div class="flex flex-col gap-1.5 min-w-0">
              <Label class="text-sm font-semibold"> Inventory Status </Label>

              <div class="flex flex-wrap items-center gap-x-6 gap-y-3 min-h-10">
                <div class="flex items-center gap-2">
                  <RadioButton
                    inputId="inStock"
                    name="stock"
                    v-model="productForm.inventoryStatus"
                    value="InStock"
                  />

                  <Label for="inStock" class="text-sm whitespace-nowrap"> In Stock </Label>
                </div>

                <div class="flex items-center gap-2">
                  <RadioButton
                    inputId="lowStock"
                    name="stock"
                    v-model="productForm.inventoryStatus"
                    value="LowStock"
                  />

                  <Label for="lowStock" class="text-sm whitespace-nowrap"> Low Stock </Label>
                </div>

                <div class="flex items-center gap-2">
                  <RadioButton
                    inputId="outStock"
                    name="stock"
                    v-model="productForm.inventoryStatus"
                    value="OutStock"
                  />

                  <Label for="outStock" class="text-sm whitespace-nowrap"> Out of Stock </Label>
                </div>
              </div>
            </div>
          </div>

          <!-- Error -->
          <div class="border-t border-slate-200 mt-5 pt-4">
            <p class="text-xs italic text-red-500">Name is required.</p>
          </div>
        </div>

        <!-- Footer -->
        <template #footer>
          <div class="flex justify-end gap-3 w-full">
            <Button
              severity="secondary"
              class="!h-10 !px-6 sm:!px-7 !text-sm"
              @click="createAndUpdateVisible = false"
            >
              Cancel
            </Button>

            <Button class="!h-10 !px-7 sm:!px-8 !text-sm" @click="createProduct"> Save </Button>
          </div>
        </template>
      </Dialog>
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

<style scoped></style>
