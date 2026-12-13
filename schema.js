const Joi = require("joi");

module.exports.listingSchema = Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
    location: Joi.string().trim().required(),
    country: Joi.string().trim().required(),
    price: Joi.number().min(0).required(),
    image: Joi.string().trim().uri().allow("", null),
});

module.exports.reviewSchema = Joi.object({
    username: Joi.string().trim().required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().required(),
});
