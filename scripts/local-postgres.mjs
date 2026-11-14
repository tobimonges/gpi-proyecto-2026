import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import pg from 'pg';
import { root } from './environment.mjs';

const action = process.argv[2] ?? 'start';
const local = path.join(root, '.local');
const data = path.join(local, 'postgres-data');
const envFile = path.join(root, '.env.local');
const configFile = path.join(local, 'postgres-config.json');
const defaultBin = process.platform === 'win32' ? 'C:\\Program Files\\PostgreSQL\\18\\bin' : '';
const bin = process.env.PG_BIN ?? defaultBin;
const binary = name => bin ? path.join(bin, name + (process.platform === 'win32' ? '.exe' : '')) : name;
function run(name, args, allowFailure = false) {
  const isStart = name === 'pg_ctl' && args.includes('start');
  const result = spawnSync(binary(name), args, {
    encoding: 'utf8', windowsHide: true, timeout: 90000,
    // El proceso PostgreSQL conserva los descriptores heredados en Windows.
    // El arranque se registra en postgres.log y no debe mantener un pipe abierto.
    stdio: isStart ? 'ignore' : 'pipe',
  });
  if (result.error) throw new Error(`No se pudo ejecutar ${name}. Instalá PostgreSQL 18 o indicá su carpeta bin mediante PG_BIN.`);
  if (result.status !== 0 && !allowFailure) throw new Error(`${name}: ${(result.stderr || result.stdout || 'revisá .local/postgres.log').trim()}`);
  return result;
}

try {
  if (!['start', 'stop'].includes(action)) throw new Error('Usá start o stop.');
  if (action === 'stop') {
    if (!existsSync(path.join(data, 'PG_VERSION'))) throw new Error('Todavía no existe la instancia de este proyecto.');
    run('pg_ctl', ['-D', data, '-m', 'fast', '-w', 'stop']);
    console.log('Instancia local del proyecto detenida. Los datos se conservaron.');
  } else {
    mkdirSync(local, { recursive: true });
    if (existsSync(envFile) && !existsSync(configFile))
      throw new Error('Ya existe .env.local para otro servidor. Usá db:setup con esa conexión; no se reemplazó su configuración.');
    let config;
    if (existsSync(configFile)) config = JSON.parse(readFileSync(configFile, 'utf8'));
    else {
      config = { port: 55432, user: 'malla_local', password: randomBytes(24).toString('hex') };
      writeFileSync(configFile, JSON.stringify(config), { mode: 0o600 });
    }
    if (!existsSync(path.join(data, 'PG_VERSION'))) {
      const passwordFile = path.join(local, 'init-password');
      writeFileSync(passwordFile, config.password, { mode: 0o600 });
      try {
        run('initdb', ['-D', data, '-U', config.user, '--pwfile', passwordFile,
          '--auth-host=scram-sha-256', '--auth-local=scram-sha-256', '--encoding=UTF8', '--locale=C']);
      } finally { if (existsSync(passwordFile)) unlinkSync(passwordFile); }
    }
    const status = run('pg_ctl', ['-D', data, 'status'], true);
    if (status.status !== 0) run('pg_ctl', ['-D', data, '-l', path.join(local, 'postgres.log'),
      '-o', `-h 127.0.0.1 -p ${config.port}`, '-w', 'start']);
    const url = new URL(`postgresql://127.0.0.1:${config.port}/postgres`);
    url.username = config.user;
    url.password = config.password;
    const client = new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
    try {
      await client.connect();
      const result = await client.query('SELECT 1 FROM pg_database WHERE datname=$1', ['malla_curricular']);
      if (!result.rowCount) await client.query('CREATE DATABASE malla_curricular');
    } finally { await client.end(); }
    url.pathname = '/malla_curricular';
    if (!existsSync(envFile)) writeFileSync(envFile, `DATABASE_URL=${url.toString()}\n`, { mode: 0o600 });
    console.log(`PostgreSQL del proyecto disponible en 127.0.0.1:${config.port}. Conexión guardada en .env.local.`);
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
