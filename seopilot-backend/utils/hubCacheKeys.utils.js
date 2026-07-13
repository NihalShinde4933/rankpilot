// Every Control Hub Redis key is scoped by project + country + language.
// Never key by projectId alone — country/language selector changes the data.
export const hubKey = (projectId, country, language, widget) =>
    `hub:${projectId}:${country || "us"}:${language || "en"}:${widget}`;

export const HUB_TTL_SECONDS = 60 * 60 * 26; // slightly over a day; cron refreshes daily