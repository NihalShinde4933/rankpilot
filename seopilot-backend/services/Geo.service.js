// import { dfsGetList, dfsGet } from "./DataForSEO.client.js";


// // In-memory cache — this list changes essentially never, no need to hit Redis/Mongo for it.
// // let _locations = null;
// // let _languages = null;

// // /** @getLocations — full country/region list with location_code (needed for Labs/SERP calls). */
// // export const getLocations = async () => {
// //     if (_locations) return _locations;
// //     const result = await dfsGetList("/serp/google/locations", [{ country: "us" }]);
// //     // NOTE: omit the `country` filter to get the FULL global list instead of just US states.
// //     _locations = result ?? [];
// //     return _locations;
// // };

// // /** @getLanguages — full language list with language_code. */
// // export const getLanguages = async () => {
// //     if (_languages) return _languages;
// //     const result = await dfsGetList("/serp/google/languages", [{}]);
// //     _languages = result ?? [];
// //     return _languages;
// // };

// let _locations = null;
// let _languages = null;

// export const getLocations = async () => {
//     if (_locations) return _locations;
//     const result = await dfsGet("/serp/google/locations"); // no filter → full global list
//     _locations = result ?? [];
//     return _locations;
// };

// export const getLanguages = async () => {
//     if (_languages) return _languages;
//     const result = await dfsGet("/serp/google/languages");
//     _languages = result ?? [];
//     return _languages;
// };

// /** @resolveLocationCode — country ISO code (e.g. "US") -> DataForSEO location_code (e.g. 2840). */
// export const resolveLocationCode = async (countryIso) => {
//     const locations = await getLocations();
//     const match = locations.find(
//         (l) => l.country_iso_code === countryIso.toUpperCase() && l.location_type === "Country"
//     );
//     return match?.location_code ?? 2840; // default US
// };

import { dfsGet } from "./DataForSEO.client.js";

let _locations = null;
let _languages = null;

export const getLocations = async () => {
    if (_locations) return _locations;
    const result = await dfsGet("/serp/google/locations", [{ country: "us" }]);
    _locations = result ?? [];
    return _locations;
};

export const getLanguages = async () => {
    if (_languages) return _languages;
    const result = await dfsGet("/serp/google/languages", [{ version: "v3" }]);
    _languages = result ?? [];
    return _languages;
};

export const resolveLocationCode = async (countryIso) => {
    const locations = await getLocations();
    const match = locations.find(
        (l) => l.country_iso_code === countryIso.toUpperCase() && l.location_type === "Country"
    );
    return match?.location_code ?? 2840;
};