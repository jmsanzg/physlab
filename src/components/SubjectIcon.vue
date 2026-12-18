<script setup>
defineProps({
  name: { type: String, required: true },
})
</script>

<template>
  <svg
    v-if="name === 'fisica'"
    class="subject-icon-svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
    <ellipse cx="12" cy="12" rx="9.6" ry="4.1" />
    <ellipse cx="12" cy="12" rx="9.6" ry="4.1" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="9.6" ry="4.1" transform="rotate(120 12 12)" />
  </svg>
  <svg
    v-else
    class="subject-icon-svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M9 3h6" />
    <path d="M10 3v5.4L4.9 18.1A2 2 0 0 0 6.7 21h10.6a2 2 0 0 0 1.8-2.9L14 8.4V3" />
    <path d="M7.2 15.2h9.6" />
    <circle cx="10" cy="12" r="0.7" fill="currentColor" stroke="none" />
    <circle cx="13.9" cy="17.8" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="11.6" cy="18.8" r="0.5" fill="currentColor" stroke="none" />
  </svg>
</template>

<style scoped>
.subject-icon-svg {
  width: 1.35em;
  height: 1.35em;
  display: block;
}
</style>
