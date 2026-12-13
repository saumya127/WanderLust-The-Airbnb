(() => {
    const mapEl = document.getElementById("map");
    if (!mapEl || typeof mapboxgl === "undefined") {
        return;
    }

    const mapToken = mapEl.dataset.mapToken || "";
    if (!mapToken) {
        return;
    }

    let listingData = {};
    try {
        listingData = mapEl.dataset.listing ? JSON.parse(mapEl.dataset.listing) : {};
    } catch {
        listingData = {};
    }

    const defaultCoords = [77.209, 28.6139];
    const coords =
        listingData &&
        listingData.geometry &&
        Array.isArray(listingData.geometry.coordinates) &&
        listingData.geometry.coordinates.length === 2
            ? listingData.geometry.coordinates
            : defaultCoords;

    mapboxgl.accessToken = mapToken;

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coords,
        zoom: 9,
    });

    map.addControl(new mapboxgl.NavigationControl());

    const popupContent = document.createElement("div");
    const titleEl = document.createElement("h6");
    titleEl.className = "mb-1";
    titleEl.textContent = listingData.title || "Listing Location";

    const subtitleEl = document.createElement("p");
    subtitleEl.className = "mb-0 text-muted small";
    const place = [listingData.location, listingData.country].filter(Boolean).join(", ");
    subtitleEl.textContent = place
        ? `${place} — Exact location will be provided after booking`
        : "Exact location will be provided after booking";

    popupContent.appendChild(titleEl);
    popupContent.appendChild(subtitleEl);

    new mapboxgl.Marker({ color: "#fe424d" })
        .setLngLat(coords)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent))
        .addTo(map);
})();
