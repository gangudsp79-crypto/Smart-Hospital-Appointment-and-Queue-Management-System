import React from "react";
import { ShieldCheck, Heart, MapPin, Clock, Phone, Mail } from "lucide-react";

export const Footer = () => {
    return (
        <footer className="hospital-footer">
            <div className="footer-top-banner">
                <div className="footer-container footer-banner-grid">
                    <div className="banner-item">
                        <MapPin size={18} className="banner-icon" />
                        <div>
                            <strong>Mysuru Smart Hospital Network</strong>
                            <p>Kuvempunagar • Devanur • Bannimantapa, Mysuru</p>
                        </div>
                    </div>
                    <div className="banner-item">
                        <Clock size={18} className="banner-icon" />
                        <div>
                            <strong>OPD Consultation Hours</strong>
                            <p>Mon - Sat: 8:00 AM - 8:00 PM | Emergency: 24/7</p>
                        </div>
                    </div>
                    <div className="banner-item">
                        <Phone size={18} className="banner-icon" />
                        <div>
                            <strong>Mysuru Healthcare Helpline</strong>
                            <p>+91 821 256 8888 / 108 Emergency SOS</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-container footer-main">
                <div className="footer-brand-col">
                    <div className="footer-logo">
                        <ShieldCheck size={20} className="text-cyan-400" />
                        <span>Mysuru Smart Hospital & Queue Network</span>
                    </div>
                    <p className="footer-desc">
                        Featuring Apollo BGS Hospital, Narayana Multispeciality Hospital, and Manipal Hospital.
                        Zero physical waiting queues, real-time 5-floor architectural blueprint routing, and instant OPD token scheduling.
                    </p>
                </div>

                <div className="footer-links-col">
                    <h4>Smart Portals</h4>
                    <ul>
                        <li><a href="#patient-portal">Patient OPD Portal</a></li>
                        <li><a href="#doctor-portal">Doctor Clinical Desk</a></li>
                        <li><a href="#lab-portal">Diagnostic & Lab Counter</a></li>
                        <li><a href="#pharmacy-portal">Digital Pharmacy Queue</a></li>
                    </ul>
                </div>

                <div className="footer-links-col">
                    <h4>Clinical Services</h4>
                    <ul>
                        <li><a href="#cardiology">Cardiology & Cardiac Care</a></li>
                        <li><a href="#pediatrics">Pediatrics & Neonatology</a></li>
                        <li><a href="#orthopedics">Orthopedics & Joint Clinic</a></li>
                        <li><a href="#neurology">Neurology & Stroke Unit</a></li>
                    </ul>
                </div>

                <div className="footer-links-col">
                    <h4>Patient Rights & Safety</h4>
                    <ul>
                        <li><a href="#hipaa">HIPAA Patient Privacy Charter</a></li>
                        <li><a href="#data-policy">EHR Data Protection Guarantee</a></li>
                        <li><a href="#emergency">Emergency Code Blue Protocols</a></li>
                        <li><a href="#feedback">Patient Grievance Redressal</a></li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="footer-container footer-bottom-inner">
                    <p>© {new Date().getFullYear()} ApexCare Smart Hospital System. NABH & JCI Accredited. All Rights Reserved.</p>
                    <p className="footer-subtext">
                        Designed with <Heart size={14} className="heart-tiny inline" fill="#ef4444" color="#ef4444" /> for dignity in healthcare delivery.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
