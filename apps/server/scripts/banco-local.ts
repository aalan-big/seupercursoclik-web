// Sobe o Postgres local em segundo plano (`pnpm db`). Para: `pnpm db:stop`.
// Não usa `prisma dev --detach`: a versão 0.17 dele ignora as portas pedidas e cai no PORT do .env.
import { spawn } from 'node:child_process';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';
import { startPrismaDevServer } from '@prisma/dev';

const PORTA_BANCO = 5433;
const opcoes = {
  name: 'seupercursoclik',
  port: 51230,
  databasePort: PORTA_BANCO,
  shadowDatabasePort: 5434,
  persistenceMode: 'stateful',
} as const;

const respondendo = () =>
  new Promise<boolean>((resolve) => {
    const s = connect(PORTA_BANCO, 'localhost');
    s.once('connect', () => (s.destroy(), resolve(true)));
    s.once('error', () => resolve(false));
  });

async function servir() {
  try {
    await startPrismaDevServer(opcoes);
    process.send?.('ok');
  } catch (e) {
    process.send?.(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    process.exit(1);
  }
}

async function iniciar() {
  if (await respondendo()) {
    console.log(`A porta ${PORTA_BANCO} já está em uso: o banco local deve estar no ar.`);
    return;
  }
  const filho = spawn(
    process.execPath,
    [...process.execArgv, fileURLToPath(import.meta.url), '--servir'],
    { detached: true, windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] },
  );
  const resultado = await new Promise<string>((resolve) => {
    filho.once('message', (m) => resolve(String(m)));
    filho.once('error', (e) => resolve(e.message));
    filho.once('exit', (c) => resolve(`o processo do banco saiu com código ${c}`));
  });
  if (resultado !== 'ok') {
    console.error(`O banco local não subiu: ${resultado}`);
    process.exit(1);
  }
  filho.disconnect();
  filho.unref();
  console.log(`Banco local no ar em localhost:${PORTA_BANCO} (parar: pnpm db:stop)`);
}

await (process.argv.includes('--servir') ? servir() : iniciar());
