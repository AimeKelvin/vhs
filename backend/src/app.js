import cors from "cors";
import express from "express";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";

const MySQLStore = MySQLStoreFactory(session);

const sessionStore = new MySQLStore({
  host: env.dbHost,
  user: env.dbUser,
  password: env.dbPassword,
  database: env.dbName,
  clearExpired: true,
  checkExpirationInterval: 1000 * 60 * 15,
  expiration: 1000 * 60 * 60 * 24
});

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true
  })
);

app.use(express.json());

app.use(
  session({
    name: "vrs.sid",
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

app.get("/api/health", (req, res) => {
  res.json({ message: "VRS backend is healthy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/customers", customerRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Server error", detail: error.message });
});

export default app;
