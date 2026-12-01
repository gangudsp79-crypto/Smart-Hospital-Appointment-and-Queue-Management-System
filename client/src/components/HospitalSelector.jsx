import React, { useState, useEffect } from "react";
import { 
    MapPin, 
    Navigation, 
    Search, 
    Building2, 
    Star, 
    ShieldCheck, 
    Clock, 
    CheckCircle2, 
    ArrowRight,
    SlidersHorizontal,
    PhoneCall,
    BedDouble
} from "lucide-react";
import hospitalService from "../services/hospitalService";

/**
 * ==============================================================================
 * HOSPITAL SELECTOR COMPONENT
 * ==============================================================================
 * Allows patients to:
 * 1. Automatically detect their geographic location using the Geolocation API.
 * 2. Select nearby hospitals sorted by proximity (Haversine distance in km).
 * 3. Filter by city/district or search by hospital name and department.
 * 4. Choose their preferred hospital to proceed with symptom triage & doctor booking.
 */
export const HospitalSelector = ({ selectedHospital, onSelectHospital, onProceed }) => {
    const [hospitals, setHospitals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCity, setSelectedCity] = useState("all");
    const [userCoordinates, setUserCoordinates] = useState(null);
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);
    const [locationStatusMessage, setLocationStatusMessage] = useState("");

    // Mysuru localities available in the system
    const cityOptions = [
        { id: "all", name: "All Mysuru" },
        { id: "Kuvempunagar", name: "Kuvempunagar" },
        { id: "Devanur", name: "Devanur / R.S. Naidu Nagar" },
        { id: "Bannimantapa", name: "Bannimantapa" }
    ];

    // Fetch hospitals from backend service
    const loadHospitals = async (coords = userCoordinates, city = selectedCity, search = searchQuery) => {
        setIsLoading(true);
        try {
            const params = {};
            if (coords) {
                params.lat = coords.lat;
                params.lng = coords.lng;
            }
            if (city && city !== "all") {
                params.city = city;
            }
            if (search && search.trim()) {
                params.search = search.trim();
            }

            const data = await hospitalService.getNearbyHospitals(params);
            setHospitals(data);

            // Auto-select first hospital if none is selected
            if (!selectedHospital && data.length > 0) {
                onSelectHospital(data[0]);
            }
        } catch (err) {
            console.error("Failed to load nearby hospitals:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Initial load on component mount
    useEffect(() => {
        loadHospitals();
    }, []);

    // Handle HTML5 Browser Geolocation Detection
    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            setLocationStatusMessage("Geolocation is not supported by your browser.");
            return;
        }

        setIsDetectingLocation(true);
        setLocationStatusMessage("Detecting your GPS location in Mysuru...");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setUserCoordinates(coords);
                setIsDetectingLocation(false);
                setLocationStatusMessage(`Location detected: Near your area in Mysuru (${coords.lat.toFixed(2)}°, ${coords.lng.toFixed(2)}°)`);
                loadHospitals(coords, selectedCity, searchQuery);
            },
            (error) => {
                setIsDetectingLocation(false);
                setLocationStatusMessage("GPS access unavailable. Sorted using central Mysuru proximity.");
                // Fallback Mysuru coordinates (Mysuru Center)
                const fallbackCoords = { lat: 12.2958, lng: 76.6394 };
                setUserCoordinates(fallbackCoords);
                loadHospitals(fallbackCoords, selectedCity, searchQuery);
            },
            { timeout: 8000 }
        );
    };

    // Handle Search filter change
    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchQuery(val);
        loadHospitals(userCoordinates, selectedCity, val);
    };

    // Handle City filter change
    const handleCityChange = (cityId) => {
        setSelectedCity(cityId);
        loadHospitals(userCoordinates, cityId, searchQuery);
    };

    return (
        <div className="hospital-selector-wrapper">
            {/* Header with Title and Search Toolbar */}
            <div className="section-header-box">
                <div className="section-header-left">
                    <span className="section-pill-tag">
                        <MapPin size={13} />
                        Step 1 of 3: Hospital Discovery
                    </span>
                    <h3 className="section-title">Select Nearby Hospital</h3>
                    <p className="section-subtitle">
                        Find top multi-specialty hospitals near your location with live emergency beds & OPD queue capacity.
                    </p>
                </div>

                <div className="section-header-right">
                    <button 
                        type="button"
                        onClick={handleDetectLocation}
                        className={`btn-detect-location ${isDetectingLocation ? "loading" : ""}`}
                        disabled={isDetectingLocation}
                    >
                        <Navigation size={16} className={isDetectingLocation ? "spin" : ""} />
                        <span>{isDetectingLocation ? "Locating You..." : "Detect Near By Location"}</span>
                    </button>
                </div>
            </div>

            {locationStatusMessage && (
                <div className="location-status-banner">
                    <MapPin size={15} className="text-cyan-400" />
                    <span>{locationStatusMessage}</span>
                </div>
            )}

            {/* Filters Bar: Search & City Pills */}
            <div className="hospital-filters-bar">
                <div className="hospital-search-field">
                    <Search size={18} className="search-icon" />
                    <input 
                        type="text"
                        placeholder="Search hospital by name, department (e.g. Cardiology), or address..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="hospital-search-input"
                    />
                </div>

                <div className="city-filter-chips">
                    {cityOptions.map((city) => (
                        <button
                            key={city.id}
                            type="button"
                            onClick={() => handleCityChange(city.id)}
                            className={`city-chip ${selectedCity === city.id ? "active" : ""}`}
                        >
                            {city.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Hospitals Grid */}
            {isLoading ? (
                <div className="hospital-loading-state">
                    <div className="spinner-medical" />
                    <p>Scanning nearby healthcare network and real-time bed capacity...</p>
                </div>
            ) : hospitals.length === 0 ? (
                <div className="hospital-empty-state">
                    <Building2 size={40} className="empty-icon" />
                    <h4>No hospitals found matching your filter</h4>
                    <p>Try resetting the search query or selecting "All Locations".</p>
                    <button 
                        type="button" 
                        onClick={() => { setSearchQuery(""); setSelectedCity("all"); loadHospitals(null, "all", ""); }}
                        className="btn-reset-filters"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="hospitals-card-grid">
                    {hospitals.map((hospital) => {
                        const isSelected = selectedHospital && (selectedHospital.id === hospital.id || selectedHospital._id === hospital._id);

                        return (
                            <div 
                                key={hospital.id || hospital._id}
                                className={`hospital-selection-card ${isSelected ? "selected" : ""}`}
                                onClick={() => onSelectHospital(hospital)}
                            >
                                {/* Hospital Card Top Image Banner */}
                                <div className="hospital-card-banner">
                                    <img 
                                        src={hospital.imageUrl} 
                                        alt={hospital.name} 
                                        className="hospital-card-img"
                                    />
                                    <div className="hospital-card-banner-overlay" />
                                    
                                    <div className="distance-badge-floating">
                                        <MapPin size={13} />
                                        <span>{hospital.distanceFormatted || `${hospital.distanceKm || 1.2} km away`}</span>
                                    </div>

                                    {isSelected && (
                                        <div className="selected-check-badge">
                                            <CheckCircle2 size={16} />
                                            <span>Selected</span>
                                        </div>
                                    )}
                                </div>

                                {/* Hospital Card Content */}
                                <div className="hospital-card-body">
                                    <div className="hospital-meta-row">
                                        <div className="hospital-rating">
                                            <Star size={14} className="star-filled" />
                                            <strong>{hospital.rating || 4.9}</strong>
                                            <span>({hospital.totalReviews || 800}+ reviews)</span>
                                        </div>

                                        <div className="emergency-bed-tag">
                                            <BedDouble size={13} />
                                            <span>{hospital.emergencyBedsAvailable || 15} Emergency Beds</span>
                                        </div>
                                    </div>

                                    <h4 className="hospital-card-title">{hospital.name}</h4>
                                    <p className="hospital-card-tagline">{hospital.tagline}</p>

                                    <div className="hospital-info-row">
                                        <MapPin size={14} className="info-icon" />
                                        <span>{hospital.address}</span>
                                    </div>

                                    <div className="hospital-info-row">
                                        <Building2 size={14} className="info-icon text-cyan-400" />
                                        <span>Blueprint: <strong className="text-cyan-400">{hospital.blueprint?.wing || "5 Floors Tower"}</strong> • 50 Specialized Rooms (101-510)</span>
                                    </div>

                                    <div className="hospital-info-row">
                                        <Clock size={14} className="info-icon" />
                                        <span>Avg OPD Wait Time: <strong className="text-emerald-400">~{hospital.averageWaitTimeMin || 10} Mins</strong></span>
                                    </div>

                                    {/* Departments Tags */}
                                    <div className="hospital-dept-tags">
                                        {hospital.departments && hospital.departments.slice(0, 4).map((dept, idx) => (
                                            <span key={idx} className="dept-tag-pill">{dept}</span>
                                        ))}
                                        {hospital.departments && hospital.departments.length > 4 && (
                                            <span className="dept-tag-pill more">+{hospital.departments.length - 4} more</span>
                                        )}
                                    </div>

                                    {/* Card Action Button */}
                                    <div className="hospital-card-footer">
                                        <button 
                                            type="button" 
                                            className={`btn-select-hospital ${isSelected ? "active" : ""}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onSelectHospital(hospital);
                                                if (onProceed) onProceed(hospital);
                                            }}
                                        >
                                            {isSelected ? (
                                                <>
                                                    <span>Selected • Proceed to Symptoms</span>
                                                    <ArrowRight size={16} />
                                                </>
                                            ) : (
                                                <>
                                                    <span>Select This Hospital</span>
                                                    <ArrowRight size={15} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default HospitalSelector;

