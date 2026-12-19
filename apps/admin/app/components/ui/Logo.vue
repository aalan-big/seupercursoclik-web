<script setup lang="ts">
/**
 * Logo oficial (leão do SeuPercurso + "Clik", fonte Days One), PNG transparente.
 * A altura vem de quem usa (`class="h-9"`); `clara` é a versão pra fundo escuro ou foto.
 */
defineProps<{ clara?: boolean }>();
</script>

<template>
  <img
    :src="clara ? '/imagens/logo-clara.png' : '/imagens/logo.png'"
    alt="SeuPercurso Clik"
    width="1148"
    height="274"
    class="w-auto"
    decoding="async"
  />
</template>
