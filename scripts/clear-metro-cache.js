const fs = require("fs");
const path = require("path");
const os = require("os");

function unlinkIfExists(filePath) {
  try {
    fs.unlinkSync(filePath);
    process.stdout.write(`removed ${path.basename(filePath)}\n`);
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}

function clearDir(dir, prefix) {
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (name.startsWith(prefix)) {
      unlinkIfExists(path.join(dir, name));
    }
  }
}

const tmp = os.tmpdir();
clearDir(tmp, "metro-file-map-");
clearDir(tmp, "haste-map-");

const projectRoot = path.join(__dirname, "..");
const expoDir = path.join(projectRoot, ".expo");
if (fs.existsSync(expoDir)) {
  fs.rmSync(expoDir, { recursive: true, force: true });
  process.stdout.write("removed .expo\n");
}

process.stdout.write("metro disk cache cleanup done\n");
