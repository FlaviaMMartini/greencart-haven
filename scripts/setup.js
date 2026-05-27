#!/usr/bin/env node
/**
 * GreenCart Haven — Setup Agent
 * Roda com: node scripts/setup.js
 *
 * O que faz:
 *  1. Verifica Node.js ≥ 18
 *  2. Verifica / instala pnpm
 *  3. Instala todas as dependências (pnpm workspaces)
 *  4. Sobe todos os micro-frontends em paralelo
 *  5. Aguarda o shell (porta 3000) estar pronto
 *  6. Abre o navegador automaticamente
 */

const { execSync, spawn } = require('child_process');
const { platform } = require('os');
const net = require('net');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

/* ── cores ────────────────────────────────────────────── */
const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
  white:  '\x1b[37m',
};
const green  = (s) => `${c.green}${s}${c.reset}`;
const yellow = (s) => `${c.yellow}${s}${c.reset}`;
const red    = (s) => `${c.red}${s}${c.reset}`;
const bold   = (s) => `${c.bold}${s}${c.reset}`;
const cyan   = (s) => `${c.cyan}${s}${c.reset}`;

const log = {
  info:    (msg) => console.log(`  ${cyan('→')}  ${msg}`),
  success: (msg) => console.log(`  ${green('✓')}  ${msg}`),
  warn:    (msg) => console.log(`  ${yellow('⚠')}  ${msg}`),
  error:   (msg) => console.log(`  ${red('✗')}  ${msg}`),
  step:    (n, msg) => console.log(`\n${bold(green(`[${n}]`))} ${bold(msg)}`),
  blank:   () => console.log(''),
};

/* ── banner ───────────────────────────────────────────── */
function banner() {
  console.log(bold(green(`
  ╔═══════════════════════════════════════════╗
  ║   🌿  GreenCart Haven  —  Setup Agent    ║
  ╚═══════════════════════════════════════════╝`)));
  log.blank();
}

/* ── 1. Node.js ≥ 18 ──────────────────────────────────── */
function checkNode() {
  log.step('1/4', 'Verificando Node.js...');
  const ver = process.version;
  const major = parseInt(ver.replace('v', '').split('.')[0], 10);
  if (major < 18) {
    log.error(`Node.js ${ver} encontrado — mínimo exigido: v18.`);
    log.info('Baixe a versão LTS em: https://nodejs.org');
    process.exit(1);
  }
  log.success(`Node.js ${ver}`);
}

/* ── 2. pnpm ─────────────────────────────────────────── */
function checkPnpm() {
  log.step('2/4', 'Verificando pnpm...');
  try {
    const ver = execSync('pnpm --version', { stdio: 'pipe' }).toString().trim();
    log.success(`pnpm v${ver}`);
    return 'pnpm';
  } catch {
    log.warn('pnpm não encontrado. Tentando instalar globalmente via npm...');
    try {
      execSync('npm install -g pnpm', { stdio: 'inherit' });
      const ver = execSync('pnpm --version', { stdio: 'pipe' }).toString().trim();
      log.success(`pnpm v${ver} instalado`);
      return 'pnpm';
    } catch {
      log.warn('Sem permissão para instalar globalmente. Usando npx pnpm...');
      return 'npx_pnpm';
    }
  }
}

/* ── 3. Instalar dependências ─────────────────────────── */
function install(pm) {
  log.step('3/4', 'Instalando dependências do workspace...');
  const cmd = pm === 'npx_pnpm' ? 'npx pnpm install' : 'pnpm install';
  try {
    execSync(cmd, { stdio: 'inherit', cwd: ROOT });
    log.success('Dependências instaladas');
  } catch {
    log.error('Falha ao instalar dependências.');
    process.exit(1);
  }
}

/* ── utilitário: abrir navegador ────────────────────────── */
function openBrowser(url) {
  const os = platform();
  const cmds = { darwin: `open "${url}"`, win32: `start "" "${url}"` };
  const cmd = cmds[os] ?? `xdg-open "${url}"`;
  try { execSync(cmd, { stdio: 'ignore' }); } catch { /* ignora */ }
}

/* ── utilitário: aguardar porta ────────────────────────── */
function waitForPort(port, timeoutMs = 90_000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;

    (function check() {
      const sock = new net.Socket();
      sock.setTimeout(1000);
      sock.on('connect', () => { sock.destroy(); resolve(); });
      sock.on('error',   () => retry());
      sock.on('timeout', () => { sock.destroy(); retry(); });
      sock.connect(port, '127.0.0.1');
    })();

    function retry() {
      if (Date.now() > deadline) {
        reject(new Error(`Porta ${port} não ficou disponível em ${timeoutMs / 1000}s`));
      } else {
        setTimeout(check, 1200);
      }
      function check() {
        const sock = new net.Socket();
        sock.setTimeout(1000);
        sock.on('connect', () => { sock.destroy(); resolve(); });
        sock.on('error',   () => retry());
        sock.on('timeout', () => { sock.destroy(); retry(); });
        sock.connect(port, '127.0.0.1');
      }
    }
  });
}

/* ── 4. Subir servidores + abrir navegador ──────────────── */
async function startServers(pm) {
  log.step('4/4', 'Iniciando micro-frontends...');
  log.info('Shell  (app principal) → http://localhost:3000');
  log.info('Header (micro-frontend) → http://localhost:3001');
  log.info('Footer (micro-frontend) → http://localhost:3002');
  log.info('Cards  (micro-frontend) → http://localhost:3003');
  log.blank();

  const [bin, ...args] = pm === 'npx_pnpm'
    ? ['npx', 'pnpm', '-r', '--parallel', 'run', 'start']
    : ['pnpm',        '-r', '--parallel', 'run', 'start'];

  const child = spawn(bin, args, {
    stdio: 'inherit',
    cwd: ROOT,
    shell: process.platform === 'win32',
  });

  child.on('error', (err) => {
    log.error(`Erro ao iniciar servidores: ${err.message}`);
    process.exit(1);
  });

  log.info('Aguardando o app ficar pronto em localhost:3000...');

  try {
    await waitForPort(3000);
    log.blank();
    log.success(bold('App pronto! Abrindo http://localhost:3000 no navegador...'));
    log.blank();
    openBrowser('http://localhost:3000');
  } catch (err) {
    log.warn(`${err.message}`);
    log.info('Acesse manualmente: http://localhost:3000');
  }

  // Mantém o processo vivo enquanto os servidores rodam
  await new Promise((resolve) => child.on('close', resolve));
}

/* ── main ──────────────────────────────────────────────── */
(async () => {
  banner();
  checkNode();
  const pm = checkPnpm();
  install(pm);
  await startServers(pm);
})();
