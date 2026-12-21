<script setup lang="ts">
import type { Dispositivo } from '~/types/api';

// Baixar o SeuPercurso Clik desktop e conectar à conta. As galerias só se
// publicam pelo desktop, então esta é a página que todo fotógrafo novo precisa.
definePageMeta({ layout: 'painel', middleware: 'autenticado' });
useSeoMeta({ title: 'Programa desktop' });

const { instaladorUrl, instaladorVersao } = useRuntimeConfig().public;
const sessao = useSessao();
const api = useApi();

const { data: dispositivos, refresh } = await useAsyncData('desktop-dispositivos', () =>
  api<Dispositivo[]>('/me/dispositivos'),
);
const conectados = computed(() => dispositivos.value?.filter((d) => d.conectado) ?? []);
const limite = computed(() => sessao.eu?.licenca.recursos.limite_dispositivos ?? null);

// enquanto nenhuma máquina entrou, confere de 10 em 10 s: assim que o fotógrafo
// faz login no programa, esta página vira "conectado" sozinha
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  timer = setInterval(() => {
    if (!conectados.value.length && document.visibilityState === 'visible') refresh();
  }, 10_000);
});
onBeforeUnmount(() => clearInterval(timer));

const passos = computed(() => [
  {
    titulo: 'Baixe o instalador',
    texto: 'Clique em “Baixar para Windows”. O arquivo tem cerca de 40 MB.',
  },
  {
    titulo: 'Instale',
    texto:
      'Abra o arquivo baixado. Se aparecer “O Windows protegeu o computador”, clique em “Mais informações” e depois em “Executar assim mesmo”. O aviso aparece porque o programa é novo; ele é seguro.',
  },
  {
    titulo: 'Entre com esta conta',
    texto: `Abra o SeuPercurso Clik e entre com o mesmo e-mail e senha deste painel. Na primeira vez precisa de internet.`,
  },
  {
    titulo: 'Pronto: publique pelo programa',
    texto:
      'Importe as fotos, escolha a marca d’água e clique em Publicar. A galeria aparece na sua vitrine e as vendas chegam aqui no painel.',
  },
]);

const quando = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-6">
    <!-- download -->
    <section
      class="relative overflow-hidden rounded-xl border border-marca/30 bg-linear-to-br from-marca-dim via-surface to-surface p-6 sm:p-8"
    >
      <div
        class="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-marca/15 blur-3xl"
      />
      <div class="relative flex flex-wrap items-center justify-between gap-6">
        <div class="max-w-xl">
          <p class="rotulo">Programa desktop</p>
          <h1 class="mt-1 text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
            Baixe o SeuPercurso Clik
          </h1>
          <p class="mt-2 text-muted">
            É no programa que você organiza, trata, marca e publica as fotos. Este painel acompanha
            as vendas; quem coloca a galeria no ar é o desktop.
          </p>
        </div>
        <div class="flex w-full flex-col items-stretch gap-2 sm:w-auto">
          <a
            :href="instaladorUrl"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-marca px-6 text-sm font-bold uppercase tracking-wide text-sobre-marca shadow-lg shadow-marca/25 transition-colors hover:bg-marca-hover"
          >
            <svg
              viewBox="0 0 24 24"
              class="size-5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            Baixar para Windows
          </a>
          <p class="text-center text-xs text-muted">
            Versão {{ instaladorVersao }} · Windows 10 ou 11 (64 bits)
          </p>
        </div>
      </div>
    </section>

    <!-- situação da conexão -->
    <section
      class="card flex flex-wrap items-center gap-4 p-5"
      :class="conectados.length ? 'border-success/40' : ''"
    >
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-full"
        :class="conectados.length ? 'bg-success/15 text-success' : 'bg-surface-2 text-muted'"
      >
        <svg
          v-if="conectados.length"
          viewBox="0 0 24 24"
          class="size-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 12.5 10 17l9-10" />
        </svg>
        <span v-else class="size-2.5 animate-pulse rounded-full bg-warning" />
      </span>
      <div class="min-w-0 flex-1">
        <template v-if="conectados.length">
          <p class="font-semibold">
            Conectado em {{ conectados.length }}
            {{ conectados.length === 1 ? 'computador' : 'computadores' }}
          </p>
          <p class="truncate text-sm text-muted">
            {{ conectados.map((d) => d.nome).join(', ') }} · último uso
            {{ quando(conectados[0]!.ultimoUsoEm ?? conectados[0]!.ultimoVistoEm) }}
          </p>
        </template>
        <template v-else>
          <p class="font-semibold">Esperando o programa entrar nesta conta</p>
          <p class="text-sm text-muted">
            Quando você entrar no SeuPercurso Clik com
            <strong class="text-text">{{ sessao.conta?.email }}</strong>, esta caixa fica verde
            sozinha.
          </p>
        </template>
      </div>
      <NuxtLink
        to="/dispositivos"
        class="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:border-marca hover:text-marca-tint"
      >
        Ver dispositivos
      </NuxtLink>
    </section>

    <!-- passo a passo -->
    <section class="card p-5 sm:p-6">
      <h2 class="font-bold">Como conectar</h2>
      <p class="text-sm text-muted">Leva uns 5 minutos.</p>
      <ol class="mt-5 space-y-5">
        <li v-for="(p, i) in passos" :key="p.titulo" class="flex gap-4">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-marca/15 text-sm font-bold text-marca-tint"
          >
            {{ i + 1 }}
          </span>
          <div>
            <p class="font-semibold">{{ p.titulo }}</p>
            <p class="mt-0.5 text-sm leading-relaxed text-muted">{{ p.texto }}</p>
            <div
              v-if="i === 2"
              class="mt-2 inline-flex items-center gap-2 rounded-lg border border-border bg-bg/60 px-3 py-1.5 text-sm"
            >
              <span class="text-muted">E-mail:</span>
              <strong>{{ sessao.conta?.email }}</strong>
            </div>
          </div>
        </li>
      </ol>
    </section>

    <!-- dúvidas -->
    <section class="card space-y-3 p-5 text-sm sm:p-6">
      <h2 class="font-bold">Dúvidas comuns</h2>
      <div>
        <p class="font-medium">Posso usar em mais de um computador?</p>
        <p class="text-muted">
          <template v-if="limite !== null">
            Seu plano permite {{ limite }} {{ limite === 1 ? 'computador' : 'computadores' }}.
          </template>
          Para trocar de máquina, desconecte a antiga em
          <NuxtLink to="/dispositivos" class="text-link hover:underline">Dispositivos</NuxtLink>.
        </p>
      </div>
      <div>
        <p class="font-medium">Esqueci a senha</p>
        <p class="text-muted">
          Troque em
          <NuxtLink to="/conta" class="text-link hover:underline">Minha conta</NuxtLink>
          ou pelo “Esqueci a senha” da tela de entrada. A senha nova vale no programa também.
        </p>
      </div>
      <div>
        <p class="font-medium">Funciona no Mac?</p>
        <p class="text-muted">Por enquanto só no Windows 10 ou 11.</p>
      </div>
    </section>
  </div>
</template>
