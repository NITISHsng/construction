import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Lock,
  MapPin,
  Maximize2,
  Phone,
  Ruler,
  User,
  Video,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CompanyProfileCard from "../components/CompanyProfileCard";
import { auth, db } from "../firebase/firebase";
import { useData } from "./DataContext";
import {
  COMPANY_PROFILE,
  buildProjectShareUrl,
  buildProjectWhatsAppUrl,
  normalizeImageUrl,
  parseVideoUrl,
} from "../data/companyProfile";

const PortfolioProjectDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { portfolio } = useData();

  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const tokenParam = searchParams.get("token") || "";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser || null);
      if (currentUser) {
        try {
          const userSnap = await getDoc(doc(db, "users", currentUser.uid));
          setIsAdmin(userSnap.exists() && userSnap.data()?.isAdmin === true);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    const loadProject = async () => {
      setLoading(true);
      const fromContext = (portfolio || []).find((p) => p.id === id);
      if (fromContext) {
        if (active) {
          setProject(fromContext);
          setLoading(false);
        }
        return;
      }

      try {
        const snap = await getDoc(doc(db, "portfolio", id));
        if (active) {
          if (snap.exists()) {
            setProject({ id: snap.id, ...snap.data() });
          } else {
            setProject(null);
          }
        }
      } catch (error) {
        console.error("Failed to load portfolio project:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProject();
    return () => {
      active = false;
    };
  }, [id, portfolio]);

  const photos = useMemo(() => {
    if (!project) return [];
    const rawList = [
      ...(project.coverImage ? [project.coverImage] : []),
      ...(Array.isArray(project.photos) ? project.photos : []),
    ]
      .map(normalizeImageUrl)
      .filter(Boolean);
    return Array.from(new Set(rawList));
  }, [project]);

  const videos = useMemo(() => {
    if (!project || !Array.isArray(project.videos)) return [];
    return project.videos
      .filter((v) => v && (typeof v === "string" ? v.trim() : v.url?.trim()))
      .map((v, idx) => {
        const rawUrl = typeof v === "string" ? v : v.url;
        const title =
          typeof v === "object" && v.title ? v.title : `Project Video ${idx + 1}`;
        const mediaType = typeof v === "object" ? v.mediaType || "" : "";
        return {
          title,
          ...parseVideoUrl(rawUrl, mediaType),
        };
      });
  }, [project]);

  useEffect(() => {
    if (!lightboxOpen || photos.length === 0) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight")
        setActivePhotoIdx((prev) => (prev + 1) % photos.length);
      if (e.key === "ArrowLeft")
        setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, photos.length]);

  const isAuthorized = useMemo(() => {
    if (!project) return false;
    if (project.visibility !== "private") return true;
    if (isAdmin) return true;
    return Boolean(project.shareToken && tokenParam === project.shareToken);
  }, [project, isAdmin, tokenParam]);

  const shareUrl = useMemo(() => buildProjectShareUrl(project), [project]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Project share link copied!");
    } catch {
      toast.info(shareUrl);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar user={user} />
        <div className="min-h-screen flex items-center justify-center bg-slate-50 pt-20">
          <div className="text-center space-y-3">
            <div className="h-10 w-10 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-gray-600 font-medium">Loading project details...</p>
          </div>
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar user={user} />
        <div className="min-h-screen flex items-center justify-center bg-slate-50 pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Project Not Found
            </h1>
            <p className="text-sm text-gray-600">
              This project link may have been removed or is no longer available.
            </p>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 bg-[#191970] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-800 transition"
            >
              <ArrowLeft size={16} />
              View Company Portfolio
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!isAuthorized) {
    return (
      <>
        <Navbar user={user} />
        <div className="min-h-screen flex items-center justify-center bg-slate-50 pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-lg border border-amber-200 p-8 max-w-lg w-full text-center space-y-4">
            <div className="h-14 w-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <Lock size={28} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              Private Project Preview
            </h1>
            <p className="text-sm text-gray-600">
              This project is set to <strong>Private</strong> by{" "}
              {COMPANY_PROFILE.companyName}. Please request a valid client share
              link on WhatsApp or explore our public portfolio.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                  `Hello ${COMPANY_PROFILE.companyName}, please share the access link for your project.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl transition text-sm"
              >
                <FaWhatsapp className="text-lg" />
                Request Access on WhatsApp
              </a>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 bg-[#191970] hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-xl transition text-sm"
              >
                Public Portfolio
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const heroImage =
    photos[0] || "/assets/images/modern_home.jpg";

  return (
    <>
      <Helmet>
        <title>
          {project.title} | {COMPANY_PROFILE.companyName}
        </title>
        <meta
          name="description"
          content={
            project.description ||
            `${project.title} by ${COMPANY_PROFILE.companyName} (${COMPANY_PROFILE.locationsSummary})`
          }
        />
        <meta
          property="og:title"
          content={`${project.title} — ${COMPANY_PROFILE.companyName}`}
        />
        <meta
          property="og:description"
          content={
            project.description ||
            `Construction project by ${COMPANY_PROFILE.companyName}, founded by ${COMPANY_PROFILE.founder} (Est. ${COMPANY_PROFILE.established}).`
          }
        />
        <meta property="og:image" content={heroImage} />
      </Helmet>

      <Navbar user={user} />

      <main className="min-h-screen bg-slate-50 pt-[60px] pb-24 sm:pb-16 overflow-x-hidden">
        {/* Hero */}
        <section className="relative bg-slate-900 text-white overflow-hidden">
          <img
            src={heroImage}
            alt={project.title}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/40" />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-blue-200 hover:text-white mb-4 sm:mb-6"
            >
              <ArrowLeft size={16} />
              Back to {COMPANY_PROFILE.companyName} Portfolio
            </Link>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              {project.category && (
                <span className="bg-white/15 backdrop-blur px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-wide">
                  {project.category}
                </span>
              )}
              {project.status && (
                <span className="bg-blue-600 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold">
                  {project.status}
                </span>
              )}
              {project.visibility === "private" && (
                <span className="bg-amber-400 text-slate-950 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1">
                  <Lock size={12} />
                  Private Client Preview
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold leading-tight max-w-3xl">
              {project.title}
            </h1>

            {project.location && (
              <p className="mt-2.5 sm:mt-3 text-blue-100 inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base">
                <MapPin size={16} className="text-yellow-400 shrink-0" />
                <span>{project.location}</span>
              </p>
            )}

            {/* Quick Share & Inquiry Buttons */}
            <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              <a
                href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                  `Hello ${COMPANY_PROFILE.companyName}, I saw the project "${project.title}" and would like to know more.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow transition text-sm"
              >
                <FaWhatsapp className="text-lg" />
                Inquire on WhatsApp
              </a>
              <a
                href={buildProjectWhatsAppUrl(project, shareUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-semibold px-4 sm:px-5 py-2.5 rounded-xl shadow transition text-xs sm:text-sm"
              >
                <FaWhatsapp className="text-base sm:text-lg text-green-600" />
                Share Project
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold px-4 py-2.5 rounded-xl border border-white/25 transition text-xs sm:text-sm"
              >
                <Copy size={15} />
                Copy Link
              </button>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-3 sm:px-6 mt-6 sm:mt-10 space-y-6 sm:space-y-12">
          {/* Key Project Metadata Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {project.location && (
              <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-2.5 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                  <MapPin size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-gray-500">Location</p>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                    {project.location}
                  </p>
                </div>
              </div>
            )}
            {project.area && (
              <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-2.5 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                  <Ruler size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-gray-500">Built-up Area</p>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                    {project.area}
                  </p>
                </div>
              </div>
            )}
            {project.completionYear && (
              <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-2.5 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                  <Calendar size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-gray-500">Year</p>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                    {project.completionYear}
                  </p>
                </div>
              </div>
            )}
            {project.clientName && (
              <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-2.5 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                  <User size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-gray-500">Client</p>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                    {project.clientName}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Project Photo Gallery */}
          {photos.length > 0 && (
            <section className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-2xl font-bold text-gray-900">
                  Project Photos ({photos.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  <Maximize2 size={15} />
                  Full Screen
                </button>
              </div>

              <div
                onClick={() => setLightboxOpen(true)}
                className="relative aspect-video rounded-xl overflow-hidden bg-slate-100 cursor-pointer group"
              >
                <img
                  src={photos[activePhotoIdx] || photos[0]}
                  alt={`${project.title} - Photo ${activePhotoIdx + 1}`}
                  className="w-full h-full object-cover"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIdx(
                          (prev) => (prev - 1 + photos.length) % photos.length
                        );
                      }}
                      className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 bg-black/55 hover:bg-black/75 text-white p-1.5 sm:p-2 rounded-full"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIdx((prev) => (prev + 1) % photos.length);
                      }}
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 bg-black/55 hover:bg-black/75 text-white p-1.5 sm:p-2 rounded-full"
                      aria-label="Next photo"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex sm:grid sm:grid-cols-5 md:grid-cols-6 gap-2.5 sm:gap-3 overflow-x-auto pb-1 scrollbar-hide">
                  {photos.map((src, index) => (
                    <button
                      type="button"
                      key={src + index}
                      onClick={() => setActivePhotoIdx(index)}
                      className={`w-20 h-20 sm:w-auto sm:h-auto shrink-0 aspect-square rounded-lg overflow-hidden border-2 transition ${
                        activePhotoIdx === index
                          ? "border-blue-600 ring-2 ring-blue-200"
                          : "border-transparent opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={src}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Project Videos */}
          {videos.length > 0 && (
            <section className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 space-y-4 sm:space-y-5">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Video className="text-blue-700 shrink-0" size={22} />
                Project Walkthrough Videos ({videos.length})
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {videos.map((vid, idx) => (
                  <div
                    key={vid.originalUrl + idx}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
                  >
                    {vid.type === "iframe" ? (
                      <div className="aspect-video bg-black">
                        <iframe
                          src={vid.embedUrl}
                          title={vid.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : vid.type === "video" ? (
                      <div className="aspect-video bg-black">
                        <video
                          src={vid.embedUrl}
                          controls
                          className="w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video flex flex-col items-center justify-center p-6 text-center bg-slate-100 gap-3">
                        <Video size={36} className="text-blue-700" />
                        <p className="text-sm font-medium text-gray-700">
                          {vid.title}
                        </p>
                        <a
                          href={vid.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#191970] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-800"
                        >
                          Open Video Link
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    )}
                    <div className="px-4 py-2.5 flex items-center justify-between text-sm bg-white border-t border-slate-200">
                      <span className="font-semibold text-gray-800 truncate">
                        {vid.title}
                      </span>
                      <span className="text-xs text-blue-700 font-medium shrink-0 ml-2">
                        {vid.platform}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Description & Highlights */}
          <section className="bg-white rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm border border-slate-200 space-y-5 sm:space-y-6">
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 mb-2.5 sm:mb-3">
                About This Project
              </h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {Array.isArray(project.highlights) &&
              project.highlights.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">
                    Key Project Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.highlights.map((highlight, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3"
                      >
                        <CheckCircle2
                          size={18}
                          className="text-green-600 shrink-0 mt-0.5"
                        />
                        <span className="text-sm text-gray-800">
                          {highlight}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
              <a
                href={`tel:${COMPANY_PROFILE.phoneHref}`}
                className="inline-flex items-center justify-center gap-2 bg-[#191970] hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-xl transition text-sm"
              >
                <Phone size={16} />
                Call {COMPANY_PROFILE.phoneDisplay}
              </a>
              <a
                href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                  `Hello ${COMPANY_PROFILE.companyName}, I want an estimate for a project similar to "${project.title}".`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl transition text-sm"
              >
                <FaWhatsapp className="text-lg" />
                Request Estimate on WhatsApp
              </a>
            </div>
          </section>

          {/* Embedded Company Profile Card */}
          <section>
            <CompanyProfileCard showPortfolioLink={true} />
          </section>
        </div>
      </main>

      {/* Lightbox Modal */}
      {lightboxOpen && photos.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 p-2 rounded-full"
            aria-label="Close lightbox"
          >
            <X size={24} />
          </button>

          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActivePhotoIdx(
                  (prev) => (prev - 1 + photos.length) % photos.length
                );
              }}
              className="absolute left-4 text-white bg-white/10 hover:bg-white/20 p-3 rounded-full"
              aria-label="Previous image"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <img
            src={photos[activePhotoIdx]}
            alt={`${project.title} - Fullscreen`}
            className="max-h-[85vh] max-w-[92vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />

          {photos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActivePhotoIdx((prev) => (prev + 1) % photos.length);
              }}
              className="absolute right-4 text-white bg-white/10 hover:bg-white/20 p-3 rounded-full"
              aria-label="Next image"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </div>
      )}

      {/* Sticky Mobile Action Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${COMPANY_PROFILE.phoneHref}`}
            className="inline-flex items-center justify-center gap-1.5 bg-[#191970] text-white text-xs font-semibold py-2.5 px-3 rounded-xl"
          >
            <Phone size={14} />
            Call Now
          </a>
          <a
            href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
              `Hello ${COMPANY_PROFILE.companyName}, I saw "${project.title}" and want an estimate.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 bg-green-600 text-white text-xs font-semibold py-2.5 px-3 rounded-xl"
          >
            <FaWhatsapp className="text-sm" />
            WhatsApp Inquiry
          </a>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default PortfolioProjectDetails;
