import test from 'node:test';
import assert from 'node:assert';
import { formatWon, labelOf, ACCOUNT_TYPE_LABELS, INVOICE_STATUS_LABELS, BUDGET_STATUS_LABELS, ROLE_LABELS } from './format.js';

test('amounts are shown in won, with the minus sign before the symbol', () => {
  assert.strictEqual(formatWon(226670000), '₩226,670,000');
  assert.strictEqual(formatWon(-25620000), '-₩25,620,000');
  assert.strictEqual(formatWon('4620000.00'), '₩4,620,000'); // DECIMAL columns arrive as strings
  assert.strictEqual(formatWon(0), '₩0');
  assert.strictEqual(formatWon(undefined), '₩0');
  assert.strictEqual(formatWon('not a number'), '₩0');
  assert.ok(!formatWon(1000).includes('$'));
});

test('stored codes get Korean names; unknown codes are kept as they are', () => {
  assert.strictEqual(labelOf(ACCOUNT_TYPE_LABELS, 'Asset'), '자산');
  assert.strictEqual(labelOf(INVOICE_STATUS_LABELS, 'PARTIALLY_PAID'), '일부 입금');
  assert.strictEqual(labelOf(BUDGET_STATUS_LABELS, 'ACTIVE'), '집행 중');
  assert.strictEqual(labelOf(ROLE_LABELS, 'ADMIN'), '관리자');
  assert.strictEqual(labelOf(INVOICE_STATUS_LABELS, 'NEW_STATUS'), 'NEW_STATUS');
  assert.strictEqual(labelOf(INVOICE_STATUS_LABELS, 'toString'), 'toString', 'inherited names are not labels');
});

test('every value the database allows has a Korean name', () => {
  for (const code of ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']) assert.ok(Object.hasOwn(ACCOUNT_TYPE_LABELS, code), code);
  for (const code of ['DRAFT', 'POSTED', 'PARTIALLY_PAID', 'PAID', 'CANCELLED']) assert.ok(Object.hasOwn(INVOICE_STATUS_LABELS, code), code);
  for (const code of ['DRAFT', 'APPROVED', 'ACTIVE', 'CLOSED']) assert.ok(Object.hasOwn(BUDGET_STATUS_LABELS, code), code);
  for (const code of ['ADMIN', 'ACCOUNTANT', 'APPROVER', 'VIEWER']) assert.ok(Object.hasOwn(ROLE_LABELS, code), code);
});
