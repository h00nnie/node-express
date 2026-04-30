import express from "express";
import {router as index} from './controller/index'
import {router as trip} from './controller/trip'
import {router as upload} from './controller/upload'
import bodyParser from "body-parser";
import cors from "cors";
import { generateToken, jwtAuthen, secret } from "./jwtauth";

export const app = express();

const allowedOrigins = [
  "http://127.0.0.1:5500", // Your local development frontend (e.g., Vite default)
  "http://localhost:3000", // Another local dev frontend (e.g., Create React App default)
  "https://your-production-frontend.com", // Your production frontend domain
  "https://another-approved-domain.org", // Another approved domain
  // Add more origins as needed
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Check if the origin of the request is in our whitelist
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true); // Allow the request
      } else {
        callback(new Error("Not allowed by CORS")); // Deny the request
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
})
);

app.use(jwtAuthen, (err: any, req: any, res: any, next: any) => {
  if (err.name === "UnauthorizedError") {
    res.status(err.status).send({ message: err.message });
    return;
  }
  next();
});

// Test Token
app.use("/testtoken", (req, res) => {
    const payload: any = { username: "Aj.M" }; 
    const jwttoken = generateToken(payload, secret);
  res.status(200).json({
    token: jwttoken,
  });
});


app.use(bodyParser.text());
app.use(bodyParser.json());
app.use("/", index);
app.use("/trip", trip);
app.use("/upload", upload);

// app.use("/", (req, res) => {
//   res.send("Hello World!!!");
// });