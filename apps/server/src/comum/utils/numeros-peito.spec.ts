import { describe, expect, it } from 'vitest';
import {
  MAX_NUMEROS_POR_FOTO,
  normalizarNumero,
  normalizarNumeros,
  numerosParecidos,
  quaseIgual,
} from './numeros-peito.js';

describe('normalizarNumero', () => {
  it('tira espaços e zeros à esquerda', () => {
    expect(normalizarNumero(' 0108 ')).toBe('108');
    expect(normalizarNumero('1 08')).toBe('108');
    expect(normalizarNumero('0')).toBe('0');
    expect(normalizarNumero('000')).toBe('0');
  });
  it('mantém letras, em maiúscula', () => {
    expect(normalizarNumero('a12')).toBe('A12');
  });
  it('vazio vira null', () => {
    expect(normalizarNumero('  ')).toBeNull();
    expect(normalizarNumero(null)).toBeNull();
    expect(normalizarNumero(undefined)).toBeNull();
  });
});

describe('normalizarNumeros', () => {
  it('tira repetidos depois de normalizar, na ordem', () => {
    expect(normalizarNumeros(['108', '0108', ' 27', '', null, '108'])).toEqual(['108', '27']);
  });
  it('corta no máximo por foto', () => {
    const muitos = Array.from({ length: 30 }, (_, i) => String(i + 1));
    expect(normalizarNumeros(muitos)).toHaveLength(MAX_NUMEROS_POR_FOTO);
  });
});

describe('quaseIgual', () => {
  it.each([
    ['108', '109'], // trocado
    ['108', '1083'], // um a mais
    ['1083', '108'], // um a menos
    ['108', '18'], // um a menos no meio
    ['108', '180'], // vizinhos invertidos
  ])('%s ~ %s', (a, b) => expect(quaseIgual(a, b)).toBe(true));

  it.each([
    ['108', '108'], // igual não é sugestão
    ['108', '901'], // longe
    ['108', '10833'], // dois a mais
    ['1234', '4321'],
  ])('%s ≁ %s', (a, b) => expect(quaseIgual(a, b)).toBe(false));
});

describe('numerosParecidos', () => {
  const existentes = [
    { numero: '1086', total: 12 },
    { numero: '1035', total: 4 },
    { numero: '1085', total: 0 },
    { numero: '2000', total: 30 },
    { numero: '1058', total: 7 },
  ];
  it('só os a 1 dígito, mais fotos primeiro', () => {
    expect(numerosParecidos('1085', existentes)).toEqual([
      { numero: '1086', total: 12 },
      { numero: '1058', total: 7 },
      { numero: '1035', total: 4 },
    ]);
  });
  it('respeita o limite', () => {
    expect(numerosParecidos('1085', existentes, 1)).toEqual([{ numero: '1086', total: 12 }]);
  });
});
