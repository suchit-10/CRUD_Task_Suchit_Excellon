const repo = require("../repository/fileItemRepository");

exports.getAll = async (req, res, next) => {
  try {
    const items = await repo.findAll();
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await repo.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description = "", price } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });
    if (price == null || isNaN(price))
      return res
        .status(400)
        .json({ message: "Price is required and must be a number" });
    const it = await repo.create({ name, description, price });
    res.status(201).json(it);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const payload = req.body;
    const updated = await repo.update(req.params.id, payload);
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await repo.remove(req.params.id);
    if (!ok) return res.status(404).json({ message: "Item not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
