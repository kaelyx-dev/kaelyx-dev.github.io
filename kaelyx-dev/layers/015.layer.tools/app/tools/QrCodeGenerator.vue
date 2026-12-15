<template>
  <BaseColumn gap="m" class="qr-code-generator">
    <!-- Input -->
    <FormInput v-model="textInput" label="Enter text for QR code" autocomplete="off" />

    <!-- Config -->
    <BaseRow :columns="3" min-item-width="10rem" gap="s">
      <FormInput
        v-model="sizeInput"
        type="number"
        label="Size (px)"
        :hint="`${MIN_SIZE} to ${MAX_SIZE}`"
        :constraints="{ min: MIN_SIZE, max: MAX_SIZE }"
      />
      <FormInput
        v-model="borderInput"
        type="number"
        label="Border (modules)"
        :hint="`${MIN_BORDER} to ${MAX_BORDER}, 4 recommended`"
        :constraints="{ min: MIN_BORDER, max: MAX_BORDER }"
      />
      <FormSelect
        v-model="errorCorrection"
        label="Error correction"
        :options="ERROR_CORRECTION_OPTIONS"
      />
      <FormColour v-model="foreground" label="Foreground colour" />
      <FormColour v-model="background" label="Background colour" :disabled="transparent" />
      <FormCheckboxGroup
        v-model="backgroundOptions"
        label="Background"
        :options="BACKGROUND_OPTIONS"
      />
    </BaseRow>

    <!-- Output Canvas -->
    <canvas
      ref="canvasRef"
      :class="['qr-code-generator__canvas', { 'qr-code-generator__canvas--transparent': transparent }]"
    />

    <!-- Export -->
    <BaseRow justify="start" gap="s">
      <BaseAction type="secondary" @click="downloadPng">Download PNG</BaseAction>
      <BaseAction type="secondary" @click="downloadSvg">Download SVG</BaseAction>
      <BaseAction type="secondary" @click="copyPng">Copy PNG</BaseAction>
      <BaseAction type="secondary" @click="copySvg">Copy SVG</BaseAction>
    </BaseRow>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { clamp, debounce } from '@kaelyx/ts-kit'
import QRCode, { type QRCodeErrorCorrectionLevel } from 'qrcode'
import type { FormOption } from '#layers/form/shared/types/form.types'

defineToolMeta({
  name: 'QR Code Generator',
  description: 'Generate QR codes from text input',
  keywords: ['QR Code', 'Generator', 'QRCode', 'QR', 'Code'],
})

const MIN_SIZE = 64
const MAX_SIZE = 1024
const MIN_BORDER = 0
const MAX_BORDER = 16
const FILENAME = 'qr-code'

const ERROR_CORRECTION_OPTIONS: FormOption[] = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
]

const BACKGROUND_OPTIONS: FormOption[] = [{ value: 'transparent', label: 'Transparent' }]

/** Fully transparent, as 8-digit hex. */
const TRANSPARENT = '#00000000'

const interactive = useInteractive()
const toast = useToast()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const textInput = ref<string | number>('sample text')
const sizeInput = ref<string | number>(256)
const borderInput = ref<string | number>(4)
const errorCorrection = ref('M')
const foreground = ref('#000000')
const background = ref('#ffffff')
const backgroundOptions = ref<string[]>([])

const transparent = computed(() => backgroundOptions.value.includes('transparent'))
const text = computed(() => String(textInput.value))

/** Clamps a number input, using the fallback when it is empty or not a number. */
function clampInput(value: string | number, min: number, max: number, fallback: number) {
  const number = value === '' ? NaN : Number(value)
  return Number.isNaN(number) ? fallback : clamp(number, { min, max }) ?? fallback
}

/** Options shared by the canvas, PNG and SVG output, so all three match. */
const qrOptions = computed(() => ({
  width: clampInput(sizeInput.value, MIN_SIZE, MAX_SIZE, MIN_SIZE),
  margin: clampInput(borderInput.value, MIN_BORDER, MAX_BORDER, 4),
  errorCorrectionLevel: errorCorrection.value as QRCodeErrorCorrectionLevel,
  color: { dark: foreground.value, light: transparent.value ? TRANSPARENT : background.value },
}))

/** Draws the QR code; skipped until the canvas is mounted or when the input is empty. */
function renderQrCode() {
  if (!canvasRef.value || !text.value) return

  QRCode.toCanvas(canvasRef.value, text.value, qrOptions.value, (error: Error | null | undefined) => {
    if (error) console.error(error)
  })
}

const renderQrCodeDebounced = debounce(renderQrCode, { debounceMs: 200 })

onMounted(renderQrCode)
watch([text, qrOptions], () => renderQrCodeDebounced())
onBeforeUnmount(() => renderQrCodeDebounced.cancel())

/** Returns the canvas with any waiting redraw applied, or null when there is nothing to export. */
function currentCanvas() {
  renderQrCodeDebounced.flush()
  if (canvasRef.value && text.value) return canvasRef.value
  toast.warning('Enter some text first.')
  return null
}

function toSvg() {
  return QRCode.toString(text.value, { ...qrOptions.value, type: 'svg' })
}

async function downloadPng() {
  const canvas = currentCanvas()
  if (!canvas) return
  interactive.downloadBlob(await interactive.canvasToBlob(canvas), `${FILENAME}.png`)
}

async function downloadSvg() {
  if (!currentCanvas()) return
  interactive.downloadText(await toSvg(), `${FILENAME}.svg`, 'image/svg+xml')
}

async function copyPng() {
  const canvas = currentCanvas()
  if (!canvas) return
  const copied = await interactive.copyPngToClipboard(interactive.canvasToBlob(canvas))
  notifyCopy(copied, 'PNG')
}

async function copySvg() {
  if (!currentCanvas()) return
  notifyCopy(await interactive.copySvgToClipboard(await toSvg()), 'SVG')
}

function notifyCopy(copied: boolean, format: string) {
  if (copied) toast.success(`${format} copied to clipboard.`)
  else toast.error(`Could not copy the ${format}. Your browser may not allow it.`)
}
</script>
