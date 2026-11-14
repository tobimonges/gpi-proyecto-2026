import assert from 'node:assert/strict';
import test from 'node:test';
import { validarMateria } from '../src/lib/validacion';

test('normaliza espacios y mayúsculas sin cambiar el nombre', () => {
  assert.deepEqual(validarMateria(' inf-101 ', ' Informática '), {
    ok: true, materia: { codigo: 'INF-101', nombre: 'Informática' },
  });
});
test('rechaza campos ausentes, vacíos o que no sean texto', () => {
  for (const [codigo, nombre] of [[null, 'Nombre'], ['   ', 'Nombre'], ['COD', ' '], [42, 'Nombre']])
    assert.equal(validarMateria(codigo, nombre).ok, false);
});
test('rechaza longitudes que la base no acepta y caracteres nulos', () => {
  assert.equal(validarMateria('A'.repeat(31), 'Nombre').ok, false);
  assert.equal(validarMateria('A', 'N'.repeat(151)).ok, false);
  assert.equal(validarMateria('A', 'N\0').ok, false);
});
test('admite tildes y apóstrofes como datos', () => {
  assert.equal(validarMateria('MAT-1', "Análisis de O'Brien").ok, true);
});
