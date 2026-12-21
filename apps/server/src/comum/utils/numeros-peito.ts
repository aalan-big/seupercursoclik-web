/**
 * Números de peito (dorsal) das fotos de evento: a mesma forma na gravação e na
 * busca, pra "0108", " 108 " e "108" serem o mesmo atleta.
 * Ver docs/plano-busca-peito-e-rosto.md (Fase 2).
 */

/** Máximo de números guardados por foto (largada cheia). */
export const MAX_NUMEROS_POR_FOTO = 20;

/** "0108" → "108", " a12 " → "A12", "" → null. */
export function normalizarNumero(bruto: string | null | undefined): string | null {
  if (bruto == null) return null;
  const t = bruto.replace(/\s+/g, '').toUpperCase();
  if (!t) return null;
  if (/^\d+$/.test(t)) return t.replace(/^0+(?=\d)/, '');
  return t;
}

/** Normaliza, tira repetidos e vazios, mantém a ordem e corta no máximo. */
export function normalizarNumeros(brutos: readonly (string | null | undefined)[]): string[] {
  const vistos = new Set<string>();
  for (const b of brutos) {
    const n = normalizarNumero(b);
    if (n && !vistos.has(n)) vistos.add(n);
    if (vistos.size >= MAX_NUMEROS_POR_FOTO) break;
  }
  return [...vistos];
}

/**
 * Diferença de no máximo 1 dígito: um trocado (108/109), um a mais ou a menos
 * (108/1083, 1083/108) ou dois vizinhos invertidos (108/180). São os erros
 * típicos de quem digita e de leitura automática.
 */
export function quaseIgual(a: string, b: string): boolean {
  if (a === b) return false;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;

  if (la === lb) {
    const dif: number[] = [];
    for (let i = 0; i < la; i++) {
      if (a[i] !== b[i]) {
        dif.push(i);
        if (dif.length > 2) return false;
      }
    }
    if (dif.length === 1) return true;
    // vizinhos invertidos
    const [i, j] = dif as [number, number];
    return j === i + 1 && a[i] === b[j] && a[j] === b[i];
  }

  // um caractere a mais no mais comprido
  const [curto, longo] = la < lb ? [a, b] : [b, a];
  let i = 0;
  let j = 0;
  let pulou = false;
  while (i < curto.length && j < longo.length) {
    if (curto[i] === longo[j]) {
      i++;
      j++;
    } else if (pulou) {
      return false;
    } else {
      pulou = true;
      j++;
    }
  }
  return true;
}

/**
 * Sugestões pra quando a busca não acha nada: os números da galeria a 1 dígito
 * do buscado, os com mais fotos primeiro.
 */
export function numerosParecidos(
  buscado: string,
  existentes: readonly { numero: string; total: number }[],
  limite = 5,
): { numero: string; total: number }[] {
  return existentes
    .filter((e) => quaseIgual(buscado, e.numero))
    .sort((x, y) => y.total - x.total || x.numero.localeCompare(y.numero, 'pt-BR', { numeric: true }))
    .slice(0, limite);
}
