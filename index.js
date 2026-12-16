
"use strict";

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/search", async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();

        if (!query || query.length > 200) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid song name."
            });
        }

        // Search metadata from your authorized music catalog here.
        // Return: title, thumbnail, duration, and authorized audio URL.

        return res.status(501).json({
            success: false,
            message: "Connect your authorized music catalog to enable search."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Something went wrong."
        });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log(`MINATO MUSIC running on port ${PORT}`);
});
