const express = require("express");
const cors = require("cors");
const itemRoutes = require("./src/routes/itemRoutes");
const { errorHandler } = require("./src/utils/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/items", itemRoutes);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app; // for tests
