const Listing = require("../models/listing.js");
const { geocodeLocation } = require("../utils/geocode.js");

const getUploadedImageData = (file) => {
    const remotePath = typeof file.path === "string" && /^https?:\/\//i.test(file.path) ? file.path : null;
    return {
        url: file.secure_url || file.url || remotePath || `/uploads/${file.filename}`,
        filename: file.public_id || file.filename,
    };
};

const CATEGORY_KEYWORDS = {
    Trending: /beach|villa|luxury|paradise|island|oasis|safari/i,
    Rooms: /cottage|apartment|loft|brownstone|house|villa/i,
    "Iconic Cities": /tokyo|dubai|boston|miami|new york|amsterdam|florence|greece/i,
    Mountains: /mountain|cabin|chalet|banff|aspen|montana|ski/i,
    Castles: /castle|historic/i,
    "Amazing Pools": /villa|paradise|maldives|phuket|tropical|oasis/i,
    Camping: /treehouse|lodge|safari|eco|cabin/i,
    Beach: /beach|beachfront|island|bali|maldives|phuket|costa rica|greece/i,
    Arctic: /ski|aspen|banff|snow/i,
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports.index = async (req, res) => {
    const selectedCategory = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const searchQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const conditions = [];

    const categoryRegex = CATEGORY_KEYWORDS[selectedCategory];
    if (categoryRegex) {
        conditions.push({
            $or: [
                { title: categoryRegex },
                { description: categoryRegex },
                { location: categoryRegex },
                { country: categoryRegex },
            ],
        });
    }

    if (searchQuery) {
        const searchRegex = new RegExp(escapeRegex(searchQuery), "i");
        conditions.push({
            $or: [
                { title: searchRegex },
                { description: searchRegex },
                { location: searchRegex },
                { country: searchRegex },
            ],
        });
    }

    const query = conditions.length > 1 ? { $and: conditions } : (conditions[0] || {});
    const allListing = await Listing.find(query);
    res.render("listings/index.ejs", { allListing, selectedCategory, searchQuery });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" },
        })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested does not exist or has been deleted!");
        return res.redirect("/listings");
    }
    if (!listing.geometry || !Array.isArray(listing.geometry.coordinates) || listing.geometry.coordinates.length !== 2) {
        const geometry = await geocodeLocation(listing.location, listing.country);
        if (geometry) {
            listing.geometry = geometry;
            await listing.save();
        }
    }
    res.render("listings/show.ejs", { listing, mapToken: process.env.MAP_TOKEN || "" });
};

module.exports.createListing = async (req, res) => {
    let { title, description, image, price, location, country } = req.body;
    let imageData;
    if (req.file) {
        imageData = getUploadedImageData(req.file);
    } else if (typeof image === "string" && image.trim()) {
        imageData = { url: image.trim() };
    }
    const geometry = await geocodeLocation(location.trim(), country.trim());
    let newListing = new Listing({
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        location: location.trim(),
        country: country.trim(),
        image: imageData,
        owner: req.user._id,
        geometry: geometry || undefined,
    });
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested does not exist or has been deleted!");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs", { listing });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let { title, description, image, price, location, country } = req.body;
    let updateData = {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        location: location.trim(),
        country: country.trim(),
    };
    if (req.file) {
        updateData.image = getUploadedImageData(req.file);
    } else if (typeof image === "string" && image.trim()) {
        updateData.image = { url: image.trim() };
    }
    const geometry = await geocodeLocation(location.trim(), country.trim());
    if (geometry) {
        updateData.geometry = geometry;
    }
    const updatedListing = await Listing.findByIdAndUpdate(id, updateData, { runValidators: true });
    if (!updatedListing) {
        req.flash("error", "Listing you requested does not exist or has been deleted!");
        return res.redirect("/listings");
    }
    res.redirect("/listings");
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    if (!deletedListing) {
        req.flash("error", "Listing you requested does not exist or has been deleted!");
        return res.redirect("/listings");
    }
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
