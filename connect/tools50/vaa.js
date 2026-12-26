export async function mount(ctx50){
let VAA;
ctx50.local.innerHTML="<div id=\"authGate\" class=\"auth-gate\">\n<div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">BM</div>\n<span>OPERATIONS CONTROL</span>\n<small id=\"authMessage\">AUTHENTICATING MANAGEMENT SESSION</small><p><a href=\"/connect/manage/\">Return to sign in</a></p>\n</div>\n</div>\n<div id=\"dashboardApp\" class=\"app hidden\">\n<main class=\"main\">\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<section class=\"vaa-intro\"><span>VATSIM ASSOCIATE · ACTIVITY MONITOR</span><h2>Every flight. Clear evidence.</h2><p>Monitor BMA and BMR activity against 50 flights and 10 distinct VATSIM pilots per rolling 60 days. Counts use retained, server-verified BMAcars PIREPs. Meeting these activity targets is not a determination of accreditation compliance.</p><a href=\"https://vatsim.net/docs/policy/virtual-airline-associate/\" target=\"_blank\" rel=\"noopener noreferrer\">VATSIM Associate policy v1.2 · §8.8 ↗</a></section>\n<div class=\"vaa-controls\"><label>Reporting window<select id=\"window\"><option value=\"0\">Current rolling 60 days</option><option value=\"1\">Previous 60 days</option><option value=\"2\">120–180 days ago</option><option value=\"3\">180–240 days ago</option><option value=\"4\">240–300 days ago</option><option value=\"5\">300–360 days ago</option></select></label><button id=\"refresh\">Refresh evidence</button><button id=\"export\" disabled=\"\">Download qualifying CSV</button></div>\n<p id=\"loadStatus\" role=\"status\" aria-live=\"polite\">Loading…</p><p id=\"windowLabel\">All dates and windows use UTC.</p>\n<div class=\"vaa-cards\"><article class=\"vaa-card\"><span>QUALIFYING FLIGHTS</span><strong id=\"flightCount\">—</strong><progress id=\"flightProgress\" max=\"50\" value=\"0\" aria-label=\"Flight target\"></progress><small>Target: 50 flights</small></article><article class=\"vaa-card\"><span>DISTINCT VATSIM PILOTS</span><strong id=\"pilotCount\">—</strong><progress id=\"pilotProgress\" max=\"10\" value=\"0\" aria-label=\"Pilot target\"></progress><small>Target: 10 unique CIDs</small></article><article class=\"vaa-card\"><span>BMA ACTIVITY</span><strong id=\"bmaCount\">—</strong><small>Qualifying BMA callsigns</small></article><article class=\"vaa-card\"><span>BMR ACTIVITY</span><strong id=\"bmrCount\">—</strong><small>Qualifying BMR callsigns</small></article></div>\n<p id=\"targetStatus\">Awaiting evidence</p><p id=\"coverage\"></p>\n<section class=\"vaa-panel\"><h2>Pilot contributions</h2><p>Qualifying online activity grouped by unique VATSIM CID. A pilot using both callsigns counts once.</p><div class=\"vaa-table\" id=\"contributions\"></div></section>\n<section class=\"vaa-panel\"><h2>Successive 60-day periods</h2><p>Six adjacent windows anchored to the last refresh. Empty older windows may reflect missing retained evidence, not inactivity. These are reconstructed totals, not immutable audit snapshots.</p><div class=\"vaa-table\" id=\"trends\"></div></section>\n<section class=\"vaa-panel\"><h2>Flight evidence</h2><div class=\"vaa-controls\"><label>Show<select id=\"evidenceFilter\"><option value=\"all\">All reports in window</option><option value=\"qualifying\">Qualifying only</option><option value=\"excluded\">Excluded / needs evidence</option><option value=\"missing\">Missing completion date (all retained)</option></select></label><label>Find pilot or flight<input id=\"search\" type=\"search\" placeholder=\"Pilot ID, nickname, CID or callsign\"></label></div><p id=\"evidenceCount\"></p><div class=\"vaa-table\" id=\"evidence\"></div></section>\n<section class=\"vaa-panel\"><h2>How qualification is calculated</h2><p>These are automatic qualification rules. Management can approve or reject any flagged flight after reviewing evidence, including timestamp, identity, duplicate and eligibility discrepancies. An approval overrides the automatic exclusions for dashboard credit; it does not certify VATSIM acceptance or alter the original flight times. Original facts, evidence, notes and the reviewer are retained in the audit history and export.</p><ul><li>A retained member pilot record, a numeric CID, VATSIM provider, a server-verified session and positive observed online duration are required. A typed CID or VATSIM label alone is not evidence.</li><li>The observed network callsign must match the planned callsign and begin BMA or BMR. Both prefixes must be included in your registered VATSIM callsign list.</li><li>Departure and arrival must be four-letter ICAO codes. Off-blocks, takeoff, landing and stand timestamps must be valid and chronological. Completion means the stand timestamp, not the PIREP submission date.</li><li>Submitted, Completed, Approved or Accepted reports are eligible only with completed flight timestamps and no outstanding management review. Other statuses are excluded.</li><li>Repeated PIREP IDs, verification sessions and matching pilot/start/callsign combinations cannot increase the count. CID syntax checks do not independently validate ownership; identity evidence comes from the server verifier.</li><li>Observed seconds demonstrate sampled network participation, not full-flight coverage. Last verification status is exported even when the pilot disconnected after earlier valid observations. Historical reports without evidence are not retroactively verified.</li></ul><p>CSV files contain pilot identifiers and flight evidence. Keep them within authorised management or share deliberately with VATSIM for the application/audit. Exporting does not submit anything automatically.</p></section>\n<section class=\"vaa-panel\" aria-labelledby=\"reviewHeading\">\n<h2 id=\"reviewHeading\">Discrepancies and management verification</h2>\n<p id=\"reviewCount\">Loading review records…</p>\n<label><input type=\"checkbox\" id=\"includeInactive\"> Show inactive reviews</label><div class=\"vaa-table\" id=\"reviewSummary\"></div>\n<label>Flight to review <select id=\"reviewFlight\"><option value=\"\">Choose a flight</option></select></label>\n<form id=\"reviewForm\" hidden=\"\">\n<p id=\"reviewPilot\"></p><p id=\"reviewIssues\"></p><p id=\"reviewHistory\"></p>\n<fieldset id=\"reviewInputs\"><legend>Management review</legend>\n<div class=\"vaa-controls\"><label>Confirmed VATSIM CID<input id=\"reviewCid\" inputmode=\"numeric\" maxlength=\"9\"></label><label>Observed callsign<input id=\"reviewCall\" maxlength=\"10\"></label></div>\n<label>Evidence link or record reference<input id=\"reviewSource\" maxlength=\"1000\"></label>\n<label>Evidenced completion date and time (UTC)<input id=\"reviewCompleted\" type=\"datetime-local\" step=\"1\"></label><label>StatSim block minutes (optional, if evidenced)<input id=\"reviewBlockMinutes\" type=\"number\" min=\"1\" step=\"1\"></label><label>Management notes (explain the evidence and how each discrepancy was resolved)<textarea id=\"reviewNote\" required=\"\" maxlength=\"2000\" rows=\"3\"></textarea></label>\n<div class=\"vaa-controls\"><button type=\"submit\" value=\"note\">Save note</button><button type=\"submit\" id=\"reviewVerify\" value=\"verified\">Approve VAA credit</button><button type=\"submit\" id=\"reviewReject\" value=\"rejected\">Reject VAA credit</button><button type=\"submit\" id=\"reviewInactive\" value=\"inactive\">Mark inactive</button></div>\n<small>Verification saves the confirmed CID, callsign and VATSIM provider on this report. Your name, evidence and notes are recorded. ACARS observations and original flight timestamps are preserved. Approval overrides all automatic dashboard discrepancies. Confirm the completion time against the evidence; this date places the flight in the correct 60-day window.</small>\n</fieldset></form><p id=\"reviewStatus\" role=\"status\"></p></section>\n</main>\n</div>";

/* Shared, deterministic VAA audit rules.
   Supports automatic and historical manual verification.
   No network or browser dependencies.
*/
(function (root) {
    "use strict";

    const DAY = 86400000;
    const RULES_VERSION = "4";

    const clean = value => String(value ?? "").trim();
    const upper = value => clean(value).toUpperCase();
    const time = value => value ? Date.parse(value) : NaN;

    const cid = value =>
        /^[1-9]\d{5,8}$/.test(clean(value))
            ? clean(value)
            : "";

    const callsign = value =>
        /^(BMA|BMR)[A-Z0-9]{1,7}$/.test(upper(value));

    function verificationMethod(row) {
        const status = clean(
            row.vatsim_verification_status
        ).toLowerCase();

        if (
            row.vatsim_verified === true &&
            status === "manually_verified"
        ) {
            return "historical_manual";
        }

        if (
            row.vatsim_verified === true &&
            Boolean(row.vatsim_session_id) &&
            Number(row.vatsim_participation_seconds) > 0
        ) {
            return "automatic";
        }

        return "unverified";
    }

    function assess(rows, pilots, now, reviews = []) {
        // Decisions come from the manager-only audit table, never pilot-editable report JSON.
        const decisions = new Map();
        for (const review of reviews) {
            if (!["verified", "rejected"].includes(review.decision)) continue;
            const previous = decisions.get(review.pirep_id);
            if (!previous || BigInt(review.id) > BigInt(previous.id)) decisions.set(review.pirep_id, review);
        }
        const seenIds = new Set();
        const sessions = new Set();
        const flights = new Set();

        return [...rows]
            .sort((a, b) =>
                (time(a.created_at) || 0) -
                (time(b.created_at) || 0) ||
                clean(a.id).localeCompare(clean(b.id))
            )
            .map(row => {
                const reasons = [];
                // Club operations never qualify as scheduled airline activity,
                // even when a pilot used a BMA/BMR network callsign.
                if (upper(row.flight_purpose) === "MAC" ||
                    /^MAC(?:$|[ |])/.test(upper(row.flight_number)) ||
                    ["G-WARB", "G-JIMH", "G-SHED", "G-BLZH", "G-NWFG", "G-RGAH"].includes(upper(row.registration))) {
                    reasons.push("Midland Aero Club operation excluded from airline VAA activity");
                }
                const pilot = pilots.get(row.pilot_id);

                const completed = time(row.stand);
                const takeoff = time(row.takeoff);
                const landing = time(row.landing);
                const start = time(row.off_blocks);

                const actual = upper(
                    row.vatsim_network_callsign
                );

                const planned = upper(
                    row.atc_callsign || row.flight_number
                );

                const method = verificationMethod(row);
                const manual =
                    method === "historical_manual";

                if (!pilot) {
                    reasons.push("Pilot record unavailable");
                }

                if (!cid(row.vatsim_id)) {
                    reasons.push("Missing or malformed CID");
                }

                if (upper(row.atc_provider) !== "VATSIM") {
                    reasons.push("Not recorded as VATSIM");
                }

                // Historical manual verification is an
                // alternative to server-observed duration.
                // It does not fabricate a VATSIM session.
                if (row.vatsim_verification_status === "management_rejected") {
                    reasons.push("VAA credit rejected by management");
                } else if (method === "unverified") {
                    reasons.push(
                        "No server-verified online duration"
                    );
                }

                if (!callsign(actual)) {
                    reasons.push(
                        "Network callsign is not BMA/BMR"
                    );
                }

                if (actual !== planned) {
                    reasons.push(
                        "Network/planned callsign mismatch"
                    );
                }

                if (
                    !/^[A-Z]{4}$/.test(upper(row.departure)) ||
                    !/^[A-Z]{4}$/.test(upper(row.arrival))
                ) {
                    reasons.push("Missing ICAO route");
                }

                if (
                    ![
                        "SUBMITTED",
                        "COMPLETED",
                        "APPROVED",
                        "ACCEPTED"
                    ].includes(upper(row.status))
                ) {
                    reasons.push(
                        "Flight status not eligible"
                    );
                }

                if (row.requires_review) {
                    reasons.push(
                        "Management review outstanding"
                    );
                }

                if (
                    ![
                        start,
                        takeoff,
                        landing,
                        completed
                    ].every(Number.isFinite) ||
                    !(
                        start <= takeoff &&
                        takeoff < landing &&
                        landing <= completed &&
                        completed <= now
                    )
                ) {
                    reasons.push(
                        "Invalid or incomplete flight timestamps"
                    );
                }

                const flightKey =
                    `${row.pilot_id}|${start}|${planned}`;

                if (seenIds.has(row.id)) {
                    reasons.push("Duplicate PIREP");
                }

                seenIds.add(row.id);

                // Automatic flights require unique sessions.
                // Manual flights have no historical session.
                // Both methods require unique flight records.
                if (!reasons.length) {
                    const duplicateFlight =
                        flights.has(flightKey);

                    const duplicateSession =
                        !manual &&
                        sessions.has(row.vatsim_session_id);

                    if (
                        duplicateFlight ||
                        duplicateSession
                    ) {
                        reasons.push(
                            "Duplicate flight/session"
                        );
                    } else {
                        flights.add(flightKey);

                        if (
                            !manual &&
                            row.vatsim_session_id
                        ) {
                            sessions.add(
                                row.vatsim_session_id
                            );
                        }
                    }
                }

                const decision = decisions.get(row.id);
                const approved = decision?.decision === "verified" && decision.resolution_snapshot?.kind === "management_override_v1"
                    && Boolean(clean(decision.evidence)) && Boolean(clean(decision.notes))
                    && Number.isFinite(time(decision.resolution_snapshot.completed_at)) && time(decision.resolution_snapshot.completed_at) <= now;
                const rejected = decision?.decision === "rejected";
                const automaticReasons = [...new Set([...reasons, ...(approved ? decision.resolution_snapshot.issues || [] : [])])];
                const effectiveReasons = rejected ? ["VAA credit rejected by management"] : approved ? [] : reasons;
                return {
                    ...row,
                    pilot_code:
                        pilot?.pilot_id || "Unavailable",
                    nickname:
                        pilot?.nickname || "—",
                    cid: cid(row.vatsim_id),
                    actual_callsign: actual,
                    completed: approved ? time(decision.resolution_snapshot.completed_at) : completed,
                    original_completed: completed,
                    management_approved: approved,
                    management_decision: decision || null,
                    automatic_reasons: automaticReasons,
                    verification_method: method,
                    is_historical_manual: manual,
                    reasons: effectiveReasons,
                    qualifies: !effectiveReasons.length
                };
            });
    }

    function period(rows, end, index = 0) {
        const until = end - index * 60 * DAY;
        const from = until - 60 * DAY;

        // Half-open windows prevent boundary double counts.
        const included = rows.filter(r =>
            r.completed >= from &&
            r.completed < until
        );

        const qualifying = included.filter(
            r => r.qualifies
        );

        return {
            from,
            until,
            included,
            qualifying,
            flights: qualifying.length,
            pilots: new Set(
                qualifying.map(r => r.cid)
            ).size,
            bma: qualifying.filter(r =>
                r.actual_callsign.startsWith("BMA")
            ).length,
            bmr: qualifying.filter(r =>
                r.actual_callsign.startsWith("BMR")
            ).length,
            manual: qualifying.filter(r =>
                r.is_historical_manual
            ).length,
            automatic: qualifying.filter(r =>
                r.verification_method === "automatic"
            ).length
        };
    }

    function contributions(rows) {
        const grouped = new Map();

        for (const row of rows) {
            if (!grouped.has(row.cid)) {
                grouped.set(row.cid, {
                    cid: row.cid,
                    names: new Set(),
                    flights: 0,
                    bma: 0,
                    bmr: 0,
                    seconds: 0,
                    manual: 0,
                    automatic: 0,
                    last: 0
                });
            }

            const entry = grouped.get(row.cid);

            entry.names.add(
                `${row.pilot_code} · ${row.nickname}`
            );

            entry.flights++;

            if (row.actual_callsign.startsWith("BMA")) entry.bma++;
            else if (row.actual_callsign.startsWith("BMR")) entry.bmr++;

            entry.seconds +=
                row.displayEvidence?.observed ?? (Number(row.vatsim_participation_seconds) || 0);

            if (row.is_historical_manual) {
                entry.manual++;
            } else {
                entry.automatic++;
            }

            entry.last = Math.max(
                entry.last,
                row.completed
            );
        }

        return [...grouped.values()].sort(
            (a, b) =>
                b.flights - a.flights ||
                a.cid.localeCompare(b.cid)
        );
    }

    function cell(value) {
        let text = String(value ?? "");

        if (
            /^[\s]*[=+\-@]/.test(text) ||
            /^[\t\r\n]/.test(text)
        ) {
            text = "'" + text;
        }

        return '"' +
            text.replaceAll('"', '""') +
            '"';
    }

    function csv(window, exportedAt) {
        const headers = [
            "pirep_id",
            "session_id",
            "pilot_id",
            "nickname",
            "vatsim_cid",
            "network_callsign",
            "planned_callsign",
            "departure_icao",
            "arrival_icao",
            "off_blocks_utc",
            "takeoff_utc",
            "landing_utc",
            "completed_utc",
            "pirep_status",
            "last_verification_status",
            "verified_seconds",
            "verification_method",
            "evidence_basis",
            "window_start_inclusive_utc",
            "window_end_exclusive_utc",
            "exported_utc",
            "rules_version",
            "statsim_flight_url",
            "estimated_statsim_block_seconds",
            "management_review_id", "management_reviewer", "management_notes", "management_evidence", "management_completed_utc", "automated_discrepancies"
        ];

        const rows = window.qualifying.map(r => [
            r.id,
            r.vatsim_session_id,
            r.pilot_code,
            r.nickname,
            r.cid,
            r.actual_callsign,
            r.atc_callsign || r.flight_number,
            r.departure,
            r.arrival,
            r.off_blocks,
            r.takeoff,
            r.landing,
            r.stand,
            r.status,
            r.vatsim_verification_status,
            r.displayEvidence?.observed ?? r.vatsim_participation_seconds,
            r.verification_method,

            r.is_historical_manual
                ? "Verified via evidence"
                : "BMAcars server observations; not full-flight coverage",

            new Date(window.from).toISOString(),
            new Date(window.until).toISOString(),
            new Date(exportedAt).toISOString(),
            RULES_VERSION,
            r.displayEvidence?.url || "",
            r.displayEvidence?.blockSeconds || "",
            r.management_approved ? r.management_decision.id : "",
            r.management_approved ? r.management_decision.reviewer_name : "",
            r.management_approved ? r.management_decision.notes : "",
            r.management_approved ? r.management_decision.evidence : "",
            r.management_approved ? new Date(r.completed).toISOString() : "",
            r.management_approved ? r.automatic_reasons.join("; ") : ""
        ]);

        return "\ufeff" +
            [headers, ...rows]
                .map(r => r.map(cell).join(","))
                .join("\r\n") +
            "\r\n";
    }

    const api = {
        DAY,
        assess,
        period,
        contributions,
        csv
    };

    if (
        typeof module !== "undefined" &&
        module.exports
    ) {
        module.exports = api;
    } else {
        VAA = api;
    }

})(
    typeof globalThis !== "undefined"
        ? globalThis
        : this
);

;
"use strict";

let reviewSessions = new Map();
let reviewPilots = new Map();
let reviewHistory = new Map();
let reviewCases = new Map();
let openedReview = null;
let reviewSaving = false;

function reviewPilotLabel(row) {
    const name = row.nickname?.trim();
    return name && name !== "—" ? name + " (" + row.pilot_code + ")" : row.pilot_code;
}

function reviewIssues(row) {
    if (row.management_approved || row.vatsim_verification_status === "management_rejected") return [];
    const session = reviewSessions.get(row.vatsim_session_id);
    const pilotCid = reviewPilots.get(row.pilot_id);
    const history = reviewHistory.get(row.id) || [];
    const observed = Number(session?.verified_seconds) || 0;
    if (row.atc_provider?.toUpperCase() !== "VATSIM" && !observed && !row.vatsim_verified && !history.length) return [];
    const issues = [...row.reasons];
    if (pilotCid && row.cid && pilotCid !== row.cid) issues.push("Pilot profile CID differs from the PIREP");
    if (session?.owner_id && session.owner_id !== row.pilot_id) issues.push("Session belongs to a different pilot");
    if (session?.verified_cid && session.verified_cid !== row.cid) issues.push("Session CID differs from the PIREP");
    if (row.verification_method === "automatic") {
        if (!observed) issues.push("Automatic label has no positive ACARS observation");
        else if (observed !== Number(row.vatsim_participation_seconds)) issues.push("PIREP and ACARS durations differ");
        if (session?.network_callsign && session.network_callsign !== row.actual_callsign) issues.push("Session callsign differs from the PIREP");
    }
    if (row.is_historical_manual && !history.some(h => h.decision === "verified") && !row.external_evidence?.source && !row.legacy_review?.source)
        issues.push("Evidence verification needs a flight reference");
    if (row.vatsim_verified && Date.parse(row.landing)-Date.parse(row.takeoff) < 60000)
        issues.push("Less than one minute airborne. Check for an incomplete sector");
    return issues;
}

function discrepancySnapshot(row, issues, session, profileCid) {
    return {issues, facts: [
        row.pilot_id, profileCid, row.cid, row.atc_provider, row.atc_callsign, row.actual_callsign,
        row.flight_number, row.departure, row.arrival, row.registration, row.flight_purpose,
        row.status, row.requires_review, row.vatsim_verified, row.vatsim_verification_status,
        row.vatsim_participation_seconds, row.vatsim_session_id, session?.owner_id,
        session?.verified_cid, session?.network_callsign, session?.verified_seconds,
        ...[row.off_blocks, row.takeoff, row.landing, row.stand].map(value => Date.parse(value))
    ]};
}

function renderReviews(windowData) {
    const picker = el("reviewFlight");
    const previous = picker.value;
    reviewCases = new Map();
    picker.replaceChildren(new Option("Choose a flight", ""));
    let activeCount = 0;
    let inactiveCount = 0;
    const rows = assessed.filter(r => (r.completed >= windowData.from && r.completed < windowData.until) ||
        ((!Number.isFinite(r.completed) || r.reasons.length) && Date.parse(r.created_at) >= windowData.from && Date.parse(r.created_at) < windowData.until));
    for (const row of rows.reverse()) {
        const issues = reviewIssues(row);
        const history = reviewHistory.get(row.id) || [];
        if (!issues.length && !history.length && row.vatsim_verification_status !== "management_rejected") continue;
        const details = discrepancySnapshot(row, issues, reviewSessions.get(row.vatsim_session_id), reviewPilots.get(row.pilot_id));
        const lastDecision = history.findLast(h => h.decision !== "note");
        const closed = lastDecision?.decision === "inactive"
            && JSON.stringify(lastDecision.resolution_snapshot?.issues) === JSON.stringify(details.issues)
            && JSON.stringify(lastDecision.resolution_snapshot?.facts) === JSON.stringify(details.facts);
        const active = issues.length > 0 && !closed;
        if (active) activeCount++;
        else inactiveCount++;
        if (!active && !el("includeInactive").checked) continue;
        let outcome = row.management_approved ? "Approved via evidence by management" : row.vatsim_verification_status === "management_rejected" ? "Rejected for VAA credit" : "Reviewed";
        if (!active) outcome = closed ? "Inactive · " + lastDecision.notes : "Inactive · " + outcome;
        reviewCases.set(row.id, {row, issues, history, outcome, active, details});
        const label = [date(row.completed || Date.parse(row.created_at)).slice(0,10), reviewPilotLabel(row), row.atc_callsign || row.flight_number, row.departure + " → " + row.arrival].join(" · ");
        picker.add(new Option(label + " — " + (active ? issues.join("; ") : outcome), row.id));
    }
    if (reviewCases.has(previous)) picker.value = previous;
    else openReview();
    table("reviewSummary", ["Flight / pilot", "Route", "UTC date", "Discrepancy or evidence needed", "Review"], [...reviewCases.values()].map(({row, issues, outcome, active}) => [
        esc(row.atc_callsign || row.flight_number) + "<br>" + esc(reviewPilotLabel(row)),
        esc(row.departure) + " → " + esc(row.arrival),
        date(row.completed || Date.parse(row.created_at)).slice(0,10),
        esc(active ? issues.join(" · ") : outcome),
        '<button type="button" data-flight="' + esc(row.id) + '">Open review</button>'
    ]));
    el("reviewCount").textContent = activeCount + " active · " + inactiveCount + " inactive in this window.";
}

function openReview() {
    const item = reviewCases.get(el("reviewFlight").value);
    el("reviewForm").reset();
    el("reviewForm").hidden = !item;
    openedReview = null;
    if (!item) return;
    const {row, issues, history} = item;
    el("reviewPilot").textContent = "Pilot · " + reviewPilotLabel(row);
    openedReview = {id:row.id, version:history.at(-1)?.id ?? null, details:item.details};
    el("reviewIssues").textContent = item.active ? issues.join(" · ") : item.outcome;
    el("reviewInactive").disabled = !item.active;
    el("reviewCid").value = row.cid || reviewPilots.get(row.pilot_id) || "";
    el("reviewCall").value = row.actual_callsign || row.atc_callsign || row.flight_number || "";
    el("reviewSource").value = history.findLast(h => h.decision === "verified")?.evidence || row.external_evidence?.source || row.legacy_review?.source || "";
    el("reviewHistory").textContent = history.map(h => date(h.recorded_at) + " · " + h.reviewer_name + " · " + h.decision + "\n" + h.notes + (h.resolution_snapshot?.kind === "management_override_v1" ? "\nReviewed discrepancies: " + (h.resolution_snapshot.issues || []).join("; ") : "") + (h.evidence ? "\n" + h.evidence : "")).join("\n\n");
    el("reviewReject").disabled = false;
    el("reviewVerify").disabled = false;
    el("reviewCompleted").value = Number.isFinite(row.completed) ? new Date(row.completed).toISOString().slice(0,19) : "";
}

ctx50.local.addEventListener("DOMContentLoaded", () => {
el("includeInactive").addEventListener("change", () => {
    if (snapshot) renderReviews(VAA.period(assessed, snapshot, selected));
});
el("reviewSummary").addEventListener("click", event => {
    const button = event.target.closest("button[data-flight]");
    if (!button || reviewSaving) return;
    el("reviewFlight").value = button.dataset.flight;
    openReview();
    el("reviewNote").focus();
});
el("reviewFlight").addEventListener("change", openReview);
el("reviewForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!openedReview || !ready || busy || reviewSaving) return;
    const action = event.submitter?.value;
    const note = el("reviewNote").value.trim();
    const source = el("reviewSource").value.trim();
    const cid = el("reviewCid").value.trim();
    const call = el("reviewCall").value.trim().toUpperCase();
    const completion = el("reviewCompleted").value;
    const completionMs = completion ? Date.parse(completion + "Z") : NaN;
    if (action === "verified" && (!source || !/^[1-9]\d{5,8}$/.test(cid) || !/^[A-Z0-9]{2,10}$/.test(call) || !Number.isFinite(completionMs) || completionMs > Date.now())) {
        el("reviewStatus").textContent = "Enter independent evidence, the confirmed CID/callsign and the evidenced completion time in UTC.";
        return;
    }
    if(!await crew53.ask('Record VATSIM review: '+action+'?')||!ctx50.valid())return;reviewSaving = true;
    el("reviewInputs").disabled = true;
    el("reviewFlight").disabled = true;
    try {
        const args = {flight:openedReview.id, note, source, confirmed_cid:cid, confirmed_callsign:call, last_review:openedReview.version};
        let result;
        if (action === "inactive") {
            result = await client.rpc("close_vaa_discrepancy", {flight:openedReview.id, note, snapshot:openedReview.details, last_review:openedReview.version});
        } else if (action === "verified" || action === "rejected") {
            result = await client.rpc("review_vaa_discrepancy", {...args, action,
                completed_at:action === "verified" ? new Date(completionMs).toISOString() : null,
                block_minutes:action === "verified" && el("reviewBlockMinutes").value ? Number(el("reviewBlockMinutes").value) : null,
                discrepancies:reviewCases.get(openedReview.id)?.issues || []});
        } else {
            result = await client.rpc("record_vaa_review", {...args, action});
        }
        const {error} = result;
        if (error) throw error;
        await refresh();
        openReview();
        el("reviewStatus").textContent = {inactive:"Discrepancy marked inactive.", verified:"VAA credit approved.", rejected:"VAA credit rejected.", note:"Management note saved."}[action];
    } catch (error) {
        el("reviewStatus").textContent = error.message || "Save failed. Refresh and retry.";
    } finally {
        reviewSaving = false;
        el("reviewFlight").disabled = false;
        el("reviewInputs").disabled = false;
    }
});
});

;
"use strict";
const client=ctx50.db;
const el=id=>ctx50.byId(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=value=>new Date(value).toISOString().replace("T"," ").slice(0,19)+" UTC";
let assessed=[],snapshot=0,selected=0,busy=false,ready=false,timer;
const fields="id,pilot_id,flight_number,flight_purpose,registration,atc_callsign,departure,arrival,off_blocks,takeoff,landing,stand,status,requires_review,created_at,atc_provider,vatsim_id,vatsim_session_id,vatsim_verified,vatsim_network_callsign,vatsim_participation_seconds,vatsim_verification_status,statsim_track:debrief_data->statsim_track,external_evidence:debrief_data->vatsim_external_verification,legacy_review:debrief_data->vaa_management_review";
async function pages(table,columns) {
    const output=[];
    for(let offset=0;;offset+=500) {
        const {data,error}=await client.from(table).select(columns).order("id").range(offset,offset+499);
        if(error) throw error;
        output.push(...data);
        if(data.length<500) return output;
    }
}
async function manager() {
    const {data,error}=await client.auth.getSession();
    if(error) throw error;
    if(!data.session) {ctx50.navigate("/connect/manage/");return null;}
    const result=await client.from("management_users").select("display_name,role").eq("user_id",data.session.user.id).eq("active",true).maybeSingle();
    if(result.error) throw result.error;
    if(!result.data){ctx50.navigate("/connect/manage/");return null;}
    return result.data;
}
function table(id,headers,rows) {
    el(id).innerHTML=`<table><thead><tr>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join(""):`<tr><td colspan="${headers.length}">No matching records in this window.</td></tr>`}</tbody></table>`;
}
function render() {
    const w=VAA.period(assessed,snapshot,selected);
    el("windowLabel").textContent=`${date(w.from)} inclusive → ${date(w.until)} exclusive`;
    el("flightCount").textContent=w.flights;
    el("pilotCount").textContent=w.pilots;
    el("flightProgress").value=Math.min(w.flights,50);
    el("pilotProgress").value=Math.min(w.pilots,10);
    el("bmaCount").textContent=w.bma;el("bmrCount").textContent=w.bmr;
    el("targetStatus").textContent=w.flights>=50&&w.pilots>=10?"Activity targets met — subject to VATSIM audit":"Activity targets not yet met";
    el("coverage").textContent=`${assessed.length} retained PIREPs checked. Historical periods reflect available records, not proof of complete coverage. ${assessed.filter(r=>!Number.isFinite(r.completed)).length} reports have no usable completion date.`;
    el("export").disabled=!ready||busy||!w.flights;
    table("contributions",["Pilot / nickname","CID","Flights","BMA","BMR","Observed online","Last completion"],
        VAA.contributions(w.qualifying).map(p=>[esc([...p.names].join("; ")),esc(p.cid),p.flights,p.bma,p.bmr,`${Math.floor(p.seconds/60)} min`,date(p.last)]));
    table("trends",["60-day window (UTC)","Flights / 50","Pilots / 10","BMA","BMR","Flight progress"],
        Array.from({length:6},(_,i)=>VAA.period(assessed,snapshot,i)).map(p=>[`${date(p.from).slice(0,10)} → ${date(p.until).slice(0,10)}`,p.flights,p.pilots,p.bma,p.bmr,`<progress max="50" value="${Math.min(p.flights,50)}" aria-label="${p.flights} of 50 flights"></progress>`]));
    renderEvidence();
    renderReviews(w);
}

function flightEvidence(row) {
    const latest = (reviewHistory.get(row.id) || []).findLast(entry => entry.decision === "verified");
    const source = latest?.evidence || row.external_evidence?.source || row.legacy_review?.source || "";
    const url = /^https:\/\/(?:www\.)?statsim\.net\/flights\/detail\/\d+\/?$/.test(source) ? source : "";
    const track = row.statsim_track;
    const blockSeconds = url && track?.source === url ? Number(track.estimated_block_seconds) || 0 : 0;
    const observed = Number(reviewSessions.get(row.vatsim_session_id)?.verified_seconds) || 0;
    return {url, blockSeconds, observed};
}

function evidenceDescription(row) {
    const {url, blockSeconds, observed} = row.displayEvidence;
    const manual = row.is_historical_manual;
    const parts = [manual ? "Verified via evidence" : esc(row.vatsim_verification_status || "Not recorded")];
    if (row.management_approved) parts.push("Management approval · automatic discrepancies overridden");
    if (manual && url) parts.push('<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">StatSim flight ↗</a>');
    if (observed > 0) parts.push(observed + "s observed by ACARS");
    else if (manual && blockSeconds > 0) parts.push("Estimated StatSim block time · " + Math.round(blockSeconds / 60) + " min");
    else if (manual && url) parts.push("StatSim block time unavailable");
    else if (!manual) parts.push("0s observed by ACARS");
    return parts.join("<br>");
}

function renderEvidence() {
    const w = VAA.period(assessed, snapshot, selected);
    const filter = el("evidenceFilter").value;
    const search = el("search").value.trim().toLowerCase();

    // Only include flights where VATSIM was selected in BMAcars.
    const vatsimOnly = rows => rows.filter(
        r => String(r.atc_provider ?? "")
            .trim()
            .toUpperCase() === "VATSIM"
    );

    const missing = vatsimOnly(
        assessed.filter(r => !Number.isFinite(r.completed))
    );

    let rows = filter === "missing"
        ? missing
        : vatsimOnly(w.included);

    rows = rows
        .filter(r =>
            filter !== "qualifying" || r.qualifies
        )
        .filter(r =>
            filter !== "excluded" || !r.qualifies
        );

    rows = rows
        .filter(r =>
            [
                r.pilot_code,
                r.nickname,
                r.vatsim_id,
                r.flight_number,
                r.actual_callsign
            ]
            .join(" ")
            .toLowerCase()
            .includes(search)
        )
        .sort((a, b) =>
            (b.completed || 0) - (a.completed || 0)
        );

    el("evidenceCount").textContent =
        `${rows.length} VATSIM records · ` +
        `CSV exports qualifying flights for the selected window only`;

    table(
        "evidence",
        [
            "PIREP",
            "Pilot / CID",
            "Network callsign",
            "Route",
            "Completed UTC",
            "Evidence / decision"
        ],
        rows.map(r => [
            `<a href="/connect/manage/report/?id=${encodeURIComponent(r.id)}">${esc(r.flight_number || r.id)}</a>`,
            `${esc(r.pilot_code)} · ${esc(r.nickname)}<br>${esc(r.cid || "No valid CID")}`,
            esc(r.actual_callsign || "Not recorded"),
            `${esc(r.departure)} → ${esc(r.arrival)}`,
            Number.isFinite(r.completed)
                ? date(r.completed)
                : "Missing",
            `<span class="${r.qualifies ? "vaa-good" : "vaa-review"}">${
                r.qualifies
                    ? "Qualifying under dashboard rules"
                    : esc(r.reasons.join("; "))
            }</span><br>${evidenceDescription(r)}`
        ])
    );
}

async function refresh() {
    if(busy)return;busy=true;ready=false;el("export").disabled=true;el("refresh").disabled=true;
    el("loadStatus").textContent="Refreshing flight evidence…";
    try {
        const user=await manager();if(!user)return;
        el("managementName").textContent=user.display_name;el("managementRole").textContent=user.role;
        const [reports,pilots,sessions,reviews]=await Promise.all([
            pages("pireps",fields), pages("pilots","id,pilot_id,nickname,vatsim_cid"),
            pages("acars_vatsim_sessions","id,owner_id,verified_cid,network_callsign,verified_seconds"),
            pages("vaa_management_reviews","id,pirep_id,decision,notes,evidence,reviewer_name,recorded_at,resolution_snapshot")
        ]);
        reviewSessions=new Map(sessions.map(s=>[s.id,s]));
        reviewPilots=new Map(pilots.map(p=>[p.id,p.vatsim_cid]));
        reviewHistory=new Map();
        for(const entry of reviews){
            if(!reviewHistory.has(entry.pirep_id)) reviewHistory.set(entry.pirep_id,[]);
            reviewHistory.get(entry.pirep_id).push(entry);
        }
        snapshot=Date.now();assessed=VAA.assess(reports,new Map(pilots.map(p=>[p.id,p])),snapshot,reviews);
        for (const row of assessed) row.displayEvidence = flightEvidence(row);
        ready=true;busy=false;render();el("loadStatus").textContent=`Updated ${date(snapshot)} · Auto-refresh every 60 seconds while visible`;
    } catch(error) {
        console.error("VAA load failed",error);
        el("loadStatus").textContent="Unable to refresh evidence. Any previous figures are stale; export is disabled. Retry or sign in again.";
    } finally {busy=false;el("refresh").disabled=false;}
}
el("refresh").addEventListener("click",refresh);
el("window").addEventListener("change",()=>{selected=Number(el("window").value);if(snapshot)render();});
el("search").addEventListener("input",()=>{if(snapshot)renderEvidence();});
el("evidenceFilter").addEventListener("change",()=>{if(snapshot)renderEvidence();});
el("export").addEventListener("click",()=>{
    if(!ready||busy)return;
    const w=VAA.period(assessed,snapshot,selected);
    const blob=new Blob([VAA.csv(w,Date.now())],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=`BMG-VAA-${new Date(w.from).toISOString().slice(0,10)}-to-${new Date(w.until).toISOString().slice(0,10)}.csv`;
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
el("signOutButton").addEventListener("click",async()=>{await Promise.resolve({error:null});ctx50.navigate("/connect/manage/");});
client.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){clearInterval(timer);assessed=[];el("dashboardApp").classList.add("hidden");ctx50.navigate("/connect/manage/");}});
(async()=>{
    try {
        if(!await manager())return;
        el("authGate").classList.add("hidden");el("dashboardApp").classList.remove("hidden");
        await refresh();
        timer=ctx50.interval(()=>{if(!document.hidden)refresh();},60000);
    } catch {el("authMessage").textContent="Cannot verify management access. Please return to sign in.";}
})();

ctx50.local.dispatchEvent(new Event("DOMContentLoaded"));
}
