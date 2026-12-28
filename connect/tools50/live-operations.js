import {mountBoard} from '../board59.js'
export async function mount(ctx){
 const {db,local,valid}=ctx
 const {data}=await db.auth.getSession()
 if(!valid())return
 const uid=data?.session?.user?.id
 if(!uid)return ctx.deny()
 const check=await db.from('management_users').select('active').eq('user_id',uid).eq('active',true).maybeSingle()
 if(!valid())return
 if(!check.data?.active)return ctx.deny()
 const host=document.createElement('div')
 const reload=document.createElement('button')
 reload.textContent='Refresh'
 reload.id='refresh'
 reload.hidden=true
 local.replaceChildren(reload,host)
 const board=mountBoard(host,db,async()=>{
   const result=await db.from('live_operations').select('flight_id,pilot_id,flight_number,departure,arrival,aircraft,registration,latitude,longitude,altitude,ground_speed,vertical_speed,heading,flight_phase,status,started_at,last_heartbeat,updated_at').order('flight_number')
   if(!valid()||result.error)return result
   const names=await db.from('public_live_operations').select('flight_id,pilot_name')
   const pilots=new Map((names.data||[]).map(f=>[f.flight_id,f.pilot_name]))
   for(const f of result.data||[])f.pilot_name=pilots.get(f.flight_id)
   return result
 },{isAirborne,isStale,formatHeartbeat,formatDateTime})
 reload.onclick=board.refresh
 ctx.dispose(board.destroy)
}
const STALE_AFTER_MS=60000
function safeNumber(
    value,
    fallback = null
) {

    const number =
        Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;

}


function formatAltitude(value) {

    const number =
        safeNumber(value);

    if (number === null) {

        return "—";

    }

    if (number >= 18000) {

        return `FL${Math.round(number / 100)}`;

    }

    return (
        `${Math.round(number)
            .toLocaleString("en-GB")} FT`
    );

}


function formatSpeed(value) {

    const number =
        safeNumber(value);

    if (number === null) {

        return "—";

    }

    return `${Math.round(number)} KT`;

}


function formatVerticalSpeed(value) {

    const number =
        safeNumber(value);

    if (number === null) {

        return "—";

    }

    const sign =
        number > 0
            ? "+"
            : "";

    return (
        `${sign}${Math.round(number)
            .toLocaleString("en-GB")} FPM`
    );

}


function formatHeading(value) {

    const number =
        safeNumber(value);

    if (number === null) {

        return "—";

    }

    const heading =
        (
            (
                Math.round(number) % 360
            ) + 360
        ) % 360;

    return (
        `${String(heading)
            .padStart(3, "0")}°`
    );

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
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    ).format(date);

}


function secondsSince(value) {

    if (!value) {

        return null;

    }

    const date =
        new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return null;

    }

    return Math.max(
        0,
        Math.floor(
            (
                Date.now() -
                date.getTime()
            ) / 1000
        )
    );

}


function formatHeartbeat(value) {

    const seconds =
        secondsSince(value);

    if (seconds === null) {

        return "UNKNOWN";

    }

    if (seconds < 10) {

        return "NOW";

    }

    if (seconds < 60) {

        return `${seconds}s AGO`;

    }

    const minutes =
        Math.floor(
            seconds / 60
        );

    if (minutes < 60) {

        return `${minutes}m AGO`;

    }

    return (
        `${Math.floor(minutes / 60)}h AGO`
    );

}


function isStale(flight) {

    const seconds =
        secondsSince(
            flight.last_heartbeat ||
            flight.updated_at
        );

    return (
        seconds === null ||
        (
            seconds * 1000
        ) >= STALE_AFTER_MS
    );

}


function isAirborne(flight) {

    const altitude =
        safeNumber(
            flight.altitude,
            0
        );

    const speed =
        safeNumber(
            flight.ground_speed,
            0
        );

    const phase =
        String(
            flight.flight_phase || ""
        )
            .trim()
            .toUpperCase();

    const groundPhases =
        new Set([
            "PREFLIGHT",
            "BOARDING",
            "PUSHBACK",
            "TAXI",
            "TAXI OUT",
            "TAXI IN",
            "PARKED",
            "SHUTDOWN"
        ]);

    return (
        !groundPhases.has(phase) &&
        (
            altitude > 500 ||
            speed > 80
        )
    );

}


