import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/domain/cart.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { addToCart, updateQuantity } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);

test('adds a line and respects available stock', () => {
  const first = addToCart([], 'id', 2);
  const second = addToCart(first, 'id', 2);
  assert.deepEqual(second, [{ productId: 'id', quantity: 2 }]);
  assert.deepEqual(addToCart(second, 'id', 2), second);
  assert.deepEqual(addToCart([], 'id', 0), []);
});

test('updates and removes lines without mutating the original', () => {
  const lines = [{ productId: 'id', quantity: 2 }];
  assert.deepEqual(updateQuantity(lines, 'id', 5, 3), [{ productId: 'id', quantity: 3 }]);
  assert.deepEqual(updateQuantity(lines, 'id', 0, 3), []);
  assert.equal(lines[0].quantity, 2);
});
