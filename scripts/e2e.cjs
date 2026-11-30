const { spawn, spawnSync } = require("child_process");
const {
  mkdtempSync,
  writeFileSync,
  rmSync,
  realpathSync,
  existsSync,
} = require("fs");
const { tmpdir } = require("os");
const path = require("path");
const net = require("net");
const { randomBytes } = require("crypto");

const frontend = path.resolve(__dirname, "..");
const backend = path.resolve(
  process.env.SAADRENT_BACKEND_DIR ||
    path.join(frontend, "../carrental-backend"),
);
const apiPort = 8011,
  webPort = 3011;
const children = [];
let directory;

function freePort(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", () =>
      reject(
        new Error(
          `Port ${port} is occupied; refusing to reuse an existing application.`,
        ),
      ),
    );
    server.listen(port, "127.0.0.1", () => server.close(resolve));
  });
}
function start(command, args, options) {
  const child = spawn(command, args, {
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  });
  let output = "";
  child.stdout?.on("data", (data) => {
    output = (output + data).slice(-8000);
  });
  child.stderr?.on("data", (data) => {
    output = (output + data).slice(-8000);
  });
  child.on("error", (error) => {
    output += error.message;
  });
  child.failure = () => output;
  children.push(child);
  return child;
}
async function ready(url, child) {
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || !child.pid)
      throw new Error(
        child.failure() || "A test server exited before becoming ready.",
      );
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(2000) })).ok) return;
    } catch (_) {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(
    `Test server readiness timed out: ${url}\n${child.failure()}`,
  );
}
function cleanup() {
  for (const child of children.reverse()) {
    if (!child.pid || child.exitCode !== null) continue;
    if (process.platform === "win32")
      spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
    else child.kill("SIGTERM");
  }
  if (directory && existsSync(directory)) {
    const resolved = realpathSync(directory);
    const tempRoot = realpathSync(tmpdir());
    if (
      path.dirname(resolved) !== tempRoot ||
      !path.basename(resolved).startsWith("saadrent-e2e-")
    )
      throw new Error(
        "Refusing cleanup outside the runner-created temporary directory.",
      );
    rmSync(resolved, { recursive: true, force: true });
  }
}
process.once("SIGINT", () => {
  cleanup();
  process.exit(130);
});
process.once("SIGTERM", () => {
  cleanup();
  process.exit(143);
});

(async () => {
  try {
    if (!existsSync(path.join(backend, "tests/prepare-browser.php")))
      throw new Error(
        "The sibling backend must contain tests/prepare-browser.php. Set SAADRENT_BACKEND_DIR if it is elsewhere.",
      );
    await Promise.all([freePort(apiPort), freePort(webPort)]);
    directory = mkdtempSync(path.join(tmpdir(), "saadrent-e2e-"));
    const database = path.join(directory, "browser.sqlite");
    writeFileSync(database, "");
    const env = {
      ...process.env,
      APP_ENV: "testing",
      APP_DEBUG: "false",
      DB_CONNECTION: "sqlite",
      DB_DATABASE: database,
      DATABASE_URL: "",
      APP_KEY: `base64:${randomBytes(32).toString("base64")}`,
      JWT_SECRET: randomBytes(48).toString("hex"),
      APP_CONFIG_CACHE: path.join(directory, "config.php"),
      CACHE_STORE: "file",
      SESSION_DRIVER: "file",
      SAADRENT_E2E: "1",
      SAADRENT_DEMO_PASSWORD: randomBytes(24).toString("hex"),
      SAADRENT_TEST_URL: `http://127.0.0.1:${webPort}`,
      SAADRENT_TEST_API_URL: `http://127.0.0.1:${apiPort}/api`,
      REACT_APP_API_URL: `http://127.0.0.1:${apiPort}/api`,
      PORT: String(webPort),
      HOST: "127.0.0.1",
      BROWSER: "none",
    };
    const fixture = spawnSync(
      process.env.PHP_BINARY || "php",
      ["tests/prepare-browser.php"],
      { cwd: backend, env, windowsHide: true, encoding: "utf8" },
    );
    if (fixture.status !== 0)
      throw new Error(
        fixture.stderr || fixture.stdout || "PHP fixture setup failed.",
      );
    console.log(fixture.stdout.trim());
    const api = start(
      process.env.PHP_BINARY || "php",
      ["artisan", "serve", "--host=127.0.0.1", `--port=${apiPort}`],
      { cwd: backend, env },
    );
    const web = start(
      process.execPath,
      [path.join(frontend, "node_modules/react-scripts/scripts/start.js")],
      { cwd: frontend, env },
    );
    await Promise.all([
      ready(`http://127.0.0.1:${apiPort}/up`, api),
      ready(env.SAADRENT_TEST_URL, web),
    ]);
    console.log(
      "Running browser checks against isolated test servers; existing applications are untouched.",
    );
    const tests = start(
      process.execPath,
      [
        require.resolve("@playwright/test/cli"),
        "test",
        ...process.argv.slice(2),
      ],
      { cwd: frontend, env, stdio: "inherit" },
    );
    const code = await new Promise((resolve) =>
      tests.once("exit", (value) => resolve(value ?? 1)),
    );
    process.exitCode = code;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    cleanup();
  }
})();
