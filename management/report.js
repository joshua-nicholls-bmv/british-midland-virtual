function bmgVatsimParticipation(report) {
 if(report.vatsim_verified == null) return "Not recorded";
 if(report.vatsim_verified !== true) return "Not verified";
 const seconds=Math.max(0,Number(report.vatsim_participation_seconds)||0);
 return `Verified · ${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m observed`;
}
// ============================================================
// BRITISH MIDLAND VIRTUAL
// OPERATIONS CONTROL - FLIGHT REVIEW
// ============================================================


// ------------------------------------------------------------
// SUPABASE CONFIGURATION
// ------------------------------------------------------------

const SUPABASE_URL =
    "https://eqbaezhcwnjlcnvtfxho.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable__JTXMIQDaruQdmjEmf9t6w_T23MXelW";


const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );


// ------------------------------------------------------------
// STATE
// ------------------------------------------------------------

let currentPirep = null;
let currentPilot = null;
let currentManager = null;
let currentAuthUser = null;
let existingReview = null;
let reviewSubmitting = false;


// ------------------------------------------------------------
// ELEMENTS
// ------------------------------------------------------------

const authGate =
    document.getElementById("authGate");

const dashboardApp =
    document.getElementById("dashboardApp");

const managementName =
    document.getElementById("managementName");

const managementRole =
    document.getElementById("managementRole");

const signOutButton =
    document.getElementById("signOutButton");

const reportReference =
    document.getElementById("reportReference");

const reportError =
    document.getElementById("reportError");

const flightNumber =
    document.getElementById("flightNumber");

const flightStatus =
    document.getElementById("flightStatus");

const departure =
    document.getElementById("departure");

const arrival =
    document.getElementById("arrival");

const reviewIndicator =
    document.getElementById("reviewIndicator");

const reviewIndicatorTitle =
    document.getElementById("reviewIndicatorTitle");

const reviewIndicatorDetail =
    document.getElementById("reviewIndicatorDetail");

const reviewAlert =
    document.getElementById("reviewAlert");

const reviewReason =
    document.getElementById("reviewReason");

const alertScore =
    document.getElementById("alertScore");

const pilotNumber =
    document.getElementById("pilotNumber");

const pilotName =
    document.getElementById("pilotName");

const blockTime =
    document.getElementById("blockTime");

const landingRate =
    document.getElementById("landingRate");

const landingSummary =
    document.getElementById("landingSummary");

const flightScore =
    document.getElementById("flightScore");

const flightGrade =
    document.getElementById("flightGrade");

const aircraft =
    document.getElementById("aircraft");

const registration =
    document.getElementById("registration");

const airborneTime =
    document.getElementById("airborneTime");

const fuelUsed =
    document.getElementById("fuelUsed");

const maxAltitude =
    document.getElementById("maxAltitude");

const maxGroundSpeed =
    document.getElementById("maxGroundSpeed");

const performanceRating =
    document.getElementById("performanceRating");

const landingAssessment =
    document.getElementById("landingAssessment");

const scoreDeduction =
    document.getElementById("scoreDeduction");

const assessmentReviewStatus =
    document.getElementById("assessmentReviewStatus");

const offBlocks =
    document.getElementById("offBlocks");

const takeoff =
    document.getElementById("takeoff");

const landing =
    document.getElementById("landing");

const stand =
    document.getElementById("stand");

const takeoffs =
    document.getElementById("takeoffs");

const landings =
    document.getElementById("landings");

const goArounds =
    document.getElementById("goArounds");

const submittedAt =
    document.getElementById("submittedAt");

const managementReviewBadge =
    document.getElementById("managementReviewBadge");

const reviewPerformance =
    document.getElementById("reviewPerformance");

const reviewLanding =
    document.getElementById("reviewLanding");

const reviewDeduction =
    document.getElementById("reviewDeduction");

const reviewGrade =
    document.getElementById("reviewGrade");

const reviewFormArea =
    document.getElementById("reviewFormArea");

const reviewerName =
    document.getElementById("reviewerName");

const managementNotes =
    document.getElementById("managementNotes");

const notesCounter =
    document.getElementById("notesCounter");

const reviewActionMessage =
    document.getElementById("reviewActionMessage");

const clearFlightButton =
    document.getElementById("clearFlightButton");

const advisoryButton =
    document.getElementById("advisoryButton");

const rejectButton =
    document.getElementById("rejectButton");

const completedReviewArea =
    document.getElementById("completedReviewArea");

const completedDecision =
    document.getElementById("completedDecision");

const completedReviewer =
    document.getElementById("completedReviewer");

const completedDate =
    document.getElementById("completedDate");

const completedDecisionDetail =
    document.getElementById("completedDecisionDetail");

const completedNotes =
    document.getElementById("completedNotes");


// ============================================================
// NAVIGATION
// ============================================================

function redirectToLogin() {

    window.location.replace(
        "/management/"
    );

}


// ============================================================
// GENERAL FORMATTERS
// ============================================================

function formatRole(role) {

    if (!role) {
        return "MANAGEMENT";
    }

    return role
        .replace(/_/g, " ")
        .toUpperCase();

}


function formatMinutes(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const total =
        Number(value);

    if (Number.isNaN(total)) {
        return "—";
    }

    const hours =
        Math.floor(total / 60);

    const minutes =
        total % 60;

    return `${hours}h ${minutes}m`;

}


function formatLandingRate(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const number =
        Number(value);

    if (Number.isNaN(number)) {
        return "—";
    }

    return `${number} fpm`;

}


function formatFuel(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const number =
        Number(value);

    if (Number.isNaN(number)) {
        return "—";
    }

    return `${number.toLocaleString("en-GB")} lb`;

}


function formatAltitude(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const number =
        Number(value);

    if (Number.isNaN(number)) {
        return "—";
    }

    return `${number.toLocaleString("en-GB")} ft`;

}


function formatSpeed(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const number =
        Number(value);

    if (Number.isNaN(number)) {
        return "—";
    }

    return `${number.toLocaleString("en-GB")} kt`;

}


function formatScore(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    return `${value}%`;

}


function formatDeduction(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    const number =
        Number(value);

    if (Number.isNaN(number)) {
        return "—";
    }

    return `${number} pts`;

}


function formatTime(value) {

    if (!value) {
        return "—";
    }

    const date =
        new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "—";
    }

    return new Intl.DateTimeFormat(
        "en-GB",
        {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: "UTC"
        }
    ).format(date) + "Z";

}


function formatDateTime(value) {

    if (!value) {
        return "—";
    }

    const date =
        new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "—";
    }

    return new Intl.DateTimeFormat(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }
    ).format(date);

}


// ============================================================
// REVIEW DECISION FORMATTER
// ============================================================

function formatDecision(decision) {

    switch (decision) {

        case "cleared":
            return "Flight Cleared";

        case "advisory":
            return "Pilot Advisory";

        case "rejected":
            return "PIREP Rejected";

        default:
            return "Management Review";

    }

}


// ============================================================
// PIREP ID
// ============================================================

function getPirepId() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    const id =
        params.get("id");

    return id
        ? id.trim()
        : null;

}


// ============================================================
// MANAGEMENT ACCESS
// ============================================================

async function getManagementUser(userId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("management_users")
            .select(
                "display_name, role, active"
            )
            .eq(
                "user_id",
                userId
            )
            .eq(
                "active",
                true
            )
            .maybeSingle();

    if (error) {

        console.error(
            "Management verification failed:",
            error
        );

        return null;

    }

    return data;

}


// ============================================================
// LOAD PIREP
// ============================================================

async function loadPirep(pirepId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pireps")
            .select(`
                id,
                pilot_id,
                flight_number,
                departure,
                arrival,
                aircraft,
                registration,
                atc_provider,
                vatsim_id, vatsim_verified, vatsim_network_callsign, vatsim_participation_seconds, vatsim_verification_status,
                off_blocks,
                takeoff,
                landing,
                stand,
                block_minutes,
                airborne_minutes,
                fuel_used_lb,
                landing_rate_fpm,
                takeoffs,
                landings,
                go_arounds,
                max_altitude_ft,
                max_ground_speed_kt,
                status,
                submitted_at,
                created_at,
                flight_score,
                flight_grade,
                performance_rating,
                landing_assessment,
                score_deduction,
                requires_review
            `)
            .eq(
                "id",
                pirepId
            )
            .maybeSingle();

    if (error) {

        console.error(
            "Unable to load PIREP:",
            error
        );

        throw error;

    }

    return data;

}


// ============================================================
// LOAD PILOT
// ============================================================

async function loadPilot(pilotUuid) {

    if (!pilotUuid) {
        return null;
    }

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pilots")
            .select(
                "id, pilot_id, nickname, role, status"
            )
            .eq(
                "id",
                pilotUuid
            )
            .maybeSingle();

    if (error) {

        console.error(
            "Unable to load pilot:",
            error
        );

        return null;

    }

    return data;

}


// ============================================================
// LOAD EXISTING REVIEW
// ============================================================

async function loadExistingReview(pirepId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pirep_reviews")
            .select(`
                id,
                pirep_id,
                reviewer_id,
                decision,
                management_notes,
                created_at
            `)
            .eq(
                "pirep_id",
                pirepId
            )
            .order(
                "created_at",
                {
                    ascending: false
                }
            )
            .limit(1)
            .maybeSingle();

    if (error) {

        console.error(
            "Unable to load review history:",
            error
        );

        throw error;

    }

    return data;

}


// ============================================================
// LOAD REVIEWER NAME
// ============================================================

async function loadReviewerName(userId) {

    if (!userId) {
        return "Management";
    }

    const {
        data,
        error
    } =
        await supabaseClient
            .from("management_users")
            .select(
                "display_name"
            )
            .eq(
                "user_id",
                userId
            )
            .maybeSingle();

    if (
        error ||
        !data
    ) {
        return "Management";
    }

    return data.display_name ||
        "Management";

}


// ============================================================
// REVIEW REASON
// ============================================================

function buildReviewReason(pirep) {

    const reasons = [];

    if (pirep.performance_rating) {
        reasons.push(
            pirep.performance_rating
        );
    }

    if (pirep.landing_assessment) {
        reasons.push(
            pirep.landing_assessment
        );
    }

    if (
        Number(
            pirep.score_deduction
        ) > 0
    ) {

        reasons.push(
            `${pirep.score_deduction} point score deduction`
        );

    }

    if (
        Number(
            pirep.go_arounds
        ) > 0
    ) {

        const count =
            Number(
                pirep.go_arounds
            );

        reasons.push(
            `${count} go-around${count === 1 ? "" : "s"} recorded`
        );

    }

    if (!reasons.length) {

        return "This flight has been flagged by the ACARS assessment system.";

    }

    return reasons.join(" • ");

}


// ============================================================
// RENDER REVIEW STATUS
// ============================================================

function renderReviewStatus(pirep) {

    if (
        pirep.requires_review === true
    ) {

        reviewIndicator.className =
            "review-indicator review";

        reviewIndicatorTitle.textContent =
            "REVIEW REQUIRED";

        reviewIndicatorDetail.textContent =
            "MANAGEMENT ATTENTION";

        assessmentReviewStatus.textContent =
            "Requires Review";

        managementReviewBadge.textContent =
            "REVIEW REQUIRED";

        managementReviewBadge.className =
            "management-review-badge review";

        reviewAlert.classList.remove(
            "hidden"
        );

        reviewReason.textContent =
            buildReviewReason(
                pirep
            );

        alertScore.textContent =
            formatScore(
                pirep.flight_score
            );

        return;

    }

    reviewIndicator.className =
        "review-indicator clear";

    reviewIndicatorTitle.textContent =
        "REVIEW COMPLETE";

    reviewIndicatorDetail.textContent =
        "MANAGEMENT RESOLVED";

    assessmentReviewStatus.textContent =
        "Reviewed";

    managementReviewBadge.textContent =
        "REVIEW COMPLETE";

    managementReviewBadge.className =
        "management-review-badge clear";

    reviewAlert.classList.add(
        "hidden"
    );

}


// ============================================================
// RENDER FLIGHT
// ============================================================

function renderReport(
    pirep,
    pilot
) {

    flightNumber.textContent =
        pirep.flight_number ||
        "Unknown Flight";

    flightStatus.textContent =
        pirep.status ||
        "Submitted";

    departure.textContent =
        pirep.departure ||
        "—";

    arrival.textContent =
        pirep.arrival ||
        "—";

    reportReference.textContent =
        `PIREP ${String(
            pirep.id
        )
            .slice(0, 8)
            .toUpperCase()}`;


    if (pilot) {

        pilotNumber.textContent =
            pilot.pilot_id ||
            "—";

        pilotName.textContent =
            pilot.nickname?.trim() ||
            "Unnamed Pilot";

    }
    else {

        pilotNumber.textContent =
            "UNKNOWN";

        pilotName.textContent =
            "Pilot record unavailable";

    }


    blockTime.textContent =
        formatMinutes(
            pirep.block_minutes
        );

    landingRate.textContent =
        formatLandingRate(
            pirep.landing_rate_fpm
        );

    landingSummary.textContent =
        pirep.landing_assessment ||
        "No landing assessment";

    flightScore.textContent =
        formatScore(
            pirep.flight_score
        );

    flightGrade.textContent =
        pirep.flight_grade
            ? `GRADE ${pirep.flight_grade}`
            : "No grade";


    document.getElementById("atcProvider").textContent = pirep.atc_provider || "Not recorded";
    document.getElementById("vatsimId").textContent = pirep.vatsim_id || "Not recorded";
    document.getElementById("vatsimParticipation").textContent = bmgVatsimParticipation(pirep);
    document.getElementById("vatsimCallsign").textContent = pirep.vatsim_network_callsign || "Not recorded";

    aircraft.textContent =
        pirep.aircraft ||
        "—";

    registration.textContent =
        pirep.registration ||
        "—";

    airborneTime.textContent =
        formatMinutes(
            pirep.airborne_minutes
        );

    fuelUsed.textContent =
        formatFuel(
            pirep.fuel_used_lb
        );

    maxAltitude.textContent =
        formatAltitude(
            pirep.max_altitude_ft
        );

    maxGroundSpeed.textContent =
        formatSpeed(
            pirep.max_ground_speed_kt
        );


    performanceRating.textContent =
        pirep.performance_rating ||
        "—";

    landingAssessment.textContent =
        pirep.landing_assessment ||
        "—";

    scoreDeduction.textContent =
        formatDeduction(
            pirep.score_deduction
        );


    offBlocks.textContent =
        formatTime(
            pirep.off_blocks
        );

    takeoff.textContent =
        formatTime(
            pirep.takeoff
        );

    landing.textContent =
        formatTime(
            pirep.landing
        );

    stand.textContent =
        formatTime(
            pirep.stand
        );


    takeoffs.textContent =
        Number(
            pirep.takeoffs
        ) || 0;

    landings.textContent =
        Number(
            pirep.landings
        ) || 0;

    goArounds.textContent =
        Number(
            pirep.go_arounds
        ) || 0;

    submittedAt.textContent =
        formatDateTime(
            pirep.submitted_at
        );


    reviewPerformance.textContent =
        pirep.performance_rating ||
        "—";

    reviewLanding.textContent =
        pirep.landing_assessment ||
        formatLandingRate(
            pirep.landing_rate_fpm
        );

    reviewDeduction.textContent =
        formatDeduction(
            pirep.score_deduction
        );

    reviewGrade.textContent =
        pirep.flight_grade
            ? `Grade ${pirep.flight_grade}`
            : "—";


    renderReviewStatus(
        pirep
    );


    document.title =
        `${pirep.flight_number || "Flight"} Review | British Midland Virtual`;

}


// ============================================================
// RENDER ACTIVE REVIEW FORM
// ============================================================

function renderActiveReviewForm() {

    reviewFormArea.classList.remove(
        "hidden"
    );

    completedReviewArea.classList.add(
        "hidden"
    );

    reviewerName.textContent =
        currentManager?.display_name ||
        "Management";

}


// ============================================================
// RENDER COMPLETED REVIEW
// ============================================================

async function renderCompletedReview(review) {

    reviewFormArea.classList.add(
        "hidden"
    );

    completedReviewArea.classList.remove(
        "hidden"
    );


    const reviewer =
        await loadReviewerName(
            review.reviewer_id
        );


    const decisionLabel =
        formatDecision(
            review.decision
        );


    completedDecision.textContent =
        decisionLabel;

    completedReviewer.textContent =
        reviewer;

    completedDate.textContent =
        formatDateTime(
            review.created_at
        );

    completedDecisionDetail.textContent =
        decisionLabel;

    completedNotes.textContent =
        review.management_notes?.trim() ||
        "No management notes were recorded.";

}


// ============================================================
// ACTION MESSAGE
// ============================================================

function showActionMessage(
    message,
    type = ""
) {

    reviewActionMessage.textContent =
        message;

    reviewActionMessage.className =
        "review-action-message";

    if (type) {

        reviewActionMessage.classList.add(
            type
        );

    }

}


function hideActionMessage() {

    reviewActionMessage.textContent =
        "";

    reviewActionMessage.className =
        "review-action-message hidden";

}


// ============================================================
// BUTTON STATE
// ============================================================

function setReviewButtonsDisabled(
    disabled
) {

    clearFlightButton.disabled =
        disabled;

    advisoryButton.disabled =
        disabled;

    rejectButton.disabled =
        disabled;

}


// ============================================================
// CONFIRMATION TEXT
// ============================================================

function getConfirmationText(
    decision
) {

    switch (decision) {

        case "cleared":

            return "Clear this flight and remove it from the active Review Centre queue?";

        case "advisory":

            return "Record a Pilot Advisory and resolve this flight review?";

        case "rejected":

            return "Reject this PIREP and resolve the management review?";

        default:

            return "Submit this management review?";

    }

}


// ============================================================
// VALIDATE REVIEW
// ============================================================

function validateReview(decision) {

    const notes =
        managementNotes.value.trim();


    if (
        decision === "advisory" &&
        !notes
    ) {

        showActionMessage(
            "Please enter management notes explaining the pilot advisory.",
            "error"
        );

        managementNotes.focus();

        return false;

    }


    if (
        decision === "rejected" &&
        !notes
    ) {

        showActionMessage(
            "Please enter management notes explaining why the PIREP is being rejected.",
            "error"
        );

        managementNotes.focus();

        return false;

    }


    return true;

}


// ============================================================
// CREATE REVIEW AUDIT RECORD
// ============================================================

async function createReviewRecord(
    decision,
    notes
) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pirep_reviews")
            .insert({
                pirep_id:
                    currentPirep.id,

                reviewer_id:
                    currentAuthUser.id,

                decision:
                    decision,

                management_notes:
                    notes || null
            })
            .select(`
                id,
                pirep_id,
                reviewer_id,
                decision,
                management_notes,
                created_at
            `)
            .single();


    if (error) {

        console.error(
            "Unable to create review record:",
            error
        );

        throw error;

    }


    return data;

}


// ============================================================
// CLEAR ACTIVE REVIEW FLAG
// ============================================================

async function clearReviewFlag() {

    console.log(
        "Attempting to clear review flag for PIREP:",
        currentPirep.id
    );

    const { data, error } = await supabaseClient
        .from("pireps")
        .update({
            requires_review: false
        })
        .eq("id", currentPirep.id)
        .select("id, flight_number, requires_review");

    console.log(
        "Review flag update result:",
        {
            data,
            error
        }
    );

    if (error) {

        console.error(
            "Unable to clear requires_review:",
            error
        );

        throw error;
    }

    if (!data || data.length === 0) {

        throw new Error(
            "PIREP update completed but no row was returned. " +
            "PIREP ID: " +
            currentPirep.id
        );
    }

    if (data[0].requires_review !== false) {

        throw new Error(
            "PIREP was returned but requires_review was not cleared."
        );
    }

    currentPirep.requires_review = false;

    console.log(
        "Review flag successfully cleared:",
        data[0]
    );

    return data[0];
}
// ============================================================
// SUBMIT MANAGEMENT REVIEW
// ============================================================

async function submitReview(
    decision
) {

    if (
        reviewSubmitting ||
        !currentPirep ||
        !currentAuthUser
    ) {
        return;
    }


    hideActionMessage();


    if (
        !validateReview(
            decision
        )
    ) {
        return;
    }


    const confirmed =
        window.confirm(
            getConfirmationText(
                decision
            )
        );


    if (!confirmed) {
        return;
    }


    reviewSubmitting =
        true;


    setReviewButtonsDisabled(
        true
    );


    const notes =
        managementNotes.value.trim();


    let createdReview =
        null;


    try {

        showActionMessage(
            "Recording management review..."
        );


        // ----------------------------------------------------
        // STEP 1
        // CREATE PERMANENT AUDIT RECORD
        // ----------------------------------------------------

        createdReview =
            await createReviewRecord(
                decision,
                notes
            );


        console.log(
            "Management review recorded:",
            createdReview
        );


        // ----------------------------------------------------
        // STEP 2
        // REMOVE FROM ACTIVE REVIEW QUEUE
        // ----------------------------------------------------

        showActionMessage(
            "Review recorded. Resolving active Review Centre flag..."
        );


        await clearReviewFlag();


        // ----------------------------------------------------
        // LOCAL STATE
        // ----------------------------------------------------

        currentPirep.requires_review =
            false;


        existingReview =
            createdReview;


        // ----------------------------------------------------
        // UPDATE UI
        // ----------------------------------------------------

        renderReviewStatus(
            currentPirep
        );


        await renderCompletedReview(
            createdReview
        );


        showActionMessage(
            "Management review completed successfully.",
            "success"
        );


        console.log(
            "PIREP review completed:",
            {
                pirep:
                    currentPirep.id,

                decision:
                    decision,

                reviewer:
                    currentManager?.display_name
            }
        );

    }
    catch (error) {

        console.error(
            "Review submission failed:",
            error
        );


        if (createdReview) {

            /*
             * The permanent audit record was successfully
             * created, but the PIREP flag was not cleared.
             *
             * Do not pretend the entire operation failed.
             */

            existingReview =
                createdReview;


            await renderCompletedReview(
                createdReview
            );


            showActionMessage(
                "The management decision was recorded, but Operations Control could not remove the flight from the active review queue. Do not submit another decision. Check the PIREP update policy before continuing.",
                "error"
            );

        }
        else {

            showActionMessage(
                "Operations Control could not record this management review. No decision has been saved.",
                "error"
            );


            setReviewButtonsDisabled(
                false
            );

        }

    }
    finally {

        reviewSubmitting =
            false;

    }

}


// ============================================================
// NOTES COUNTER
// ============================================================

function updateNotesCounter() {

    const length =
        managementNotes.value.length;


    notesCounter.textContent =
        `${length} / 2000`;

}


// ============================================================
// ERROR
// ============================================================

function showError(message) {

    reportError.textContent =
        message;

    reportError.classList.remove(
        "hidden"
    );

}


// ============================================================
// REVEAL APPLICATION
// ============================================================

function revealApplication() {

    authGate.classList.add(
        "hidden"
    );

    dashboardApp.classList.remove(
        "hidden"
    );

}


// ============================================================
// INITIALISE
// ============================================================

async function initialiseReport() {

    try {

        // ----------------------------------------------------
        // SESSION
        // ----------------------------------------------------

        const {
            data: sessionData,
            error: sessionError
        } =
            await supabaseClient
                .auth
                .getSession();


        if (
            sessionError ||
            !sessionData.session
        ) {

            redirectToLogin();

            return;

        }


        currentAuthUser =
            sessionData.session.user;


        // ----------------------------------------------------
        // MANAGEMENT AUTHORISATION
        // ----------------------------------------------------

        currentManager =
            await getManagementUser(
                currentAuthUser.id
            );


        if (!currentManager) {

            await supabaseClient
                .auth
                .signOut();

            redirectToLogin();

            return;

        }


        managementName.textContent =
            currentManager.display_name;


        managementRole.textContent =
            formatRole(
                currentManager.role
            );


        reviewerName.textContent =
            currentManager.display_name;


        // ----------------------------------------------------
        // PIREP ID
        // ----------------------------------------------------

        const pirepId =
            getPirepId();


        if (!pirepId) {

            revealApplication();


            showError(
                "No PIREP reference was supplied. Return to the Review Centre and select a flight."
            );


            flightNumber.textContent =
                "Report unavailable";


            return;

        }


        // ----------------------------------------------------
        // LOAD FLIGHT
        // ----------------------------------------------------

        currentPirep =
            await loadPirep(
                pirepId
            );


        if (!currentPirep) {

            revealApplication();


            showError(
                "The requested PIREP could not be found."
            );


            flightNumber.textContent =
                "Report unavailable";


            return;

        }


        // ----------------------------------------------------
        // LOAD ASSOCIATED DATA
        // ----------------------------------------------------

        const [
            pilot,
            review
        ] =
            await Promise.all([
                loadPilot(
                    currentPirep.pilot_id
                ),

                loadExistingReview(
                    currentPirep.id
                )
            ]);


        currentPilot =
            pilot;


        existingReview =
            review;


        // ----------------------------------------------------
        // RENDER FLIGHT
        // ----------------------------------------------------

        renderReport(
            currentPirep,
            currentPilot
        );


        // ----------------------------------------------------
        // REVIEW UI
        // ----------------------------------------------------

        if (existingReview) {

            await renderCompletedReview(
                existingReview
            );

        }
        else if (
            currentPirep.requires_review === true
        ) {

            renderActiveReviewForm();

        }
        else {

            /*
             * Flight is not flagged and there is no
             * management audit record.
             */

            reviewFormArea.classList.add(
                "hidden"
            );

            completedReviewArea.classList.remove(
                "hidden"
            );

            completedDecision.textContent =
                "No management review required";

            completedReviewer.textContent =
                "—";

            completedDate.textContent =
                "—";

            completedDecisionDetail.textContent =
                "Record Clear";

            completedNotes.textContent =
                "This flight does not currently require management review.";

        }


        try{await flightCentre(currentPirep,currentPilot,existingReview)}catch(e){document.getElementById('fr')?.remove();console.error('Extended view unavailable',e)}
console.log(
            "Flight Review loaded:",
            {
                pirep:
                    currentPirep.id,

                flight:
                    currentPirep.flight_number,

                pilot:
                    currentPilot?.pilot_id,

                requiresReview:
                    currentPirep.requires_review,

                existingReview:
                    existingReview?.decision || null
            }
        );


        revealApplication();

    }
    catch (error) {

        console.error(
            "Flight Review initialisation failed:",
            error
        );


        revealApplication();


        showError(
            "Operations Control could not load this flight report."
        );


        flightNumber.textContent =
            "Report unavailable";

    }

}


// ============================================================
// SIGN OUT
// ============================================================

async function signOut() {

    signOutButton.disabled =
        true;


    try {

        await supabaseClient
            .auth
            .signOut();

    }
    finally {

        redirectToLogin();

    }

}


// ============================================================
// EVENTS
// ============================================================

managementNotes.addEventListener(
    "input",
    updateNotesCounter
);


clearFlightButton.addEventListener(
    "click",
    () => {

        submitReview(
            "cleared"
        );

    }
);


advisoryButton.addEventListener(
    "click",
    () => {

        submitReview(
            "advisory"
        );

    }
);


rejectButton.addEventListener(
    "click",
    () => {

        submitReview(
            "rejected"
        );

    }
);


signOutButton.addEventListener(
    "click",
    signOut
);


supabaseClient.auth.onAuthStateChange(
    event => {

        if (
            event === "SIGNED_OUT"
        ) {

            redirectToLogin();

        }

    }
);


// ============================================================
// START
// ============================================================

'use strict';
async function flightCentre(f,pilot,legacy) {
const $=id=>document.getElementById(id), val=x=>x==null||x===''?'—':String(x),
esc=x=>val(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
num=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x)),
unit=(x,u='',digits=0)=>num(x)?Number(x).toFixed(digits)+u:'—',
time=x=>{if(!x)return NaN;const match=String(x).match(/\/Date\((-?\d+)/);return match?Number(match[1]):Date.parse(x)},
utc=x=>Number.isFinite(time(x))?new Date(time(x)).toISOString().replace('T',' ').slice(0,19)+' UTC':'Time unavailable',
list=x=>Array.isArray(x)?x.filter(a=>a&&typeof a==='object'):[],
parse=x=>{try{return typeof x==='string'?JSON.parse(x):x}catch{return null}},
metrics=rows=>'<div class="fr-metrics">'+rows.map(([a,b])=>'<div><small>'+esc(a)+'</small><strong>'+esc(b)+'</strong></div>').join('')+'</div>',
table=(labels,rows)=>rows.length?'<div class="fr-scroll"><table><thead><tr>'+labels.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p>No records available.</p>',
title=x=>'<h3>'+esc(x)+'</h3>',msg=x=>'<p>'+esc(x)+'</p>',
items=xs=>'<ul>'+xs.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const root=document.createElement('div');root.id='fr';
document.querySelector('.report-toolbar').after(root);
root.innerHTML='<p role="status">Loading recorded flight evidence…</p>';
const [extra,res]=await Promise.all([
supabaseClient.from('pireps').select('debrief_data,pilot_remarks').eq('id',f.id).maybeSingle(),
supabaseClient.rpc('bmv_review_info',{report:f.id})]);
const info=res.data,events=list(info?.events),snapshot=events.find(e=>e.evidence)?.evidence,
data=parse(extra.data?.debrief_data)||{},s=snapshot?.scoring||data.landing_scoring||{},a=s.approach||{},
touch=list(data.touchdowns),approaches=list(data.approaches),baro=list(data.barometric_observations),
rate=s.touchdown_rate_fpm??snapshot?.rate??f.landing_rate_fpm,score=snapshot?.score??f.flight_score,
findings=[],context=[],weather=[],isV4=Number(s.version)===4;
if(isV4){
 if(s.partial_tracking===true)findings.push('Partial flight tracking · ACARS recovered an airborne start. The departure record may be incomplete.');
 if(num(s.touchdown_rate_fpm)&&s.touchdown_rate_fpm< -550)findings.push('High touchdown rate · '+unit(s.touchdown_rate_fpm,' fpm',1)+' exceeded the 550 fpm review threshold by '+unit(-s.touchdown_rate_fpm-550,' fpm',1)+'.');
 if(num(score)&&score<65)findings.push('Overall score · '+score+' was below the 65-point review threshold.');
}
if(isV4&&num(a.Deduction)&&a.Deduction>0)context.push('Approach deduction · '+a.Deduction+' pts');
if(!findings.length)findings.push(f.requires_review||legacy||snapshot?'The original trigger cannot be established from the available evidence.':'No automatic trigger identified in the available evidence.');
if(num(s.bounces))context.push('Confirmed bounces · '+s.bounces);
if(num(f.go_arounds))context.push('Go-arounds · '+f.go_arounds+' (context only)');
if(a.UnscoredReason)context.push(a.UnscoredReason);
else if(num(a.ExceedanceSeconds))context.push('Longest descent exceedance · '+unit(a.ExceedanceSeconds,' s',1)+' below '+unit(a.GateFeet,' ft'));
if(num(s.lateral_wind_knots))weather.push('Lateral wind · '+unit(s.lateral_wind_knots,' kt',1));
if(num(s.weather_allowance))weather.push('Weather allowance · +'+s.weather_allowance+' pts');
const open=f.requires_review===true&&!legacy,last=events.at(-1),
labels={cleared:'Cleared',training:'Training referral',advisory:'Advisory',clarification:'Clarification requested',reply:'Pilot replied',rejected:'Rejected'},
state=last?labels[last.action]:legacy?labels[legacy.decision]:open?'Review required':'No review required';
let seq=touch.length-1;while(seq>0&&touch[seq].ConfirmedBounce===true)seq--;
const final=touch.slice(seq),initial=final[0],worst=final.map(t=>t.Rate).filter(v=>num(v)&&v<0);
const timeline=[[f.off_blocks,'Off blocks'],[f.takeoff,'Takeoff'],[f.landing,'Landing'],[f.stand,'On stand'],[f.submitted_at,'Report filed']];
for(const t of touch)timeline.push([t.Time,(t.ConfirmedBounce?'Bounce contact':'Touchdown')+' · '+unit(t.Rate,' fpm')]);
for(const b of baro)timeline.push([b.Time,[b.Message||b.Code,unit(b.SettingHpa,' hPa',2)].filter(Boolean).join(' · ')]);
for(const ap of approaches)for(const key of ['At1000','At500','GoAround'])if(ap[key])timeline.push([ap[key].Time,key==='GoAround'?'Go-around':key.slice(2)+' ft gate']);
timeline.sort((l,r)=>(time(l[0])||Infinity)-(time(r[0])||Infinity));
function plot(frames,key,name,u){
 const points=frames.filter(t=>num(t[key])&&Number.isFinite(time(t.Time))).sort((l,r)=>time(l.Time)-time(r.Time));
 if(points.length<2)return '';
 const ts=points.map(p=>time(p.Time)),v=points.map(p=>+p[key]),lo=Math.min(...v),hi=Math.max(...v),span=ts.at(-1)-ts[0];
 if(!span)return '';
 let path='';for(let i=0;i<v.length;i++)path+=(i===0||ts[i]-ts[i-1]>2000?'M':'L')+(10+780*(ts[i]-ts[0])/span).toFixed(1)+' '+(hi===lo?60:110-100*(v[i]-lo)/(hi-lo)).toFixed(2);
 return title(name)+msg(unit(lo,u,2)+' to '+unit(hi,u,2)+' · '+v.length+' samples · '+utc(points[0].Time)+' – '+utc(points.at(-1).Time))+
 '<svg viewBox="0 0 800 120" role="img" aria-label="'+esc(name)+'"><path d="'+path+'" stroke="currentColor" fill="none" stroke-width="2.5"/></svg>';
}
const sectionNames=['Overview','Landing','Approach','Pilot history','Timeline','Scoring','Management'];
const h=info?.history,minutes=n=>num(n)?Math.floor(n/60)+'h '+n%60+'m':'—';
const history=h?title('30 days before submission')+metrics([['Reports',h.reports],['Average score',h.score],['Mean recorded descent at touchdown',unit(h.rate,' fpm')],['Flagged or reviewed',h.flags],['Advisories incl. training',h.advisories],['Rejected reviews',h.rejections],['Same aircraft average',h.type_score]])+title('Experience before this flight')+metrics([['Reported block time',minutes(h.minutes)],['Same aircraft',f.aircraft],['Reports on type',h.type_reports],['Block time on type',minutes(h.type_minutes)]])+msg('Includes all earlier submitted reports, including rejected reviews. Aircraft comparison uses the exact recorded aircraft name.'):msg('Pilot history is unavailable. Check the review database update and management access.');
const rateText=unit(rate,' fpm'),adjust=x=>num(x)?unit(-x,' pts'):'—';
const pages=[
title('Flight details')+metrics([['Pilot',pilot?.nickname],['Pilot ID',pilot?.pilot_id],['Aircraft',f.aircraft],['Registration',f.registration],['Block time',minutes(f.block_minutes)],['Airborne',minutes(f.airborne_minutes)],['Fuel used',unit(f.fuel_used_lb,' lb')],['Maximum altitude',unit(f.max_altitude_ft,' ft')],['Maximum groundspeed',unit(f.max_ground_speed_kt,' kt')],['Takeoffs',f.takeoffs],['Landings',f.landings],['Go-arounds',f.go_arounds],['ATC',f.atc_provider],['VATSIM ID',f.vatsim_id],['Verification status',f.vatsim_verification_status],['Performance',f.performance_rating],['Landing assessment',f.landing_assessment],['Network callsign',f.vatsim_network_callsign],['VATSIM',bmgVatsimParticipation(f)],['Tracking',s.partial_tracking===true?'Airborne recovery':s.partial_tracking===false?'No airborne recovery':'Unknown'],['Filed',utc(f.submitted_at)],['Report status',f.status]])+(data.charter_details?title('Charter')+msg(data.charter_details):''),
title('Final landing sequence')+metrics([['Initial contact',unit(initial?.Rate,' fpm')],['Steepest measured contact',worst.length?unit(Math.min(...worst),' fpm'):rateText],['Bounces',s.bounces],['Assessment',f.landing_assessment],['Lateral wind',unit(s.lateral_wind_knots,' kt',1)],['Weather credit',unit(s.weather_allowance,' pts')]])+title('All recorded contacts')+table(['Contact','Time','Rate','G-load','Lateral wind'],touch.map((t,i)=>[(i+1)+' · '+(t.ConfirmedBounce?'Bounce':'Touchdown'),utc(t.Time),unit(t.Rate,' fpm'),unit(t.G,' G',2),unit(t.LateralWindKnots,' kt',1)]))+final.map((t,i)=>plot(list(t.Samples),'G','Contact '+(i+1)+' · sampled load',' G')).join(''),
title('Approach evidence')+metrics([['Minimum airborne G',unit(s.airborne_minimum_g,' G',2)],['Maximum airborne G',unit(s.airborne_maximum_g,' G',2)],['Gate height',unit(a.GateFeet,' ft')],['Descent limit',unit(a.LimitFpm,' fpm')],['Longest exceedance',unit(a.ExceedanceSeconds,' s',1)],['Approach deduction',adjust(a.Deduction)]])+msg(a.UnscoredReason||'Charts show recorded intervals only. Gaps longer than two seconds are disconnected.')+(approaches.length?approaches.map((ap,i)=>'<details '+(i===approaches.length-1?'open':'')+'><summary>Approach '+(i+1)+' · '+(ap.GoAround?'Go-around':ap.Touchdown?'Touchdown':'End unknown')+'</summary>'+table(['Point','UTC timestamp','IAS','Vertical speed','Load'],['Started','At1000','At500','GoAround','Touchdown'].filter(k=>ap[k]).map(k=>[k,utc(ap[k].Time),unit(ap[k].IAS,' kt'),unit(ap[k].VerticalSpeed,' fpm'),unit(ap[k].G,' G',2)]))+plot(list(ap.Samples),'VerticalSpeed','Vertical speed',' fpm')+plot(list(ap.Samples),'G','Load factor',' G')+'</details>').join(''):msg('No approach samples supplied.')),
history,
title('Recorded flight events')+table(['Time','Event'],timeline.map(([t,x])=>[utc(t),x])),
title('ACARS scoring · '+(s.version?'version '+s.version:'version unavailable'))+table(['Assessment','Evidence','Adjustment'],[...(isV4?[['Starting score','ACARS v4','100']]:[]),['Touchdown',rateText,adjust(s.landing_deduction)],['Bounces',unit(s.bounces),adjust(s.bounce_deduction)],['Weather',unit(s.lateral_wind_knots,' kt',1),num(s.weather_allowance)?'+'+s.weather_allowance+' pts':'—'],['Approach',a.UnscoredReason||unit(a.ExceedanceSeconds,' s',1),adjust(a.Deduction)],['Total deduction','Recorded by ACARS',adjust(s.total_deduction??f.score_deduction)],['Final score',f.flight_grade,score]])+msg('Missing measurements are shown as dashes. Recorded scores are never recalculated or changed here.'),
title('Decision history')+(events.length?events.map(e=>'<article>'+title(labels[e.action]) +msg(e.actor_name+' · '+utc(e.recorded_at))+(e.private_note?msg('Internal · '+e.private_note):'')+(e.feedback?msg((e.action==='reply'?'Pilot · ':'Pilot feedback · ')+e.feedback):'')+'</article>').join(''):legacy?title(labels[legacy.decision]||legacy.decision)+msg(utc(legacy.created_at)+' · '+($('completedReviewer')?.textContent.trim()||legacy.reviewer_id))+msg(legacy.management_notes):msg('No recorded decisions.'))+title('Pilot remarks')+msg(extra.error?'Remarks unavailable.':extra.data?.pilot_remarks||'No pilot remarks submitted.')+'<div id="fr-action"></div>'
];
root.innerHTML='<header><small>BRITISH MIDLAND GROUP  /  FLIGHT REVIEW CENTRE</small><h2>'+esc(f.flight_number)+' &nbsp; '+esc(f.departure)+' → '+esc(f.arrival)+'</h2>'+msg([f.registration,f.aircraft,pilot?.nickname,utc(f.submitted_at)].filter(Boolean).join(' · '))+'<b>'+esc(state)+'</b></header>'+
metrics([['Score',val(score)+' / 100 · '+val(f.flight_grade)],['Touchdown',rateText],['Block',minutes(f.block_minutes)],['Peak airborne load',unit(s.airborne_maximum_g,' G',2)]])+
'<section class="findings '+(open?'flag':'')+'"><small>'+(snapshot?'SAVED REVIEW EVIDENCE':isV4?'ACARS V4 · RULES MATCHED FROM REPORT':'LIMITED HISTORICAL EVIDENCE')+'</small>'+title(f.requires_review||legacy||snapshot?'Why this report was flagged':'Assessment')+items(findings)+
(context.length?msg('Supporting evidence · '+context.join(' · ')):'')+(weather.length?msg('Weather · '+weather.join(' · ')):'')+(extra.error?msg('Detailed telemetry could not be loaded.'):'')+'</section>'+
'<nav aria-label="Report sections">'+sectionNames.map((x,i)=>'<button type="button" data-page="'+i+'">'+x+'</button>').join('')+'</nav>'+pages.map((page,i)=>'<section data-panel="'+i+'" hidden>'+page+'</section>').join('');
function show(index){
 for(const b of root.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===index));
 for(const panel of root.querySelectorAll('[data-panel]'))panel.hidden=panel.dataset.panel!==index;
}
root.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));
show('0');
$('fr').querySelector('header b').setAttribute('role','status');
for(const old of document.querySelectorAll('.main>section:not(.report-toolbar):not(#managementReviewPanel)'))old.classList.add('fr-old');
const original=$('managementReviewPanel');
if(!info){
 $('fr-action').innerHTML=msg('Extended review tools are unavailable. The original review controls remain below.');
 if(open)$('reviewReason').textContent=findings.join(' ');
 $('managementReviewPanel').before(Object.assign(document.createElement('p'),{textContent:'Standard review controls · Extended decisions require the review database update.'}));
 return;
}
original.classList.add('fr-old');
if(!open)return;
$('fr-action').innerHTML=title('Management decision')+'<form><label>Private management notes<textarea name="note" maxlength="2000" rows="3"></textarea></label><label>Feedback visible in the Pilot Portal<textarea name="feedback" maxlength="2000" rows="3"></textarea></label><label>Action<select name="choice" required><option value="">Select a decision</option>'+Object.keys(labels).filter(k=>k!=='reply'&&!(k==='clarification'&&last?.action==='clarification')).map(k=>'<option value="'+k+'">'+({cleared:'Clear report',advisory:'Issue advisory',training:'Refer for training',clarification:'Request clarification',rejected:'Reject report'})[k]+'</option>').join('')+'</select></label>'+msg('Clarification keeps the report open. Training records an advisory and referral. Other decisions close this review. Feedback is required except when clearing.')+'<button>Record decision</button><p role="status"></p></form>';
const form=$('fr-action').querySelector('form');
form.onsubmit=async e=>{
 e.preventDefault();const choice=form.elements.choice.value,note=form.elements.note.value.trim(),message=form.elements.feedback.value.trim(),status=form.querySelector('p[role]'),btn=form.querySelector('button');
 if(!message&&choice!=='cleared'){status.textContent='Enter feedback for the pilot.';return}
 if(btn.disabled||!confirm(labels[choice]+' · '+f.flight_number+'\n'+(message?'Pilot will see:\n'+message:'No pilot message.')+'\n\nRecord permanently?'))return;
 btn.disabled=true;status.textContent='Saving review…';
 try{const {error}=await supabaseClient.rpc('bmv_review_update',{report:f.id,previous:last?.id??0,choice,note,message});if(error)throw error;location.reload()}
 catch{status.textContent='Decision not confirmed. Reload to check the latest history before retrying.';btn.disabled=false}
};
}


initialiseReport();
