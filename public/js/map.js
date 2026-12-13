
// Get Mapbox data from show.ejs
const mapToken = window.mapData.mapToken;
const listing = window.mapData.listing;

// Check whether Mapbox token exists
if (!mapToken) {
    console.error("Mapbox token is missing!");
    throw new Error("MAP_TOKEN is not available");
}

// Check whether listing coordinates exist
if (
    !listing ||
    !listing.geometry ||
    !listing.geometry.coordinates ||
    listing.geometry.coordinates.length !== 2
) {
    console.error("Listing coordinates are missing!");
    throw new Error("Valid listing coordinates not found");
}

// Get coordinates
const coordinates = listing.geometry.coordinates;

console.log("Listing coordinates:", coordinates);

// Set Mapbox access token
mapboxgl.accessToken = mapToken;

// Initialize Mapbox map
const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: coordinates,
    zoom: 10,
    projection: "globe"
});

// Add navigation controls
map.addControl(new mapboxgl.NavigationControl());

// Disable scroll zoom
map.scrollZoom.disable();

// Add globe atmosphere
map.on("style.load", () => {
    map.setFog({});
});

// Add marker after map loads
map.on("load", () => {

    const marker = new mapboxgl.Marker({
        color: "red"
    })
        .setLngLat(coordinates)
        .setPopup(
            new mapboxgl.Popup({ offset: 25 })
                .setHTML(`
                    <h6>${listing.location}</h6>
                    <p>Exact location provided after booking.</p>
                `)
        )
        .addTo(map);

    console.log("Map loaded successfully!");
});
