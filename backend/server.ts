import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config";
import User from "./models/user";

const server = express();
const port = 3000;

const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

server.use(express.urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

if (!MONGO_URI || !JWT_SECRET) {
    throw new Error("Missing environment variables");
}

// Redirect to users
server.get("/", (req, res) => {
    res.redirect("/users");
});

// Get all users
server.get("/users", async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).send(users);
    } catch (error) {
        console.log(error);
        res.status(500).send(error);
    }
});

// Register a new user
server.post("/register", async (req, res) => {
    const { username, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username: username,
            password: hashedPassword
        });

        await newUser.save();

        res.status(200).send({
            message: `User ${username} is created`
        });

    } catch (error) {
        if (error instanceof mongoose.mongo.MongoServerError &&
            error.code === 11000) {
            return res.status(409).send({
                message: "Username already exists"
            });
        }

        console.log(error);
        res.status(500).send({
            message: "Server error"
        });
    }
});

// Login a user
server.post("/login", async (req, res) => {
    const { username, password } = req.body;

    try {
        const loginUser = await User.findOne({ username });

        if (!loginUser) {
            return res.status(400).send({
                message: "Incorrect username or password"
            });
        }

        const matchPassword = await bcrypt.compare(
            password, loginUser.password
        );

        if (!matchPassword) {
            return res.status(400).send({
                message: "Incorrect username or password"
            });
        }

        const jwtToken = jwt.sign(
            {
                id: loginUser._id,
                username: loginUser.username
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).send({
            message: "User is authenticated",
            token: jwtToken
        });

    } catch (error) {
        console.log(error);
        res.status(500).send({
            message: "Server error"
        });
    }
});

// Connect to MongoDB
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");

        server.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.log(error);
    });