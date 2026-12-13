
const Listing = require("../models/listing");
const Review =  require("../models/reviews");



module.exports.createReview = async (req, res) => {
    console.log("REVIEW ROUTE HIT!");
   let listing = await Listing.findById(req.params.id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
   let newReview = new Review(req.body.review);
   newReview.author = req.user._id;
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success","New review is created!");

    console.log("REVIEW SAVED SUCCESSFULLY!");

    res.redirect(`/listings/${listing._id}`);
}


module.exports.deleteReview = async(req,res)=>{
    let {id,reviewID} = req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewID}});
    await Review.findByIdAndDelete(reviewID);
req.flash("success","Review is Deleted");
    res.redirect(`/listings/${id}`);

}