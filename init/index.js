const path = require("path");
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
}

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderLust";

const sampleReviewTemplates = [
    { username: "aarav_sharma", rating: 5, comment: "Amazing stay! Clean place, great hospitality, and very comfortable." },
    { username: "priya_patel", rating: 4, comment: "Loved the location and peaceful vibe. Would definitely visit again!" },
    { username: "rohan_verma", rating: 5, comment: "Exactly as shown in the photos. Smooth check-in and great value." },
];

main().then(() => {
    console.log("Connected to database");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Review.deleteMany({});
    await Listing.deleteMany({});

    let defaultOwner = await User.findOne({ username: "delta-student" });
    if (!defaultOwner) {
        defaultOwner = await User.register(
            new User({ email: "student@gmail.com", username: "delta-student" }),
            "helloworld"
        );
    }

    const listingsWithReviews = await Promise.all(
        initData.data.map(async (listingObj, idx) => {
            const picked = [
                sampleReviewTemplates[idx % sampleReviewTemplates.length],
                sampleReviewTemplates[(idx + 1) % sampleReviewTemplates.length],
            ].map((r) => ({ ...r, author: defaultOwner._id }));
            const createdReviews = await Review.insertMany(picked);
            return {
                ...listingObj,
                owner: defaultOwner._id,
                reviews: createdReviews.map((r) => r._id),
            };
        })
    );

    await Listing.insertMany(listingsWithReviews);
    console.log("Data and reviews were initialised");
    await mongoose.disconnect();
};

initDB();
