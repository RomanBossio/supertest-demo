/* Pruebas NO funcionales con Lighthouse usando el CLI en proceso hijo (evita problemas ESM en Jest) */
const http = require('http');
const { spawn } = require('child_process');
const app = require('../app');

jest.setTimeout(240000); // puede tardar

let server;
let baseUrl;

beforeAll(async () => {
  // Levantamos la app en un puerto libre
  await new Promise((resolve) => {
    server = http.createServer(app).listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://localhost:${port}/`;
      resolve();
    });
  });
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

/**
 * Ejecuta Lighthouse CLI en un proceso hijo y devuelve categories (scores)
 * Usamos output JSON por stdout para parsear en el test.
 */
function runLighthouseCLI(url) {
  // Ruta al CLI de Lighthouse
  const cliPath = require.resolve('lighthouse/cli/index.js');

  // Chrome instalado según tu captura:
  const chromePath =
    'C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe';

  const args = [
    cliPath,
    url,
    '--quiet',
    `--chrome-path=${chromePath}`,
    '--preset=desktop', // hace la auditoría un poco más estable en PC de escritorio
    '--only-categories=performance,accessibility,best-practices',
    '--output=json',
    '--output-path=stdout',
    '--chrome-flags=--headless=new --disable-gpu --no-sandbox --disable-dev-shm-usage'
  ];

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let out = '';
    let err = '';

    child.stdout.on('data', (d) => (out += d.toString()));
    child.stderr.on('data', (d) => (err += d.toString()));

    child.on('close', (code) => {
      if (code !== 0) {
        return reject(
          new Error(err || `Lighthouse CLI salió con código ${code}`)
        );
      }
      try {
        const lhr = JSON.parse(out); // Lighthouse Result
        resolve(lhr.categories);
      } catch (e) {
        reject(e);
      }
    });
  });
}

test('Rendimiento ≥ 0.80', async () => {
  const cats = await runLighthouseCLI(baseUrl);
  // console.log('Performance score:', cats.performance.score);
  expect(cats.performance.score).toBeGreaterThanOrEqual(0.80);
});

test('Accesibilidad ≥ 0.80', async () => {
  const cats = await runLighthouseCLI(baseUrl);
  // console.log('Accessibility score:', cats.accessibility.score);
  expect(cats.accessibility.score).toBeGreaterThanOrEqual(0.80);
});

test('Buenas prácticas ≥ 0.90', async () => {
  const cats = await runLighthouseCLI(baseUrl);
  // console.log('Best Practices score:', cats['best-practices'].score);
  expect(cats['best-practices'].score).toBeGreaterThanOrEqual(0.90);
});
