// Shared Connect rendering of the public Operations board (v22).
export function mountBoard(host,supabaseClient,flights,manager){
 const root=host.attachShadow({mode:'open'})
 root.innerHTML="<link rel=\"stylesheet\" href=\"/connect/leaflet.css\"><style>:host{display:block;container-type:inline-size;min-width:0;background:#f4f7fb;border-radius:14px;font:14px/1.45 Inter,Arial,sans-serif}*{box-sizing:border-box}button{cursor:pointer;font:inherit}a{color:inherit}.site-refresh .site-header.bmv-header{position:relative}\n.ops{--ink:#001d3e;--muted:#4a6380;--line:#d6e1ec;color:var(--ink);padding:34px 0 52px}\n.ops h1,.ops h2{font-weight:750;color:inherit;line-height:1.1;letter-spacing:-.045em;margin:0}\n.ops h1{font-size:clamp(38px,4.2vw,62px)}\n.ops h2{font-size:clamp(24px,2.3vw,34px)}\n.ops-row,.ops-connection,.dispatch-top,.radar-key{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}\n.ops-brand{font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:750;margin-bottom:7px}\n.ops-brand:before{display:inline-block;content:'';background:#c62136;width:32px;height:4px;transform:skewX(-32deg);margin:0 10px 2px 0}\n.ops a{color:#124f82;font-weight:650;text-underline-offset:4px}.ops a:hover{text-decoration:underline}\n.ops-connection,#recent-operations .ops-row span,#statsNote{color:var(--muted);font-size:14px}\n.ops-connection{gap:22px}#feed{font-variant-numeric:tabular-nums}#feed:before{content:'';display:inline-block;width:8px;height:8px;border-radius:100%;margin-right:10px;background:#cc8529}\n#feed.online:before{background:#11865d;box-shadow:0 0 0 4px #d4efe6}\n#feed.offline:before{background:#c62136}\n.metrics,.dispatch,.board{background:white;border:1px solid var(--line);border-radius:15px;overflow:hidden}\n.metrics{display:grid;grid-template-columns:repeat(5,1fr);padding:18px 0;margin:24px 0 18px}\n.metrics div{padding:0 clamp(14px,2vw,32px);display:grid;gap:4px}\n.metrics div+div{border-left:1px solid var(--line)}\n.metrics span{color:var(--muted);font-size:13px;font-weight:550}\n.metrics strong{font-size:clamp(21px,2vw,31px);letter-spacing:-.03em;line-height:1.2;font-variant-numeric:tabular-nums}\n.metrics div:first-child strong{color:#bc2033}\n.ops-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,28%);gap:18px;--height:clamp(440px,57vh,700px)}\n#radar{position:relative;isolation:isolate;display:flex;flex-direction:column;height:var(--height);border-radius:16px;overflow:hidden;background:#031c36}\n#liveMap{background:#041933;flex:1;min-height:0}\n#liveMap:not(.street) .leaflet-tile-pane{filter:grayscale(1) invert(1) contrast(.9) brightness(1.55);mix-blend-mode:luminosity;opacity:.68}\n#liveMap .leaflet-control-zoom{margin:15px;border:0}\n#liveMap .leaflet-control-zoom a,.radar-tools button{background:#072542ed;color:white;border:1px solid #55708b}\n#liveMap .airport-tag{background:#062341eb;border:1px solid #678aa6;color:white;font-weight:700;letter-spacing:.05em;padding:2px 5px;box-shadow:none}\n#liveMap .airport-tag:before{display:none}\n.bm-aircraft{filter:drop-shadow(0 0 2px #031329) drop-shadow(0 0 1px white)}\n#liveMap .leaflet-popup-content{line-height:1.7;color:var(--ink);font-size:14px}\n.ops button{cursor:pointer;font:inherit;border-radius:9px}\n.ops button:focus-visible,.ops a:focus-visible{outline:3px solid #389bf6;outline-offset:-3px}\n.radar-tools{position:absolute;right:14px;top:14px;z-index:999;display:flex;gap:6px}\n.radar-tools button{font-size:13px;font-weight:650;min-height:40px;padding:7px 12px}\n.radar-tools button:hover{background:#174c77}#expand{font-size:19px;line-height:1}\n.radar-key{justify-content:flex-start;padding:14px 20px;color:#e7f1ff;gap:18px;font-size:12px;font-weight:600}\n.radar-key span:before{content:'';display:inline-block;border-radius:50%;width:8px;height:8px;background:#ff4b60;margin-right:7px}\n.radar-key span:nth-child(2):before{background:#ffb546}.radar-key span:last-child:before{background:#7de2ff}\n#radar.wide,#radar:fullscreen{position:fixed;inset:0;z-index:10000;height:100dvh;width:100%;border-radius:0}\n#mapNote{color:white;padding:20px}\n.dispatch{height:var(--height);display:flex;flex-direction:column}\n.dispatch-top{padding:10px 16px 10px 20px;border-bottom:1px solid var(--line)}\n.dispatch h2{font-size:22px}\n#refresh{width:42px;height:42px;border:1px solid var(--line);background:#f2f6fb;font-size:24px;line-height:1;color:var(--ink)}\n#liveFlights{overflow:auto;flex:1;position:relative;padding:12px}\n.empty{text-align:center;display:grid;align-content:center;justify-items:center;height:100%;gap:12px;color:var(--muted);font-size:15px}\n.empty p{font-size:14px;max-width:27ch;margin:0;line-height:1.65}.empty strong{color:var(--ink);font-size:18px}.empty span{display:grid;place-items:center;background:#eaf1f9;border-radius:50%;width:58px;height:58px;font-size:29px;transform:rotate(-35deg)}\n.flight{border:1px solid var(--line);border-radius:12px;margin-bottom:10px;overflow:hidden}\n.flight button{display:block;width:100%;border:0;background:white;color:var(--ink);padding:14px;text-align:left;overflow-wrap:anywhere}\n.flight button:hover,.flight.picked,.flight.picked button{background:#eff5fc}.flight.picked{border-color:#5981a8}\n.flight button>strong{font-size:21px;display:block;margin-top:8px}\n.flight small{color:#08634e;background:#daf1e9;padding:3px 7px;border-radius:6px;font-size:11px;font-weight:700;text-transform:uppercase}\n.flight button>span:not(:first-child),.flight dt{font-size:13px;color:var(--muted)}\n.telemetry{margin-top:7px}.telemetry b{font-size:20px}\n.flight dl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 14px;padding:12px 0;border-top:1px solid #cfdeee}\n.flight dd{font-size:14px;font-weight:650;overflow-wrap:anywhere}.flight p{padding:0 14px;font-size:13px}\n#recent-operations{padding:38px 0 0;scroll-margin-top:36px}\n.board{margin-top:20px;overflow:auto}\n.board table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap;font-size:14px;font-variant-numeric:tabular-nums}\n.board th{background:var(--ink);color:white;font-size:11px;text-transform:uppercase;letter-spacing:.09em}\n.board td,.board th{padding:14px 15px}\n.board tr+tr{border-top:1px solid #dee7ef}.board tbody tr:nth-child(even){background:#f6f9fc}\n.board small{display:block;color:var(--muted);font-size:12px}.route-cell,.flight-number{font-weight:750;letter-spacing:.02em}\n.route-arrow{color:#bc2033;margin-inline:4px}\n.score-pill{color:#125f51;background:#dcf3eb;border-radius:6px;padding:5px 8px;font-weight:700}\n.ops-links{margin-top:32px;border-top:1px solid var(--line);padding-top:24px;font-size:14px}\n@container(min-width:1001px) and (max-width:1190px){.bmv-nav,.bmv-primary{gap:14px}.bmv-brand img{height:48px}.bmv-primary>li>a,.bmv-dropdown>summary{font-size:11px;letter-spacing:.04em}}\n@container(max-width:960px){.ops-grid{grid-template-columns:1fr}.dispatch{height:auto;max-height:445px}.empty{padding:18px 0}.empty span{display:none}.metrics strong{font-size:20px}.metrics div{padding-inline:12px}}\n@container(max-width:760px){\n.ops{padding-top:22px}.ops-connection{font-size:13px;gap:15px}\n.metrics{grid-template-columns:repeat(3,1fr);gap:12px 0;margin:16px 0;padding:14px 0}\n.metrics div:nth-child(4){grid-column:span 2;border-left:none}.metrics div{padding-inline:11px}.metrics span{font-size:12px}.metrics strong{font-size:18px}\n.ops-grid{--height:410px;gap:12px}.radar-tools{top:10px;right:9px;gap:4px}.radar-tools button{padding:7px 8px;font-size:12px}\n.radar-key{font-size:11px;gap:8px 12px;padding:12px}.radar-key span:before{width:6px;height:6px;margin-right:4px}\n.board table,.board tbody{display:block}.board thead{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}\n.board tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:14px;gap:10px 8px;align-items:start}\n.board td{padding:0;white-space:normal;overflow-wrap:anywhere;font-size:13px}.board td:before{content:attr(data-label);display:block;color:var(--muted);font-weight:500;font-size:11px;margin-bottom:3px}\n.board td:nth-child(2){grid-area:1/1;font-size:16px}.board td:nth-child(3){grid-area:1/2/2/4;text-align:right;font-size:16px}.board td:first-child{grid-area:2/1}\n.board td:nth-child(5){grid-column:span 2}.board td:nth-child(4){grid-area:2/2}.board td:nth-child(6){grid-area:2/3}\n.board td:nth-child(9){grid-area:3/3}.board td:nth-child(8){grid-column:span 2}.board .operations-empty{grid-column:1/-1!important}.score-pill{display:inline-block;padding:2px 6px}\n}\n@container(min-width:960px) and (max-width:1160px){.site-header .bmv-primary,.site-header .bmv-nav{gap:12px!important}.site-header .bmv-primary>li>a,.site-header .bmv-primary summary{font-size:11px!important}.site-header .bmv-primary .bmv-portal,.site-header .bmv-primary .bmv-join{padding-inline:10px!important}}\n@container(max-width:640px){.ops-grid{--height:464px}#radar .radar-tools{position:static;order:-1;padding:7px 10px;justify-content:flex-end}#radar .radar-tools button{flex:auto}}\n.ops{padding:16px}.ops h1{font-size:clamp(26px,4cqw,44px)}.ops p{margin:0}.ops #monitor{margin:10px 0;font-weight:700}.flight dd{overflow-wrap:anywhere}[hidden]{display:none!important}</style><main class=\"ops container\" id=\"live-operations\">\n<div class=\"ops-row ops-head\"><div><div class=\"ops-brand\">British Midland Group</div><h1>Live Operations</h1></div>\n<div class=\"ops-connection\"><span id=\"feed\" role=\"status\">Connecting to ACARS…</span><a href=\"#recent-operations\">Recent arrivals ↓</a></div></div>\n<div class=\"metrics\">\n<div><span>Live flights</span><strong id=\"liveAircraftCount\">—</strong></div>\n<div><span>Active pilots</span><strong id=\"activePilots\">—</strong></div>\n<div><span>Flights logged</span><strong id=\"totalFlights\">—</strong></div>\n<div><span>Flight time</span><strong id=\"totalFlightTime\">—</strong></div>\n<div><span>Landings</span><strong id=\"totalLandings\">—</strong></div>\n</div>\n<div id=\"statsNote\" hidden>Group totals unavailable. Retrying automatically.</div>\n<div class=\"ops-grid\">\n<div id=\"radar\" aria-label=\"Live flight map\">\n<div id=\"liveMap\"></div>\n<div class=\"radar-tools\"><button id=\"detail\" aria-pressed=\"false\">Street map</button><button id=\"fit\">Fit flights</button><button id=\"expand\" aria-label=\"Toggle fullscreen map\" title=\"Full screen\">⛶</button></div>\n<div id=\"mapNote\" hidden></div>\n<div class=\"radar-key\"><span>British Midland</span><span>European Cargo</span><span>UK bases</span></div>\n</div>\n<aside class=\"dispatch\"><div class=\"dispatch-top\"><h2>Active flights</h2><button id=\"refresh\" aria-label=\"Refresh live flights\" title=\"Refresh live flights\">↻</button></div>\n<div id=\"liveFlights\">Checking for aircraft…</div></aside>\n</div>\n<section id=\"recent-operations\"><div class=\"ops-row\"><div><div class=\"ops-brand\">Flight reports</div><h2>Recent arrivals</h2></div><span id=\"arrivalsNote\">Latest 10 reports · UTC</span></div>\n<div class=\"board\"><table aria-label=\"Recent arrivals\"><thead><tr><th>Filed UTC</th><th>Flight</th><th>Route</th><th>Pilot</th><th>Aircraft</th><th>Reg</th><th>Block</th><th>Landing</th><th>Score</th></tr></thead><tbody id=\"recentOperations\"></tbody></table></div></section>\n</main>"
 root.querySelector('a[href="#recent-operations"]').onclick=e=>{e.preventDefault();root.getElementById('recent-operations').scrollIntoView({block:'nearest'})}
 if(manager){const note=document.createElement('p');note.id='monitor';root.querySelector('.metrics').after(note)}
 const abort=new AbortController()
 const visible=()=>!abort.signal.aborted&&!document.hidden&&host.getClientRects().length
 const resize=new ResizeObserver(()=>liveMap?.invalidateSize())
const activePilots = root.getElementById("activePilots");
const totalFlights = root.getElementById("totalFlights");
const totalFlightTime = root.getElementById("totalFlightTime");
const totalLandings = root.getElementById("totalLandings");
const averageLanding = root.getElementById("averageLanding");
const bestLanding = root.getElementById("bestLanding");
const totalGoArounds = root.getElementById("totalGoArounds");
const lastOperation = root.getElementById("lastOperation");
const operationsStatus = root.getElementById("operationsStatus");
const recentOperations = root.getElementById("recentOperations");

const acarsPilotCount = root.getElementById("acarsPilotCount");
const acarsFlightCount = root.getElementById("acarsFlightCount");
const acarsFlightTime = root.getElementById("acarsFlightTime");
const acarsLastSubmission = root.getElementById("acarsLastSubmission");

const liveStatusBar = root.querySelector(".live-status-bar");

const liveMapContainer = root.getElementById("liveMap");
const liveFlightList = root.getElementById("liveFlights");
const selectedFlightPanel = root.getElementById("selectedFlight");
const liveAircraftCount = root.getElementById("liveAircraftCount");

let liveMap = null;
let liveMarkers = new Map();
let liveTracks = new Map();
let liveFlights = [];
let selectedFlightId = null;
let liveRefreshTimer = null;
let firstMapLoad = true;
const flightTrackCache = new Map();
const TRACK_PAGE_SIZE = 500;
let liveRefreshInProgress = false;


// ============================================================
// GENERAL HELPERS
// ============================================================

function formatNumber(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return number.toLocaleString("en-GB");
}

function formatFlightTime(hours, remainingMinutes) {
    const safeHours = Number(hours) || 0;
    const safeMinutes = Number(remainingMinutes) || 0;
    return `${safeHours}h ${String(safeMinutes).padStart(2, "0")}m`;
}

function formatBlockTime(minutes) {
    const totalMinutes = Number(minutes);
    if (!Number.isFinite(totalMinutes)) return "—";

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    if (hours === 0) return `${mins}m`;

    return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

function formatLandingRate(value) {
    const landingRate = Number(value);
    if (!Number.isFinite(landingRate)) return "—";
    return `${landingRate.toLocaleString("en-GB")}`;
}

function getLandingClass(value) {
    const rate = Math.abs(Number(value));
    if (!Number.isFinite(rate)) return "";
    if (rate <= 300) return "landing-good";
    if (rate <= 600) return "landing-medium";
    return "landing-hard";
}

function getScoreClass(score) {
    const value = Number(score);
    if (!Number.isFinite(value)) return "";
    if (value >= 90) return "";
    if (value >= 75) return "score-medium";
    return "score-low";
}

function formatDateTime(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}

function formatShortDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}

function escapeHtml(value) {
    if (value === null || value === undefined) return "";

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// Public display fields supplied by public_live_operations; never query pilots here.
function getPilotDisplay(flight) {
    const displayText = value =>
        typeof value === "string" && value.trim() ? value.trim() : "—";
    return {
        id: displayText(flight.pilot_id),
        name: displayText(flight.pilot_name)
    };
}

function formatAircraftName(value) {
    if (!value) return "—";

    const aircraft = String(value);
    if (/737-?800|B738/i.test(aircraft))return "Boeing 737-800";
    if (/A321F/i.test(aircraft))return "Airbus A321F";

    if (aircraft.toLowerCase().includes("a319"))
        return "Airbus A319";

    if (aircraft.toLowerCase().includes("a320neo"))
        return "Airbus A320neo";

    if (aircraft.toLowerCase().includes("a320"))
        return "Airbus A320";

    if (aircraft.toLowerCase().includes("a321"))
        return "Airbus A321";

    if (aircraft.toLowerCase().includes("a330"))
        return "Airbus A330";

    if (aircraft.toLowerCase().includes("a340"))
        return "Airbus A340";

    if (
        aircraft.toLowerCase().includes("atr") ||
        aircraft.toLowerCase().includes("dh8") ||
        aircraft.toLowerCase().includes("dash")
    )
        return "ATR 72";

    if (
        aircraft.toLowerCase().includes("f100") ||
        aircraft.toLowerCase().includes("fokker 100")
    )
        return "Fokker 100";

    return aircraft;
}


// ============================================================
// EUROPEAN CARGO / AIRCRAFT IDENTIFICATION
// ============================================================

function isEuropeanCargoFlight(flight) {
    if (!flight) return false;

    const flightNumber = String(
        flight.flight_number || ""
    ).toUpperCase();

    return /^(URO|ECV)/.test(flightNumber);
}

function getAircraftIconFile(flight) {
    if (isEuropeanCargoFlight(flight) && !/a321/i.test(flight.aircraft)) {
        return "a340.svg";
    }

    const aircraft = String(
        flight.aircraft || ""
    ).toLowerCase();

    // A319 / A320 / A321
    if (
        aircraft.includes("a319") ||
        aircraft.includes("a320") ||
        aircraft.includes("a321")
    ) {
        return "a320.svg";
    }

    // A350 variants, including A350-900 and A350-1000.
    if (aircraft.includes("a350") || /\ba35[0-9k]\b/.test(aircraft)) {
        return "a350.svg";
    }

    // A330
    if (aircraft.includes("a330")) {
        return "a330.svg";
    }

    // ATR72 / turboprop
    if (
        aircraft.includes("atr") ||
        aircraft.includes("dh8") ||
        aircraft.includes("dash") ||
        aircraft.includes("turboprop")
    ) {
        return "dh8a.svg";
    }

    // Fokker 100
    if (
        aircraft.includes("f100") ||
        aircraft.includes("fokker 100")
    ) {
        return "f100.svg";
    }

    // Safe default
    return "a320.svg";
}

function getFlightColour(flight) {
    return isEuropeanCargoFlight(flight)
        ? "#ffb546"
        : "#ff4b60";
}


// ============================================================
// CONNECTION STATUS
// ============================================================

function createAircraftIcon(flight) {

    const heading =
        Number(flight.heading) || 0;

    const iconFile =
        getAircraftIconFile(flight);

    const iconColour =
        getFlightColour(flight);

    const filter = isEuropeanCargoFlight(flight)?"brightness(0) saturate(100%) invert(81%) sepia(77%) saturate(1195%) hue-rotate(321deg)":"brightness(0) saturate(100%) invert(44%) sepia(89%) saturate(2705%) hue-rotate(324deg)";
    return L.divIcon({

        className: "bm-aircraft",

        html: `
            <div style="
                width:32px;
                height:32px;
                display:flex;
                align-items:center;
                justify-content:center;
                transform:rotate(${heading}deg);
                transform-origin:center center;
            ">

                <img
                    src="/assets/images/aircraft/${iconFile}${iconFile === 'a350.svg' ? '?v=20-a350-cache-fix' : ''}"
                    width="32"
                    height="32"
                    alt=""
                    draggable="false"
                    style="
                        display:block;
                        width:32px;
                        height:32px;
                        object-fit:contain;
                        filter:${filter};
                        -webkit-filter:${filter};
                    "
                />

            </div>
        `,

        iconSize: [32, 32],

        iconAnchor: [16, 16],

        popupAnchor: [0, -16]
    });
}

// ============================================================
// FLIGHT TRACKS
//
// Tracks are supplementary.
// They are created for active flights but are only added
// to the map when that aircraft is selected.
//
// British Midland = red
// European Cargo (URO) = grey
// ============================================================

// Keep the original timestamp string: Date would discard Postgres microseconds.
async function fetchCachedFlightTrack(flightId, state) {
    if (state.pending) return state.pending;

    state.pending = (async () => {
        const received = [];
        let offset = 0;
        // Freeze the lower bound for this entire pagination pass. Include the
        // boundary timestamp so equal-time points cannot be lost; dedupe below.
        const since = state.latestRecordedAt;
        while (flightTrackCache.get(flightId) === state) {
            let query = supabaseClient
                .from("flight_track_points")
                .select("active_flight_id, latitude, longitude, recorded_at")
                .eq("active_flight_id", flightId)
                .order("recorded_at", { ascending: true })
                .order("latitude", { ascending: true })
                .order("longitude", { ascending: true });

            if (since) query = query.gte("recorded_at", since);

            const { data, error } = await query.range(
                offset, offset + TRACK_PAGE_SIZE - 1
            );
            if (error) throw error;
            if (flightTrackCache.get(flightId) !== state) return;
            const batch = data || [];
            if (batch.length === 0) break;
            received.push(...batch);
            // A server cap may be smaller than our page size. Continue until
            // an empty page, advancing by the actual number of returned rows.
            offset += batch.length;
        }

        if (flightTrackCache.get(flightId) !== state) return;
        // Commit only after every page succeeds; a failed pass can be retried
        // without advancing the cursor past missing history.
        for (const point of received) {
            if (!point.recorded_at) continue;
            state.latestRecordedAt = point.recorded_at;
            if (point.latitude == null || point.longitude == null) continue;
            const latitude = Number(point.latitude);
            const longitude = Number(point.longitude);
            if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
            const key = JSON.stringify([point.recorded_at, latitude, longitude]);
            if (state.keys.has(key)) continue;
            state.keys.add(key);
            state.points.push([latitude, longitude]);
        }
    })();

    try {
        await state.pending;
    }
    finally {
        state.pending = null;
    }
}

async function loadFlightTracks() {
    if (!liveMap) return;

    const activeFlightIds =
        liveFlights
            .map(flight => flight.flight_id)
            .filter(Boolean);

    const visibleTrackIds =
        new Set(activeFlightIds);

    flightTrackCache.forEach((state, flightId) => {
        if (!visibleTrackIds.has(flightId)) flightTrackCache.delete(flightId);
    });
    liveTracks.forEach((track, flightId) => {
        if (!visibleTrackIds.has(flightId)) {
            if (liveMap.hasLayer(track)) liveMap.removeLayer(track);
            liveTracks.delete(flightId);
        }
    });

    if (activeFlightIds.length === 0) {
        liveTracks.forEach(track => {
            if (liveMap.hasLayer(track)) {
                liveMap.removeLayer(track);
            }
        });

        liveTracks.clear();
        return;
    }

    for (const flightId of visibleTrackIds) {
        if (!liveFlights.some(flight => flight.flight_id === flightId)) continue;
        let state = flightTrackCache.get(flightId);
        if (!state) {
            state = { points: [], keys: new Set(), latestRecordedAt: null, pending: null };
            flightTrackCache.set(flightId, state);
        }
        try {
            await fetchCachedFlightTrack(flightId, state);
        }
        catch (error) {
            console.error("Track history failed for flight:", flightId, error);
        }
    }
    activeFlightIds.forEach(flightId => {
        if (!liveFlights.some(flight => flight.flight_id === flightId)) return;
        const points =
            flightTrackCache.get(flightId)?.points || [];

        const flight =
            liveFlights.find(
                item =>
                    item.flight_id === flightId
            );

        const isSelected =
            flightId === selectedFlightId;

        const trackColour =
            getFlightColour(flight);

        const trackOptions = {
            color: trackColour,
            weight: isSelected ? 4 : 2,
            opacity: isSelected ? 0.95 : 0.55,
            lineCap: "round",
            lineJoin: "round",
            interactive: false
        };

        let track =
            liveTracks.get(flightId);

        if (points.length < 2) {
            if (track) {
                if (liveMap.hasLayer(track)) {
                    liveMap.removeLayer(track);
                }

                liveTracks.delete(
                    flightId
                );
            }

            return;
        }

        if (!track) {
            track =
                L.polyline(
                    points,
                    trackOptions
                );

            liveTracks.set(
                flightId,
                track
            );

            // Do NOT add the track here.
            // It only appears when selected.
        }
        else {
            track.setLatLngs(points);
            track.setStyle(trackOptions);
        }

        // Make absolutely sure an unselected track
        // remains hidden.
        if (
            !isSelected &&
            liveMap.hasLayer(track)
        ) {
            liveMap.removeLayer(track);
        }

        // Selected track should be visible.
        if (
            isSelected &&
            !liveMap.hasLayer(track)
        ) {
            track.addTo(liveMap);
        }
    });

    liveTracks.forEach(
        (track, flightId) => {
            if (
                !liveFlights.some(flight => flight.flight_id === flightId)
            ) {
                if (
                    liveMap.hasLayer(track)
                ) {
                    liveMap.removeLayer(track);
                }

                liveTracks.delete(
                    flightId
                );
            }
        }
    );
}


// ============================================================
// TRACK SELECTION / HIGHLIGHT
// ============================================================

function highlightTrackForSelection() {
    if (!liveMap) return;

    liveTracks.forEach(
        (track, flightId) => {
            const isSelected =
                selectedFlightId &&
                flightId === selectedFlightId;

            const flight =
                liveFlights.find(
                    item =>
                        item.flight_id ===
                        flightId
                );

            const trackColour =
                getFlightColour(flight);

            if (isSelected) {
                if (
                    !liveMap.hasLayer(track)
                ) {
                    track.addTo(liveMap);
                }

                track.setStyle({
                    color: trackColour,
                    weight: 4,
                    opacity: 0.95,
                    lineCap: "round",
                    lineJoin: "round"
                });
            }
            else {
                if (
                    liveMap.hasLayer(track)
                ) {
                    liveMap.removeLayer(track);
                }
            }
        }
    );
}


// ============================================================
// AIRCRAFT MARKERS
// ============================================================

async function loadOperationsStatistics() {
    const {
        data,
        error
    } = await supabaseClient
        .from("public_operations_statistics")
        .select("*")
        .maybeSingle();

    if (error) {
        throw new Error(
            `Statistics request failed: ${error.message}`
        );
    }

    if (!data) {
        throw new Error(
            "No public operations statistics were returned."
        );
    }

    if (activePilots) {
        activePilots.textContent =
            formatNumber(
                data.active_pilots
            );
    }

    if (totalFlights) {
        totalFlights.textContent =
            formatNumber(
                data.total_flights
            );
    }

    const flightTime =
        formatFlightTime(
            data.total_hours,
            data.remaining_minutes
        );

    if (totalFlightTime) {
        totalFlightTime.textContent =
            flightTime;
    }

    if (totalLandings) {
        totalLandings.textContent =
            formatNumber(
                data.total_landings
            );
    }

    if (averageLanding) {
        averageLanding.textContent =
            formatLandingRate(
                data.average_landing_rate_fpm
            );
    }

    if (bestLanding) {
        bestLanding.textContent =
            formatLandingRate(
                data.best_landing_rate_fpm
            );
    }

    if (totalGoArounds) {
        totalGoArounds.textContent =
            formatNumber(
                data.total_go_arounds
            );
    }

    if (lastOperation) {
        lastOperation.textContent =
            formatDateTime(
                data.last_operation_at
            );
    }

    if (acarsPilotCount) {
        acarsPilotCount.textContent =
            formatNumber(
                data.active_pilots
            );
    }

    if (acarsFlightCount) {
        acarsFlightCount.textContent =
            formatNumber(
                data.total_flights
            );
    }

    if (acarsFlightTime) {
        acarsFlightTime.textContent =
            flightTime;
    }

    if (acarsLastSubmission) {
        acarsLastSubmission.textContent =
            formatShortDate(
                data.last_operation_at
            );
    }

    return data;
}


// ============================================================
// RECENT OPERATIONS
// ============================================================

function createOperationRow(operation) {
    const landingClass =
        getLandingClass(
            operation.landing_rate_fpm
        );

    const scoreClass =
        getScoreClass(
            operation.flight_score
        );

    const score =
        operation.flight_score !== null &&
        operation.flight_score !== undefined
            ? operation.flight_score
            : "—";

    const grade =
        operation.flight_grade
            ? ` ${escapeHtml(
                operation.flight_grade
            )}`
            : "";

    const filed=new Date(operation.submitted_at);
    const stamp=Number.isFinite(filed.getTime())?filed.toISOString():"";
    return `
        <tr><td data-label="Filed UTC">${stamp.slice(11,16)}<small>${stamp.slice(0,10)}</small></td>

            <td data-label="Flight" class="flight-number">
                ${escapeHtml(
                    operation.flight_number ||
                    "—"
                )}
            </td>

            <td data-label="Route" class="route-cell">
                ${escapeHtml(
                    operation.departure ||
                    "—"
                )}

                <span class="route-arrow">
                    →
                </span>

                ${escapeHtml(
                    operation.arrival ||
                    "—"
                )}
            </td>

            <td data-label="Pilot">
                <div class="pilot-cell">

                    <strong>
                        ${escapeHtml(
                            operation.pilot_name ||
                            operation.pilot_id ||
                            "—"
                        )}
                    </strong>

                    <small>
                        ${escapeHtml(
                            operation.pilot_id ||
                            ""
                        )}
                    </small>

                </div>
            </td>

            <td data-label="Aircraft"
                class="aircraft-cell"
                title="${escapeHtml(
                    operation.aircraft ||
                    ""
                )}"
            >
                ${escapeHtml(
                    formatAircraftName(
                        operation.aircraft
                    )
                )}
            </td>

            <td data-label="Registration" class="registration-cell">
                ${escapeHtml(
                    operation.registration ||
                    "—"
                )}
            </td>

            <td data-label="Block">
                ${escapeHtml(
                    formatBlockTime(
                        operation.block_minutes
                    )
                )}
            </td>

            <td data-label="Landing" class="${landingClass}">
                ${
                    operation.landing_rate_fpm !== null &&
                    operation.landing_rate_fpm !== undefined
                        ? `${escapeHtml(
                            formatLandingRate(
                                operation.landing_rate_fpm
                            )
                        )} fpm`
                        : "—"
                }
            </td>

            <td data-label="Score">
                <span
                    class="score-pill ${scoreClass}"
                >
                    ${escapeHtml(score)}${grade}
                </span>
            </td>

        </tr>
    `;
}

async function loadRecentOperations() {
    const {
        data,
        error
    } = await supabaseClient
        .from("public_recent_operations")
        .select(`
            pirep_id,
            pilot_id,
            pilot_name,
            flight_number,
            departure,
            arrival,
            aircraft,
            registration,
            block_minutes,
            airborne_minutes,
            landing_rate_fpm,
            flight_score,
            flight_grade,
            submitted_at
        `)
        .order(
            "submitted_at",
            {
                ascending: false
            }
        )
        .limit(10);

    if (error) {
        throw new Error(
            `Recent operations request failed: ${error.message}`
        );
    }

    if (!recentOperations) {
        return data;
    }

    if (
        !data ||
        data.length === 0
    ) {
        recentOperations.innerHTML = `
            <tr>
                <td
                    colspan="9"
                    class="operations-empty"
                >
                    NO COMPLETED ACARS OPERATIONS RECORDED
                </td>
            </tr>
        `;

        return [];
    }

    recentOperations.innerHTML =
        data
            .map(createOperationRow)
            .join("");

    return data;
}


// ============================================================
// ERROR HANDLING
// ============================================================


const $=id=>root.getElementById(id);
const bases=[['BHX',52.454,-1.748],['EMA',52.831,-1.328],['LHR',51.47,-.454],['MAN',53.354,-2.275]];
const utc=date=>date.toISOString().slice(11,19)+' UTC';
const locationOf=f=>f.latitude!=null&&f.longitude!=null&&Math.abs(f.latitude)<=90&&Math.abs(f.longitude)<=180?[Number(f.latitude),Number(f.longitude)]:null;
const safe=v=>escapeHtml(v??'—');
function fitFlights(){
 if(!liveMap)return;
 const points=liveFlights.map(locationOf).filter(Boolean);
 if(!points.length)liveMap.setView([52.7,-1.6],6);
 else liveMap.fitBounds(points,{padding:[48,65],maxZoom:8});
}
function initMap(){
 if(!window.L){$('mapNote').hidden=false;$('mapNote').textContent='Map unavailable. See active flights below.';return}
 liveMap=L.map(liveMapContainer,{zoomAnimation:false,fadeAnimation:false,minZoom:2,maxZoom:18,scrollWheelZoom:false,zoomSnap:.5});
 liveMap.attributionControl.setPrefix(false);
 fitFlights();
 const background=liveMap.createPane('coast');background.style.zIndex=190;
 background.style.pointerEvents='none';
 fetch('/assets/data/network-land.geojson').then(r=>r.json()).then(data=>!abort.signal.aborted&&L.geoJSON(data,{pane:'coast',interactive:false,style:{color:'#49759a',weight:1,fillOpacity:1,fillColor:'#21476a'}}).addTo(liveMap)).catch(()=>{});
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(liveMap);
 for(const [code,x,y] of bases){
 const dot=L.circleMarker([x,y],{radius:4,color:'#062441',weight:2,fillColor:'#7de2ff',fillOpacity:1,interactive:false}).addTo(liveMap);
 dot.bindTooltip(code,{permanent:true,className:'airport-tag',direction:code==='BHX'?'left':'right',offset:[0,0]});
 liveMap.on('zoomend',()=>{if(liveMap.getZoom()<5)dot.closeTooltip();else dot.openTooltip()});
 }
 $('detail').onclick=()=>{
 const street=$('liveMap').classList.toggle('street');
 $('detail').textContent=street?'Navy map':'Street map';
 $('detail').setAttribute('aria-pressed',street);
 };
 $('fit').onclick=fitFlights;
 const box=$('radar');
 $('expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(box.classList.contains('wide'))box.classList.remove('wide');
 else try{await box.requestFullscreen()}catch{box.classList.add('wide')}
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.remove('wide')},{signal:abort.signal});
 resize.observe(box);
}
function selectFlight(f,fromMap){
 selectedFlightId=selectedFlightId===f.flight_id&&!fromMap?null:f.flight_id;
 renderCards();highlightTrackForSelection();
 const m=liveMarkers.get(f.flight_id);
 if(!selectedFlightId){liveMap?.closePopup();return}
 if(m&&!fromMap){liveMap.setView(m.getLatLng(),Math.max(liveMap.getZoom(),7));m.openPopup()}
 if(fromMap){
 const item=liveFlightList.querySelector('.picked');
 if(item)liveFlightList.scrollTop=item.offsetTop-liveFlightList.offsetTop;
 }
}
function updateMarkers(){
 if(!liveMap)return;
 const seen=new Set();
 for(const f of liveFlights){
 const point=locationOf(f);if(!point)continue;
 const id=f.flight_id;seen.add(id);
 let m=liveMarkers.get(id);
 if(!m){
 m=L.marker(point,{icon:createAircraftIcon(f),title:String(f.flight_number||'Flight')}).addTo(liveMap);
 m.on('click',()=>{const current=liveFlights.find(x=>x.flight_id===id);if(current)selectFlight(current,true)});
 liveMarkers.set(id,m);
 }
 m.setLatLng(point);
 if(m.bearing!==f.heading){m.setIcon(createAircraftIcon(f));m.bearing=f.heading}
 const pilot=getPilotDisplay(f);
 const body='<strong>'+safe(f.flight_number)+' · '+safe(f.flight_phase)+'</strong><br>'+safe(f.departure)+' → '+safe(f.arrival)+'<br>'+safe(formatAircraftName(f.aircraft))+'<br>'+safe(pilot.name)+' · '+safe(pilot.id)+'<br>'+quantity(f.altitude,'ft')+' · '+quantity(f.ground_speed,'kt');
 if(m.getPopup())m.setPopupContent(body);else m.bindPopup(body);
 }
 for(const [id,m] of liveMarkers)if(!seen.has(id)){m.remove();liveMarkers.delete(id)}
 if(firstMapLoad&&seen.size){fitFlights();firstMapLoad=false}
 if(!seen.size)firstMapLoad=true;
}
function quantity(v,unit){return v==null?'—':formatNumber(Math.round(Number(v)))+' '+unit}
function renderCards(){
 if(!liveFlights.length){
 liveFlightList.innerHTML='<div class="empty"><span aria-hidden="true">✈</span><strong>No active flights</strong><p>Aircraft will appear here when pilots start tracking in ACARS.</p><a href="/network/">Find a route →</a></div>';return;
 }
 const panel=liveFlightList,focus=panel.contains(root.activeElement)?root.activeElement.dataset.key:null,scroll=panel.scrollTop;
 panel.innerHTML=liveFlights.map(f=>{
 const picked=f.flight_id===selectedFlightId,p=getPilotDisplay(f);
 const detail=[['Pilot',p.name],['Pilot ID',p.id],['Heading',quantity(f.heading,'°')],['Vertical speed',quantity(f.vertical_speed,'fpm')]];
 if(manager)detail.push(['Status',f.status],['Heartbeat',manager.formatHeartbeat(f.last_heartbeat||f.updated_at)],['Started',manager.formatDateTime(f.started_at)],['Last update',manager.formatDateTime(f.updated_at)],['Latitude',f.latitude],['Longitude',f.longitude]);
 return '<article class="flight '+(picked?'picked':'')+'"><button data-key="'+safe(f.flight_id)+'" aria-expanded="'+picked+'"><span class="ops-row"><b>'+safe(f.flight_number)+'</b><small>'+(manager&&manager.isStale(f)?'<strong style="color:#bf1533">Stale · </strong>':'')+safe(f.flight_phase||'Tracking')+'</small></span><strong>'+safe(f.departure)+' → '+safe(f.arrival)+'</strong><span>'+safe(formatAircraftName(f.aircraft))+'</span><span class="ops-row telemetry">'+quantity(f.altitude,'ft')+' · '+quantity(f.ground_speed,'kt')+'<b>'+(picked?'−':'+')+'</b></span></button>'+(picked?'<dl>'+detail.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+safe(v)+'</dd></div>').join('')+'</dl>'+(!locationOf(f)?'<p>Waiting for position</p>':''):'')+'</article>'
 }).join('');
 panel.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>selectFlight(liveFlights[i],false);if(focus===b.dataset.key)b.focus({preventScroll:true})});
 panel.scrollTop=scroll;
}
let lastUpdate,tracksPending=false;
async function refresh(){
 if(liveRefreshInProgress||!visible())return;
 liveRefreshInProgress=true;$('refresh').disabled=true;
 try{
 const {data,error}=await flights(); if(!visible())return;
 if(error)throw error;
 liveFlights=data||[];
 if(!liveFlights.some(f=>f.flight_id===selectedFlightId))selectedFlightId=null;
 liveAircraftCount.textContent=liveFlights.length;
 lastUpdate=utc(new Date());$('feed').textContent='Live · '+lastUpdate;$('feed').className='online';
 if(manager){
 const air=liveFlights.filter(manager.isAirborne).length
 const stale=liveFlights.filter(manager.isStale).length
 $('monitor').textContent=air+' airborne · '+(liveFlights.length-air)+' on ground · '+stale+' stale connections (60s+)'
 }
 renderCards();updateMarkers();
 if(!tracksPending){
 tracksPending=true;
 loadFlightTracks().then(highlightTrackForSelection).catch(console.warn).finally(()=>tracksPending=false);
 }
 }catch(e){
 console.error(e);$('feed').className='offline';$('feed').textContent=lastUpdate?'Last update · '+lastUpdate:'Live feed unavailable';
 if(!lastUpdate)liveFlightList.textContent='Unable to load aircraft. Retrying automatically.';
 }finally{liveRefreshInProgress=false;$('refresh').disabled=false}
}
async function reports(){
 if(!visible())return;
 await Promise.allSettled([
 loadOperationsStatistics().then(()=>{$('statsNote').hidden=true}).catch(()=>{$('statsNote').hidden=false}),
 loadRecentOperations().then(data=>{$('arrivalsNote').textContent='Last '+data.length+' reports · UTC'}).catch(()=>{$('arrivalsNote').textContent='Reports unavailable · retrying'})
 ]);
}
$('refresh').onclick=refresh;
try{initMap()}catch(e){console.error(e)}

 const wake=()=>{if(visible()){refresh();reports()}}
 document.addEventListener('visibilitychange',wake,{signal:abort.signal})
 const tick=setInterval(refresh,5000),summary=setInterval(reports,60000)
 wake()
 return {refresh,destroy(){abort.abort();clearInterval(tick);clearInterval(summary);resize.disconnect();liveMap?.remove();root.replaceChildren()}}
}
