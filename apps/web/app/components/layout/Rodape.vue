<script setup lang="ts">
const colunas = [
  {
    titulo: 'Suas fotos',
    itens: [
      { to: '/eventos', rotulo: 'Encontrar eventos' },
      { to: '/ensaio', rotulo: 'Acessar meu ensaio' },
      { to: '/minhas-fotos', rotulo: 'Minhas fotos' },
    ],
  },
  {
    titulo: 'Fotógrafos',
    itens: [
      { to: '/#fotografos', rotulo: 'Para fotógrafos' },
      { to: '/planos', rotulo: 'Planos' },
      { to: '/download', rotulo: 'Baixar o app' },
    ],
  },
];
</script>

<template>
  <footer class="mt-auto border-t border-border bg-surface">
    <div class="mx-auto max-w-6xl px-6 py-8 text-sm text-muted">
      <div class="grid gap-6 sm:grid-cols-3">
        <div>
          <p class="font-semibold text-text">SeuPercurso Clik</p>
          <p class="mt-1">Fotos de eventos e ensaios, direto do fotógrafo.</p>
        </div>
        <div v-for="c in colunas" :key="c.titulo">
          <p class="font-semibold text-text">{{ c.titulo }}</p>
          <ul class="mt-1 flex flex-col gap-1">
            <li v-for="i in c.itens" :key="i.to">
              <NuxtLink :to="i.to" class="hover:text-link">{{ i.rotulo }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
      <div
        class="mt-6 flex flex-col gap-2 border-t border-border pt-4 text-xs sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© {{ new Date().getFullYear() }} SeuPercurso Clik. Todos os direitos reservados.</p>
        <p class="flex flex-wrap gap-x-4 gap-y-1">
          <NuxtLink to="/termos" class="hover:text-link">Termos de compra</NuxtLink>
          <NuxtLink to="/privacidade" class="hover:text-link">Privacidade</NuxtLink>
        </p>
      </div>
    </div>
  </footer>
</template>
