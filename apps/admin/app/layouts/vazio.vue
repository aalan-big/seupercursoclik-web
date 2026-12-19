<!-- Telas de entrada: fundo com foto, sem menu. -->
<template>
  <div data-tema="escuro" class="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
    <div class="absolute inset-0 bg-[url(/imagens/fundo-fotografo.jpg)] bg-cover bg-center" />
    <div class="degrade-foto-marca absolute inset-0" />
    <div class="relative w-full max-w-sm">
      <NuxtLink to="/" class="mx-auto block w-fit">
        <UiLogo clara class="h-16" />
      </NuxtLink>
      <slot />
    </div>
  </div>
</template>
