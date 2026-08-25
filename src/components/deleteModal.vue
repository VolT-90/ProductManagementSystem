<template>
  <Dialog
    v-model:visible="visible"
    modal
    :closable="false"
    header="Delete Product"
    :style="{ width: '26rem' }"
  >
    <div class="flex flex-col gap-4">
      <p class="text-surface-500 dark:text-surface-400 text-sm mt-0 mb-0">
        This action cannot be undone. Are you really sure you want to delete
        the product?
      </p>

      <div class="flex justify-end gap-2">
        <Button
          severity="secondary"
          @click="visible = false"
        >
          Cancel
        </Button>

        <Button
          type="button"
          severity="danger"
          @click="confirmDelete"
        >
          Delete
        </Button>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { Button, Dialog } from 'primevue'
import { computed } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },

  productId: {
    type: [String, Number],
    default: null,
  },
})

const emit = defineEmits([
  'update:visible',
  'confirm',
])

const visible = computed({
  get: () => props.visible,

  set: (value) => {
    emit('update:visible', value)
  },
})

const confirmDelete = () => {
  emit('confirm', props.productId)
}
</script>