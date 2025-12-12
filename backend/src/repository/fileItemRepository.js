const fs = require("fs").promises;
const path = require("path");

const DATA_PATH = path.join(__dirname, "..", "..", "data", "items.json");

async function readFile() {
  const content = await fs.readFile(DATA_PATH, "utf8");
  return JSON.parse(content);
}

async function writeFile(items) {
  // write atomically by writing to tmp file then renaming
  const tmp = DATA_PATH + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tmp, DATA_PATH);
}

module.exports = {
  async findAll() {
    return await readFile();
  },

  async findById(id) {
    const items = await readFile();
    return items.find((i) => i.id === id) || null;
  },

  async create(item) {
    const items = await readFile();
    const maxId = items.length > 0 ? Math.max(...items.map(i => parseInt(i.id))) : 0;
    const toSave = { id: String(maxId + 1), ...item };
    items.push(toSave);
    await writeFile(items);
    return toSave;
  },

  async update(id, payload) {
    const items = await readFile();
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...payload, id };
    await writeFile(items);
    return items[idx];
  },

  async remove(id) {
    const items = await readFile();
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return false;
    items.splice(idx, 1);
    await writeFile(items);
    return true;
  },
};
