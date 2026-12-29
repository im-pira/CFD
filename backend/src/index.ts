import express from "express";
import bcrypt from "bcrypt";
import { prisma } from "./db.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("hi there");
});

app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "name, email and password required" });
  }

  const userPassword = await bcrypt.hash(password, 10);
  const existingUser = await prisma.user.findUnique({
    where: { email: email },
  });
  if (existingUser) {
    return res.status(409).json({ error: "email already exists" });
  }

  await prisma.user.create({ data: { name, email, password: userPassword } });
  return res.status(200).json({ msg: "signup successful" });
});

app.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email and password required" });
  }

  const user = await prisma.user.findUnique({ where: { email: email } });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const isCorrect = await bcrypt.compare(password, user.password);
  if (!isCorrect) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.status(200).json({ msg: "signin successful" });
});

app.listen(3000, () => {
  console.log("Port is running on 3000");
});
