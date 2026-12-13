const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js")
const ExpressError = require("../utils/ExpressError.js")
const Review = require("../models/reviews.js");
const Listing = require("../models/listing.js");
const { isLoggedIN , validateReview , isReviewAuthor } = require("../middelware.js");
const reviewController = require("../controllers/reviews.js");


router.post("/", 
 isLoggedIN,
validateReview,
     wrapAsync(reviewController.createReview)
);


router.delete("/:reviewID", isLoggedIN, isReviewAuthor,
    wrapAsync(reviewController.deleteReview)
);
module.exports = router;