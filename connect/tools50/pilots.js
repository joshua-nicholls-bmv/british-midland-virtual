export async function mount(ctx50){
ctx50.local.innerHTML="<!-- =====================================================\nAUTHENTICATION GATE\n===================================================== -->\n<div id=\"authGate\" class=\"auth-gate\">\n<div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">\nBM\n</div>\n<span>\nOPERATIONS CONTROL\n</span>\n<small>\nAUTHENTICATING MANAGEMENT SESSION\n</small>\n</div>\n</div>\n<!-- =====================================================\nPILOT MANAGEMENT APPLICATION\n===================================================== -->\n<div id=\"dashboardApp\" class=\"app hidden\">\n<!-- =================================================\nSIDEBAR\n================================================= -->\n<!-- =================================================\nMAIN CONTENT\n================================================= -->\n<main class=\"main\">\n<!-- =============================================\nTOP BAR\n============================================= -->\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<!-- =============================================\nINTRODUCTION\n============================================= -->\n<section class=\"pilots-intro\">\n<div>\n<span class=\"eyebrow\">\nCREW OPERATIONS\n</span>\n<h2>\nBritish Midland Pilots\n</h2>\n<p>\nReview the current pilot roster and\nACARS career statistics.\n</p>\n</div>\n<div class=\"roster-status\">\n<span class=\"status-dot\"></span>\n<div>\n<strong>\nROSTER\n</strong>\n<small>\nLIVE DATA\n</small>\n</div>\n</div>\n</section>\n<!-- =============================================\nPILOT STATISTICS\n============================================= -->\n<section class=\"stats-grid pilot-stats-grid\">\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nACTIVE PILOTS\n</span>\n<strong id=\"activePilotCount\">\n—\n</strong>\n<small>\nCurrent membership\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nPILOTS WITH FLIGHTS\n</span>\n<strong id=\"flyingPilotCount\">\n—\n</strong>\n<small>\nAt least one PIREP\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nTOTAL FLIGHTS\n</span>\n<strong id=\"pilotTotalFlights\">\n—\n</strong>\n<small>\nAll pilots\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nFLIGHT TIME\n</span>\n<strong id=\"pilotTotalTime\">\n—\n</strong>\n<small>\nRecorded by ACARS\n</small>\n</article>\n</section>\n<!-- =============================================\nPILOT ROSTER\n============================================= -->\n<section class=\"panel pilot-roster-panel\">\n<!-- ROSTER HEADER -->\n<div class=\"pilot-roster-header\">\n<div>\n<span class=\"panel-kicker\">\nCREW DATABASE\n</span>\n<h3>\nPilot directory\n</h3>\n</div>\n<div class=\"pilot-search-wrap\">\n<label for=\"pilotSearch\">\nSEARCH PILOTS\n</label>\n<input id=\"pilotSearch\" type=\"search\" placeholder=\"BMA number or pilot name\" autocomplete=\"off\">\n</div>\n</div>\n<!-- ROSTER TABLE -->\n<div class=\"pilot-table-wrap\">\n<div class=\"pilot-table-header\">\n<span>\nPILOT\n</span>\n<span>\nSTATUS\n</span>\n<span>\nFLIGHTS\n</span>\n<span>\nFLIGHT TIME\n</span>\n<span>\nAVG LANDING\n</span>\n<span>\nBEST LANDING\n</span>\n<span>\nGO-AROUNDS\n</span>\n<span>\nLAST FLIGHT\n</span>\n</div>\n<div id=\"pilotRoster\" class=\"pilot-table-body\">\n<div class=\"pilot-loading\">\nLoading British Midland pilot roster...\n</div>\n</div>\n</div>\n</section>\n<!-- =============================================\nFOOTER\n============================================= -->\n</main>\n</div>\n<!-- =====================================================\nPILOT MANAGEMENT JAVASCRIPT\nONE pilots.js REFERENCE ONLY.\n===================================================== -->";
// ============================================================
// BRITISH MIDLAND VIRTUAL
// OPERATIONS CONTROL - PILOT MANAGEMENT
// ============================================================


// ------------------------------------------------------------
// SUPABASE CONFIGURATION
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

const pilotSearch =
    ctx50.byId("pilotSearch");

const pilotRoster =
    ctx50.byId("pilotRoster");

const activePilotCount =
    ctx50.byId("activePilotCount");

const flyingPilotCount =
    ctx50.byId("flyingPilotCount");

const pilotTotalFlights =
    ctx50.byId("pilotTotalFlights");

const pilotTotalTime =
    ctx50.byId("pilotTotalTime");


// ------------------------------------------------------------
// LOCAL DATA
// ------------------------------------------------------------

let rosterData = [];


// ============================================================
// REDIRECT TO LOGIN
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


function formatMinutes(minutes) {

    const total =
        Number(minutes) || 0;


    const hours =
        Math.floor(
            total / 60
        );


    const remainingMinutes =
        total % 60;


    return `${hours}h ${remainingMinutes}m`;

}


function formatLanding(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    const rate =
        Number(value);


    if (
        Number.isNaN(rate)
    ) {

        return "—";

    }


    return `${rate} fpm`;

}


function formatDate(value) {

    if (!value) {

        return "No flights yet";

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


// ============================================================
// SUMMARY CARDS
// ============================================================

function updateSummary(rows) {

    const active =
        rows.filter(
            pilot =>
                String(
                    pilot.status || ""
                ).toLowerCase() === "active"
        ).length;


    const flying =
        rows.filter(
            pilot =>
                (
                    Number(
                        pilot.total_flights
                    ) || 0
                ) > 0
        ).length;


    const flights =
        rows.reduce(
            (total, pilot) => {

                return (
                    total +
                    (
                        Number(
                            pilot.total_flights
                        ) || 0
                    )
                );

            },
            0
        );


    const minutes =
        rows.reduce(
            (total, pilot) => {

                return (
                    total +
                    (
                        Number(
                            pilot.total_minutes
                        ) || 0
                    )
                );

            },
            0
        );


    if (activePilotCount) {

        activePilotCount.textContent =
            active;

    }


    if (flyingPilotCount) {

        flyingPilotCount.textContent =
            flying;

    }


    if (pilotTotalFlights) {

        pilotTotalFlights.textContent =
            flights;

    }


    if (pilotTotalTime) {

        pilotTotalTime.textContent =
            formatMinutes(
                minutes
            );

    }

}


// ============================================================
// PILOT ROSTER
// ============================================================

function renderRoster(rows) {

    if (!pilotRoster) {

        console.error(
            "pilotRoster element was not found."
        );

        return;

    }


    if (!rows.length) {

        pilotRoster.innerHTML =
            `
            <div class="pilot-loading">
                No pilots match this search.
            </div>
            `;

        return;

    }


    pilotRoster.innerHTML =
        rows
            .map(
                pilot => {

                    const pilotId =
                        pilot.pilot_id || "—";


                    const pilotName =
                        pilot.nickname?.trim()
                            ? pilot.nickname.trim()
                            : "Unnamed Pilot";


                    const status =
                        pilot.status || "Unknown";


                    const statusClass =
                        String(status)
                            .toLowerCase() === "active"
                            ? "active"
                            : "inactive";


                    const totalFlights =
                        Number(
                            pilot.total_flights
                        ) || 0;


                    const totalMinutes =
                        Number(
                            pilot.total_minutes
                        ) || 0;


                    const totalGoArounds =
                        Number(
                            pilot.total_go_arounds
                        ) || 0;


                    return `
                        <div
                            class="pilot-row"
                            data-pilot="${escapeHtml(pilotId)}"
                            tabindex="0"
                            role="link"
                            aria-label="Open ${escapeHtml(pilotId)} ${escapeHtml(pilotName)}"
                        >

                            <span class="pilot-identity">

                                <strong>
                                    ${escapeHtml(pilotId)}
                                </strong>

                                <small>
                                    ${escapeHtml(pilotName)}
                                </small>

                            </span>


                            <span>

                                <span class="pilot-status ${statusClass}">
                                    ${escapeHtml(status)}
                                </span>

                            </span>


                            <span class="numeric">
                                ${totalFlights}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatMinutes(
                                        totalMinutes
                                    )
                                )}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatLanding(
                                        pilot.average_landing_rate_fpm
                                    )
                                )}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatLanding(
                                        pilot.best_landing_rate_fpm
                                    )
                                )}
                            </span>


                            <span class="numeric">
                                ${totalGoArounds}
                            </span>


                            <span>
                                ${escapeHtml(
                                    formatDate(
                                        pilot.last_flight_at
                                    )
                                )}
                            </span>

                        </div>
                    `;

                }
            )
            .join("");


    // --------------------------------------------------------
    // MAKE PILOT ROWS CLICKABLE
    // --------------------------------------------------------

    ctx50.local.querySelectorAll(".pilot-row")
        .forEach(
            row => {

                const openPilot =
                    () => {

                        const pilotId =
                            row.dataset.pilot;


                        if (!pilotId) {

                            return;

                        }


                        ctx50.navigate(`/connect/manage/pilot/?id=${encodeURIComponent(pilotId)}`);

                    };


                row.addEventListener(
                    "click",
                    openPilot
                );


                row.addEventListener(
                    "keydown",
                    event => {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            openPilot();

                        }

                    }
                );

            }
        );

}


// ============================================================
// LOAD PILOT STATISTICS
// ============================================================

async function loadPilots() {

    console.log(
        "Loading British Midland pilot statistics..."
    );


    const {
        data,
        error
    } =
        await supabaseClient
            .from("pilot_statistics")
            .select(`
                pilot_id,
                nickname,
                role,
                status,
                joined_at,
                total_minutes,
                total_hours,
                remaining_minutes,
                total_flights,
                total_landings,
                total_go_arounds,
                average_landing_rate_fpm,
                best_landing_rate_fpm,
                last_flight_at
            `)
            .order(
                "pilot_id",
                {
                    ascending: true
                }
            );


    if (error) {

        console.error(
            "Unable to load pilot statistics:",
            error
        );

        throw error;

    }


    rosterData =
        data || [];


    console.log(
        "Pilot statistics loaded:",
        rosterData.length
    );


    updateSummary(
        rosterData
    );


    renderRoster(
        rosterData
    );

}


// ============================================================
// SEARCH
// ============================================================

function filterRoster() {

    if (!pilotSearch) {

        return;

    }


    const searchTerm =
        pilotSearch.value
            .trim()
            .toLowerCase();


    if (!searchTerm) {

        renderRoster(
            rosterData
        );

        return;

    }


    const filteredPilots =
        rosterData.filter(
            pilot => {

                const pilotId =
                    String(
                        pilot.pilot_id || ""
                    ).toLowerCase();


                const nickname =
                    String(
                        pilot.nickname || ""
                    ).toLowerCase();


                const role =
                    String(
                        pilot.role || ""
                    ).toLowerCase();


                const status =
                    String(
                        pilot.status || ""
                    ).toLowerCase();


                return (
                    pilotId.includes(
                        searchTerm
                    ) ||
                    nickname.includes(
                        searchTerm
                    ) ||
                    role.includes(
                        searchTerm
                    ) ||
                    status.includes(
                        searchTerm
                    )
                );

            }
        );


    renderRoster(
        filteredPilots
    );

}


// ============================================================
// INITIALISE PILOT MANAGEMENT
// ============================================================

async function initialisePilots() {

    try {

        // ----------------------------------------------------
        // CHECK AUTHENTICATED SESSION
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

            console.warn(
                "No authenticated management session."
            );


            redirectToLogin();

            return;

        }


        const user =
            sessionData.session.user;


        // ----------------------------------------------------
        // VERIFY MANAGEMENT AUTHORISATION
        // ----------------------------------------------------

        const manager =
            await getManagementUser(
                user.id
            );


        if (!manager) {

            console.warn(
                "Authenticated account does not have management access."
            );


            await Promise.resolve({error:null});


            redirectToLogin();

            return;

        }


        // ----------------------------------------------------
        // MANAGEMENT SESSION CONFIRMED
        // ----------------------------------------------------

        if (managementName) {

            managementName.textContent =
                manager.display_name;

        }


        if (managementRole) {

            managementRole.textContent =
                manager.role;

        }


        console.log(
            "Pilot Management access granted:",
            {
                displayName:
                    manager.display_name,

                role:
                    manager.role
            }
        );


        // ----------------------------------------------------
        // LOAD LIVE PILOT DATA
        // ----------------------------------------------------

        await loadPilots();


        // ----------------------------------------------------
        // REVEAL PAGE
        // ----------------------------------------------------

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
    catch (error) {

        console.error(
            "Pilot Management initialisation failed:",
            error
        );


        /*
         * Don't leave the portal stuck on
         * AUTHENTICATING if pilot data fails.
         */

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


        if (pilotRoster) {

            pilotRoster.innerHTML =
                `
                <div class="pilot-loading">
                    Unable to load the pilot roster.
                </div>
                `;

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
    catch (error) {

        console.error(
            "Sign out failed:",
            error
        );

    }
    finally {

        redirectToLogin();

    }

}


// ============================================================
// EVENT LISTENERS
// ============================================================

if (pilotSearch) {

    pilotSearch.addEventListener(
        "input",
        filterRoster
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
// START PILOT MANAGEMENT
// ============================================================

initialisePilots();

}
