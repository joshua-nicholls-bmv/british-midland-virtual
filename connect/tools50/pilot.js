export async function mount(ctx50){
ctx50.local.innerHTML="<!-- AUTHENTICATION GATE -->\n<div id=\"authGate\" class=\"auth-gate\">\n<div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">\nBM\n</div>\n<span>\nOPERATIONS CONTROL\n</span>\n<small>\nAUTHENTICATING MANAGEMENT SESSION\n</small>\n</div>\n</div>\n<!-- APPLICATION -->\n<div id=\"dashboardApp\" class=\"app hidden\">\n<!-- SIDEBAR -->\n<!-- MAIN -->\n<main class=\"main\">\n<!-- TOP BAR -->\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<!-- BACK -->\n<div class=\"profile-toolbar\">\n<a href=\"/connect/manage/pilots/\" class=\"back-button\">\n← BACK TO PILOT ROSTER\n</a>\n</div>\n<!-- PILOT HERO -->\n<section class=\"pilot-profile-hero\">\n<div class=\"pilot-profile-main\">\n<span class=\"eyebrow\">\nCREW RECORD\n</span>\n<div class=\"pilot-title-line\">\n<h2 id=\"pilotName\">\nLoading pilot...\n</h2>\n<span id=\"pilotStatus\" class=\"profile-status\">\n—\n</span>\n</div>\n<div class=\"pilot-meta\">\n<strong id=\"pilotNumber\">\n—\n</strong>\n<span id=\"pilotRole\">\n—\n</span>\n<span id=\"pilotJoined\">\n—\n</span>\n</div>\n</div>\n<div class=\"record-status\">\n<span class=\"status-dot\"></span>\n<div>\n<strong>\nACARS RECORD\n</strong>\n<small>\nLIVE DATA\n</small>\n</div>\n</div>\n</section>\n<!-- CAREER STATISTICS -->\n<section class=\"profile-stats-grid\">\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nTOTAL FLIGHTS\n</span>\n<strong id=\"totalFlights\">\n—\n</strong>\n<small>\nSubmitted PIREPs\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nFLIGHT TIME\n</span>\n<strong id=\"totalFlightTime\">\n—\n</strong>\n<small>\nRecorded by ACARS\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nAVERAGE LANDING\n</span>\n<strong id=\"averageLanding\">\n—\n</strong>\n<small>\nCareer average\n</small>\n</article>\n<article class=\"stat-card\">\n<span class=\"stat-label\">\nBEST LANDING\n</span>\n<strong id=\"bestLanding\">\n—\n</strong>\n<small>\nCareer best\n</small>\n</article>\n</section>\n<!-- SECONDARY STATS -->\n<section class=\"pilot-detail-grid\">\n<article class=\"detail-card\">\n<span>\nTOTAL LANDINGS\n</span>\n<strong id=\"totalLandings\">\n—\n</strong>\n</article>\n<article class=\"detail-card\">\n<span>\nGO-AROUNDS\n</span>\n<strong id=\"totalGoArounds\">\n—\n</strong>\n</article>\n<article class=\"detail-card\">\n<span>\nLAST FLIGHT\n</span>\n<strong id=\"lastFlight\">\n—\n</strong>\n</article>\n<article class=\"detail-card\">\n<span>\nMEMBER SINCE\n</span>\n<strong id=\"memberSince\">\n—\n</strong>\n</article>\n</section>\n<!-- FLIGHT HISTORY -->\n<section class=\"panel flight-history-panel\">\n<div class=\"flight-history-heading\">\n<div>\n<span class=\"panel-kicker\">\nACARS\n</span>\n<h3>\nFlight History\n</h3>\n</div>\n<span class=\"history-label\">\nRECENT PIREPS\n</span>\n</div>\n<div class=\"flight-table-wrap\">\n<div class=\"flight-table-header\">\n<span>\nFLIGHT\n</span>\n<span>\nROUTE\n</span>\n<span>\nAIRCRAFT\n</span>\n<span>\nBLOCK TIME\n</span>\n<span>\nLANDING\n</span>\n<span>\nSCORE\n</span>\n<span>\nDATE\n</span>\n</div>\n<div id=\"flightHistory\" class=\"flight-table-body\">\n<div class=\"history-loading\">\nLoading ACARS flight history...\n</div>\n</div>\n</div>\n</section>\n<!-- FOOTER -->\n</main>\n</div>";
// ============================================================
// BRITISH MIDLAND VIRTUAL
// OPERATIONS CONTROL - INDIVIDUAL PILOT RECORD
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


const pilotName =
    ctx50.byId("pilotName");

const pilotNumber =
    ctx50.byId("pilotNumber");

const pilotRole =
    ctx50.byId("pilotRole");

const pilotStatus =
    ctx50.byId("pilotStatus");

const pilotJoined =
    ctx50.byId("pilotJoined");


const totalFlights =
    ctx50.byId("totalFlights");

const totalFlightTime =
    ctx50.byId("totalFlightTime");

const averageLanding =
    ctx50.byId("averageLanding");

const bestLanding =
    ctx50.byId("bestLanding");

const totalLandings =
    ctx50.byId("totalLandings");

const totalGoArounds =
    ctx50.byId("totalGoArounds");

const lastFlight =
    ctx50.byId("lastFlight");

const memberSince =
    ctx50.byId("memberSince");

const flightHistory =
    ctx50.byId("flightHistory");


// ============================================================
// HELPERS
// ============================================================

function redirectToLogin() {

    ctx50.navigate(
        "/connect/manage/"
    );

}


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

    const minutes =
        Number(value) || 0;

    const hours =
        Math.floor(minutes / 60);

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


function getRequestedPilotId() {

    const parameters =
        new URLSearchParams(
            ctx50.query
        );

    return parameters
        .get("id")
        ?.trim()
        .toUpperCase();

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
// LOAD PILOT
// ============================================================

async function getPilot(pilotId) {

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
            .eq(
                "pilot_id",
                pilotId
            )
            .maybeSingle();


    if (error) {

        console.error(
            "Unable to retrieve pilot:",
            error
        );

        throw error;

    }


    return data;

}


// ============================================================
// GET INTERNAL PILOT UUID
// ============================================================

async function getPilotDatabaseRecord(pilotId) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pilots")
            .select(
                "id, pilot_id"
            )
            .eq(
                "pilot_id",
                pilotId
            )
            .maybeSingle();


    if (error) {

        console.error(
            "Unable to retrieve pilot database record:",
            error
        );

        throw error;

    }


    return data;

}


// ============================================================
// LOAD PIREPS
// ============================================================

function enrich51(id,code,rows){
 const panel=document.createElement('section');panel.className='panel profile51';
 ctx50.local.querySelector('.pilot-profile-hero').after(panel);
 function add(p,t,v,c){const n=document.createElement(t);if(c)n.className=c;n.textContent=v;p.append(n);return n}
 const bar=add(panel,'div','','split');add(bar,'h3','Crew record');
 const msg=add(bar,'button','TELEX '+code);msg.onclick=()=>{
 if(!ctx50.valid())return;
 crewMail.open(code);
 if(!$('crewTo').value&&current.crewData)write('crewStatus',code+' is not in the current TELEX directory. Only online pilots and recent senders can be contacted.')
 };
 const scores=rows.filter(r=>r.flight_score!=null).slice(0,10);
 add(panel,'p',scores.length?'Last '+scores.length+' scored flights · '+(scores.reduce((s,r)=>s+Number(r.flight_score),0)/scores.length).toFixed(1)+' / 100 average':'No scored flights yet.');
 const grid=add(panel,'div','','feeds'),left=add(grid,'div',''),right=add(grid,'div','');
 add(left,'h3','Achievements');const awards=add(left,'div','Checking awards…');
 ctx50.db.from('pilot_event_awards').select('event_name,awarded_at').eq('pilot_id',id).order('awarded_at',{ascending:false}).then(({data,error})=>{
 awards.textContent=error?'Awards unavailable.':data.length?'':'No event awards recorded.';
 for(const a of data||[])add(awards,'p',a.event_name+' · '+new Date(a.awarded_at).toLocaleDateString('en-GB'))
 });
 add(left,'h3','Qualifications');const quals=add(left,'div','Checking…');
 add(right,'h3','Management log');const status=add(right,'p','Checking access…');status.role='status';
 const form=add(right,'form','');form.hidden=true;
 const kind=add(form,'select','');kind.setAttribute('aria-label','Entry type');
 for(const k of ['Note','Qualification','Withdrawal'])kind.add(new Option(k,k));
 const note=add(form,'textarea','');note.required=true;note.maxLength=500;note.placeholder='Internal management note';note.setAttribute('aria-label','Entry details');
 kind.onchange=()=>{note.placeholder=kind.value==='Note'?'Internal management note':'Qualification name';note.value=''};
 const save=add(form,'button','Save entry'),log=add(right,'div','','log51');
 async function load(){
 const {data,error}=await ctx50.db.from('connect_pilot_entries').select('created_at,kind,detail,author_id').eq('pilot_id',id).order('created_at',{ascending:false});
 if(!ctx50.valid())return;
 if(error){status.textContent='Shared records unavailable. Check management permissions and database setup.';quals.textContent='Unavailable';form.hidden=true;return}
 form.hidden=false;log.replaceChildren();quals.replaceChildren();
 status.textContent='Managers only · Entries are permanent. Withdraw a qualification using its exact name.';
 const seen=new Set();
 for(const e of data){
 const key=e.detail.trim().toLowerCase();
 if(e.kind!=='Note'&&!seen.has(key)){seen.add(key);if(e.kind==='Qualification')add(quals,'p',e.detail)}
 add(log,'small',e.kind+' · '+new Date(e.created_at).toLocaleString('en-GB',{timeZone:'UTC'})+' UTC'+(e.author_id===current.uid?' · You':''));
 add(log,'p',e.detail)
 }
 if(!quals.children.length)quals.textContent='No active qualifications recorded.'
 }
 form.onsubmit=async e=>{
 e.preventDefault();if(save.disabled||!note.value.trim())return;
 if(!await crew53.ask('Save this permanent '+kind.value.toLowerCase()+' for '+code+'?')||!ctx50.valid())return;save.disabled=kind.disabled=note.disabled=true;
 try{
 const {error}=await ctx50.db.from('connect_pilot_entries').insert({pilot_id:id,kind:kind.value,detail:note.value.trim()});
 if(error)throw error;
 note.value='';await load()
 }catch{status.textContent='Save unconfirmed. Refresh the record before retrying.'}
 finally{save.disabled=kind.disabled=note.disabled=false}
 };
 load()
}
async function getPilotPireps(pilotUuid) {

    const {
        data,
        error
    } =
        await supabaseClient
            .from("pireps")
            .select(`
                id,
                flight_number,
                departure,
                arrival,
                aircraft,
                registration,
                block_minutes,
                landing_rate_fpm,
                go_arounds,
                submitted_at,
                flight_score,
                flight_grade,
                requires_review,
                status
            `)
            .eq(
                "pilot_id",
                pilotUuid
            )
            .order(
                "submitted_at",
                {
                    ascending: false
                }
            );


    if (error) {

        console.error(
            "Unable to retrieve pilot PIREPs:",
            error
        );

        throw error;

    }


    return data || [];

}


// ============================================================
// RENDER PILOT
// ============================================================

function renderPilot(pilot) {

    const nickname =
        pilot.nickname?.trim()
            ? pilot.nickname.trim()
            : "Unnamed Pilot";


    pilotName.textContent =
        nickname;

    pilotNumber.textContent =
        pilot.pilot_id;

    pilotRole.textContent =
        pilot.role || "Pilot";

    pilotStatus.textContent =
        pilot.status || "Unknown";


    pilotStatus.className =
        "profile-status";


    if (
        String(
            pilot.status
        ).toLowerCase() === "active"
    ) {

        pilotStatus.classList.add(
            "active"
        );

    }


    const joinedText =
        formatDate(
            pilot.joined_at
        );


    pilotJoined.textContent =
        `Joined ${joinedText}`;

    memberSince.textContent =
        joinedText;


    totalFlights.textContent =
        Number(
            pilot.total_flights
        ) || 0;


    totalFlightTime.textContent =
        formatMinutes(
            pilot.total_minutes
        );


    averageLanding.textContent =
        formatLanding(
            pilot.average_landing_rate_fpm
        );


    bestLanding.textContent =
        formatLanding(
            pilot.best_landing_rate_fpm
        );


    totalLandings.textContent =
        Number(
            pilot.total_landings
        ) || 0;


    totalGoArounds.textContent =
        Number(
            pilot.total_go_arounds
        ) || 0;


    lastFlight.textContent =
        pilot.last_flight_at
            ? formatDate(
                pilot.last_flight_at
            )
            : "No flights yet";


    ctx50.title =
        `${pilot.pilot_id} ${nickname} | British Midland Virtual`;

}


// ============================================================
// RENDER FLIGHT HISTORY
// ============================================================

function renderPireps(rows) {

    if (!rows.length) {

        flightHistory.innerHTML =
            `
            <div class="history-empty">
                No ACARS flights have been submitted by this pilot.
            </div>
            `;

        return;

    }


    flightHistory.innerHTML =
        rows
            .map(
                pirep => {

                    const route =
                        `${pirep.departure} → ${pirep.arrival}`;


                    const aircraft =
                        pirep.registration
                            ? `${pirep.aircraft || "—"} / ${pirep.registration}`
                            : (
                                pirep.aircraft ||
                                "—"
                            );


                    const score =
                        pirep.flight_score !== null &&
                        pirep.flight_score !== undefined
                            ? `${pirep.flight_score}${pirep.flight_grade ? ` / ${pirep.flight_grade}` : ""}`
                            : "—";


                    const review =
                        pirep.requires_review
                            ? `<span class="review-flag">REVIEW</span>`
                            : "";


                    return `
                        <div class="flight-row">

                            <span class="flight-number">

                                <strong>
                                    ${escapeHtml(pirep.flight_number)}
                                </strong>

                                ${review}

                            </span>


                            <span>
                                ${escapeHtml(route)}
                            </span>


                            <span>
                                ${escapeHtml(aircraft)}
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


                            <span>
                                ${escapeHtml(score)}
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

}


// ============================================================
// ERROR DISPLAY
// ============================================================

function showPilotError(message) {

    pilotName.textContent =
        "Pilot record unavailable";

    pilotNumber.textContent =
        "—";

    pilotRole.textContent =
        message;

    pilotStatus.textContent =
        "ERROR";

    pilotStatus.className =
        "profile-status error";


    flightHistory.innerHTML =
        `
        <div class="history-empty">
            ${escapeHtml(message)}
        </div>
        `;

}


// ============================================================
// INITIALISE
// ============================================================

async function initialisePilotProfile() {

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
        // PILOT ID
        // ----------------------------------------------------

        const requestedPilot =
            getRequestedPilotId();


        if (!requestedPilot) {

            showPilotError(
                "No pilot number was supplied."
            );

            revealPage();

            return;

        }


        console.log(
            "Loading pilot profile:",
            requestedPilot
        );


        // ----------------------------------------------------
        // PILOT STATISTICS
        // ----------------------------------------------------

        const pilot =
            await getPilot(
                requestedPilot
            );


        if (!pilot) {

            showPilotError(
                `Pilot ${requestedPilot} could not be found.`
            );

            revealPage();

            return;

        }


        renderPilot(
            pilot
        );


        // ----------------------------------------------------
        // DATABASE UUID
        // ----------------------------------------------------

        const pilotRecord =
            await getPilotDatabaseRecord(
                requestedPilot
            );


        if (!pilotRecord) {

            flightHistory.innerHTML =
                `
                <div class="history-empty">
                    No ACARS database record exists for this pilot.
                </div>
                `;

            revealPage();

            return;

        }


        // ----------------------------------------------------
        // PIREPS
        // ----------------------------------------------------

        const pireps =
            await getPilotPireps(
                pilotRecord.id
            );


        console.log(
            "Pilot PIREPs loaded:",
            pireps.length
        );


        if(ctx50.valid())enrich51(pilotRecord.id,requestedPilot,pireps);
        renderPireps(
            pireps
        );


        revealPage();

    }
    catch (error) {

        console.error(
            "Pilot profile initialisation failed:",
            error
        );


        showPilotError(
            "Unable to load this pilot record."
        );


        revealPage();

    }

}


// ============================================================
// REVEAL PAGE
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

initialisePilotProfile();

}
