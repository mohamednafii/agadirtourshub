import Script from "next/script";
import { siteConfig } from "@/config/site";

/**
 * Loads gtag.js only when a GA4 and/or Google Ads ID is configured.
 * TODO(legal): gate on visitor consent (Consent Mode v2) before launch.
 */
export function Analytics() {
  const { ga4MeasurementId, googleAdsId } = siteConfig.analytics;
  const primary = ga4MeasurementId || googleAdsId;
  if (!primary) return null;
  const ids = [ga4MeasurementId, googleAdsId].filter(Boolean);
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${primary}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${ids
          .map((id) => `gtag('config','${id}');`)
          .join("")}`}
      </Script>
    </>
  );
}
