/**
 * ==============================================================================
 * NOTIFICATION SERVICE LAYER
 * ==============================================================================
 * Purpose: Manages real-time clinical and queue notifications for patients.
 * Dispatches 10-Minute Prior Alert, Lab Order/Result updates, and Pharmacy
 * Ready alerts.
 * 
 * Strict Data Isolation: All notifications are queried by patientId so patients
 * never receive or see notifications intended for other patients.
 */

const mongoose = require("mongoose");
const Notification = require("./notification.model");

// In-memory notifications store for resilient local preview
const IN_MEMORY_NOTIFICATIONS = [];

/**
 * Dispatch and persist a new notification for a patient
 */
async function sendPatientNotification({
    patientId,
    appointmentId = "",
    type,
    title,
    message,
    metadata = {},
    priority = "HIGH"
}) {
    if (!patientId || !title || !message) {
        console.warn("[Notification Service] Missing required fields for notification");
        return null;
    }

    const payload = {
        patientId: patientId.toString(),
        appointmentId: appointmentId.toString(),
        type,
        title,
        message,
        metadata,
        priority,
        isRead: false,
        createdAt: new Date()
    };

    const isMongoReady = mongoose.connection.readyState === 1;
    let savedNotification = null;

    if (isMongoReady) {
        try {
            savedNotification = await Notification.create(payload);
        } catch (err) {
            console.warn("[Notification Service] Mongo save failed, falling back to memory:", err.message);
        }
    }

    if (!savedNotification) {
        savedNotification = {
            ...payload,
            _id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            id: `notif_${Date.now()}`
        };
        IN_MEMORY_NOTIFICATIONS.unshift(savedNotification);
    }

    console.log(`[Notification Service] 🔔 Dispatched [${type}] to Patient ${patientId}: "${title}"`);
    return savedNotification;
}

/**
 * Get all notifications for a specific patient (Strict Isolation)
 */
async function getNotificationsForPatient(patientId) {
    if (!patientId) return [];

    const isMongoReady = mongoose.connection.readyState === 1;
    let dbNotifications = [];

    if (isMongoReady) {
        try {
            dbNotifications = await Notification.find({ patientId: patientId.toString() })
                .sort({ createdAt: -1 })
                .limit(50)
                .lean();
        } catch (e) {
            dbNotifications = [];
        }
    }

    const memNotifications = IN_MEMORY_NOTIFICATIONS.filter(
        n => n.patientId === patientId.toString()
    );

    // Merge and deduplicate by _id
    const combined = [...dbNotifications, ...memNotifications];
    const seen = new Set();
    const unique = [];

    for (const item of combined) {
        const key = item._id ? item._id.toString() : item.id;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Mark notification as read
 */
async function markNotificationAsRead(notificationId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    if (isMongoReady) {
        try {
            await Notification.findByIdAndUpdate(notificationId, { $set: { isRead: true } });
        } catch (e) {}
    }

    const mem = IN_MEMORY_NOTIFICATIONS.find(n => (n._id && n._id.toString() === notificationId) || n.id === notificationId);
    if (mem) {
        mem.isRead = true;
    }

    return true;
}

module.exports = {
    sendPatientNotification,
    getNotificationsForPatient,
    markNotificationAsRead,
    IN_MEMORY_NOTIFICATIONS
};
