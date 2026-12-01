import React from "react";
import { 
    Bell, 
    X, 
    CheckCheck, 
    AlertTriangle, 
    Clock, 
    FlaskConical, 
    Pill, 
    CheckCircle2, 
    Volume2 
} from "lucide-react";
import audioAlert from "../utils/audioAlert";

export const NotificationDrawer = ({ 
    isOpen, 
    onClose, 
    notifications = [], 
    onMarkAsRead 
}) => {
    if (!isOpen) return null;

    const getIconForType = (type) => {
        switch (type) {
            case "QUEUE_10MIN_ALERT":
                return <Clock className="text-amber-400" size={20} />;
            case "LAB_ORDERED":
                return <FlaskConical className="text-purple-400" size={20} />;
            case "LAB_COMPLETED":
                return <CheckCircle2 className="text-emerald-400" size={20} />;
            case "PRESCRIPTION_SENT":
                return <Pill className="text-cyan-400" size={20} />;
            case "PHARMACY_READY":
                return <CheckCircle2 className="text-emerald-400" size={20} />;
            default:
                return <Bell className="text-sky-400" size={20} />;
        }
    };

    const getBadgeStyle = (type) => {
        switch (type) {
            case "QUEUE_10MIN_ALERT":
                return "bg-amber-500/20 text-amber-300 border-amber-500/30";
            case "LAB_ORDERED":
                return "bg-purple-500/20 text-purple-300 border-purple-500/30";
            case "LAB_COMPLETED":
                return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
            case "PRESCRIPTION_SENT":
                return "bg-cyan-500/20 text-cyan-300 border-cyan-500/30";
            case "PHARMACY_READY":
                return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
            default:
                return "bg-sky-500/20 text-sky-300 border-sky-500/30";
        }
    };

    return (
        <div className="notification-drawer-overlay" onClick={onClose}>
            <div 
                className="notification-drawer-panel"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Drawer Header */}
                <div className="drawer-header">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-sky-500/20 rounded-lg text-sky-400">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h3 className="drawer-title">Patient Hospital Notifications</h3>
                            <p className="drawer-subtitle">Real-time queue & clinical telemetry</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button 
                            type="button"
                            onClick={() => audioAlert.playTenMinuteChime()}
                            className="btn-drawer-chime-test"
                            title="Test 10-Minute Alert Sound"
                        >
                            <Volume2 size={16} />
                            <span>Test Chime</span>
                        </button>
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="drawer-close-btn"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Notifications List */}
                <div className="drawer-body">
                    {notifications.length === 0 ? (
                        <div className="empty-notifications">
                            <Bell size={36} className="text-slate-500 mb-2 opacity-50" />
                            <h4>No Notifications Yet</h4>
                            <p>You will receive 10-minute queue alerts, lab requisition updates, and pharmacy ready notifications here.</p>
                        </div>
                    ) : (
                        <div className="notifications-stream">
                            {notifications.map((notif, idx) => (
                                <div 
                                    key={notif._id || notif.id || idx}
                                    className={`notification-card ${!notif.isRead ? "unread" : ""}`}
                                    onClick={() => onMarkAsRead && onMarkAsRead(notif._id || notif.id)}
                                >
                                    <div className="notif-card-header">
                                        <div className="flex items-center gap-2">
                                            {getIconForType(notif.type)}
                                            <span className={`notif-type-tag ${getBadgeStyle(notif.type)}`}>
                                                {notif.type.replace(/_/g, " ")}
                                            </span>
                                        </div>
                                        <span className="notif-time">
                                            {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                                        </span>
                                    </div>

                                    <h4 className="notif-title">{notif.title}</h4>
                                    <p className="notif-message">{notif.message}</p>

                                    {notif.metadata?.tokenNumber && (
                                        <div className="notif-footer-meta">
                                            <span>Token: <strong>{notif.metadata.tokenNumber}</strong></span>
                                            {notif.metadata.roomNumber && <span>Room: <strong>{notif.metadata.roomNumber}</strong></span>}
                                            {notif.metadata.counterNumber && <span>Counter: <strong>{notif.metadata.counterNumber}</strong></span>}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationDrawer;
