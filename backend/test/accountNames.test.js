// Default chart of accounts in Korean: new installs get Korean names from schema.sql, and
// migration 002 renames the old English defaults in existing databases.
// The database part is skipped unless TEST_DATABASE_URL is set.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs/promises');
const path = require('node:path');
const { Pool } = require('pg');

const DATABASE_URL = process.env.TEST_DATABASE_URL;
const SCHEMA = 'hohub_account_names_it';
const DB_DIR = path.join(__dirname, '..', '..', 'database');
const MIGRATION = path.join(DB_DIR, 'migrations', '002_korean_account_names.sql');

const seededAccounts = async () => {
  const schema = await fs.readFile(path.join(DB_DIR, 'schema.sql'), 'utf8');
  const seed = schema.slice(schema.indexOf('INSERT INTO chart_of_accounts'));
  return [...seed.slice(0, seed.indexOf(';')).matchAll(/\('(\d+)', '([^']*)', '[^']*', '([^']*)'/g)].map(([, code, name, description]) => ({ code, name, description }));
};

const migrationRows = async () =>
  [...(await fs.readFile(MIGRATION, 'utf8')).matchAll(/\('(\d+)', '([^']*)', '([^']*)', '([^']*)', '([^']*)'\)/g)].map(
    ([, code, englishName, koreanName, englishDescription, koreanDescription]) => ({ code, englishName, koreanName, englishDescription, koreanDescription })
  );

test('every default account in schema.sql has a Korean name and description', async () => {
  const accounts = await seededAccounts();
  assert.ok(accounts.length > 0, 'the seed was found');
  for (const { code, name, description } of accounts) {
    assert.doesNotMatch(name, /[A-Za-z]/, `${code} name`);
    assert.doesNotMatch(description, /[A-Za-z]/, `${code} description`);
  }
});

test('the migration renames every default account to the name schema.sql uses', async () => {
  const accounts = await seededAccounts();
  const rows = await migrationRows();
  assert.deepStrictEqual(rows.map((r) => r.code), accounts.map((a) => a.code));
  for (const [i, row] of rows.entries()) {
    assert.strictEqual(row.koreanName, accounts[i].name, row.code);
    assert.strictEqual(row.koreanDescription, accounts[i].description, row.code);
    assert.match(row.englishName, /^[A-Za-z][A-Za-z -]*$/, `${row.code} old name`);
  }
});

test('migration on an existing database', { skip: !DATABASE_URL && 'TEST_DATABASE_URL not set' }, async (t) => {
  const pool = new Pool({ connectionString: DATABASE_URL, options: `-c search_path=${SCHEMA}` });
  t.after(async () => {
    await pool.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await pool.end();
  });
  await pool.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE; CREATE SCHEMA ${SCHEMA};`);
  await pool.query(await fs.readFile(path.join(DB_DIR, 'schema.sql'), 'utf8'));
  // Put the database back to how an older install looks: English defaults, one account renamed by
  // its users, one with its own description, and one account the company added itself.
  for (const row of await migrationRows()) {
    await pool.query('UPDATE chart_of_accounts SET account_name = $2, description = $3 WHERE account_code = $1', [row.code, row.englishName, row.englishDescription]);
  }
  await pool.query("UPDATE chart_of_accounts SET account_name = '본사 운영 계좌' WHERE account_code = '1020'");
  await pool.query("UPDATE chart_of_accounts SET description = 'Our own note' WHERE account_code = '5600'");
  await pool.query("INSERT INTO chart_of_accounts (account_code, account_name, account_type) VALUES ('9100', 'Cash and Cash Equivalents', 'Asset')");

  const migration = await fs.readFile(MIGRATION, 'utf8');
  await pool.query(migration);
  await pool.query(migration); // running it again is harmless

  const byCode = Object.fromEntries((await pool.query('SELECT account_code, account_name, description FROM chart_of_accounts')).rows.map((r) => [r.account_code, r]));
  assert.strictEqual(byCode['1000'].account_name, '현금및현금성자산');
  assert.strictEqual(byCode['1000'].description, '모든 현금 계정');
  assert.strictEqual(byCode['1020'].account_name, '본사 운영 계좌', 'a name the users chose is kept');
  assert.strictEqual(byCode['5600'].account_name, '광고선전비');
  assert.strictEqual(byCode['5600'].description, 'Our own note', 'a description the users wrote is kept');
  assert.strictEqual(byCode['9100'].account_name, 'Cash and Cash Equivalents', 'only the default account codes are renamed');
});
