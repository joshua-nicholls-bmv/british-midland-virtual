export async function mount(ctx50){
ctx50.local.innerHTML="<!-- =====================================================\nAUTHENTICATION GATE\n===================================================== -->\n<div id=\"authGate\" class=\"auth-gate\">\n<div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">\nBM\n</div>\n<span>\nOPERATIONS CONTROL\n</span>\n<small>\nAUTHENTICATING MANAGEMENT SESSION\n</small>\n</div>\n</div>\n<!-- =====================================================\nAPPLICATION\n===================================================== -->\n<div id=\"dashboardApp\" class=\"app hidden\">\n<!-- =================================================\nSIDEBAR\n================================================= -->\n<!-- =================================================\nMAIN\n================================================= -->\n<main class=\"main\">\n<!-- TOP BAR -->\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<!-- INTRO -->\n<section class=\"pireps-intro\">\n<div>\n<span class=\"eyebrow\">\nFLIGHT OPERATIONS\n</span>\n<h2>\nFlight Reports\n</h2>\n<p>\nReview ACARS flight reports submitted\nacross British Midland Virtual.\n</p>\n</div>\n<div class=\"pirep-live-status\">\n<span class=\"status-dot\"></span>\n<div>\n<strong>\nACARS\n</strong>\n<small>\nLIVE DATABASE\n</small>\n</div>\n</div>\n</section>\n<!-- =================================================\nSUMMARY STATISTICS\n================================================= -->\n<section class=\"stats-grid pirep-stats-grid\">\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nTOTAL PIREPS\n</span>\n<strong id=\"totalPireps\">\n—\n</strong>\n<small>\nRecorded flights\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nFLIGHT TIME\n</span>\n<strong id=\"totalBlockTime\">\n—\n</strong>\n<small>\nTotal block time\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nAVG LANDING\n</span>\n<strong id=\"averageLanding\">\n—\n</strong>\n<small>\nAcross recorded landings\n</small>\n</article>\n<article class=\"stat-card review-stat\">\n<span class=\"stat-label\">\nREQUIRES REVIEW\n</span>\n<strong id=\"reviewCount\">\n—\n</strong>\n<small>\nManagement attention\n</small>\n</article>\n</section>\n<!-- =================================================\nPIREP DATABASE\n================================================= -->\n<section class=\"panel pirep-centre-panel\">\n<!-- HEADER -->\n<div class=\"pirep-centre-header\">\n<div>\n<span class=\"panel-kicker\">\nACARS DATABASE\n</span>\n<h3>\nSubmitted PIREPs\n</h3>\n</div>\n<div class=\"pirep-controls\">\n<div class=\"pirep-control\">\n<label for=\"pirepSearch\">\nSEARCH\n</label>\n<input id=\"pirepSearch\" type=\"search\" placeholder=\"Flight, pilot, airport...\" autocomplete=\"off\">\n</div>\n<div class=\"pirep-control\">\n<label for=\"reviewFilter\">\nSTATUS\n</label>\n<select id=\"reviewFilter\">\n<option value=\"all\">\nAll PIREPs\n</option>\n<option value=\"review\">\nRequires Review\n</option>\n<option value=\"clear\">\nNo Review Required\n</option>\n</select>\n</div>\n</div>\n</div>\n<!-- RESULT COUNT -->\n<div class=\"pirep-result-bar\">\n<span id=\"resultCount\">\nLoading PIREPs...\n</span>\n<button id=\"refreshButton\" type=\"button\">\nREFRESH DATA\n</button>\n</div>\n<!-- TABLE -->\n<div class=\"pirep-table-wrap\">\n<div class=\"pirep-table-header\">\n<span>\nFLIGHT\n</span>\n<span>\nPILOT\n</span>\n<span>\nROUTE\n</span>\n<span>\nAIRCRAFT\n</span>\n<span>\nBLOCK\n</span>\n<span>\nLANDING\n</span>\n<span>\nSCORE\n</span>\n<span>\nSTATUS\n</span>\n<span>\nSUBMITTED\n</span>\n</div>\n<div id=\"pirepRoster\" class=\"pirep-table-body\">\n<div class=\"pirep-loading\">\nLoading British Midland flight reports...\n</div>\n</div>\n</div>\n</section>\n<!-- FOOTER -->\n</main>\n</div>\n<!-- ONE PIREPS SCRIPT ONLY -->";
function bmgVatsimParticipation(report) {
 if(report.vatsim_verified == null) return "Not recorded";
 if(report.vatsim_verified !== true) return "Not verified";
 const seconds=Math.max(0,Number(report.vatsim_participation_seconds)||0);
 return `Verified · ${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m observed`;
}
// ============================================================
// BRITISH MIDLAND VIRTUAL
// OPERATIONS CONTROL - PIREP CENTRE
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


const totalPireps =
    ctx50.byId("totalPireps");

const totalBlockTime =
    ctx50.byId("totalBlockTime");

const averageLanding =
    ctx50.byId("averageLanding");

const reviewCount =
    ctx50.byId("reviewCount");


const pirepSearch =
    ctx50.byId("pirepSearch");

const reviewFilter =
    ctx50.byId("reviewFilter");

const refreshButton =
    ctx50.byId("refreshButton");

const resultCount =
    ctx50.byId("resultCount");

const pirepRoster =
    ctx50.byId("pirepRoster");


// ------------------------------------------------------------
// LOCAL DATA
// ------------------------------------------------------------

let pirepData = [];

let pilotLookup = new Map();


// ============================================================
// NAVIGATION
// ============================================================

function redirectToLogin() {

    ctx50.navigate(
        "/connect/manage/"
    );

}


// ============================================================
// MANAGEMENT VERIFICATION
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

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


function formatMinutes(value) {

    const totalMinutes =
        Number(value) || 0;


    const hours =
        Math.floor(
            totalMinutes / 60
        );


    const minutes =
        totalMinutes % 60;


    return `${hours}h ${minutes}m`;

}


function formatLanding(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    const landing =
        Number(value);


    if (
        Number.isNaN(landing)
    ) {

        return "—";

    }


    return `${landing} fpm`;

}


function formatDate(value) {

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
            year: "numeric"
        }
    ).format(date);

}


function formatAircraft(
    aircraft,
    registration
) {

    const aircraftName =
        aircraft || "—";


    if (!registration) {

        return aircraftName;

    }


    return `${aircraftName} / ${registration}`;

}


function formatScore(
    score,
    grade
) {

    const hasScore =
        score !== null &&
        score !== undefined;


    if (
        !hasScore &&
        !grade
    ) {

        return "—";

    }


    if (
        hasScore &&
        grade
    ) {

        return `${score} / ${grade}`;

    }


    if (hasScore) {

        return String(score);

    }


    return String(grade);

}


// ============================================================
// PILOT LOOKUP
// ============================================================

async function loadPilotLookup() {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pilots")
            .select(
                "id, pilot_id, nickname"
            );


    if (error) {

        console.error(
            "Unable to load pilot lookup:",
            error
        );

        throw error;

    }


    pilotLookup =
        new Map();


    for (
        const pilot of data || []
    ) {

        pilotLookup.set(
            pilot.id,
            {
                pilotId:
                    pilot.pilot_id,

                nickname:
                    pilot.nickname?.trim() ||
                    "Unnamed Pilot"
            }
        );

    }


    console.log(
        "Pilot lookup loaded:",
        pilotLookup.size
    );

}


// ============================================================
// LOAD PIREPS
// ============================================================

async function loadPireps() {

    if (refreshButton) {

        refreshButton.disabled =
            true;

        refreshButton.textContent =
            "REFRESHING...";

    }


    if (resultCount) {

        resultCount.textContent =
            "Loading PIREPs...";

    }


    try {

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
                    block_minutes,
                    airborne_minutes,
                    landing_rate_fpm,
                    go_arounds,
                    status,
                    submitted_at,
                    flight_score,
                    flight_grade,
                    performance_rating,
                    landing_assessment,
                    score_deduction,
                    requires_review
                `)
                .order(
                    "submitted_at",
                    {
                        ascending: false
                    }
                );


        if (error) {

            console.error(
                "Unable to load PIREPs:",
                error
            );

            throw error;

        }


        pirepData =
            data || [];


        console.log(
            "PIREP records loaded:",
            pirepData.length
        );


        updateSummary();

        applyFilters();

    }
    finally {

        if (refreshButton) {

            refreshButton.disabled =
                false;

            refreshButton.textContent =
                "REFRESH DATA";

        }

    }

}


// ============================================================
// SUMMARY STATISTICS
// ============================================================

function updateSummary() {

    const blockMinutes =
        pirepData.reduce(
            (total, pirep) => {

                return (
                    total +
                    (
                        Number(
                            pirep.block_minutes
                        ) || 0
                    )
                );

            },
            0
        );


    const landingRates =
        pirepData
            .map(
                pirep =>
                    pirep.landing_rate_fpm
            )
            .filter(
                value =>
                    value !== null &&
                    value !== undefined &&
                    !Number.isNaN(
                        Number(value)
                    )
            )
            .map(Number);


    let landingAverage =
        null;


    if (
        landingRates.length > 0
    ) {

        landingAverage =
            Math.round(
                landingRates.reduce(
                    (total, value) =>
                        total + value,
                    0
                ) /
                landingRates.length
            );

    }


    const reviews =
        pirepData.filter(
            pirep =>
                pirep.requires_review === true
        ).length;


    totalPireps.textContent =
        pirepData.length;


    totalBlockTime.textContent =
        formatMinutes(
            blockMinutes
        );


    averageLanding.textContent =
        landingAverage === null
            ? "—"
            : `${landingAverage} fpm`;


    reviewCount.textContent =
        reviews;

}


// ============================================================
// PILOT DISPLAY
// ============================================================

function getPilotDetails(
    pilotUuid
) {

    return (
        pilotLookup.get(
            pilotUuid
        ) ||
        {
            pilotId:
                "Unknown",

            nickname:
                "Unknown Pilot"
        }
    );

}


// ============================================================
// FILTERING
// ============================================================

function applyFilters() {

    const search =
        pirepSearch
            ? pirepSearch.value
                .trim()
                .toLowerCase()
            : "";


    const filter =
        reviewFilter
            ? reviewFilter.value
            : "all";


    const filtered =
        pirepData.filter(
            pirep => {

                const pilot =
                    getPilotDetails(
                        pirep.pilot_id
                    );


                // --------------------------------------------
                // REVIEW FILTER
                // --------------------------------------------

                if (
                    filter === "review" &&
                    pirep.requires_review !== true
                ) {

                    return false;

                }


                if (
                    filter === "clear" &&
                    pirep.requires_review === true
                ) {

                    return false;

                }


                // --------------------------------------------
                // SEARCH
                // --------------------------------------------

                if (!search) {

                    return true;

                }


                const searchable =
                    [
                        pirep.flight_number,
                        pirep.departure,
                        pirep.arrival,
                        pirep.aircraft,
                        pirep.registration,
                        pirep.atc_provider,
                        pirep.status,
                        pirep.flight_grade,
                        pilot.pilotId,
                        pilot.nickname
                    ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                return searchable.includes(
                    search
                );

            }
        );


    renderPireps(
        filtered
    );


    if (resultCount) {

        resultCount.textContent =
            `${filtered.length} ${
                filtered.length === 1
                    ? "PIREP"
                    : "PIREPs"
            } shown`;

    }

}


// ============================================================
// RENDER PIREPS
// ============================================================

function renderPireps(rows) {

    if (!pirepRoster) {

        return;

    }


    if (!rows.length) {

        pirepRoster.innerHTML =
            `
            <div class="pirep-empty">
                No PIREPs match the current filters.
            </div>
            `;

        return;

    }


    pirepRoster.innerHTML =
        rows
            .map(
                pirep => {

                    const pilot =
                        getPilotDetails(
                            pirep.pilot_id
                        );


                    const route =
                        `${pirep.departure || "—"} → ${pirep.arrival || "—"}`;


                    const review =
                        pirep.requires_review === true;


                    const statusClass =
                        review
                            ? "review"
                            : "clear";


                    const statusText =
                        review
                            ? "REVIEW"
                            : (
                                pirep.status ||
                                "SUBMITTED"
                            );


                    return `
                        <div
                            class="pirep-row"
                            data-pirep="${escapeHtml(pirep.id)}"
                            tabindex="0"
                            role="link"
                        >

                            <span class="pirep-flight">

                                <strong>
                                    ${escapeHtml(
                                        pirep.flight_number ||
                                        "—"
                                    )}
                                </strong>
                                <small class="pirep-atc">ATC · ${escapeHtml(pirep.atc_provider || "Not recorded")}</small><small class="pirep-atc">VATSIM · ${escapeHtml(bmgVatsimParticipation(pirep))} · ${escapeHtml(pirep.vatsim_network_callsign || "No network callsign")}</small>

                            </span>


                            <span class="pirep-pilot">

                                <strong>
                                    ${escapeHtml(
                                        pilot.pilotId
                                    )}
                                </strong>

                                <small>
                                    ${escapeHtml(
                                        pilot.nickname
                                    )}
                                </small>

                            </span>


                            <span>
                                ${escapeHtml(route)}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatAircraft(
                                        pirep.aircraft,
                                        pirep.registration
                                    )
                                )}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatMinutes(
                                        pirep.block_minutes
                                    )
                                )}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatLanding(
                                        pirep.landing_rate_fpm
                                    )
                                )}
                            </span>


                            <span class="pirep-score">
                                ${escapeHtml(
                                    formatScore(
                                        pirep.flight_score,
                                        pirep.flight_grade
                                    )
                                )}
                            </span>


                            <span>

                                <span
                                    class="pirep-status ${statusClass}"
                                >
                                    ${escapeHtml(
                                        statusText
                                    )}
                                </span>

                            </span>


                            <span>
                                ${escapeHtml(
                                    formatDate(
                                        pirep.submitted_at
                                    )
                                )}
                            </span>

                        </div>
                    `;

                }
            )
            .join("");


    // --------------------------------------------------------
    // PREPARE FOR STEP 9.2
    // --------------------------------------------------------

    ctx50.local.querySelectorAll(
            ".pirep-row"
        )
        .forEach(
            row => {

                const openPirep =
                    () => {

                        const id =
                            row.dataset.pirep;


                        if (!id) {

                            return;

                        }


                        /*
                         * Step 9.2 will create this page.
                         */

                        ctx50.navigate(`/connect/manage/pirep/?id=${encodeURIComponent(id)}`);

                    };


                row.addEventListener(
                    "click",
                    openPirep
                );


                row.addEventListener(
                    "keydown",
                    event => {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            openPirep();

                        }

                    }
                );

            }
        );

}


// ============================================================
// INITIALISE
// ============================================================

async function initialisePirepCentre() {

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


        console.log(
            "PIREP Centre access granted:",
            {
                displayName:
                    manager.display_name,

                role:
                    manager.role
            }
        );


        // ----------------------------------------------------
        // DATA
        // ----------------------------------------------------

        await loadPilotLookup();

        await loadPireps();


        // ----------------------------------------------------
        // REVEAL
        // ----------------------------------------------------

        authGate.classList.add(
            "hidden"
        );


        dashboardApp.classList.remove(
            "hidden"
        );

    }
    catch (error) {

        console.error(
            "PIREP Centre initialisation failed:",
            error
        );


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


        if (pirepRoster) {

            pirepRoster.innerHTML =
                `
                <div class="pirep-empty">
                    Unable to load ACARS flight reports.
                </div>
                `;

        }


        if (resultCount) {

            resultCount.textContent =
                "Unable to load PIREPs";

        }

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

if (pirepSearch) {

    pirepSearch.addEventListener(
        "input",
        applyFilters
    );

}


if (reviewFilter) {

    reviewFilter.addEventListener(
        "change",
        applyFilters
    );

}


if (refreshButton) {

    refreshButton.addEventListener(
        "click",
        loadPireps
    );

}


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

initialisePirepCentre();

}
