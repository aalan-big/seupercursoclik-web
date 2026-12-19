<script setup lang="ts">
const aberto = ref(false);
const rota = useRoute();
watch(
  () => rota.fullPath,
  () => (aberto.value = false),
);

const itens = [
  { to: '/eventos', rotulo: 'Eventos' },
  { to: '/ensaio', rotulo: 'Meu ensaio' },
  { to: '/minhas-fotos', rotulo: 'Minhas fotos' },
  { to: '/#como-funciona', rotulo: 'Como funciona' },
  { to: '/planos', rotulo: 'Planos' },
];

// Área do fotógrafo é outro app (apps/fotografo); aqui só o link.
const { fotografoUrl } = useRuntimeConfig().public;

// Item ativo: laranja, como no site SeuPercurso.
function ativo(to: string) {
  return to.startsWith('/#') ? false : rota.path === to || rota.path.startsWith(`${to}/`);
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-surface">
    <div class="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-6">
      <NuxtLink to="/" class="flex items-center">
        <UiLogo class="h-8 sm:h-9" />
      </NuxtLink>

      <nav class="hidden items-center gap-1 lg:flex">
        <NuxtLink
          v-for="item in itens"
          :key="item.to"
          :to="item.to"
          class="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold uppercase tracking-wide transition-colors"
          :class="
            ativo(item.to)
              ? 'text-marca-tint'
              : 'text-muted hover:text-marca-tint'
          "
        >
          {{ item.rotulo }}
        </NuxtLink>

        <span class="mx-2 h-6 w-px bg-border" aria-hidden="true" />

        <UiBotao to="/#fotografos" variante="fantasma">Para fotógrafos</UiBotao>
        <UiBotao :to="`${fotografoUrl}/entrar`">Sou fotógrafo</UiBotao>
      </nav>

      <button
        type="button"
        class="rounded-lg p-2 text-text hover:bg-surface-2 lg:hidden"
        :aria-expanded="aberto"
        aria-label="Abrir menu"
        @click="aberto = !aberto"
      >
        <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path v-if="!aberto" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
          <path v-else stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <div v-if="aberto" class="border-t border-border bg-surface px-6 py-4 lg:hidden">
      <nav class="flex flex-col gap-1">
        <NuxtLink
          v-for="item in itens"
          :key="item.to"
          :to="item.to"
          class="rounded-lg px-3 py-3 text-sm font-semibold uppercase tracking-wide"
          :class="ativo(item.to) ? 'bg-marca/10 text-text' : 'text-muted hover:bg-surface-2'"
        >
          {{ item.rotulo }}
        </NuxtLink>
        <div class="mt-3 grid grid-cols-2 gap-3">
          <UiBotao to="/#fotografos" variante="secundaria">Para fotógrafos</UiBotao>
          <UiBotao :to="`${fotografoUrl}/entrar`">Sou fotógrafo</UiBotao>
        </div>
      </nav>
    </div>
  </header>
</template>
