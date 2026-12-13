const Listing = require("./models/listing");
const Review = require("./models/reviews");
const ExpressError = require("./utils/ExpressError.js")
const { listingSchema ,reviewSchema} = require("./schema.js");


module.exports.isLoggedIN = (req,res,next)=>{
     if(!req.isAuthenticated()){
      req.session.redirectUrl = req.originalUrl;
        req.flash("error","you must be logged in to create listings!");
      return res.redirect("/login");
    }
    next();
};



module.exports.saveRedirectUrl = (req,res,next)=>{
  if(req.session.redirectUrl ){
    res.locals.redirectUrl = req.session.redirectUrl ;

  }
  next();
};



module.exports.isOwner = async (req,res,next)=>{
  const { id } = req.params;
  let listing = await Listing.findById(id);
  if(!listing.owner._id.equals(res.locals.currUser._id)){
      req.flash("error","you are not the owner of the listings");
   return res.redirect(`/listings/${id}`);
  }
  next();
};




module.exports.validateListing = (req, res, next) => {
    if (!req.body || !req.body.listing) {
        return next(new ExpressError(400, "Listing details are missing!"));
    }

    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details.map((el) => el.message).join(",");
        return next(new ExpressError(400, errMsg));
    }

    next();
};



module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};



module.exports.isReviewAuthor = async (req,res,next)=>{
  const {id, reviewID } = req.params;
  let review = await Review.findById(reviewID);
  if(!review.author.equals(res.locals.currUser._id)){
      req.flash("error","you do not delete this review");
   return res.redirect(`/listings/${id}`);
  }
  next();
};

