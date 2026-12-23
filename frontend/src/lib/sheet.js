// Google Apps Script web app (google-sheets/Code.gs): saves registrations to the Sheet and serves the admin dashboard.
const SHEET_URL = process.env.REACT_APP_SHEET_URL;

// Form-encoded body keeps this a "simple" request, so Apps Script needs no CORS preflight.
export const postSheet = async (params) => {
  const res = await fetch(SHEET_URL, { method: "POST", body: new URLSearchParams(params) });
  return res.json();
};
