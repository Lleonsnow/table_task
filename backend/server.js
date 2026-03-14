import express from "express";
import cors from "cors";
import { registerRoutes } from "./routes/index.js";

const app = express();
app.use(cors());
app.use(express.json());

registerRoutes(app);

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => console.log("Backend", PORT));
