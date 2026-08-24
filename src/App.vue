<script setup>
import { Button, Column, DataTable, Dialog, FileUpload, InputIcon, InputText, Label, Tag } from 'primevue'
import Select from 'primevue/select'
import RadioButton from 'primevue/radiobutton'
import Search from '@primeicons/vue/search'
import IconField from 'primevue/iconfield'
import CloudUpload from '@primeicons/vue/cloud-upload'
import Times from '@primeicons/vue/times'
import { ref } from 'vue'
import { onMounted } from 'vue'
import { ProductService } from '@/service/ProductService'

const value1 = ref('')

const products = ref()

const deleteVisible = ref(false)

const createAndUpdateVisible = ref(false)

const category = ref(null)

const categories = ref(['Accessories', 'Electronics', 'Clothing', 'Fitness', 'Home'])

const fu = ref()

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
  ProductService.getProducts().then((data) => (products.value = data))
})
</script>

<template>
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
              :src="`https://primefaces.org/cdn/primevue/images/product/${data.image}`"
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
          <template #body>
            <div class="flex items-center gap-2">
              <Button
                icon="pi pi-pencil"
                severity="info"
                variant="text"
                class="!bg-blue-100 !h-8 !w-8 hover:!bg-blue-300"
                @click="createAndUpdateVisible = true"
              />

              <Button
                icon="pi pi-trash"
                severity="danger"
                variant="text"
                @click="deleteVisible = true"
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
            <Button severity="danger" @click="deleteVisible = false">Delete</Button>
          </div>
        </div>
      </Dialog>

      <!-- Create and Update Product Dialouge -->
      <Dialog
        v-model:visible="createAndUpdateVisible"
        modal
        header="Product Details"
        :draggable="false"
        class="w-[95vw] sm:w-[700px] lg:w-[760px] max-w-[760px] !border-t-[6px] !border-t-blue-500 !rounded-md overflow-hidden"
      >
        <div class="w-full min-w-0 overflow-x-hidden min-h-[500px]">
          <!-- Image + Name + Description -->
          <div class="grid grid-cols-1 sm:grid-cols-[170px_minmax(0,1fr)] gap-6">
            <!-- Image -->
            <div class="max-w-md mx-auto">
              <FileUpload
                ref="fu"
                name="demo[]"
                url="/api/upload"
                :multiple="true"
                accept="image/*"
                :maxFileSize="1000000"
                mode="advanced"
                :pt="{
                  root: { class: 'border! border-dashed!' },
                  header: { class: 'hidden!' },
                  content: { class: 'p-8!' },
                }"
              >
                <template #content="{ files, removeFileCallback, messages }">
                  <div v-if="messages?.length" class="flex flex-col gap-2">
                    <Message v-for="msg of messages" :key="msg" severity="error">{{ msg }}</Message>
                  </div>
                  <div v-if="files.length" class="flex flex-col gap-4">
                    <div class="flex items-center justify-between">
                      <span class="text-sm text-muted-color"
                        >{{ files.length }} file(s) selected</span
                      >
                      <div class="flex items-center gap-2">
                        <Button variant="text" size="small" @click="onUpload">Upload</Button>
                        <Button variant="text" size="small" severity="danger" @click="onClear"
                          >Clear all</Button
                        >
                      </div>
                    </div>
                    <div class="flex flex-col gap-2">
                      <div
                        v-for="(file, index) of files"
                        :key="file.name + file.size"
                        class="flex items-center justify-between p-3 rounded-lg bg-surface-50 dark:bg-surface-800"
                      >
                        <div class="flex items-center gap-3">
                          <CloudUpload class="text-primary shrink-0" />
                          <div class="flex flex-col">
                            <span class="text-sm font-medium">{{ file.name }}</span>
                            <span class="text-xs text-muted-color">{{
                              formatSize(file.size)
                            }}</span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          iconOnly
                          variant="text"
                          severity="secondary"
                          size="small"
                          rounded
                          @click="removeFileCallback(index)"
                        >
                          <Times />
                        </Button>
                      </div>
                    </div>
                  </div>
                </template>
                <template #empty>
                  <div
                    class="flex flex-col items-center justify-center gap-3 py-8 cursor-pointer"
                    @click="onChoose"
                  >
                    <CloudUpload :size="48" class="text-muted-color" />
                    <div class="text-center">
                      <p class="text-lg font-medium mt-0 mb-1">Drop files here</p>
                      <p class="text-sm text-muted-color m-0">or click to browse</p>
                    </div>
                  </div>
                </template>
              </FileUpload>
            </div>

            <!-- Name + Description -->
            <div class="flex flex-col gap-3 min-w-0">
              <div class="flex flex-col gap-1">
                <Label class="text-sm font-semibold"> Name </Label>

                <InputText placeholder="e.g. Bamboo Watch" class="!w-full !h-10 !text-sm" />
              </div>

              <div class="flex flex-col gap-1">
                <Label class="text-sm font-semibold"> Description </Label>

                <InputText
                  placeholder="Product description..."
                  rows="4"
                  class="!w-full !resize-none !text-sm !pb-10"
                />
              </div>
            </div>
          </div>

          <!-- Category + Price -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
            <div class="flex flex-col gap-1 min-w-0">
              <Label class="text-sm font-semibold"> Category </Label>

              <Select
                placeholder="Select a category"
                v-model="category"
                :options="categories"
                class="!w-full"
              />
            </div>

            <div class="flex flex-col gap-1 min-w-0">
              <Label class="text-sm font-semibold"> Price </Label>

              <InputText value="$ 65.00" class="!w-full !h-10 !text-sm" />
            </div>
          </div>

          <!-- Quantity + Inventory -->
          <div class="grid grid-cols-1 sm:grid-cols-[170px_minmax(0,1fr)] gap-5 mt-4">
            <!-- Quantity -->
            <div class="flex flex-col gap-1 min-w-0">
              <Label class="text-sm font-semibold"> Quantity </Label>

              <InputText value="6" class="!w-full !h-10 !text-sm" />
            </div>

            <!-- Inventory Status -->
            <div class="flex flex-col gap-1 min-w-0">
              <Label class="text-sm font-semibold"> Inventory Status </Label>

              <div class="flex flex-wrap items-center gap-x-8 gap-y-3 min-h-10">
                <div class="flex items-center gap-2">
                  <RadioButton inputId="inStock" name="stock" value="inStock" />

                  <Label for="inStock" class="text-sm whitespace-nowrap"> In Stock </Label>
                </div>

                <div class="flex items-center gap-2">
                  <RadioButton inputId="lowStock" name="stock" value="lowStock" />

                  <Label for="lowStock" class="text-sm whitespace-nowrap"> Low Stock </Label>
                </div>

                <div class="flex items-center gap-2">
                  <RadioButton inputId="outStock" name="stock" value="outStock" />

                  <Label for="outStock" class="text-sm whitespace-nowrap"> Out of Stock </Label>
                </div>
              </div>
            </div>
          </div>

          <!-- Line + Error -->
          <div class="border-t border-slate-200 mt-5 pt-4">
            <p class="text-xs italic text-red-500">Name is required.</p>
          </div>
        </div>

        <!-- Footer -->
        <template #footer>
          <div class="flex justify-end gap-3 w-full">
            <Button
              severity="secondary"
              class="!h-10 !px-7 !text-sm"
              @click="createAndUpdateVisible = false"
            >
              Cancel
            </Button>

            <Button class="!h-10 !px-8 !text-sm"> Save </Button>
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
