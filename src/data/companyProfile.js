export const COMPANY_PROFILE = {
  domain: "singhainfra.in",
  websiteUrl: "https://singhainfra.in",
  companyName: "SinghaInfra & Co.",
  shortName: "SinghaInfra",
  tagline: "Building Excellence, Crafting Futures",
  founder: "Atish Chandra Singha",
  established: "2021",
  locationsSummary: "Siliguri and Islampur, West Bengal, India",
  offices: [
    {
      city: "Siliguri",
      label: "Head Office — Siliguri",
      address:
        "Asian Highway 02, Kamrangaguri, Fulbari, Siliguri, West Bengal 734015",
    },
    {
      city: "Islampur",
      label: "Regional Office — Islampur",
      address: "Islampur, Uttar Dinajpur, West Bengal, India",
    },
  ],
  phoneDisplay: "(+91) 9635868211",
  phoneHref: "+919635868211",
  whatsappDisplay: "+91 76795 26642",
  whatsappNumber: "917679526642",
  email: "support@singhainfra.in",
  workingHours: "9:30 AM – 9:30 PM (Mon – Sun)",
  services: [
    "Residential & Villa Construction",
    "Commercial & Retail Complexes",
    "Architectural Design & 3D Planning",
    "Turnkey Building Contracts",
    "Renovation & Remodeling",
    "Interior & Exterior Finishing",
  ],
};

/**
 * Generates a short random token used for private share links.
 */
export function generateShareToken() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let token = "";
  for (let i = 0; i < 10; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

/**
 * Converts common share image URLs (such as Google Drive file links)
 * into directly renderable image URLs when possible.
 */
export function normalizeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const url = rawUrl.trim();
  if (!url) return "";

  // Google Drive: https://drive.google.com/file/d/<ID>/view...
  const driveFileMatch = url.match(
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
  );
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  // Google Drive: https://drive.google.com/open?id=<ID> or uc?id=<ID>
  const driveIdMatch = url.match(/drive\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveIdMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveIdMatch[1]}`;
  }

  return url;
}

/**
 * Parses a video URL (YouTube, Shorts, Vimeo, Google Drive, Supabase Storage, or direct MP4/WebM)
 * and returns a normalized descriptor for rendering.
 */
export function parseVideoUrl(rawUrl, mediaType = "") {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { type: "link", embedUrl: "", originalUrl: "", platform: "Link" };
  }

  const url = rawUrl.trim();

  if (mediaType === "video") {
    return {
      type: "video",
      embedUrl: url,
      originalUrl: url,
      platform: "Uploaded Video",
    };
  }

  // YouTube standard, share, embed, or shorts
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return {
      type: "iframe",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
      originalUrl: url,
      platform: "YouTube",
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      type: "iframe",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl: url,
      platform: "Vimeo",
    };
  }

  // Google Drive video preview
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return {
      type: "iframe",
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      originalUrl: url,
      platform: "Google Drive",
    };
  }

  // Direct HTML5 video formats or Supabase Storage public video objects
  if (
    /\.(mp4|webm|ogg|mov|m4v|mkv)(\?.*)?$/i.test(url) ||
    url.includes("/storage/v1/object/public/")
  ) {
    return {
      type: "video",
      embedUrl: url,
      originalUrl: url,
      platform: "Uploaded Video",
    };
  }

  return {
    type: "link",
    embedUrl: url,
    originalUrl: url,
    platform: "Video Link",
  };
}

/**
 * Returns the canonical origin to use when sharing links.
 */
export function getShareOrigin() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return COMPANY_PROFILE.websiteUrl;
}

/**
 * Builds the shareable URL for a portfolio project.
 * Private projects automatically include their shareToken query param.
 */
export function buildProjectShareUrl(project, origin = getShareOrigin()) {
  if (!project?.id) return `${origin}/profile`;
  const base = `${origin}/portfolio/project/${encodeURIComponent(project.id)}`;
  if (project.visibility === "private" && project.shareToken) {
    return `${base}?token=${encodeURIComponent(project.shareToken)}`;
  }
  return base;
}

/**
 * Formats a WhatsApp-friendly client phone number (defaults to Indian +91 if 10 digits).
 */
export function formatWhatsAppPhone(phoneInput = "") {
  const digits = String(phoneInput).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Builds the WhatsApp share text for a specific project, including company details.
 */
export function buildProjectShareMessage(project, shareUrl) {
  const lines = [
    `*${project.title}*`,
    project.category ? `Category: ${project.category}` : null,
    project.status ? `Status: ${project.status}` : null,
    project.location ? `Location: ${project.location}` : null,
    project.area ? `Area: ${project.area}` : null,
    "",
    project.description
      ? project.description.length > 220
        ? `${project.description.slice(0, 217)}...`
        : project.description
      : null,
    "",
    `View full project photos, videos & details:`,
    shareUrl,
    "",
    `---`,
    `*${COMPANY_PROFILE.companyName}*`,
    `Founder / Owner: ${COMPANY_PROFILE.founder}`,
    `Established: ${COMPANY_PROFILE.established}`,
    `Locations: ${COMPANY_PROFILE.locationsSummary}`,
    `Domain: ${COMPANY_PROFILE.domain}`,
    `Call / WhatsApp: ${COMPANY_PROFILE.phoneDisplay} / ${COMPANY_PROFILE.whatsappDisplay}`,
  ];

  return lines.filter((line) => line !== null).join("\n");
}

/**
 * Builds a WhatsApp share URL (`https://wa.me/...`) for a project.
 */
export function buildProjectWhatsAppUrl(project, shareUrl, clientPhone = "") {
  const formattedPhone = formatWhatsAppPhone(clientPhone);
  const message = buildProjectShareMessage(project, shareUrl);
  const base = formattedPhone
    ? `https://wa.me/${formattedPhone}`
    : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds the WhatsApp share text for the full Company Profile & Portfolio.
 */
export function buildCompanyProfileShareMessage(
  profileUrl = `${getShareOrigin()}/profile`
) {
  return [
    `*${COMPANY_PROFILE.companyName}*`,
    COMPANY_PROFILE.tagline,
    "",
    `• Domain: ${COMPANY_PROFILE.domain}`,
    `• Company: ${COMPANY_PROFILE.companyName}`,
    `• Founder / Owner: ${COMPANY_PROFILE.founder}`,
    `• Established: ${COMPANY_PROFILE.established}`,
    `• Locations: ${COMPANY_PROFILE.locationsSummary}`,
    `• Phone: ${COMPANY_PROFILE.phoneDisplay}`,
    `• WhatsApp: ${COMPANY_PROFILE.whatsappDisplay}`,
    `• Email: ${COMPANY_PROFILE.email}`,
    "",
    `Explore our Company Profile & Project Portfolio:`,
    profileUrl,
  ].join("\n");
}

/**
 * Builds a WhatsApp share URL for the full Company Profile & Portfolio.
 */
export function buildCompanyProfileWhatsAppUrl(
  profileUrl = `${getShareOrigin()}/profile`,
  clientPhone = ""
) {
  const formattedPhone = formatWhatsAppPhone(clientPhone);
  const message = buildCompanyProfileShareMessage(profileUrl);
  const base = formattedPhone
    ? `https://wa.me/${formattedPhone}`
    : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}
