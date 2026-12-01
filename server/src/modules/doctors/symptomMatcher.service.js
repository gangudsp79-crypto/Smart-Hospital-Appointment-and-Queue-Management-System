/**
 * ==============================================================================
 * SYMPTOM & DISEASE TRIAGE MATCHER SERVICE (5-FLOOR HOSPITAL TAXONOMY)
 * ==============================================================================
 * Purpose: An algorithmic medical triage engine tailored to the 5-floor blueprint:
 * 
 * Floor 1 -> Obstetrics & Gynecology (Pregnancy, maternity, women's health)
 * Floor 2 -> Dermatology (Skin diseases, eczema, psoriasis, acne, rashes)
 * Floor 3 -> General Medicine (Fever, cold, cough, seasonal flu, diabetes)
 * Floor 4 -> Super-Specialty Organ Care (Heart, Liver, Kidney, Lungs)
 * Floor 5 -> Emergency & Trauma (Accidents, poly-trauma, critical care)
 */

// 5-Floor Medical Department Knowledge Base
const MEDICAL_TAXONOMY = {
    "Obstetrics & Gynecology": {
        department: "Obstetrics & Gynecology",
        floorNumber: 1,
        floorName: "1st Floor - Women's Health & Obstetrics/Gynecology",
        wingPrefix: "101-110",
        description: "Specialized care for pregnancy, maternal wellness, prenatal monitoring, delivery, and women's health issues.",
        keywords: [
            "pregnant", "pregnancy", "trimester", "maternity", "labor", "labor pain", 
            "morning sickness", "antenatal", "prenatal", "gynae", "gynecology", 
            "women issue", "womens issue", "period pain", "menstrual", "menstrual cramp", 
            "uterine", "ovarian", "lactation", "breast pain", "fetal", "baby kicking",
            "ultrasound", "pcos", "pcod", "vaginal discharge", "pelvic pain", "delivery",
            "infertility", "uterus", "contraception"
        ],
        emergencyKeywords: [
            "acute ectopic pregnancy pain", 
            "severe third-trimester bleeding", 
            "labor contraction distress",
            "sudden rupture of membranes"
        ]
    },
    "Dermatology": {
        department: "Dermatology",
        floorNumber: 2,
        floorName: "2nd Floor - Dermatology & Skin Clinic",
        wingPrefix: "201-210",
        description: "Expert evaluation and clinical treatment for skin diseases, rashes, infections, eczema, psoriasis, acne, and allergies.",
        keywords: [
            "skin", "skin rash", "rash", "itching", "skin itch", "eczema", "psoriasis", 
            "acne", "pimples", "hives", "skin allergy", "fungal infection", "skin lesion", 
            "dermatitis", "ringworm", "boils", "dry skin", "blisters", "hair loss", 
            "dandruff", "scalp itch", "urticaria", "mole", "vitiligo", "warts", 
            "skin peeling", "sunburn", "pigmentation", "skin infection"
        ],
        emergencyKeywords: [
            "severe anaphylactic skin reaction", 
            "rapidly blistering peeling skin",
            "steven johnson syndrome rash"
        ]
    },
    "General Medicine": {
        department: "General Medicine",
        floorNumber: 3,
        floorName: "3rd Floor - General Medicine & OPD",
        wingPrefix: "301-310",
        description: "Primary healthcare, viral fever, routine health checks, seasonal flu, cold, persistent cough, and diabetes management.",
        keywords: [
            "fever", "high fever", "cold", "cough", "persistent cough", "runny nose", 
            "throat pain", "sore throat", "sneezing", "viral fever", "flu", "seasonal flu", 
            "chills", "body ache", "body pain", "weakness", "fatigue", "general checkup", 
            "malaise", "diabetes", "blood sugar", "weight loss", "infection", 
            "headache", "mild stomach upset", "indigestion", "vomiting and fever"
        ],
        emergencyKeywords: [
            "uncontrolled high fever with delirium", 
            "severe septic shock", 
            "fever with stiff neck and confusion"
        ]
    },
    "Cardiology": {
        department: "Cardiology", // Serves as the primary department for Floor 4 (Super-Specialty Organ Care)
        floorNumber: 4,
        floorName: "4th Floor - Super-Specialty Organ Care (Heart, Liver, Kidney)",
        wingPrefix: "401-410",
        description: "Tertiary organ care center for acute & chronic heart conditions, liver/digestive disorders, and kidney care.",
        keywords: [
            // Heart & Cardiovascular
            "chest pain", "heart", "cardio", "palpitation", "palpitations", "racing heartbeat", 
            "irregular heartbeat", "arrhythmia", "angina", "hypertension", "high blood pressure", 
            "tightness in chest", "cardiac", "cholesterol", "coronary", "breathlessness",
            // Liver & Gastroenterology
            "liver", "jaundice", "hepatitis", "cirrhosis", "fatty liver", "yellow eyes", 
            "severe stomach pain", "abdominal pain", "acid reflux", "heartburn", "gastric", 
            "liver pain", "dark urine", "chronic vomiting", "gallbladder",
            // Kidney & Nephrology
            "kidney", "renal", "kidney pain", "burning urination", "kidney stones", 
            "blood in urine", "creatinine", "dialysis", "decreased urine", "flank pain", 
            "swelling in legs", "renal failure"
        ],
        emergencyKeywords: [
            "crushing chest pain", 
            "chest pain radiating to arm", 
            "cardiac arrest", 
            "heart attack", 
            "sudden complete anuria", 
            "vomiting fresh blood"
        ]
    },
    "Emergency & Trauma": {
        department: "Emergency & Trauma",
        floorNumber: 5,
        floorName: "5th Floor - Emergency, Trauma & Critical Care",
        wingPrefix: "501-510",
        description: "24/7 Red-Code emergency center for severe road accidents, poly-trauma injuries, acute trauma, and critical resuscitation.",
        keywords: [
            "accident", "road accident", "car crash", "bike accident", "hit and run", 
            "collision", "trauma", "head injury", "bleeding", "severe blood loss", 
            "compound fracture", "broken bone", "broken leg", "fracture", "deep cut", 
            "unconscious", "blackout", "loss of consciousness", "electric shock", 
            "burn injury", "burns", "poisoning", "snake bite", "choking", 
            "fall from height", "stab wound", "acute collapse", "emergency"
        ],
        emergencyKeywords: [
            "severe road accident", 
            "uncontrolled arterial bleeding", 
            "unconscious after collision", 
            "severe head trauma with coma"
        ]
    }
};

/**
 * Common quick symptom buttons for patient interface with floor badges
 */
const COMMON_SYMPTOM_OPTIONS = [
    { label: "Pregnancy & Women's Health", department: "Obstetrics & Gynecology", floorNumber: 1, floorBadge: "Floor 1", icon: "Baby" },
    { label: "Skin Rash, Itching & Acne", department: "Dermatology", floorNumber: 2, floorBadge: "Floor 2", icon: "Sparkles" },
    { label: "Fever, Cold, Cough & Flu", department: "General Medicine", floorNumber: 3, floorBadge: "Floor 3", icon: "Thermometer" },
    { label: "Heart Pain & Palpitations", department: "Cardiology", floorNumber: 4, floorBadge: "Floor 4", icon: "Heart" },
    { label: "Liver & Kidney Issues", department: "Cardiology", floorNumber: 4, floorBadge: "Floor 4", icon: "Activity" },
    { label: "Accident & Trauma Emergency", department: "Emergency & Trauma", floorNumber: 5, floorBadge: "Floor 5", icon: "ShieldAlert" }
];

/**
 * Match patient symptom description to medical department and hospital floor
 * @param {string|string[]} symptomsInput - free text or array of symptom tags
 * @returns {object} triageResult - primaryDepartment, floorNumber, floorName, confidence, matchedKeywords, urgency
 */
function matchDepartmentBySymptoms(symptomsInput) {
    if (!symptomsInput) {
        return {
            primaryDepartment: "General Medicine",
            floorNumber: 3,
            floorName: "3rd Floor - General Medicine & OPD",
            matchConfidence: 70,
            matchedKeywords: [],
            urgencyLevel: "NORMAL",
            isEmergency: false,
            clinicalGuidance: "General OPD consultation on Floor 3 recommended for comprehensive health checkup."
        };
    }

    // Convert input to lowercase string
    let textToAnalyze = "";
    if (Array.isArray(symptomsInput)) {
        textToAnalyze = symptomsInput.join(" ").toLowerCase();
    } else {
        textToAnalyze = String(symptomsInput).toLowerCase();
    }

    let bestDepartment = "General Medicine";
    let highestScore = 0;
    let matchedKeywordsAll = [];
    let isEmergency = false;
    let emergencyReason = "";

    const departmentScores = {};

    for (const [deptName, config] of Object.entries(MEDICAL_TAXONOMY)) {
        let score = 0;
        const matched = [];

        // Check emergency keywords first (gives heavy priority)
        for (const redFlag of config.emergencyKeywords) {
            if (textToAnalyze.includes(redFlag.toLowerCase())) {
                isEmergency = true;
                emergencyReason = `Potential urgent symptom detected: "${redFlag}". Emergency care required.`;
                score += 80;
                matched.push(redFlag);
            }
        }

        // Check standard symptoms keywords
        for (const kw of config.keywords) {
            const kwLower = kw.toLowerCase();
            if (textToAnalyze.includes(kwLower)) {
                // Word boundary check for high accuracy
                const regex = new RegExp(`\\b${kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
                if (regex.test(textToAnalyze)) {
                    score += 25;
                } else {
                    score += 15;
                }
                matched.push(kw);
            }
        }

        departmentScores[deptName] = {
            score,
            matched,
            floorNumber: config.floorNumber,
            floorName: config.floorName,
            description: config.description
        };

        if (score > highestScore) {
            highestScore = score;
            bestDepartment = deptName;
            matchedKeywordsAll = matched;
        }
    }

    // If no direct keyword matched, check fallback heuristics
    if (highestScore === 0) {
        if (/pregnan|matern|baby|period|menstru|gyna/i.test(textToAnalyze)) {
            bestDepartment = "Obstetrics & Gynecology";
            highestScore = 20;
        } else if (/skin|rash|itch|face|derma/i.test(textToAnalyze)) {
            bestDepartment = "Dermatology";
            highestScore = 20;
        } else if (/accident|crash|injur|bleed|wound/i.test(textToAnalyze)) {
            bestDepartment = "Emergency & Trauma";
            highestScore = 20;
            isEmergency = true;
        } else if (/heart|cardio|chest|liver|kidney/i.test(textToAnalyze)) {
            bestDepartment = "Cardiology";
            highestScore = 20;
        } else {
            bestDepartment = "General Medicine";
            highestScore = 15;
        }
    }

    const matchedConfig = MEDICAL_TAXONOMY[bestDepartment] || MEDICAL_TAXONOMY["General Medicine"];

    // Compute confidence percentage
    let matchConfidence = 75;
    if (highestScore >= 50) matchConfidence = 98;
    else if (highestScore >= 30) matchConfidence = 92;
    else if (highestScore >= 15) matchConfidence = 85;

    // Determine urgency level
    let urgencyLevel = "NORMAL";
    if (isEmergency || bestDepartment === "Emergency & Trauma") {
        urgencyLevel = "URGENT";
    } else if (highestScore >= 35) {
        urgencyLevel = "MODERATE";
    }

    let clinicalGuidance = `Matched to ${matchedConfig.floorName} based on reported condition (${matchedKeywordsAll.slice(0, 3).join(", ") || "symptoms"}).`;
    if (isEmergency) {
        clinicalGuidance = `⚠️ Critical: ${emergencyReason || "Immediate trauma attention recommended."} Proceed to Floor 5 (Emergency Ward) immediately.`;
    }

    return {
        primaryDepartment: bestDepartment,
        floorNumber: matchedConfig.floorNumber,
        floorName: matchedConfig.floorName,
        wingPrefix: matchedConfig.wingPrefix,
        matchConfidence,
        matchedKeywords: matchedKeywordsAll,
        urgencyLevel,
        isEmergency,
        clinicalGuidance
    };
}

module.exports = {
    matchDepartmentBySymptoms,
    MEDICAL_TAXONOMY,
    COMMON_SYMPTOM_OPTIONS
};
