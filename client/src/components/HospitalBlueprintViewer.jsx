import React, { useState, useEffect } from "react";
import { 
    Building2, 
    Layers, 
    Stethoscope, 
    HeartPulse, 
    ShieldAlert, 
    Sparkles, 
    Baby, 
    Thermometer, 
    Heart, 
    FlaskConical, 
    BedDouble, 
    ArrowUpRight, 
    Navigation, 
    MapPin, 
    ChevronDown, 
    ChevronUp,
    Info,
    CheckCircle2
} from "lucide-react";

/**
 * ==============================================================================
 * HOSPITAL BLUEPRINT VIEWER (ARCHITECTURAL 5-FLOOR SYSTEM)
 * ==============================================================================
 * Visualizes the 5-floor building architecture and room mappings (101-110, 201-210, etc.)
 * Dynamically highlights the active floor and consultation room based on patient symptoms.
 */
export const HospitalBlueprintViewer = ({ 
    hospital, 
    activeFloorNumber = 1, 
    selectedDoctor = null,
    onSelectFloor = null 
}) => {
    const [currentFloor, setCurrentFloor] = useState(activeFloorNumber || 1);
    const [expandedView, setExpandedView] = useState(true);

    // Update active floor when triage changes
    useEffect(() => {
        if (activeFloorNumber) {
            setCurrentFloor(activeFloorNumber);
        }
    }, [activeFloorNumber]);

    const blueprint = hospital?.blueprint;
    const floors = blueprint?.floors || [];

    // Helper icon for department
    const getFloorIcon = (floorNum) => {
        switch (floorNum) {
            case 1: return <Baby size={18} className="text-rose-400" />;
            case 2: return <Sparkles size={18} className="text-amber-400" />;
            case 3: return <Thermometer size={18} className="text-emerald-400" />;
            case 4: return <Heart size={18} className="text-cyan-400" />;
            case 5: return <ShieldAlert size={18} className="text-red-400" />;
            default: return <Building2 size={18} className="text-cyan-400" />;
        }
    };

    // Helper badge for room type
    const getRoomTypeBadge = (roomType) => {
        switch (roomType) {
            case "DOCTOR_CONSULTATION":
                return { label: "OPD Doctor Room", color: "room-type-doctor", icon: Stethoscope };
            case "EMERGENCY_WARD":
                return { label: "Emergency Ward", color: "room-type-emergency", icon: ShieldAlert };
            case "DIAGNOSTIC_LAB":
                return { label: "Diagnostic Lab / Scan", color: "room-type-lab", icon: FlaskConical };
            case "PROCEDURE_ROOM":
                return { label: "Procedure OT", color: "room-type-procedure", icon: HeartPulse };
            case "NURSING_STATION":
                return { label: "Nursing Command", color: "room-type-nursing", icon: Building2 };
            case "OBSERVATION_BAY":
                return { label: "Observation Bay", color: "room-type-observation", icon: BedDouble };
            default:
                return { label: "Clinical Station", color: "room-type-default", icon: MapPin };
        }
    };

    const activeFloorObj = floors.find(f => f.floorNumber === currentFloor) || floors[0];

    return (
        <div className="hospital-blueprint-card">
            {/* Header with Hospital Wing Info & Elevation View Switch */}
            <div className="blueprint-header-bar">
                <div className="flex items-center gap-2">
                    <div className="blueprint-badge-icon">
                        <Layers size={18} className="text-cyan-400" />
                    </div>
                    <div>
                        <span className="blueprint-kicker">Interactive Architectural Blueprint</span>
                        <h4 className="blueprint-title">
                            {hospital?.name || "Hospital Multi-Floor Layout"}
                        </h4>
                        <span className="blueprint-wing-tag">
                            <Navigation size={12} />
                            {blueprint?.wing || "Main Medical Tower"} • 5 Floors Layout
                        </span>
                    </div>
                </div>

                <button 
                    type="button"
                    onClick={() => setExpandedView(!expandedView)}
                    className="blueprint-toggle-btn"
                >
                    {expandedView ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    <span>{expandedView ? "Collapse Floor Plan" : "Expand Floor Plan"}</span>
                </button>
            </div>

            {expandedView && (
                <div className="blueprint-layout-body">
                    {/* LEFT: 5-Story Elevator / Floor Level Navigator (Top to Bottom: 5 down to 1) */}
                    <div className="building-elevator-column">
                        <div className="elevator-column-label">
                            <Building2 size={13} />
                            <span>BUILDING CROSS-SECTION (5 FLOORS)</span>
                        </div>

                        <div className="floor-stack-container">
                            {[...floors].sort((a, b) => b.floorNumber - a.floorNumber).map((floor) => {
                                const isCurrent = floor.floorNumber === currentFloor;
                                const isMatchedTriage = floor.floorNumber === activeFloorNumber;

                                return (
                                    <button
                                        key={floor.floorNumber}
                                        type="button"
                                        onClick={() => {
                                            setCurrentFloor(floor.floorNumber);
                                            if (onSelectFloor) onSelectFloor(floor.floorNumber);
                                        }}
                                        className={`floor-level-button floor-theme-${floor.colorTheme} ${isCurrent ? "active-level" : ""} ${isMatchedTriage ? "triage-matched" : ""}`}
                                    >
                                        <div className="floor-level-indicator">
                                            <span className="floor-num-tag">L{floor.floorNumber}</span>
                                            {getFloorIcon(floor.floorNumber)}
                                        </div>

                                        <div className="floor-level-info">
                                            <div className="floor-name-row">
                                                <strong className="floor-title">{floor.department}</strong>
                                                {isMatchedTriage && (
                                                    <span className="matched-route-pill">
                                                        Condition Target
                                                    </span>
                                                )}
                                            </div>
                                            <span className="floor-rooms-range">Rooms {floor.floorNumber}01 - {floor.floorNumber}10</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="building-transit-notes">
                            <span className="transit-item"><ArrowUpRight size={13} className="text-cyan-400" /> Main Elevators: Central Atrium</span>
                            <span className="transit-item"><ArrowUpRight size={13} className="text-emerald-400" /> Emergency Ramp: Direct to Floor 5</span>
                        </div>
                    </div>

                    {/* RIGHT: Active Floor Architectural Blueprint with 10 Rooms (101-110, 201-210, etc.) */}
                    {activeFloorObj && (
                        <div className="floor-blueprint-canvas">
                            <div className="floor-canvas-header">
                                <div className="floor-canvas-title-box">
                                    <div className="floor-avatar">
                                        {getFloorIcon(activeFloorObj.floorNumber)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="canvas-floor-badge">Floor {activeFloorObj.floorNumber}</span>
                                            <h4 className="canvas-floor-name">{activeFloorObj.floorName}</h4>
                                        </div>
                                        <p className="canvas-floor-desc">{activeFloorObj.description}</p>
                                    </div>
                                </div>

                                {activeFloorObj.floorNumber === activeFloorNumber && (
                                    <div className="triage-callout-pill">
                                        <CheckCircle2 size={14} className="text-emerald-400" />
                                        <span>Allocated to Your Symptoms</span>
                                    </div>
                                )}
                            </div>

                            {/* Architectural Grid of 10 Rooms */}
                            <div className="rooms-blueprint-grid">
                                {activeFloorObj.rooms?.map((room) => {
                                    const roomBadge = getRoomTypeBadge(room.roomType);
                                    const BadgeIcon = roomBadge.icon;
                                    const isTargetDoctorRoom = selectedDoctor && (
                                        (room.doctorId && room.doctorId === (selectedDoctor.id || selectedDoctor._id)) ||
                                        (selectedDoctor.roomNumber && selectedDoctor.roomNumber.includes(room.roomNumber))
                                    );

                                    return (
                                        <div 
                                            key={room.roomNumber}
                                            className={`blueprint-room-tile ${roomBadge.color} ${isTargetDoctorRoom ? "target-consultation-room" : ""}`}
                                        >
                                            <div className="room-tile-top">
                                                <span className="room-number-pill">{room.roomNumber}</span>
                                                <span className={`room-type-tag ${roomBadge.color}`}>
                                                    <BadgeIcon size={12} />
                                                    {roomBadge.label}
                                                </span>
                                            </div>

                                            <h5 className="room-name-text">{room.roomName}</h5>

                                            {room.doctorName && (
                                                <div className="room-doctor-chip">
                                                    <Stethoscope size={12} className="text-cyan-400" />
                                                    <span>Attending: <strong>{room.doctorName}</strong></span>
                                                </div>
                                            )}

                                            {isTargetDoctorRoom && (
                                                <div className="room-pinpoint-beacon">
                                                    <span className="beacon-ping" />
                                                    <span className="beacon-label">🎯 Your Consultation Room</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Floor Signage Footer */}
                            <div className="floor-canvas-footer">
                                <div className="footer-signage-item">
                                    <MapPin size={13} className="text-cyan-400" />
                                    <span>Central Corridor Corridor Navigation • Follow Blue Floor Markings</span>
                                </div>
                                <div className="footer-signage-item">
                                    <Info size={13} className="text-emerald-400" />
                                    <span>Wheelchair & Stretcher Access Available on All Floors</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HospitalBlueprintViewer;
