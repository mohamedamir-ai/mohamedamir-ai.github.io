import { PRINCIPAL_PROFILE, SITE_URL, SUPPORTED_ERPS } from "./siteConfig";
import { SYSTEMS_REGISTRY } from "./systemsRegistry";

export function buildSchemaGraph(siteUrl: string = SITE_URL) {
  const base = siteUrl.replace(/\/+$/, "");
  const softwareNodes = SYSTEMS_REGISTRY.map((sys) => ({
    "@type": "SoftwareApplication",
    name: sys.sheetTitle,
    description: sys.sheetSummary,
    applicationCategory: sys.schemaCategory,
    operatingSystem: sys.operatingSystem,
    ...(sys.id === "cupelx" ? { featureList: [...SUPPORTED_ERPS] } : {}),
    ...(sys.externalUrl ? { url: sys.externalUrl } : {}),
    creator: { "@id": `${base}/#person` },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${base}/#person`,
        name: PRINCIPAL_PROFILE.name,
        jobTitle: PRINCIPAL_PROFILE.role,
        homeLocation: {
          "@type": "Place",
          name: PRINCIPAL_PROFILE.location,
        },
        email: `mailto:${PRINCIPAL_PROFILE.email}`,
        url: base,
        image: `${base}/images/founder-portrait.webp`,
        sameAs: [
          PRINCIPAL_PROFILE.linkedin,
          PRINCIPAL_PROFILE.github,
          PRINCIPAL_PROFILE.cupelxUrl,
        ],
        worksFor: {
          "@type": "Organization",
          name: "CupelX",
          url: PRINCIPAL_PROFILE.cupelxUrl,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: `${PRINCIPAL_PROFILE.name} | ${PRINCIPAL_PROFILE.role}`,
        author: { "@id": `${base}/#person` },
      },
      ...softwareNodes,
    ],
  };
}
