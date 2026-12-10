const DEFAULT_ORIGIN = "https://biochat-production-8b41d60e.up.railway.app";

export default {
  async fetch(request, env) {
    const originBase = (env && env.ORIGIN_URL) || DEFAULT_ORIGIN;
    const incomingUrl = new URL(request.url);
    const originUrl = new URL(originBase);

    const targetUrl = new URL(incomingUrl.pathname + incomingUrl.search, originUrl);

    const headers = new Headers(request.headers);
    headers.set("Host", originUrl.host);
    headers.set("X-Forwarded-Host", incomingUrl.host);
    headers.set("X-Forwarded-Proto", incomingUrl.protocol.replace(":", ""));
    headers.delete("cf-connecting-ip");
    headers.delete("cf-ipcountry");
    headers.delete("cf-ray");
    headers.delete("cf-visitor");

    const isWebSocket = (headers.get("Upgrade") || "").toLowerCase() === "websocket";

    try {
      if (isWebSocket) {
        // Cloudflare Workers natively streams WebSocket upgrades end-to-end
        return await fetch(targetUrl.toString(), {
          method: request.method,
          headers,
          redirect: "manual",
        });
      }

      const hasBody = request.method !== "GET" && request.method !== "HEAD";
      const upstreamResponse = await fetch(targetUrl.toString(), {
        method: request.method,
        headers,
        body: hasBody ? request.body : undefined,
        redirect: "manual",
      });

      const responseHeaders = new Headers(upstreamResponse.headers);
      // Rewrite any absolute upstream redirect back onto the Cloudflare edge host
      const location = responseHeaders.get("Location");
      if (location && location.startsWith(originUrl.origin)) {
        responseHeaders.set("Location", location.replace(originUrl.origin, incomingUrl.origin));
      }

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders,
      });
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "biochat_proxy_error",
          path: incomingUrl.pathname,
          method: request.method,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return new Response(
        JSON.stringify({ detail: "BioChat upstream server temporarily unreachable." }),
        {
          status: 502,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  },
};
