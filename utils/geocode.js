module.exports.geocodeLocation = async (location, country) => {
    const mapToken = process.env.MAP_TOKEN;
    const query = [location, country].filter(Boolean).join(", ").trim();
    if (!mapToken || !query) {
        return null;
    }

    try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?limit=1&access_token=${encodeURIComponent(mapToken)}`;
        const response = await fetch(url);
        if (!response.ok) {
            return null;
        }
        const data = await response.json();
        const feature = data.features && data.features[0];
        if (feature && feature.geometry && Array.isArray(feature.geometry.coordinates)) {
            return {
                type: "Point",
                coordinates: feature.geometry.coordinates,
            };
        }
    } catch (err) {
        console.log("Geocoding error:", err.message);
    }

    return null;
};
