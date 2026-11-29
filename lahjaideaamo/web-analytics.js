if (location.hostname === "lahjaideaamo.fi") {
  // Send only the page path. Query strings and fragments can contain visitor input.
  (window.vaq ||= []).push(["beforeSend", (event) => {
    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
  }]);
  const analytics = document.createElement("script");
  analytics.src = "/_vercel/insights/script.js";
  document.head.appendChild(analytics);
}
