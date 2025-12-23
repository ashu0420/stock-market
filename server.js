const express = require("express");
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(bodyParser.json());

const uri = process.env.MONGO_URI;

mongoose.connect(uri).then(() => {
    console.log("Database Connected");
}).catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
});

const stockSchema = new mongoose.Schema({
    company: String,
    description: String,
    intial_price: Number,
    price_2002: Number,
    price_2005: Number,
    symbol: String
});

const Stock = mongoose.model("Stock", stockSchema, "stocks");

const watchListSchema = new mongoose.Schema({
    stockId: { type: mongoose.Schema.Types.ObjectId, ref: "Stock" },
    addedAt: { type: Date, default: Date.now }
});

const WatchList = mongoose.model("Watchlist", watchListSchema);

app.get("/api/stocks", async (req, res) => {
    try {
        const stocks = await Stock.find();
        res.json(stocks);
    }
    catch (err) {
        res.status(500).json({ err: "Internal server error" });
    }
});
app.get("/api/watchlist", async (req, res) => {
    try {
        const list = await WatchList.find().populate("stockId");
        res.json(list);
    }
    catch (err) {
        res.status(500).json({ err: "Internal server error" });
    }
});
app.post("/api/watchlist", async (req, res) => {
    try {
        const { stockId } = req.body;
        const exists = await WatchList.findOne({ stockId });
        if (exists) {
            return res.json("Already in watchlist");
        }
        const item = new WatchList({ stockId });
        await item.save();
        res.json({ message: "Added to watchlist" });
    }
    catch (err) {
        res.status(500).json({ err: "Internal server error" });
    }
});
app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});