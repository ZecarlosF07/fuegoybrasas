// Lectura externa del catálogo público. Sin credenciales ni datos del comprador.
const started = performance.now();
let status = "unavailable";
try {
  const response = await fetch("https://fuegoybrasas.vercel.app/api/catalog", {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000),
  });
  const result = await response.json();
  const items = result?.data?.items;
  if (response.ok && result.ok === true && Array.isArray(items) && items.every((item) => item?.slug && item?.name)) {
    status = items.length ? "ready" : "empty";
  } else if (result?.error?.code === "CONFIG_NOT_READY") {
    status = "not_configured";
  }
} catch (error) {
  if (error.name === "TimeoutError") status = "timeout";
}
console.log(JSON.stringify({ event: "public_catalog", status, durationMs: Math.round(performance.now() - started) }));
if (status !== "ready") process.exitCode = 1;
