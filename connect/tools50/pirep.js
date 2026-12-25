export async function mount(ctx50){
ctx50.local.innerHTML="<!-- =====================================================\nAUTHENTICATION\n===================================================== -->\n<div id=\"authGate\" class=\"auth-gate\">\n<div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">\nBM\n</div>\n<span>\nOPERATIONS CONTROL\n</span>\n<small>\nAUTHENTICATING MANAGEMENT SESSION\n</small>\n</div>\n</div>\n<!-- =====================================================\nAPPLICATION\n===================================================== -->\n<div id=\"dashboardApp\" class=\"app hidden\">\n<!-- =================================================\nSIDEBAR\n================================================= -->\n<!-- =================================================\nMAIN\n================================================= -->\n<main class=\"main\">\n<!-- TOP BAR -->\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<!-- BACK -->\n<div class=\"report-toolbar\">\n<a href=\"/connect/manage/pireps/\" class=\"back-button\">\n← BACK TO PIREP CENTRE\n</a>\n<span id=\"reportReference\">\nPIREP —\n</span>\n</div>\n<!-- =================================================\nFLIGHT HEADER\n================================================= -->\n<section class=\"flight-hero\">\n<div>\n<span class=\"eyebrow\">\nACARS FLIGHT REPORT\n</span>\n<div class=\"flight-title\">\n<h2 id=\"flightNumber\">\nLoading...\n</h2>\n<span id=\"flightStatus\" class=\"flight-status\">\n—\n</span>\n</div>\n<div class=\"route-display\">\n<div>\n<span>\nDEPARTURE\n</span>\n<strong id=\"departure\">\n—\n</strong>\n</div>\n<span class=\"route-arrow\">\n→\n</span>\n<div>\n<span>\nARRIVAL\n</span>\n<strong id=\"arrival\">\n—\n</strong>\n</div>\n</div>\n</div>\n<div id=\"reviewIndicator\" class=\"review-indicator clear\">\n<span class=\"review-dot\"></span>\n<div>\n<strong id=\"reviewTitle\">\nRECORD CLEAR\n</strong>\n<small id=\"reviewSubtitle\">\nNO REVIEW REQUIRED\n</small>\n</div>\n</div>\n</section>\n<!-- =================================================\nPRIMARY STATISTICS\n================================================= -->\n<section class=\"stats-grid report-stats-grid\">\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nPILOT\n</span>\n<strong id=\"pilotNumber\">\n—\n</strong>\n<small id=\"pilotName\">\n—\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nBLOCK TIME\n</span>\n<strong id=\"blockTime\">\n—\n</strong>\n<small>\nOff blocks to stand\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nLANDING RATE\n</span>\n<strong id=\"landingRate\">\n—\n</strong>\n<small id=\"landingAssessment\">\n—\n</small>\n</article>\n<article class=\"stat-card score-card\">\n<span class=\"stat-label\">\nFLIGHT SCORE\n</span>\n<strong id=\"flightScore\">\n—\n</strong>\n<small id=\"flightGrade\">\n—\n</small>\n</article>\n</section>\n<!-- =================================================\nAIRCRAFT / PERFORMANCE\n================================================= -->\n<section class=\"report-grid\">\n<article class=\"panel report-panel\">\n<div class=\"report-panel-heading\">\n<span class=\"panel-kicker\">\nAIRCRAFT\n</span>\n<h3>\nFlight Information\n</h3>\n</div>\n<div class=\"report-data-grid\">\n<div class=\"report-data\"><span>ATC PROVIDER</span><strong id=\"atcProvider\">Not recorded</strong></div>\n<div class=\"report-data\"><span>VATSIM ID</span><strong id=\"vatsimId\">Not recorded</strong></div><div class=\"report-data\"><span>VATSIM PARTICIPATION</span><strong id=\"vatsimParticipation\">Not recorded</strong></div><div class=\"report-data\"><span>NETWORK CALLSIGN</span><strong id=\"vatsimCallsign\">Not recorded</strong></div>\n<div class=\"report-data\">\n<span>\nAIRCRAFT\n</span>\n<strong id=\"aircraft\">\n—\n</strong>\n</div>\n<div class=\"report-data\">\n<span>\nREGISTRATION\n</span>\n<strong id=\"registration\">\n—\n</strong>\n</div>\n<div class=\"report-data\">\n<span>\nAIRBORNE TIME\n</span>\n<strong id=\"airborneTime\">\n—\n</strong>\n</div>\n<div class=\"report-data\">\n<span>\nFUEL USED\n</span>\n<strong id=\"fuelUsed\">\n—\n</strong>\n</div>\n<div class=\"report-data\">\n<span>\nMAX ALTITUDE\n</span>\n<strong id=\"maxAltitude\">\n—\n</strong>\n</div>\n<div class=\"report-data\">\n<span>\nMAX GROUND SPEED\n</span>\n<strong id=\"maxGroundSpeed\">\n—\n</strong>\n</div>\n</div>\n</article>\n<article class=\"panel report-panel\">\n<div class=\"report-panel-heading\">\n<span class=\"panel-kicker\">\nPERFORMANCE\n</span>\n<h3>\nFlight Assessment\n</h3>\n</div>\n<div class=\"assessment-content\">\n<div class=\"assessment-item\">\n<span>\nPERFORMANCE RATING\n</span>\n<strong id=\"performanceRating\">\n—\n</strong>\n</div>\n<div class=\"assessment-item\">\n<span>\nLANDING ASSESSMENT\n</span>\n<strong id=\"assessmentDetail\">\n—\n</strong>\n</div>\n<div class=\"assessment-item\">\n<span>\nSCORE DEDUCTION\n</span>\n<strong id=\"scoreDeduction\">\n—\n</strong>\n</div>\n<div class=\"assessment-item\">\n<span>\nGO-AROUNDS\n</span>\n<strong id=\"goArounds\">\n—\n</strong>\n</div>\n</div>\n</article>\n</section>\n<!-- =================================================\nFLIGHT TIMELINE\n================================================= -->\n<section class=\"panel timeline-panel\">\n<div class=\"report-panel-heading\">\n<span class=\"panel-kicker\">\nACARS TIMELINE\n</span>\n<h3>\nFlight Sequence\n</h3>\n</div>\n<div class=\"flight-timeline\">\n<div class=\"timeline-event\">\n<span class=\"timeline-point\"></span>\n<div>\n<span>\nOFF BLOCKS\n</span>\n<strong id=\"offBlocks\">\n—\n</strong>\n</div>\n</div>\n<div class=\"timeline-line\"></div>\n<div class=\"timeline-event\">\n<span class=\"timeline-point\"></span>\n<div>\n<span>\nTAKEOFF\n</span>\n<strong id=\"takeoff\">\n—\n</strong>\n</div>\n</div>\n<div class=\"timeline-line\"></div>\n<div class=\"timeline-event\">\n<span class=\"timeline-point\"></span>\n<div>\n<span>\nLANDING\n</span>\n<strong id=\"landing\">\n—\n</strong>\n</div>\n</div>\n<div class=\"timeline-line\"></div>\n<div class=\"timeline-event\">\n<span class=\"timeline-point\"></span>\n<div>\n<span>\nON STAND\n</span>\n<strong id=\"stand\">\n—\n</strong>\n</div>\n</div>\n</div>\n</section>\n<!-- =================================================\nEVENT COUNTERS\n================================================= -->\n<section class=\"movement-grid\">\n<article>\n<span>\nTAKEOFFS\n</span>\n<strong id=\"takeoffs\">\n—\n</strong>\n</article>\n<article>\n<span>\nLANDINGS\n</span>\n<strong id=\"landings\">\n—\n</strong>\n</article>\n<article>\n<span>\nGO-AROUNDS\n</span>\n<strong id=\"movementGoArounds\">\n—\n</strong>\n</article>\n<article>\n<span>\nSUBMITTED\n</span>\n<strong id=\"submittedAt\">\n—\n</strong>\n</article>\n</section>\n<!-- ERROR -->\n<div id=\"reportError\" class=\"report-error hidden\"></div>\n<!-- FOOTER -->\n</main>\n</div>";
function bmgVatsimParticipation(report) {
 if(report.vatsim_verified == null) return "Not recorded";
 if(report.vatsim_verified !== true) return "Not verified";
 const seconds=Math.max(0,Number(report.vatsim_participation_seconds)||0);
 return `Verified · ${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m observed`;
}
// ============================================================
// BRITISH MIDLAND VIRTUAL
// OPERATIONS CONTROL - INDIVIDUAL PIREP
// ============================================================


// ------------------------------------------------------------
// SUPABASE
// ------------------------------------------------------------

const SUPABASE_URL =
    "https://eqbaezhcwnjlcnvtfxho.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable__JTXMIQDaruQdmjEmf9t6w_T23MXelW";


const supabaseClient =
    ctx50.db;


// ------------------------------------------------------------
// PAGE ELEMENTS
// ------------------------------------------------------------

const authGate =
    ctx50.byId("authGate");

const dashboardApp =
    ctx50.byId("dashboardApp");

const managementName =
    ctx50.byId("managementName");

const managementRole =
    ctx50.byId("managementRole");

const signOutButton =
    ctx50.byId("signOutButton");

const reportReference =
    ctx50.byId("reportReference");

const reportError =
    ctx50.byId("reportError");


const flightNumber =
    ctx50.byId("flightNumber");

const flightStatus =
    ctx50.byId("flightStatus");

const departure =
    ctx50.byId("departure");

const arrival =
    ctx50.byId("arrival");


const pilotNumber =
    ctx50.byId("pilotNumber");

const pilotName =
    ctx50.byId("pilotName");

const blockTime =
    ctx50.byId("blockTime");

const landingRate =
    ctx50.byId("landingRate");

const landingAssessment =
    ctx50.byId("landingAssessment");

const flightScore =
    ctx50.byId("flightScore");

const flightGrade =
    ctx50.byId("flightGrade");


const aircraft =
    ctx50.byId("aircraft");

const registration =
    ctx50.byId("registration");

const airborneTime =
    ctx50.byId("airborneTime");

const fuelUsed =
    ctx50.byId("fuelUsed");

const maxAltitude =
    ctx50.byId("maxAltitude");

const maxGroundSpeed =
    ctx50.byId("maxGroundSpeed");


const performanceRating =
    ctx50.byId("performanceRating");

const assessmentDetail =
    ctx50.byId("assessmentDetail");

const scoreDeduction =
    ctx50.byId("scoreDeduction");

const goArounds =
    ctx50.byId("goArounds");


const offBlocks =
    ctx50.byId("offBlocks");

const takeoff =
    ctx50.byId("takeoff");

const landing =
    ctx50.byId("landing");

const stand =
    ctx50.byId("stand");


const takeoffs =
    ctx50.byId("takeoffs");

const landings =
    ctx50.byId("landings");

const movementGoArounds =
    ctx50.byId("movementGoArounds");

const submittedAt =
    ctx50.byId("submittedAt");


const reviewIndicator =
    ctx50.byId("reviewIndicator");

const reviewTitle =
    ctx50.byId("reviewTitle");

const reviewSubtitle =
    ctx50.byId("reviewSubtitle");


// ============================================================
// NAVIGATION
// ============================================================

function redirectToLogin() {

    ctx50.navigate(
        "/connect/manage/"
    );

}


// ============================================================
// URL
// ============================================================

function getPirepId() {

    const params =
        new URLSearchParams(
            ctx50.query
        );


    return params
        .get("id")
        ?.trim();

}


// ============================================================
// MANAGEMENT AUTHORISATION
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
// FORMATTERS
// ============================================================

function formatMinutes(value) {

    const minutes =
        Number(value) || 0;


    const hours =
        Math.floor(
            minutes / 60
        );


    const remaining =
        minutes % 60;


    return `${hours}h ${remaining}m`;

}


function formatLanding(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    return `${Number(value)} fpm`;

}


function formatFuel(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    const fuel =
        Number(value);


    if (
        Number.isNaN(fuel)
    ) {

        return "—";

    }


    return `${fuel.toLocaleString("en-GB")} lb`;

}


function formatAltitude(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    return `${Number(value).toLocaleString("en-GB")} ft`;

}


function formatSpeed(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    return `${Number(value).toLocaleString("en-GB")} kt`;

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
            hour12: false
        }
    ).format(date);

}


// ============================================================
// LOAD PIREP
// ============================================================

async function getPirep(id) {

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
                id
            )
            .maybeSingle();


    if (error) {

        console.error(
            "Unable to retrieve PIREP:",
            error
        );

        throw error;

    }


    return data;

}


// ============================================================
// LOAD PILOT
// ============================================================

async function getPilot(pilotUuid) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pilots")
            .select(
                "id, pilot_id, nickname"
            )
            .eq(
                "id",
                pilotUuid
            )
            .maybeSingle();


    if (error) {

        console.error(
            "Unable to retrieve pilot:",
            error
        );

        return null;

    }


    return data;

}


// ============================================================
// RENDER REVIEW STATUS
// ============================================================

function renderReviewStatus(
    requiresReview
) {

    if (requiresReview === true) {

        reviewIndicator.className =
            "review-indicator review";


        reviewTitle.textContent =
            "REVIEW REQUIRED";


        reviewSubtitle.textContent =
            "MANAGEMENT ATTENTION";


        return;

    }


    reviewIndicator.className =
        "review-indicator clear";


    reviewTitle.textContent =
        "RECORD CLEAR";


    reviewSubtitle.textContent =
        "NO REVIEW REQUIRED";

}


// ============================================================
// RENDER PIREP
// ============================================================

function renderPirep(
    pirep,
    pilot
) {

    const flight =
        pirep.flight_number ||
        "Unknown Flight";


    const status =
        pirep.status ||
        "Submitted";


    flightNumber.textContent =
        flight;


    flightStatus.textContent =
        status;


    departure.textContent =
        pirep.departure ||
        "—";


    arrival.textContent =
        pirep.arrival ||
        "—";


    // --------------------------------------------------------
    // PILOT
    // --------------------------------------------------------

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
            "Unknown";


        pilotName.textContent =
            "Pilot record unavailable";

    }


    // --------------------------------------------------------
    // PRIMARY STATS
    // --------------------------------------------------------

    blockTime.textContent =
        formatMinutes(
            pirep.block_minutes
        );


    landingRate.textContent =
        formatLanding(
            pirep.landing_rate_fpm
        );


    landingAssessment.textContent =
        pirep.landing_assessment ||
        "No assessment";


    if (
        pirep.flight_score !== null &&
        pirep.flight_score !== undefined
    ) {

        flightScore.textContent =
            pirep.flight_score;

    }
    else {

        flightScore.textContent =
            "—";

    }


    flightGrade.textContent =
        pirep.flight_grade
            ? `GRADE ${pirep.flight_grade}`
            : "No grade";


    // --------------------------------------------------------
    // AIRCRAFT
    // --------------------------------------------------------

    ctx50.byId("atcProvider").textContent = pirep.atc_provider || "Not recorded";
    ctx50.byId("vatsimId").textContent = pirep.vatsim_id || "Not recorded";
    ctx50.byId("vatsimParticipation").textContent = bmgVatsimParticipation(pirep);
    ctx50.byId("vatsimCallsign").textContent = pirep.vatsim_network_callsign || "Not recorded";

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


    // --------------------------------------------------------
    // PERFORMANCE
    // --------------------------------------------------------

    performanceRating.textContent =
        pirep.performance_rating ||
        "—";


    assessmentDetail.textContent =
        pirep.landing_assessment ||
        "—";


    if (
        pirep.score_deduction !== null &&
        pirep.score_deduction !== undefined
    ) {

        scoreDeduction.textContent =
            `${pirep.score_deduction} pts`;

    }
    else {

        scoreDeduction.textContent =
            "—";

    }


    goArounds.textContent =
        Number(
            pirep.go_arounds
        ) || 0;


    // --------------------------------------------------------
    // TIMELINE
    // --------------------------------------------------------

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


    // --------------------------------------------------------
    // MOVEMENT
    // --------------------------------------------------------

    takeoffs.textContent =
        Number(
            pirep.takeoffs
        ) || 0;


    landings.textContent =
        Number(
            pirep.landings
        ) || 0;


    movementGoArounds.textContent =
        Number(
            pirep.go_arounds
        ) || 0;


    submittedAt.textContent =
        formatDateTime(
            pirep.submitted_at
        );


    // --------------------------------------------------------
    // REVIEW
    // --------------------------------------------------------

    renderReviewStatus(
        pirep.requires_review
    );


    // --------------------------------------------------------
    // REFERENCE
    // --------------------------------------------------------

    reportReference.textContent =
        `PIREP ${String(pirep.id).slice(0, 8).toUpperCase()}`;


    ctx50.title =
        `${flight} | British Midland Virtual`;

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


    flightNumber.textContent =
        "Report unavailable";


    flightStatus.textContent =
        "ERROR";

}


// ============================================================
// REVEAL
// ============================================================

function revealPage() {

    if (authGate) {

        authGate.classList.add(
            "hidden"
        );

    }


    if (dashboardApp) {

        dashboardApp.classList.remove(
            "hidden"
        );

    }

}


// ============================================================
// INITIALISE
// ============================================================

async function initialisePirep() {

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


        // ----------------------------------------------------
        // MANAGEMENT ACCESS
        // ----------------------------------------------------

        const manager =
            await getManagementUser(
                sessionData.session.user.id
            );


        if (!manager) {

            await Promise.resolve({error:null});


            redirectToLogin();

            return;

        }


        managementName.textContent =
            manager.display_name;


        managementRole.textContent =
            manager.role;


        // ----------------------------------------------------
        // PIREP ID
        // ----------------------------------------------------

        const pirepId =
            getPirepId();


        if (!pirepId) {

            showError(
                "No PIREP reference was supplied."
            );


            revealPage();

            return;

        }


        console.log(
            "Loading PIREP:",
            pirepId
        );


        // ----------------------------------------------------
        // PIREP
        // ----------------------------------------------------

        const pirep =
            await getPirep(
                pirepId
            );


        if (!pirep) {

            showError(
                "The requested PIREP could not be found."
            );


            revealPage();

            return;

        }


        // ----------------------------------------------------
        // PILOT
        // ----------------------------------------------------

        const pilot =
            await getPilot(
                pirep.pilot_id
            );


        // ----------------------------------------------------
        // RENDER
        // ----------------------------------------------------

        renderPirep(
            pirep,
            pilot
        );


        console.log(
            "PIREP loaded successfully:",
            {
                flight:
                    pirep.flight_number,

                pilot:
                    pilot?.pilot_id,

                review:
                    pirep.requires_review
            }
        );


        revealPage();

    }
    catch (error) {

        console.error(
            "PIREP initialisation failed:",
            error
        );


        showError(
            "Unable to load this ACARS flight report."
        );


        revealPage();

    }

}


// ============================================================
// SIGN OUT
// ============================================================

async function signOut() {

    if (signOutButton) {

        signOutButton.disabled =
            true;

    }


    try {

        await Promise.resolve({error:null});

    }
    finally {

        redirectToLogin();

    }

}


// ============================================================
// EVENTS
// ============================================================

if (signOutButton) {

    signOutButton.addEventListener(
        "click",
        signOut
    );

}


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

initialisePirep();

}
