// Cookie settings differ between local development and a deployed setup.
//
// Local:      client on localhost:5173 and API on localhost:5001 are the same
//             site (port is not part of the site), so SameSite=Lax works and
//             the cookie may be scoped to the localhost domain.
// Production: the client and API are usually on different domains (for
//             example Vercel and Render), which makes the request cross-site.
//             That requires SameSite=None, which browsers only accept together
//             with Secure, and the domain must not be pinned.
const isProduction = process.env.NODE_ENV === 'production';

// Keep this aligned with the JWT lifetime in authController ('1h').
const ONE_HOUR_IN_MS = 60 * 60 * 1000;

const cookieOptions = {
    httpOnly: true,
    // Browsers treat http://localhost as a trustworthy origin, so Secure is
    // safe to leave on in development too.
    secure: true,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: ONE_HOUR_IN_MS,
};

if (!isProduction) {
    cookieOptions.domain = 'localhost';
}

// clearCookie only removes a cookie when the attributes it was set with match,
// so reuse the same options minus the ones that are not part of its identity.
const clearCookieOptions = {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
};

if (cookieOptions.domain) {
    clearCookieOptions.domain = cookieOptions.domain;
}

module.exports = { cookieOptions, clearCookieOptions };
