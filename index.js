
"use strict";

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const API_URL = "https://minato-api.onrender.com/api/ytmp3";
const API_KEY = process.env.MINATO_API_KEY || "minato";

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/search", async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();

        if (!query || query.length > 200) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid song name."
            });
        }

        const params = new URLSearchParams({
            apikey: API_KEY,
            key: API_KEY,
            query
        });

        const response = await fetch(`${API_URL}?${params}`);

        if (!response.ok) {
            throw new Error(`Music API returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !data.download || !data.thumbnail) {
            return res.status(404).json({
                success: false,
                message: "Song not found. Try another search."
            });
        }

        // Only accept media hosted by the expected providers.
        const audioURL = new URL(data.download);
        const thumbnailURL = new URL(data.thumbnail);

        if (
            audioURL.protocol !== "https:" ||
            audioURL.hostname !== "minato-api.onrender.com" ||
            !audioURL.pathname.startsWith("/files/")
        ) {
            throw new Error("Invalid audio URL.");
        }

        if (
            thumbnailURL.protocol !== "https:" ||
            thumbnailURL.hostname !== "i.ytimg.com"
        ) {
            throw new Error("Invalid thumbnail URL.");
        }

        res.json({
            success: true,
            title: data.title || "Unknown Song",
            thumbnail: thumbnailURL.href,
            duration: data.duration || "Unknown",
            audioUrl: audioURL.href,
            sourceUrl: data.sourceUrl || "",
            creator: data.creator || "LORD MINATO"
        });

    } catch (error) {
        console.error("SEARCH ERROR:", error.message);

        res.status(500).json({
            success: false,
            message: "Music service unavailable. Please try again."
        });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("       MINATO MUSIC");
    console.log("--------------------------------");
    console.log(`Server running on port ${PORT}`);
});
