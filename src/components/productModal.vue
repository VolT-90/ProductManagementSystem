<template>
  <Dialog
    v-model:visible="dialogVisible"
    modal
    :header="mode === 'create' ? 'Create Product' : 'Update Product'"
    :draggable="false"
    class="w-[95vw] sm:w-[90vw] md:w-[680px] lg:w-[760px] max-w-[760px] !rounded-lg overflow-hidden"
    :pt="{
      root: { class: 'max-h-[90vh]' },
      header: { class: 'px-5 py-4 sm:px-6 sm:py-5' },
      content: { class: 'px-5 py-4 sm:px-6 sm:py-5 overflow-y-auto' },
      footer: { class: 'px-5 py-4 sm:px-6 sm:py-5' },
    }"
  >
    <div class="w-full min-w-0 overflow-x-hidden">

      <!-- Name + Description -->
      <div class="flex flex-col gap-4 w-full">

        <div class="flex flex-col gap-1.5">
          <Label class="text-sm font-semibold">
            Name
          </Label>

          <InputText
            v-model="productForm.name"
            placeholder="e.g. Bamboo Watch"
            class="!w-full !h-10 !text-sm"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <Label class="text-sm font-semibold">
            Description
          </Label>

          <InputText
            v-model="productForm.description"
            placeholder="Product description..."
            class="!w-full !text-sm"
          />
        </div>

      </div>

      <!-- Category + Price -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mt-5">

        <div class="flex flex-col gap-1.5 min-w-0">
          <Label class="text-sm font-semibold">
            Category
          </Label>

          <Select
            v-model="productForm.category"
            :options="categories"
            placeholder="Select a category"
            class="!w-full"
          />
        </div>

        <div class="flex flex-col gap-1.5 min-w-0">
          <Label class="text-sm font-semibold">
            Price
          </Label>

          <InputText
            v-model="productForm.price"
            type="number"
            class="!w-full !h-10 !text-sm"
          />
        </div>

      </div>

      <!-- Quantity + Inventory -->
      <div class="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-4 sm:gap-5 mt-5">

        <div class="flex flex-col gap-1.5 min-w-0">
          <Label class="text-sm font-semibold">
            Quantity
          </Label>

          <InputText
            v-model="productForm.quantity"
            type="number"
            class="!w-full !h-10 !text-sm"
          />
        </div>

        <div class="flex flex-col gap-1.5 min-w-0">
          <Label class="text-sm font-semibold">
            Inventory Status
          </Label>

          <div class="flex flex-wrap items-center gap-x-6 gap-y-3 min-h-10">

            <div class="flex items-center gap-2">
              <RadioButton
                inputId="inStock"
                name="stock"
                v-model="productForm.inventoryStatus"
                value="INSTOCK"
              />

              <Label
                for="inStock"
                class="text-sm whitespace-nowrap"
              >
                In Stock
              </Label>
            </div>

            <div class="flex items-center gap-2">
              <RadioButton
                inputId="lowStock"
                name="stock"
                v-model="productForm.inventoryStatus"
                value="LOWSTOCK"
              />

              <Label
                for="lowStock"
                class="text-sm whitespace-nowrap"
              >
                Low Stock
              </Label>
            </div>

            <div class="flex items-center gap-2">
              <RadioButton
                inputId="outStock"
                name="stock"
                v-model="productForm.inventoryStatus"
                value="OUTOFSTOCK"
              />

              <Label
                for="outStock"
                class="text-sm whitespace-nowrap"
              >
                Out of Stock
              </Label>
            </div>

          </div>
        </div>

      </div>

      <!-- Error -->
      <div
        v-if="errorMessage"
        class="border-t border-slate-200 mt-5 pt-4"
      >
        <p class="text-xs italic text-red-500">
          {{ errorMessage }}
        </p>
      </div>

    </div>

    <!-- Footer -->
    <template #footer>
      <div class="flex justify-end gap-3 w-full">

        <Button
          severity="secondary"
          class="!h-10 !px-6 sm:!px-7 !text-sm"
          @click="closeModal"
        >
          Cancel
        </Button>

        <Button
          class="!h-10 !px-7 sm:!px-8 !text-sm"
          @click="saveProduct"
        >
          {{ mode === 'create' ? 'Create' : 'Update' }}
        </Button>

      </div>
    </template>

  </Dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ProductService } from '@/service/ProductService'
import {
  Button,
  Dialog,
  InputText,
  Label,
  Select,
  RadioButton,
} from 'primevue'

const props = defineProps({
  categories: {
    type: Array,
    default: () => [],
  },

  visible: {
    type: Boolean,
    default: false,
  },

  mode: {
    type: String,
    default: 'create',
    validator: (value) => ['create', 'update'].includes(value),
  },

  product: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits([
  'update:visible',
  'saved',
])

const dialogVisible = computed({
  get: () => props.visible,

  set: (value) => {
    emit('update:visible', value)
  },
})

const productService = new ProductService()

const errorMessage = ref('')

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

  errorMessage.value = ''
}

const fillProductForm = (product) => {
  if (!product) {
    resetProductForm()
    return
  }

  productForm.value = {
    name: product.name ?? '',
    description: product.description ?? '',
    category: product.category ?? null,
    price: product.price ?? '',
    quantity: product.quantity ?? '',
    inventoryStatus: product.inventoryStatus ?? 'INSTOCK',
    rating: product.rating ?? 0,
    image: product.image ?? '',
  }

  errorMessage.value = ''
}

watch(
  [() => props.visible, () => props.mode, () => props.product],
  ([visible, mode, product]) => {
    if (!visible) return

    if (mode === 'update' && product) {
      fillProductForm(product)
    } else {
      resetProductForm()
    }
  },
)

const closeModal = () => {
  dialogVisible.value = false
  resetProductForm()
}

const saveProduct = () => {
  errorMessage.value = ''

  if (!productForm.value.name.trim()) {
    errorMessage.value = 'Name is required.'
    return
  }

  try {
    const data = {
      name: productForm.value.name.trim(),
      description: productForm.value.description.trim(),
      category: productForm.value.category,
      price: Number(productForm.value.price),
      quantity: Number(productForm.value.quantity),
      inventoryStatus: productForm.value.inventoryStatus,
      rating: Number(productForm.value.rating),
      image: productForm.value.image,
    }

    let savedProduct

    if (props.mode === 'create') {
      savedProduct = productService.createProduct(data)
    } else {
      savedProduct = productService.updateProduct(
        props.product.id,
        data
      )
    }

    emit('saved', savedProduct)

    closeModal()

  } catch (error) {
    console.error('Failed to save product:', error)

    errorMessage.value = error.message
  }
}
</script>