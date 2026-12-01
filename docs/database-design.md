# Smart Hospital Database Design Specification

## 1. Data Schema: Patient / User Entity (`users` collection)

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key | MongoDB Unique Identifier |
| `googleId` | String | Unique, Indexed, Required | Google OAuth `sub` identifier |
| `name` | String | Required, Trimmed | Full legal name from Google Profile |
| `email` | String | Unique, Indexed, Lowercase | Verified Google Account Email |
| `profilePicture` | String | URL | Profile avatar image link |
| `role` | String | Enum: `patient`, `doctor`, `admin`, `laboratory`, `pharmacy` | User authorization role |
| `medicalRecordNumber` | String | Unique, Indexed | Unique Hospital MRN (e.g., `MRN-2026-784192`) |
| `phoneNumber` | String | Optional | Patient contact phone number |
| `bloodGroup` | String | Enum: `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`, `Unknown` | Patient blood group |
| `emergencyContact` | Object | `{ name, phone, relation }` | Designated emergency contact |
| `activeQueueToken` | Object | Sub-document | Active OPD Queue Consultation status |
| `notificationPreferences` | Object | `{ sms, email, queueTenMinuteAlert }` | Patient alert toggles |
| `isVerified` | Boolean | Default: `true` | Identity verified via Google |
| `lastLoginAt` | Date | Default: `Date.now` | Most recent login timestamp |
| `createdAt` / `updatedAt` | Date | Mongoose Timestamps | Record audit timestamps |

### Active Queue Token Sub-document:
```json
{
  "tokenNumber": "C-24",
  "department": "Cardiology Department / Room 204",
  "doctorName": "Dr. Sarah Jenkins, MD, FACC",
  "roomNumber": "Room 204 (2nd Floor, Wing B)",
  "currentTokenInRoom": "C-22",
  "estimatedWaitMinutes": 8,
  "status": "CALLING_SOON",
  "assignedAt": "2026-11-05T06:30:00.000Z"
}
```
