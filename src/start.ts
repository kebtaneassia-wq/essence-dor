import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";

// Runs outermost of the three: it decorates whatever response comes back, including
// errorMiddleware's synthetic 500, so no response escapes without headers set.
const securityHeadersMiddleware = createMiddleware().server(async ({ request, next }) => {
  const result = await next();
  const response = result instanceof Response ? result : result.response;
  // h3 gives no protocol hint on the parsed URL for proxied requests, so the request
  // URL itself is the only trustworthy signal for "browser saw https".
  const isSecureRequest = new URL(request.url).protocol === "https:";
  const contentSecurityPolicy = [
    "default-src 'self'",
    // 'unsafe-inline' is unavoidable here: Start hydrates from an inline bootstrap
    // script, and routes set inline styles (e.g. the quiz progress bar width).
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    // Same-origin only: /api/chat is the single outbound call the client makes, and it
    // resolves to this origin, so no third-party connect-src entry is needed.
    "connect-src 'self' blob:",
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(isSecureRequest ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  const headers = response.headers;

  headers.set("Content-Security-Policy", contentSecurityPolicy);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
  headers.delete("X-Powered-By");

  // Browsers ignore HSTS over plain http and a year-long pin from an http dev server
  // would lock local testing out; only https responses may register the policy.
  if (isSecureRequest) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  return result;
});

// Inner to securityHeaders (so its 500 still gets CSP headers), outer to csrf.
const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    // TanStack's own HTTP errors already carry a statusCode and a client-safe message;
    // rendering them as the generic page would hide legitimate 4xx from the browser.
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    // HTML, not JSON: this fires during document navigation, where a JSON body would
    // replace the page the user asked for with raw text.
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests. The filter narrows it to serverFn handlers: the app's AI
// traffic goes through the /api/chat route handler, which this middleware must not block.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
export const startInstance = createStart(() => ({
  requestMiddleware: [securityHeadersMiddleware, errorMiddleware, csrfMiddleware],
}));
