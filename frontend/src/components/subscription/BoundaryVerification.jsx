
import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

const BoundaryVerification = ({ formData, onBoundaryVerified }) => {
    const mapContainerRef = useRef(null)
    const mapRef = useRef(null)
    const layerRef = useRef(null)

    const [results, setResults] = useState([])
    const [selectedResult, setSelectedResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [verified, setVerified] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)

    const canSearch =
        formData.organisationName.trim() &&
        formData.address.street.trim() &&
        formData.address.city.trim() &&
        formData.address.state.trim() &&
        formData.address.pincode.trim()

    useEffect(() => {
        if (!hasSearched || !mapContainerRef.current || mapRef.current) return

        mapRef.current = L.map(mapContainerRef.current).setView([28.6139, 77.2090], 5)

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(mapRef.current)

        return () => {
            mapRef.current?.remove()
            mapRef.current = null
            layerRef.current = null
        }
    }, [hasSearched])

    const searchBoundary = async () => {
        const {
            organisationName,
            address
        } = formData

        if (
            !organisationName?.trim() ||
            !address?.street?.trim() ||
            !address?.city?.trim() ||
            !address?.state?.trim() ||
            !address?.pincode?.trim()
        ) {
            setError("Please complete the organisation address first.")
            return
        }

        const combinations = [
            [organisationName, address.street, address.city, address.state, address.pincode, "India"],
            [organisationName, address.street, address.city, address.state, "India"],
            [organisationName, address.street, address.city, address.pincode, "India"],
            [organisationName, address.city, address.state, address.pincode, "India"],
            [organisationName, address.city, address.state, "India"],
            [organisationName, address.city, "India"],
            [organisationName, address.state, "India"],
            [organisationName, address.pincode, "India"],
            [organisationName, "India"]
        ]

        setLoading(true)
        setError("")
        setResults([])
        setSelectedResult(null)
        setVerified(false)
        setHasSearched(false)
        onBoundaryVerified(null)

        if (layerRef.current && mapRef.current) {
            mapRef.current.removeLayer(layerRef.current)
            layerRef.current = null
        }

        const uniqueResults = new Map()

        try {
            for (let i = 0; i < combinations.length; i++) {
                const query = combinations[i].filter(Boolean).join(" ")

                const params = new URLSearchParams({
                    q: query,
                    format: "jsonv2",
                    polygon_geojson: "1",
                    addressdetails: "1",
                    countrycodes: "in",
                    limit: "5"
                })

                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?${params}`
                )

                if (!response.ok) {
                    throw new Error("OpenStreetMap search failed.")
                }

                const places = await response.json()

                places.forEach(place => {
                    const key = `${place.osm_type}-${place.osm_id}`

                    if (uniqueResults.has(key)) {
                        const existing = uniqueResults.get(key)
                        existing.matchedQueries.push(query)
                    } else {
                        uniqueResults.set(key, {
                            ...place,
                            matchedQueries: [query]
                        })
                    }
                })

                if (i < combinations.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1100))
                }
            }

            const foundResults = [...uniqueResults.values()]

            foundResults.sort((a, b) => {
                const aPolygon = ["Polygon", "MultiPolygon"].includes(a.geojson?.type)
                const bPolygon = ["Polygon", "MultiPolygon"].includes(b.geojson?.type)

                return Number(bPolygon) - Number(aPolygon)
            })

            setResults(foundResults)
            setHasSearched(true)

            if (foundResults.length === 0) {
                setError("No matching locations found.")
            }
        } catch (error) {
            setError(error.message || "Unable to search OpenStreetMap.")
        } finally {
            setLoading(false)
        }
    }

    const selectResult = (place) => {
        setSelectedResult(place)
        setVerified(false)
        onBoundaryVerified(null)

        if (!mapRef.current || !place.geojson) return

        if (layerRef.current) {
            mapRef.current.removeLayer(layerRef.current)
        }

        const layer = L.geoJSON(place.geojson, {
            style: {
                color: "#16a34a",
                weight: 3,
                fillColor: "#22c55e",
                fillOpacity: 0.25
            },
            pointToLayer: (feature, latlng) => {
                return L.circleMarker(latlng, {
                    radius: 9,
                    color: "#16a34a",
                    fillColor: "#22c55e",
                    fillOpacity: 1
                })
            }
        }).addTo(mapRef.current)

        layerRef.current = layer

        if (place.geojson.type === "Point") {
            const [longitude, latitude] = place.geojson.coordinates
            mapRef.current.setView([latitude, longitude], 17)
        } else {
            mapRef.current.fitBounds(layer.getBounds())
        }
    }

    const verifyBoundary = () => {
        if (
            !selectedResult ||
            !["Polygon", "MultiPolygon"].includes(selectedResult.geojson?.type)
        ) {
            return
        }

        const boundary = {
            type: selectedResult.geojson.type,
            coordinates: selectedResult.geojson.coordinates,
            source: "osm",
            osmId: String(selectedResult.osm_id),
            osmType: selectedResult.osm_type
        }

        onBoundaryVerified(boundary)
        setVerified(true)
    }

    const isPolygon = ["Polygon", "MultiPolygon"].includes(
        selectedResult?.geojson?.type
    )

    return (
        <div className="space-y-4">

            {canSearch && !verified && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={searchBoundary}
                        disabled={loading}
                        className="rounded-lg bg-white px-5 py-3 text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Searching all combinations..." : "Check Boundary"}
                    </button>
                </div>
            )}

            {verified && (
                <div className="flex justify-end">
                    <p className="text-sm font-medium text-emerald-500">
                        ✓ Organisation boundary verified
                    </p>
                </div>
            )}

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}

            {hasSearched && results.length > 0 && (
                <>
                    <div>
                        <label className="mb-2 block text-sm text-gray-300">
                            Select organisation location
                        </label>

                        <div className="relative">
                            <select
                                value={
                                    selectedResult
                                        ? `${selectedResult.osm_type}-${selectedResult.osm_id}`
                                        : ""
                                }
                                onChange={(e) => {
                                    const place = results.find(
                                        item =>
                                            `${item.osm_type}-${item.osm_id}` === e.target.value
                                    )

                                    if (place) selectResult(place)
                                }}
                                className="w-full appearance-none rounded-lg border border-gray-700 bg-black py-3 pl-4 pr-12 text-white"
                            >
                                <option value="">Select a result</option>

                                {results.map(place => (
                                    <option
                                        key={`${place.osm_type}-${place.osm_id}`}
                                        value={`${place.osm_type}-${place.osm_id}`}
                                    >
                                        {place.display_name}
                                    </option>
                                ))}
                            </select>

                            <svg
                                className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>

                    <div
                        ref={mapContainerRef}
                        className="h-[400px] w-full rounded-lg border border-gray-700"
                    />
                </>
            )}

            {selectedResult && (
                <div className="space-y-3">
                    <p className="text-sm text-gray-300">
                        Selected: {selectedResult.display_name}
                    </p>

                    <div className="flex justify-end">
                        {isPolygon ? (
                            <button
                                type="button"
                                onClick={verifyBoundary}
                                disabled={verified}
                                className="rounded-lg bg-green-600 px-5 py-3 text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {verified ? "Boundary Verified ✓" : "Verify This Boundary"}
                            </button>
                        ) : (
                            <p className="text-sm text-yellow-500">
                                This result contains only a location point, not a boundary.
                                Please select a Polygon or MultiPolygon result.
                            </p>
                        )}
                    </div>
                </div>
            )}

        </div>
    )
}

export default BoundaryVerification
