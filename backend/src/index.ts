import express from "express";
import bcrypt from "bcrypt";
import { prisma } from "./db.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("hi there");
});

app.post("/signup", async (req, res) => {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "email and password required" });
  }

  const userPassword = await bcrypt.hash(password, 10);
  const existingUser = await prisma.user.findUnique({
    where: { email: email },
  });
  if (existingUser) {
    return res.status(409).json({
      error: "email already exists",
    });
  }
  await prisma.user.create({ data: { name, email, password: userPassword } });

  return res.status(200).json({
    msg: "user created successfully",
  });
});

app.listen(3000, () => {
  console.log("Port is running on 3000");
});
