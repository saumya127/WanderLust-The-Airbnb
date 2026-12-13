if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const { MongoStore, createWebCryptoAdapter } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");

const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const db_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderLust";
const PORT = process.env.PORT || 8080;

main().then(() => {
    console.log("Connected to database");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(db_URL);
}

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
    mongoUrl: db_URL,
    cryptoAdapter: createWebCryptoAdapter({
        secret: process.env.SECRET || "mysupersecretcode",
    }),
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET || "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    res.locals.searchQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
    next();
});

app.get("/", (req, res) => {
    res.send("Working");
});

app.get("/demouser", async (req, res, next) => {
    try {
        let existingUser = await User.findOne({ username: "delta-student" });
        if (existingUser) {
            return res.send(existingUser);
        }
        let fakeUser = new User({
            email: "student@gmail.com",
            username: "delta-student",
        });
        let registeredUser = await User.register(fakeUser, "helloworld");
        res.send(registeredUser);
    } catch (err) {
        next(err);
    }
});

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// 404 handler for unmatched routes
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

// Error handling middleware
app.use((err, req, res, next) => {
    if (err.name === "CastError") {
        err = new ExpressError(400, "Invalid listing ID format.");
    } else if (err.name === "ValidationError") {
        err = new ExpressError(400, err.message);
    }
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("error.ejs", { err: { statusCode, message } });
});
