
const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});


// 1. Show all listings
module.exports.index = async (req, res, next) => {
    try {
        const allListings = await Listing.find({});
        return res.render("listings/index", { allListings });
    } catch (err) {
        next(err);
    }
};


// 2. Render new listing form
module.exports.renderNewForm = (req, res) => {
    return res.render("listings/new.ejs");
};


// 3. Show single listing
module.exports.showListing = async (req, res, next) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id)
            .populate({
                path: "reviews",
                populate: {
                    path: "author",
                },
            })
            .populate("owner");

        if (!listing) {
            req.flash("error", "Listing you requested does not exist!");
            return res.redirect("/listings");
        }

        return res.render("listings/show.ejs", { listing });

    } catch (err) {
        next(err);
    }
};


// 4. Create new listing with Forward Geocoding
module.exports.createListing = async (req, res, next) => {
    try {

        // Forward Geocoding
        const response = await geocodingClient
            .forwardGeocode({
                query: req.body.listing.location,
                limit: 1,
            })
            .send();

        // Check whether Mapbox found the location
        if (!response.body.features.length) {
            req.flash("error", "Location not found! Please enter a valid location.");
            return res.redirect("/listings/new");
        }

        // Create new listing
        const newListing = new Listing(req.body.listing);

        newListing.owner = req.user._id;

        // Save uploaded image if available
        if (req.file) {
            newListing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        }

        // Save GeoJSON coordinates
        newListing.geometry = response.body.features[0].geometry;

        const savedListing = await newListing.save();

        console.log("Saved Listing:", savedListing);

        req.flash("success", "New listing created successfully!");

        // Send only ONE response
        return res.redirect("/listings");

    } catch (err) {
        next(err);
    }
};


// 5. Render edit listing form
module.exports.editListingRoute = async (req, res, next) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        return res.render("listings/edit.ejs", { listing });

    } catch (err) {
        next(err);
    }
};


// 6. Edit listing
module.exports.editListing = async (req, res, next) => {
    try {
        const { id } = req.params;

        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        let originalImageUrl = listing.image.url;
        originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

        return res.render("listings/edit.ejs", {
            listing,
            originalImageUrl
        });

    } catch (err) {
        next(err);
    }
};


// 7. Update listing
module.exports.updateListing = async (req, res, next) => {
    try {
        const { id } = req.params;

        const listingData = { ...req.body.listing };

        // Update image only when a new image is uploaded
        if (req.file) {
            listingData.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        } else if (typeof listingData.image === "string") {
            listingData.image = {
                url: listingData.image
            };
        }

        const updatedListing = await Listing.findByIdAndUpdate(
            id,
            listingData,
            {
                runValidators: true,
                new: true
            }
        );

        if (!updatedListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        req.flash("success", "Listing updated successfully!");

        return res.redirect(`/listings/${id}`);

    } catch (err) {
        next(err);
    }
};


// 8. Delete listing
module.exports.deleteListing = async (req, res, next) => {
    try {
        const { id } = req.params;

        const deletedListing = await Listing.findByIdAndDelete(id);

        if (!deletedListing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        req.flash("success", "Listing deleted successfully!");

        return res.redirect("/listings");

    } catch (err) {
        next(err);
    }
};
