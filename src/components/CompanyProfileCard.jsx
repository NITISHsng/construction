import React from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Calendar,
  Copy,
  Globe,
  Mail,
  MapPin,
  Phone,
  Share2,
  UserCheck,
  ExternalLink,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  COMPANY_PROFILE,
  buildCompanyProfileShareMessage,
  buildCompanyProfileWhatsAppUrl,
  getShareOrigin,
} from "../data/companyProfile";

const CompanyProfileCard = ({ showPortfolioLink = false }) => {
  const profileUrl = `${getShareOrigin()}/profile`;

  const handleCopyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      toast.success("Company profile link copied!");
    } catch {
      toast.info(profileUrl);
    }
  };

  const handleCopyWhatsAppText = async () => {
    try {
      await navigator.clipboard.writeText(
        buildCompanyProfileShareMessage(profileUrl)
      );
      toast.success("Company details & link copied for WhatsApp!");
    } catch {
      toast.error("Could not copy text.");
    }
  };

  const details = [
    {
      icon: Globe,
      label: "Domain",
      value: COMPANY_PROFILE.domain,
      href: COMPANY_PROFILE.websiteUrl,
    },
    {
      icon: Building2,
      label: "Company",
      value: COMPANY_PROFILE.companyName,
    },
    {
      icon: UserCheck,
      label: "Founder / Owner",
      value: COMPANY_PROFILE.founder,
    },
    {
      icon: Calendar,
      label: "Established",
      value: COMPANY_PROFILE.established,
    },
    {
      icon: MapPin,
      label: "Locations",
      value: COMPANY_PROFILE.locationsSummary,
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#191970] via-blue-900 to-blue-700 text-white p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src="/logo.png"
              alt="SinghaInfra & Co."
              className="h-16 w-16 md:h-20 md:w-20 object-contain bg-white rounded-xl p-2 shadow"
            />
            <div>
              <span className="inline-block text-xs uppercase tracking-wider bg-yellow-400 text-blue-950 font-bold px-2.5 py-0.5 rounded-full mb-2">
                Official Company Profile
              </span>
              <h2 className="text-2xl md:text-3xl font-bold">
                {COMPANY_PROFILE.companyName}
              </h2>
              <p className="text-blue-100 text-sm md:text-base mt-0.5">
                {COMPANY_PROFILE.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={buildCompanyProfileWhatsAppUrl(profileUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition text-sm"
            >
              <FaWhatsapp className="text-lg" />
              Share Profile on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopyProfileLink}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold px-4 py-2.5 rounded-xl border border-white/25 transition text-sm"
            >
              <Copy size={16} />
              Copy Link
            </button>
          </div>
        </div>
      </div>

      {/* Company Facts Grid */}
      <div className="p-6 md:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {details.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5"
              >
                <div className="flex items-center gap-2 text-blue-800 text-xs font-semibold uppercase tracking-wide">
                  <Icon size={15} />
                  <span>{item.label}</span>
                </div>
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-900 font-bold text-sm md:text-base hover:text-blue-700 inline-flex items-center gap-1 break-all"
                  >
                    {item.value}
                    <ExternalLink size={13} className="shrink-0" />
                  </a>
                ) : (
                  <p className="text-gray-900 font-bold text-sm md:text-base">
                    {item.value}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact & Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-5 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
            <a
              href={`tel:${COMPANY_PROFILE.phoneHref}`}
              className="inline-flex items-center gap-1.5 hover:text-blue-700 font-medium"
            >
              <Phone size={16} className="text-blue-700" />
              {COMPANY_PROFILE.phoneDisplay}
            </a>
            <a
              href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${COMPANY_PROFILE.companyName}, I would like to discuss a construction project.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-green-700 font-medium"
            >
              <FaWhatsapp className="text-green-600 text-base" />
              {COMPANY_PROFILE.whatsappDisplay}
            </a>
            <a
              href={`mailto:${COMPANY_PROFILE.email}`}
              className="inline-flex items-center gap-1.5 hover:text-blue-700 font-medium"
            >
              <Mail size={16} className="text-blue-700" />
              {COMPANY_PROFILE.email}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyWhatsAppText}
              className="inline-flex items-center gap-1.5 text-sm font-semibold px-3.5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              <Share2 size={15} />
              Copy WhatsApp Text
            </button>
            {showPortfolioLink && (
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-[#191970] text-white hover:bg-blue-800 transition"
              >
                View Full Company Portfolio
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfileCard;
