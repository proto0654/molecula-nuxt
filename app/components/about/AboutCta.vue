<script setup lang="ts">
defineProps<{
  label: string | null;
}>();

const { localizedPath } = useLocale();
const contactHref = computed(() => localizedPath('/contact'));
const servicesHref = computed(() => localizedPath('/services'));
const servicesLabel = useUiString('services_heading_archive');
</script>

<template>
  <p class="about-cta editorial-section" data-enter="tail">
    <NuxtLink v-if="label" :to="contactHref" class="editorial-cta-link">{{ label }}</NuxtLink>
    <NuxtLink :to="servicesHref" class="editorial-cta-link" :class="{ 'about-cta__services': label }">{{ servicesLabel }}</NuxtLink>
  </p>
</template>
