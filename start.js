const { spawn, execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function ensureInstalled(dir) {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(path.join(fullPath, "node_modules"))) {
    console.log(`Installing dependencies in ${dir}...`);
    execSync("npm install", { cwd: fullPath, stdio: "inherit" });
  }
}

ensureInstalled("backend");
ensureInstalled("frontend");

const backend = spawn("npm", ["start"], {
  cwd: path.join(__dirname, "backend"),
  stdio: "inherit",
  shell: true,
});

const frontend = spawn("npm", ["start"], {
  cwd: path.join(__dirname, "frontend"),
  stdio: "inherit",
  shell: true,
});

process.on("SIGINT", () => {
  backend.kill();
  frontend.kill();
  process.exit();
});
