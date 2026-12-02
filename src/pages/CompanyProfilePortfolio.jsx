import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { onAuthStateChanged } from "firebase/auth";
import {
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  MapPin,
  Search,
  Video,
  ArrowRight,
  Phone,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CompanyProfileCard from "../components/CompanyProfileCard";
import { auth } from "../firebase/firebase";
import { useData } from "./DataContext";
import {
  COMPANY_PROFILE,
  buildProjectShareUrl,
  buildProjectWhatsAppUrl,
  normalizeImageUrl,
} from "../data/companyProfile";

const CATEGORIES = [
  "all",
  "residential",
  "commercial",
  "renovation",
  "infrastructure",
  "interior",
  "other",
];

const CompanyProfilePortfolio = () => {
  const { portfolio, portfolioLoading } = useData();
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
    });
    return () => unsubscribe();
  }, []);

  const publicProjects = useMemo(() => {
    return (portfolio || []).filter((item) => item.visibility === "public");
  }, [portfolio]);

  const filteredProjects = useMemo(() => {
    return publicProjects.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" ||
        (item.category || "").toLowerCase() === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [publicProjects, selectedCategory, searchQuery]);

  return (
    <>
      <Helmet>
        <title>
          {COMPANY_PROFILE.companyName} | Company Profile & Project Portfolio
        </title>
        <meta
          name="description"
          content={`${COMPANY_PROFILE.companyName} — Founded by ${COMPANY_PROFILE.founder} in ${COMPANY_PROFILE.established}. Construction & Infrastructure portfolio across ${COMPANY_PROFILE.locationsSummary}.`}
        />
        <meta property="og:title" content={`${COMPANY_PROFILE.companyName} — Profile & Portfolio`} />
        <meta
          property="og:description"
          content={`Founder: ${COMPANY_PROFILE.founder} | Est. ${COMPANY_PROFILE.established} | Locations: ${COMPANY_PROFILE.locationsSummary} | ${COMPANY_PROFILE.domain}`}
        />
        <meta property="og:url" content={`${COMPANY_PROFILE.websiteUrl}/profile`} />
      </Helmet>

      <Navbar user={user} />

      <main className="min-h-screen bg-slate-50 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Official Company Profile Card */}
          <CompanyProfileCard />

          {/* Offices & Services Overview */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 lg:col-span-2">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="text-blue-700" size={22} />
                Our Core Construction Services
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COMPANY_PROFILE.services.map((service) => (
                  <div
                    key={service}
                    className="flex items-center gap-2.5 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-green-600 shrink-0"
                    />
                    <span className="text-sm font-medium text-gray-800">
                      {service}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="text-blue-700" size={22} />
                  Our Presence
                </h3>
                <div className="space-y-3">
                  {COMPANY_PROFILE.offices.map((office) => (
                    <div
                      key={office.city}
                      className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5"
                    >
                      <p className="text-sm font-bold text-blue-900">
                        {office.label}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {office.address}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <a
                  href={`tel:${COMPANY_PROFILE.phoneHref}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#191970] hover:bg-blue-800 text-white text-sm font-semibold py-2.5 px-3 rounded-xl transition"
                >
                  <Phone size={15} />
                  Call Us
                </a>
                <a
                  href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                    `Hello ${COMPANY_PROFILE.companyName}, I viewed your company profile on ${COMPANY_PROFILE.domain} and want to discuss a project.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2.5 px-3 rounded-xl transition"
                >
                  <FaWhatsapp className="text-base" />
                  WhatsApp
                </a>
              </div>
            </div>
          </section>

          {/* Dynamic Portfolio Section */}
          <section id="portfolio-showcase" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
                  Live Project Portfolio
                </span>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
                  Featured Projects
                </h1>
                <p className="text-gray-600 mt-1">
                  Browse our completed and ongoing construction works with photos
                  and walkthrough videos.
                </p>
              </div>

              {/* Search */}
              <div className="relative w-full md:w-72">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search project or location..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition ${
                    selectedCategory === category
                      ? "bg-[#191970] text-white shadow"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Grid */}
            {portfolioLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl h-80 animate-pulse border border-gray-200"
                  />
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm">
                <Building2 className="mx-auto text-gray-400 mb-3" size={40} />
                <h3 className="text-xl font-semibold text-gray-800">
                  {publicProjects.length === 0
                    ? "Portfolio Projects Coming Soon"
                    : "No Matching Projects Found"}
                </h3>
                <p className="text-gray-500 mt-1 max-w-md mx-auto text-sm">
                  {publicProjects.length === 0
                    ? "Public portfolio projects added by our team will appear here automatically."
                    : "Try clearing your search or selecting another category."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((item) => {
                  const coverSrc = normalizeImageUrl(
                    item.coverImage || item.photos?.[0] || "/assets/images/modern_home.jpg"
                  );
                  const photoCount = item.photos?.length || 0;
                  const videoCount = item.videos?.length || 0;
                  const shareUrl = buildProjectShareUrl(item);

                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 overflow-hidden flex flex-col"
                    >
                      <Link
                        to={`/portfolio/project/${encodeURIComponent(item.id)}`}
                        className="relative h-56 overflow-hidden block group bg-slate-200"
                      >
                        <img
                          src={coverSrc}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          {item.category && (
                            <span className="bg-white/90 text-gray-900 text-xs font-bold px-2.5 py-1 rounded-full capitalize">
                              {item.category}
                            </span>
                          )}
                          {item.status && (
                            <span className="bg-blue-700/90 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                              {item.status}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                          <h2 className="text-lg font-bold leading-snug line-clamp-2">
                            {item.title}
                          </h2>
                          <div className="flex items-center gap-2 shrink-0 text-xs bg-black/55 px-2.5 py-1 rounded-full">
                            {photoCount > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <ImageIcon size={13} />
                                {photoCount}
                              </span>
                            )}
                            {videoCount > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <Video size={13} />
                                {videoCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          {item.location && (
                            <p className="text-xs font-medium text-blue-700 flex items-center gap-1 mb-2">
                              <MapPin size={14} />
                              {item.location}
                            </p>
                          )}
                          <p className="text-sm text-gray-600 line-clamp-3">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                          <Link
                            to={`/portfolio/project/${encodeURIComponent(item.id)}`}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#191970] hover:bg-blue-800 text-white text-sm font-semibold py-2.5 px-3 rounded-xl transition"
                          >
                            View Details
                            <ArrowRight size={15} />
                          </Link>
                          <a
                            href={buildProjectWhatsAppUrl(item, shareUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Share this project on WhatsApp"
                            className="inline-flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 px-3.5 rounded-xl transition"
                          >
                            <FaWhatsapp className="text-lg" />
                            <span className="hidden sm:inline">Share</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default CompanyProfilePortfolio;
