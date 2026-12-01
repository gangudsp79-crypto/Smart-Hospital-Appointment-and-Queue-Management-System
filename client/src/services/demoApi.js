const STORAGE_KEY = "smart_hospital_frontend_demo";

const demoPatient = {
    id: "demo-patient-001",
    _id: "demo-patient-001",
    name: "Robert Evans",
    email: "robert.evans@example.test",
    phoneNumber: "+91 98450 12345",
    age: 38,
    gender: "Male",
    bloodGroup: "O+",
    medicalRecordNumber: "MRN-2026-784192"
};

const demoDoctor = {
    id: "doc_apollo_rajesh",
    _id: "doc_apollo_rajesh",
    name: "Dr. Rajesh Gowda",
    degrees: "MBBS, MD",
    department: "General Medicine",
    hospitalId: "hosp_apollo_mysuru",
    hospitalName: "Apollo BGS Hospital, Mysuru",
    mobileNumber: "9845011003",
    roomNumber: "Room A-301",
    floorNumber: 3,
    wing: "Main Wing",
    currentTokenInRoom: "GM-03",
    isReady: true
};

const demoHospitals = [
    {
        id: "hosp_apollo_mysuru",
        _id: "hosp_apollo_mysuru",
        name: "Apollo BGS Hospital, Mysuru",
        city: "Kuvempunagar",
        address: "Adichunchanagiri Road, Kuvempunagar, Mysuru",
        tagline: "Advanced multispeciality care",
        distanceKm: 1.2,
        distanceFormatted: "1.2 km away",
        rating: 4.9,
        totalReviews: 1240,
        emergencyBedsAvailable: 15,
        averageWaitTimeMin: 10,
        departments: ["General Medicine", "Cardiology", "Orthopedics", "Pediatrics"],
        blueprint: { wing: "5 Floors Tower" }
    },
    {
        id: "hosp_narayana_mysuru",
        _id: "hosp_narayana_mysuru",
        name: "Narayana Multispeciality Hospital, Mysuru",
        city: "Devanur",
        address: "Devanur Main Road, Mysuru",
        tagline: "Connected care for every family",
        distanceKm: 3.4,
        distanceFormatted: "3.4 km away",
        rating: 4.7,
        totalReviews: 860,
        emergencyBedsAvailable: 12,
        averageWaitTimeMin: 14,
        departments: ["General Medicine", "Obstetrics", "Dermatology", "Neurology"],
        blueprint: { wing: "4 Floors Tower" }
    },
    {
        id: "hosp_manipal_mysuru",
        _id: "hosp_manipal_mysuru",
        name: "Manipal Hospital, Mysuru",
        city: "Bannimantapa",
        address: "Bannimantapa Main Road, Mysuru",
        tagline: "Specialist-led modern care",
        distanceKm: 5.1,
        distanceFormatted: "5.1 km away",
        rating: 4.8,
        totalReviews: 930,
        emergencyBedsAvailable: 18,
        averageWaitTimeMin: 12,
        departments: ["General Medicine", "Cardiology", "Imaging", "Surgery"],
        blueprint: { wing: "6 Floors Tower" }
    }
];

const demoDoctors = [
    demoDoctor,
    {
        id: "doc_apollo_anitha",
        _id: "doc_apollo_anitha",
        name: "Dr. Anitha Ramesh",
        mobileNumber: "9845011001",
        degrees: "MBBS, MS",
        department: "Obstetrics & Gynecology",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        roomNumber: "Room A-105",
        floorNumber: 1,
        currentTokenInRoom: "OB-02",
        isReady: true
    },
    {
        id: "doc_narayana_suresh",
        _id: "doc_narayana_suresh",
        name: "Dr. Suresh Nanjappa",
        mobileNumber: "9845022003",
        degrees: "MBBS, MD",
        department: "General Medicine",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        roomNumber: "Room N-302",
        floorNumber: 3,
        currentTokenInRoom: "GM-02",
        isReady: true
    },
    {
        id: "doc_narayana_deepa",
        _id: "doc_narayana_deepa",
        name: "Dr. Deepa Shashidhar",
        mobileNumber: "9845022001",
        degrees: "MBBS, DGO",
        department: "Obstetrics & Gynecology",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        roomNumber: "Room N-105",
        floorNumber: 1,
        currentTokenInRoom: "OB-01",
        isReady: true
    },
    {
        id: "doc_manipal_jagadish",
        _id: "doc_manipal_jagadish",
        name: "Dr. Jagadish Urs",
        mobileNumber: "9845033003",
        degrees: "MBBS, MD",
        department: "General Medicine",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        roomNumber: "Room M-302",
        floorNumber: 3,
        currentTokenInRoom: "GM-01",
        isReady: true
    },
    {
        id: "doc_manipal_sunitha",
        _id: "doc_manipal_sunitha",
        name: "Dr. Sunitha Venugopal",
        mobileNumber: "9845033001",
        degrees: "MBBS, MS",
        department: "Obstetrics & Gynecology",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        roomNumber: "Room M-105",
        floorNumber: 1,
        currentTokenInRoom: "OB-01",
        isReady: true
    }
];

const makeAppointment = (id, overrides = {}) => ({
    id,
    _id: id,
    patientId: demoPatient.id,
    patientName: demoPatient.name,
    patientAge: demoPatient.age,
    patientGender: demoPatient.gender,
    patientPhone: demoPatient.phoneNumber,
    bloodGroup: demoPatient.bloodGroup,
    medicalRecordNumber: demoPatient.medicalRecordNumber,
    hospitalId: demoDoctor.hospitalId,
    hospitalName: demoDoctor.hospitalName,
    doctorId: demoDoctor.id,
    doctorName: demoDoctor.name,
    department: demoDoctor.department,
    roomNumber: demoDoctor.roomNumber,
    tokenNumber: "GM-04",
    tokenSequenceNumber: 4,
    symptomsDescription: "Fever, dry cough and body chills for three days",
    estimatedWaitMinutes: 10,
    status: "CALLING_SOON",
    slotDate: "Today",
    createdAt: new Date().toISOString(),
    ...overrides
});

const createInitialState = () => {
    const appointment = makeAppointment("appointment-demo-001");
    const notification = {
        id: "notification-demo-001",
        _id: "notification-demo-001",
        title: "Your OPD token is active",
        message: "Your consultation is coming up. Please keep your digital ticket ready.",
        type: "QUEUE_UPDATE",
        isRead: false,
        createdAt: new Date().toISOString()
    };

    return {
        patient: {
            ...demoPatient,
            activeQueueToken: {
                tokenNumber: appointment.tokenNumber,
                tokenSequenceNumber: appointment.tokenSequenceNumber,
                department: `${appointment.department} / ${appointment.roomNumber}`,
                doctorName: appointment.doctorName,
                roomNumber: appointment.roomNumber,
                currentTokenInRoom: demoDoctor.currentTokenInRoom,
                estimatedWaitMinutes: appointment.estimatedWaitMinutes,
                status: appointment.status,
                hospitalName: appointment.hospitalName,
                appointmentId: appointment.id
            }
        },
        appointments: [appointment],
        notifications: [notification],
        queue: [appointment],
        labOrders: [],
        prescriptions: [],
        records: { consultations: [], labOrders: [], prescriptions: [] },
        doctor: { ...demoDoctor },
        currentTokenInRoom: demoDoctor.currentTokenInRoom,
        nextAppointmentId: 2,
        nextLabOrderId: 1,
        nextPrescriptionId: 1
    };
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const loadState = () => {
    if (typeof localStorage === "undefined") return createInitialState();
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();

    try {
        return JSON.parse(saved);
    } catch (error) {
        throw new Error("Saved frontend demo data is invalid; clear this site's local storage to restart the demo.", {
            cause: error
        });
    }
};

let state = loadState();

const persist = () => {
    if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
};

const bodyFrom = (options) => {
    if (!options.body) return {};
    return typeof options.body === "string" ? JSON.parse(options.body) : options.body;
};

const dataResponse = (data, extra = {}) => ({ ...extra, data: clone(data) });

const updatePatientToken = (appointment) => {
    if (!appointment || appointment.status === "CANCELLED" || appointment.status === "COMPLETED") {
        state.patient.activeQueueToken = null;
        return;
    }

    state.patient.activeQueueToken = {
        tokenNumber: appointment.tokenNumber,
        tokenSequenceNumber: appointment.tokenSequenceNumber,
        department: `${appointment.department} / ${appointment.roomNumber}`,
        doctorName: appointment.doctorName,
        roomNumber: appointment.roomNumber,
        currentTokenInRoom: state.currentTokenInRoom,
        estimatedWaitMinutes: appointment.estimatedWaitMinutes,
        status: appointment.status,
        hospitalName: appointment.hospitalName,
        appointmentId: appointment.id,
        ...(appointment.pharmacyCounter
            ? { prescriptionSummary: { pharmacyCounter: appointment.pharmacyCounter } }
            : {})
    };
};

const getDoctorFor = (id) => demoDoctors.find((doctor) => doctor.id === id) || state.doctor;

const handleRequest = (endpoint, method, body) => {
    const [path, queryString = ""] = endpoint.split("?");
    const query = new URLSearchParams(queryString);
    const pathParts = path.split("/").filter(Boolean);

    if (path === "/auth/demo" || path === "/auth/google") {
        return { success: true, token: "frontend-demo-patient", user: clone(state.patient) };
    }
    if (path === "/auth/me") return { user: clone(state.patient) };
    if (path === "/auth/logout") return { success: true };
    if (path === "/patient/dashboard") {
        return {
            patient: clone(state.patient),
            appointments: clone(state.appointments),
            notifications: clone(state.notifications),
            unreadNotificationsCount: state.notifications.filter((item) => !item.isRead).length,
            queueAlert: {
                isTenMinuteAlertActive: state.patient.activeQueueToken?.status === "CALLING_SOON"
            }
        };
    }
    if (path === "/patient/medical-records") return { records: clone(state.records) };
    if (path === "/patient/notifications") return dataResponse(state.notifications);

    if (path === "/appointments/my-appointments") return dataResponse(state.appointments);
    if (path === "/appointments/book" && method === "POST") {
        const doctor = getDoctorFor(body.doctorId);
        const appointment = makeAppointment(
            `appointment-demo-${String(state.nextAppointmentId++).padStart(3, "0")}`,
            {
                ...body,
                hospitalId: body.hospitalId || doctor.hospitalId,
                hospitalName: demoHospitals.find((hospital) => hospital.id === body.hospitalId)?.name || doctor.hospitalName,
                doctorId: doctor.id,
                doctorName: doctor.name,
                department: doctor.department,
                roomNumber: doctor.roomNumber,
                tokenNumber: `GM-${String(state.nextAppointmentId + 2).padStart(2, "0")}`,
                status: "WAITING",
                estimatedWaitMinutes: 18
            }
        );
        state.appointments.unshift(appointment);
        state.queue.unshift(appointment);
        updatePatientToken(appointment);
        persist();
        return { success: true, data: clone(appointment), activeQueueToken: clone(state.patient.activeQueueToken) };
    }

    const cancelMatch = path.match(/^\/appointments\/([^/]+)\/cancel$/);
    if (cancelMatch && method === "POST") {
        const appointment = state.appointments.find((item) => item.id === cancelMatch[1]);
        if (appointment) appointment.status = "CANCELLED";
        state.queue = state.queue.filter((item) => item.id !== cancelMatch[1]);
        if (state.patient.activeQueueToken?.appointmentId === cancelMatch[1]) updatePatientToken(null);
        persist();
        return { success: true, message: "Demo appointment cancelled." };
    }

    if (path === "/hospitals" && method === "GET") {
        const city = query.get("city")?.toLowerCase();
        const search = query.get("search")?.toLowerCase();
        const searchMatches = demoHospitals.filter((hospital) =>
            (!search || `${hospital.name} ${hospital.city} ${hospital.departments.join(" ")}`.toLowerCase().includes(search))
        );
        const cityMatches = searchMatches.filter((hospital) =>
            !city || `${hospital.city} ${hospital.name} ${hospital.address}`.toLowerCase().includes(city)
        );
        const hospitals = cityMatches.length ? cityMatches : searchMatches;
        return dataResponse(hospitals);
    }
    const hospitalMatch = path.match(/^\/hospitals\/([^/]+)(?:\/(blueprint))?$/);
    if (hospitalMatch) {
        const hospital = demoHospitals.find((item) => item.id === hospitalMatch[1]) || demoHospitals[0];
        if (hospitalMatch[2] === "blueprint") {
            return dataResponse({ hospitalId: hospital.id, floors: [1, 2, 3, 4, 5], wings: [hospital.blueprint.wing] });
        }
        return dataResponse(hospital);
    }

    if (path === "/doctors/common-symptoms") {
        return dataResponse([
            { label: "Fever and chills" },
            { label: "Cough and cold" },
            { label: "Headache" },
            { label: "Stomach pain" },
            { label: "Skin rash" }
        ]);
    }
    if (path === "/doctors/match-symptoms" && method === "POST") {
        const department = /skin|rash|itch/i.test(body.symptoms || "")
            ? "Dermatology"
            : /heart|chest pain|breath/i.test(body.symptoms || "")
                ? "Cardiology"
                : "General Medicine";
        const doctor = demoDoctors.find((item) => item.hospitalId === body.hospitalId && item.department === department) || getDoctorFor();
        return {
            success: true,
            triageResult: {
                primaryDepartment: department,
                matchConfidence: 96,
                clinicalGuidance: "A clinician will assess your symptoms and recommend next steps.",
                urgencyLevel: "NORMAL",
                isEmergency: false,
                floorNumber: doctor.floorNumber
            },
            floorNumber: doctor.floorNumber,
            doctors: [clone(doctor)]
        };
    }
    if (path === "/doctors") return dataResponse(demoDoctors);
    if (path === "/doctors/roster") return dataResponse(demoDoctors);
    if (pathParts[0] === "doctors" && pathParts.length === 2) {
        const doctor = getDoctorFor(pathParts[1]);
        return dataResponse(doctor);
    }
    if (path === "/doctors/auth/send-otp" && method === "POST") {
        const doctor = demoDoctors.find((item) =>
            item.hospitalId === body.hospitalId &&
            (!body.mobileNumber || item.mobileNumber === body.mobileNumber)
        ) || demoDoctors.find((item) => item.hospitalId === body.hospitalId) || state.doctor;
        return {
            success: true,
            message: "Demo affiliation verified. Use the displayed one-time code to continue.",
            demoOtp: "123456",
            doctor: clone(doctor)
        };
    }
    if (path === "/doctors/auth/verify-otp" && method === "POST") {
        const doctor = demoDoctors.find((item) =>
            item.hospitalId === body.hospitalId &&
            (!body.mobileNumber || item.mobileNumber === body.mobileNumber)
        ) || demoDoctors.find((item) => item.hospitalId === body.hospitalId) || demoDoctor;
        state.doctor = clone(doctor);
        persist();
        return { success: true, token: "frontend-demo-doctor", doctor: clone(state.doctor) };
    }
    const readyMatch = path.match(/^\/doctors\/([^/]+)\/toggle-ready$/);
    if (readyMatch && method === "PATCH") {
        state.doctor.isReady = Boolean(body.isReady);
        persist();
        return { success: true, data: clone(state.doctor) };
    }

    const queueMatch = path.match(/^\/appointments\/doctor-queue\/([^/]+)(?:\/advance)?$/);
    if (queueMatch && path.endsWith("/advance") && method === "POST") {
        const sequence = Number(state.currentTokenInRoom.match(/(\d+)$/)?.[1] || 0) + 1;
        state.currentTokenInRoom = `GM-${String(sequence).padStart(2, "0")}`;
        state.doctor.currentTokenInRoom = state.currentTokenInRoom;
        const nextAppointment = state.queue.find((item) => !["CANCELLED", "COMPLETED"].includes(item.status));
        if (nextAppointment) {
            nextAppointment.status = "CALLING_SOON";
            updatePatientToken(nextAppointment);
        }
        persist();
        return { success: true, data: { currentTokenInRoom: state.currentTokenInRoom } };
    }
    if (queueMatch && method === "GET") return dataResponse(state.queue);

    const consultationMatch = path.match(/^\/appointments\/([^/]+)\/consultation$/);
    if (consultationMatch && method === "POST") {
        const appointment = state.appointments.find((item) => item.id === consultationMatch[1]);
        if (appointment) {
            appointment.diagnosis = body.diagnosis;
            appointment.clinicalNotes = body.clinicalNotes;
            appointment.status = "CONSULTATION_COMPLETED";
            state.records.consultations.unshift({
                id: `consultation-${appointment.id}`,
                appointmentId: appointment.id,
                doctorName: appointment.doctorName,
                diagnosis: body.diagnosis,
                clinicalNotes: body.clinicalNotes,
                createdAt: new Date().toISOString()
            });
        }
        persist();
        return { success: true };
    }

    if (path === "/labs/catalog") {
        return dataResponse(["Complete Blood Count (CBC)", "CRP", "Chest X-Ray", "ECG", "Lipid Panel"]);
    }
    if (path === "/labs/order" && method === "POST") {
        const appointment = state.appointments.find((item) => item.id === body.appointmentId);
        const order = {
            id: `lab-demo-${String(state.nextLabOrderId++).padStart(3, "0")}`,
            _id: `lab-demo-${state.nextLabOrderId - 1}`,
            appointmentId: body.appointmentId,
            patientName: appointment?.patientName || demoPatient.name,
            medicalRecordNumber: appointment?.medicalRecordNumber || demoPatient.medicalRecordNumber,
            tokenNumber: appointment?.tokenNumber || state.patient.activeQueueToken?.tokenNumber || "GM-04",
            doctorName: appointment?.doctorName || demoDoctor.name,
            hospitalId: appointment?.hospitalId || demoDoctor.hospitalId,
            hospitalName: appointment?.hospitalName || demoDoctor.hospitalName,
            labDepartment: body.labDepartment || "Hematology & Pathology",
            clinicalIndication: body.clinicalIndication || "Clinical evaluation requested",
            status: "PENDING",
            tests: (body.tests || []).map((test) => ({
                testName: typeof test === "string" ? test : test.testName,
                resultValue: "Awaiting Lab Analysis",
                referenceRange: "Standard adult reference range",
                isAbnormal: false
            }))
        };
        state.labOrders.unshift(order);
        if (appointment) appointment.status = "LAB_ORDERED";
        state.records.labOrders.unshift(order);
        persist();
        return { success: true, data: clone(order) };
    }
    if (path === "/labs/pending") {
        const orders = state.labOrders.filter((order) => order.status === "PENDING" || order.status === "PROCESSING");
        return dataResponse(orders);
    }
    const labResultsMatch = path.match(/^\/labs\/([^/]+)\/results$/);
    if (labResultsMatch && method === "POST") {
        const order = state.labOrders.find((item) => item.id === labResultsMatch[1] || item._id === labResultsMatch[1]);
        if (order) {
            order.status = "COMPLETED";
            order.technicianRemarks = body.technicianRemarks;
            order.tests = (body.testResults || []).map((result) => ({ ...result }));
            const record = state.records.labOrders.find((item) => item.id === order.id);
            if (record) Object.assign(record, clone(order));
            const appointment = state.appointments.find((item) => item.id === order.appointmentId);
            if (appointment) appointment.status = "LAB_COMPLETED";
        }
        persist();
        return { success: true, data: clone(order) };
    }

    if (path === "/pharmacy/medication-presets") {
        return dataResponse(["Paracetamol", "Amoxicillin & Clavulanate", "Cetirizine"]);
    }
    if (path === "/pharmacy/prescribe" && method === "POST") {
        const appointment = state.appointments.find((item) => item.id === body.appointmentId);
        const prescription = {
            id: `prescription-demo-${String(state.nextPrescriptionId++).padStart(3, "0")}`,
            _id: `prescription-demo-${state.nextPrescriptionId - 1}`,
            appointmentId: body.appointmentId,
            patientName: appointment?.patientName || demoPatient.name,
            medicalRecordNumber: appointment?.medicalRecordNumber || demoPatient.medicalRecordNumber,
            tokenNumber: appointment?.tokenNumber || state.patient.activeQueueToken?.tokenNumber || "GM-04",
            doctorName: appointment?.doctorName || demoDoctor.name,
            department: appointment?.department || demoDoctor.department,
            hospitalId: appointment?.hospitalId || demoDoctor.hospitalId,
            bloodGroup: appointment?.bloodGroup || demoPatient.bloodGroup,
            diagnosisSummary: body.diagnosisSummary || appointment?.diagnosis || "Clinical review",
            doctorNotes: body.doctorNotes || "",
            medicines: clone(body.medicines || []),
            status: "SENT_TO_PHARMACY"
        };
        state.prescriptions.unshift(prescription);
        state.records.prescriptions.unshift(prescription);
        if (appointment) appointment.status = "SENT_TO_PHARMACY";
        persist();
        return { success: true, data: clone(prescription) };
    }
    if (path === "/pharmacy/queue") {
        return dataResponse(state.prescriptions.filter((item) => item.status !== "DISPENSED"));
    }
    const pharmacyActionMatch = path.match(/^\/pharmacy\/([^/]+)\/(prepare|ready|dispense)$/);
    if (pharmacyActionMatch && method === "POST") {
        const prescription = state.prescriptions.find((item) => item.id === pharmacyActionMatch[1] || item._id === pharmacyActionMatch[1]);
        if (!prescription) return { success: false, data: null };
        if (pharmacyActionMatch[2] === "prepare") prescription.status = "PREPARING";
        if (pharmacyActionMatch[2] === "ready") {
            const readyBody = body || {};
            prescription.status = "READY_FOR_PICKUP";
            prescription.pharmacyCounter = readyBody.counterNumber || "Counter 2 - Express Dispense";
            const appointment = state.appointments.find((item) => item.id === prescription.appointmentId);
            if (appointment) appointment.status = "READY_FOR_PICKUP";
            if (state.patient.activeQueueToken?.appointmentId === prescription.appointmentId) {
                updatePatientToken({ ...appointment, status: "READY_FOR_PICKUP", pharmacyCounter: prescription.pharmacyCounter });
            }
            state.notifications.unshift({
                id: `notification-pharmacy-${prescription.id}`,
                _id: `notification-pharmacy-${prescription.id}`,
                title: "Prescription ready for pickup",
                message: `Your medication is ready at ${prescription.pharmacyCounter}.`,
                type: "PHARMACY_READY",
                isRead: false,
                createdAt: new Date().toISOString()
            });
        }
        if (pharmacyActionMatch[2] === "dispense") {
            prescription.status = "DISPENSED";
            const appointment = state.appointments.find((item) => item.id === prescription.appointmentId);
            if (appointment) appointment.status = "COMPLETED";
            if (state.patient.activeQueueToken?.appointmentId === prescription.appointmentId) {
                updatePatientToken({ ...appointment, status: "COMPLETED" });
            }
        }
        const record = state.records.prescriptions.find((item) => item.id === prescription.id);
        if (record) Object.assign(record, clone(prescription));
        persist();
        return { success: true, data: clone(prescription) };
    }

    const readNotificationMatch = path.match(/^\/patient\/notifications\/([^/]+)\/read$/);
    if (readNotificationMatch && method === "POST") {
        const notification = state.notifications.find((item) => item.id === readNotificationMatch[1]);
        if (notification) notification.isRead = true;
        persist();
        return { success: true };
    }

    throw new Error(`No frontend demo response is defined for ${method} ${path}`);
};

export const demoApiRequest = async (endpoint, options = {}) => {
    const method = (options.method || "GET").toUpperCase();
    const result = handleRequest(endpoint, method, bodyFrom(options));
    persist();
    return clone(result);
};

export const resetDemoData = () => {
    state = createInitialState();
    persist();
};
