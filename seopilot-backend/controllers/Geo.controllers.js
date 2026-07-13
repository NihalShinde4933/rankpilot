import { getLocations, getLanguages } from "../services/Geo.service.js";

export const GetGeoOptionsController = async (req, res) => {
    try {
        const [locations, languages] = await Promise.all([getLocations(), getLanguages()]);
        // Trim to just what the frontend dropdown needs — full payload is huge (94k+ locations).
        const countries = locations
            .filter((l) => l.location_type === "Country")
            .map((l) => ({ code: l.country_iso_code, name: l.location_name, locationCode: l.location_code }));
        const langs = languages.map((l) => ({ code: l.language_code, name: l.language_name }));
        return res.status(200).json({ status: "success", countries, languages: langs });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load geo options: ${error.message}`, success: false });
    }
};