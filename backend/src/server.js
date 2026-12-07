
const app = require("./app");
const initializeDatabase = require("./config/initializeDatabase");

const PORT = process.env.PORT || 5000;

try {
    initializeDatabase();

    app.listen(PORT, () => {
        console.log(`Backend running at http://localhost:${PORT}`);
    });
} catch (error) {
    console.error("Unable to start backend:", error);
    process.exit(1);
}
