import React, { useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { toast } from "react-toastify";
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  Image as ImageIcon,
  Lock,
  MapPin,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { db } from "../../../firebase/firebase";
import { useData } from "../../../pages/DataContext";
import {
  COMPANY_PROFILE,
  buildCompanyProfileWhatsAppUrl,
  buildProjectShareUrl,
  buildProjectWhatsAppUrl,
  generateShareToken,
  getShareOrigin,
  normalizeImageUrl,
  parseVideoUrl,
} from "../../../data/companyProfile";

const EMPTY_FORM = {
  title: "",
  category: "residential",
  status: "Completed",
  location: "Siliguri, West Bengal",
  clientName: "",
  area: "",
  completionYear: String(new Date().getFullYear()),
  description: "",
  highlightsText: "",
  visibility: "public",
  coverImage: "",
  photos: [],
  videos: [],
};

export default function PortfolioManagement() {
  const { portfolio, setPortfolio } = useData();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Media link input states
  const [photoLinkInput, setPhotoLinkInput] = useState("");
  const [videoLinkInput, setVideoLinkInput] = useState("");
  const [videoTitleInput, setVideoTitleInput] = useState("");

  // Filters
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Client WhatsApp number modal / quick-send state
  const [companyClientPhone, setCompanyClientPhone] = useState("");
  const [shareModalProject, setShareModalProject] = useState(null);
  const [projectClientPhone, setProjectClientPhone] = useState("");

  const profileUrl = `${getShareOrigin()}/profile`;

  const stats = useMemo(() => {
    const items = portfolio || [];
    const publicCount = items.filter((i) => i.visibility === "public").length;
    const privateCount = items.filter((i) => i.visibility === "private").length;
    return {
      total: items.length,
      publicCount,
      privateCount,
    };
  }, [portfolio]);

  const filteredPortfolio = useMemo(() => {
    return (portfolio || []).filter((item) => {
      const matchesVis =
        visibilityFilter === "all" || item.visibility === visibilityFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      return matchesVis && matchesSearch;
    });
  }, [portfolio, visibilityFilter, searchTerm]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setPhotoLinkInput("");
    setVideoLinkInput("");
    setVideoTitleInput("");
    setShowForm(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || "",
      category: item.category || "residential",
      status: item.status || "Completed",
      location: item.location || "",
      clientName: item.clientName || "",
      area: item.area || "",
      completionYear: item.completionYear || "",
      description: item.description || "",
      highlightsText: Array.isArray(item.highlights)
        ? item.highlights.join("\n")
        : "",
      visibility: item.visibility || "public",
      coverImage: item.coverImage || item.photos?.[0] || "",
      photos: Array.isArray(item.photos) ? item.photos : [],
      videos: Array.isArray(item.videos) ? item.videos : [],
    });
    setPhotoLinkInput("");
    setVideoLinkInput("");
    setVideoTitleInput("");
    setShowForm(true);
  };

  const handleAddPhotoLink = () => {
    const cleaned = normalizeImageUrl(photoLinkInput);
    if (!cleaned) {
      toast.warning("Please paste a valid photo URL.");
      return;
    }
    if (!/^https?:\/\//i.test(cleaned) && !cleaned.startsWith("/")) {
      toast.warning("Photo link should start with http:// or https://");
      return;
    }

    setFormData((prev) => {
      const updatedPhotos = prev.photos.includes(cleaned)
        ? prev.photos
        : [...prev.photos, cleaned];
      return {
        ...prev,
        photos: updatedPhotos,
        coverImage: prev.coverImage || cleaned,
      };
    });
    setPhotoLinkInput("");
  };

  const handleRemovePhoto = (urlToRemove) => {
    setFormData((prev) => {
      const nextPhotos = prev.photos.filter((u) => u !== urlToRemove);
      return {
        ...prev,
        photos: nextPhotos,
        coverImage:
          prev.coverImage === urlToRemove ? nextPhotos[0] || "" : prev.coverImage,
      };
    });
  };

  const handleAddVideoLink = () => {
    const raw = videoLinkInput.trim();
    if (!raw) {
      toast.warning("Please paste a video link.");
      return;
    }
    if (!/^https?:\/\//i.test(raw)) {
      toast.warning("Video link should start with http:// or https://");
      return;
    }

    const parsed = parseVideoUrl(raw);
    const title =
      videoTitleInput.trim() ||
      `${parsed.platform} Video ${formData.videos.length + 1}`;

    setFormData((prev) => ({
      ...prev,
      videos: [...prev.videos, { url: raw, title }],
    }));
    setVideoLinkInput("");
    setVideoTitleInput("");
  };

  const handleRemoveVideo = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      videos: prev.videos.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Project Title and Description are required.");
      return;
    }

    setSaving(true);
    const existingItem = editingId
      ? (portfolio || []).find((p) => p.id === editingId)
      : null;

    const highlights = formData.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      status: formData.status,
      location: formData.location.trim(),
      clientName: formData.clientName.trim(),
      area: formData.area.trim(),
      completionYear: formData.completionYear.trim(),
      description: formData.description.trim(),
      highlights,
      visibility: formData.visibility,
      coverImage:
        normalizeImageUrl(formData.coverImage) || formData.photos[0] || "",
      photos: formData.photos,
      videos: formData.videos,
      shareToken: existingItem?.shareToken || generateShareToken(),
      updatedAt: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "portfolio", editingId), payload);
        setPortfolio((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...payload } : item
          )
        );
        toast.success("Portfolio project updated!");
      } else {
        const createdPayload = {
          ...payload,
          createdAt: new Date().toISOString(),
        };
        const docRef = await addDoc(collection(db, "portfolio"), createdPayload);
        setPortfolio((prev) => [{ id: docRef.id, ...createdPayload }, ...prev]);
        toast.success("Portfolio project added!");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
    } catch (error) {
      console.error("Error saving portfolio project:", error);
      toast.error("Failed to save project. Check Firestore permissions.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (item) => {
    const nextVisibility =
      item.visibility === "private" ? "public" : "private";
    const shareToken = item.shareToken || generateShareToken();

    try {
      await updateDoc(doc(db, "portfolio", item.id), {
        visibility: nextVisibility,
        shareToken,
        updatedAt: new Date().toISOString(),
      });
      setPortfolio((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? { ...p, visibility: nextVisibility, shareToken }
            : p
        )
      );
      toast.success(
        `Project is now ${
          nextVisibility === "public"
            ? "Public (visible on website)"
            : "Private (shareable via secret link only)"
        }`
      );
    } catch (error) {
      console.error("Error updating visibility:", error);
      toast.error("Failed to update visibility.");
    }
  };

  const handleDeleteProject = async (item) => {
    const confirmed = window.confirm(
      `Delete "${item.title}" from your portfolio? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "portfolio", item.id));
      setPortfolio((prev) => prev.filter((p) => p.id !== item.id));
      toast.success("Project deleted.");
    } catch (error) {
      console.error("Error deleting portfolio project:", error);
      toast.error("Failed to delete project.");
    }
  };

  const handleCopyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied!`);
    } catch {
      toast.info(text);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">
            Portfolio & Client Share
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Add projects with photo/video links, set Public or Private, and
            share directly with clients on WhatsApp.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-xl shadow transition"
        >
          <Plus size={18} />
          Add Portfolio Project
        </button>
      </div>

      {/* Official Company Profile Share Banner */}
      <div className="bg-gradient-to-r from-[#191970] to-blue-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block text-xs font-bold uppercase tracking-wider bg-yellow-400 text-blue-950 px-2.5 py-0.5 rounded-full">
              Company Profile Link (WhatsApp Ready)
            </span>
            <h2 className="text-xl font-bold">{COMPANY_PROFILE.companyName}</h2>
            <p className="text-blue-100 text-sm">
              Founder: <strong>{COMPANY_PROFILE.founder}</strong> • Est.{" "}
              <strong>{COMPANY_PROFILE.established}</strong> • Locations:{" "}
              <strong>{COMPANY_PROFILE.locationsSummary}</strong> • Domain:{" "}
              <strong>{COMPANY_PROFILE.domain}</strong>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="tel"
              value={companyClientPhone}
              onChange={(e) => setCompanyClientPhone(e.target.value)}
              placeholder="Client WhatsApp (optional)"
              className="px-3.5 py-2 rounded-xl bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <a
              href={buildCompanyProfileWhatsAppUrl(
                profileUrl,
                companyClientPhone
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition"
            >
              <FaWhatsapp className="text-lg" />
              Share Profile
            </a>
            <button
              type="button"
              onClick={() => handleCopyText(profileUrl, "Company profile link")}
              className="inline-flex items-center justify-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-semibold px-3.5 py-2 rounded-xl border border-white/25 text-sm transition"
            >
              <Copy size={15} />
              Copy
            </button>
            <a
              href="/profile"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-white text-blue-900 hover:bg-blue-50 font-semibold px-3.5 py-2 rounded-xl text-sm transition"
            >
              <ExternalLink size={15} />
              Open
            </a>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase">
            Total Portfolio Projects
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-green-200 shadow-sm">
          <p className="text-xs font-medium text-green-700 uppercase">
            Public Projects
          </p>
          <p className="text-2xl font-bold text-green-700 mt-1">
            {stats.publicCount}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-amber-200 shadow-sm">
          <p className="text-xs font-medium text-amber-700 uppercase">
            Private Client Projects
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {stats.privateCount}
          </p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSaveProject}
          className="bg-white rounded-2xl p-6 shadow-md border border-blue-200 space-y-6"
        >
          <div className="flex items-center justify-between border-b pb-4">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId ? "Edit Portfolio Project" : "Add New Portfolio Project"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. G+3 Luxury Villa, Fulbari"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Visibility *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({ ...p, visibility: "public" }))
                  }
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                    formData.visibility === "public"
                      ? "bg-green-50 border-green-500 text-green-800"
                      : "bg-white border-gray-300 text-gray-600"
                  }`}
                >
                  <Globe size={16} />
                  Public
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({ ...p, visibility: "private" }))
                  }
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                    formData.visibility === "private"
                      ? "bg-amber-50 border-amber-500 text-amber-800"
                      : "bg-white border-gray-300 text-gray-600"
                  }`}
                >
                  <Lock size={16} />
                  Private
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.visibility === "public"
                  ? "Visible to everyone on your website & profile."
                  : "Hidden from public gallery; shareable only via private WhatsApp link."}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, category: e.target.value }))
                }
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="renovation">Renovation</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="interior">Interior</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Planning">Planning</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="e.g. Siliguri / Islampur, West Bengal"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Client Name (Optional)
              </label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, clientName: e.target.value }))
                }
                placeholder="e.g. Mr. Sharma"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Built-up Area (Optional)
              </label>
              <input
                type="text"
                value={formData.area}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, area: e.target.value }))
                }
                placeholder="e.g. 2,800 sq. ft."
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Completion / Target Year
              </label>
              <input
                type="text"
                value={formData.completionYear}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, completionYear: e.target.value }))
                }
                placeholder="e.g. 2025"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Project Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Describe architecture, materials, scope of work, and key client benefits..."
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Key Highlights (Optional — one per line)
            </label>
            <textarea
              rows={3}
              value={formData.highlightsText}
              onChange={(e) =>
                setFormData((p) => ({ ...p, highlightsText: e.target.value }))
              }
              placeholder={"RCC Earthquake-resistant structure\nPremium vitrified & marble flooring\nTurnkey electrical & plumbing"}
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Dedicated Project Thumbnail / Cover Image */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-gray-800">
              <Star size={18} className="text-yellow-500" />
              <span>Project Thumbnail (Cover Image Link)</span>
            </div>
            <p className="text-xs text-gray-500">
              Paste a direct image link or Google Drive image link for the main project thumbnail. (Optional — defaults to your first photo if left blank.)
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <input
                type="url"
                value={formData.coverImage}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    coverImage: normalizeImageUrl(e.target.value),
                  }))
                }
                placeholder="https://... (Project Thumbnail URL)"
                className="flex-1 w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
              />
              {formData.coverImage && (
                <div className="flex items-center gap-2 shrink-0">
                  <img
                    src={normalizeImageUrl(formData.coverImage)}
                    alt="Thumbnail preview"
                    className="h-12 w-16 object-cover rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({ ...p, coverImage: "" }))
                    }
                    className="text-xs text-red-600 hover:text-red-800 font-semibold"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Photo Links Manager */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-gray-800">
              <ImageIcon size={18} className="text-blue-700" />
              <span>Photos by Link</span>
            </div>
            <p className="text-xs text-gray-500">
              Paste direct image URLs or Google Drive share links. Click the star
              on any photo to set it as the Cover Image.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={photoLinkInput}
                onChange={(e) => setPhotoLinkInput(e.target.value)}
                placeholder="https://... (Image URL or Google Drive link)"
                className="flex-1 bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddPhotoLink}
                className="inline-flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-xl text-sm"
              >
                <Plus size={16} />
                Add Photo
              </button>
            </div>

            {formData.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
                {formData.photos.map((url, idx) => {
                  const isCover = formData.coverImage === url;
                  return (
                    <div
                      key={url + idx}
                      className={`relative rounded-xl overflow-hidden border-2 bg-white ${
                        isCover ? "border-yellow-400" : "border-slate-200"
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-24 object-cover"
                      />
                      <div className="flex items-center justify-between px-2 py-1 bg-white text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({ ...p, coverImage: url }))
                          }
                          className={`inline-flex items-center gap-1 font-medium ${
                            isCover ? "text-yellow-600" : "text-gray-500"
                          }`}
                          title="Set as cover image"
                        >
                          <Star
                            size={13}
                            className={isCover ? "fill-yellow-400" : ""}
                          />
                          {isCover ? "Cover" : "Set Cover"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(url)}
                          className="text-red-600 hover:text-red-800"
                          title="Remove photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Video Links Manager */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-gray-800">
              <Video size={18} className="text-blue-700" />
              <span>Videos by Link</span>
            </div>
            <p className="text-xs text-gray-500">
              Supports YouTube, YouTube Shorts, Vimeo, Google Drive video links,
              or direct .mp4 links.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={videoTitleInput}
                onChange={(e) => setVideoTitleInput(e.target.value)}
                placeholder="Video title (optional)"
                className="bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
              />
              <input
                type="url"
                value={videoLinkInput}
                onChange={(e) => setVideoLinkInput(e.target.value)}
                placeholder="https://youtube.com/... or video URL"
                className="bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddVideoLink}
                className="inline-flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2 rounded-xl text-sm"
              >
                <Plus size={16} />
                Add Video
              </button>
            </div>

            {formData.videos.length > 0 && (
              <div className="space-y-2 pt-2">
                {formData.videos.map((vid, idx) => {
                  const rawUrl = typeof vid === "string" ? vid : vid.url;
                  const parsed = parseVideoUrl(rawUrl);
                  return (
                    <div
                      key={rawUrl + idx}
                      className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 truncate">
                          {vid.title || `Video ${idx + 1}`}{" "}
                          <span className="text-xs font-normal text-blue-700 ml-1">
                            ({parsed.platform})
                          </span>
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {rawUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveVideo(idx)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Remove video"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl shadow transition disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Save Changes"
                : "Create Project"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-6 py-2.5 rounded-xl transition"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "public", label: "Public" },
            { id: "private", label: "Private" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVisibilityFilter(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                visibilityFilter === tab.id
                  ? "bg-blue-700 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Portfolio Cards */}
      {filteredPortfolio.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm space-y-3">
          <p className="text-lg font-semibold text-gray-800">
            No portfolio projects yet
          </p>
          <p className="text-sm text-gray-500">
            Click &ldquo;Add Portfolio Project&rdquo; to create your first
            client-shareable project with photo and video links.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPortfolio.map((item) => {
            const coverSrc = normalizeImageUrl(
              item.coverImage ||
                item.photos?.[0] ||
                "/assets/images/modern_home.jpg"
            );
            const shareUrl = buildProjectShareUrl(item);
            const isPrivate = item.visibility === "private";

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col"
              >
                <div className="relative h-48 bg-slate-200">
                  <img
                    src={coverSrc}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(item)}
                      title="Click to toggle Public / Private"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shadow cursor-pointer transition ${
                        isPrivate
                          ? "bg-amber-400 text-amber-950 hover:bg-amber-300"
                          : "bg-green-500 text-white hover:bg-green-600"
                      }`}
                    >
                      {isPrivate ? <Lock size={12} /> : <Globe size={12} />}
                      {isPrivate ? "Private" : "Public"}
                    </button>
                    {item.status && (
                      <span className="bg-black/65 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                        {item.status}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-black/65 text-white text-xs px-2.5 py-1 rounded-full">
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon size={12} />
                      {item.photos?.length || 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Video size={12} />
                      {item.videos?.length || 0}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-blue-700">
                        {item.category}
                      </span>
                      {item.completionYear && (
                        <span className="text-xs text-gray-500">
                          {item.completionYear}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {item.title}
                    </h3>
                    {item.location && (
                      <p className="text-xs text-gray-600 flex items-center gap-1">
                        <MapPin size={13} />
                        {item.location}
                      </p>
                    )}
                    <p className="text-sm text-gray-600 line-clamp-2 pt-1">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-3 border-t border-gray-100">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShareModalProject(item);
                          setProjectClientPhone("");
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition"
                      >
                        <FaWhatsapp className="text-base" />
                        WhatsApp Share
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            shareUrl,
                            isPrivate ? "Private share link" : "Project link"
                          )
                        }
                        className="inline-flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 text-gray-800 text-xs font-semibold py-2 px-3 rounded-xl transition"
                        title="Copy Share Link"
                      >
                        <Copy size={14} />
                        Copy
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 px-2 py-1"
                      >
                        <Eye size={14} />
                        Preview
                      </a>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 hover:bg-gray-100 px-2.5 py-1.5 rounded-lg transition"
                        >
                          <Edit3 size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* WhatsApp Client Share Modal */}
      {shareModalProject && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShareModalProject(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FaWhatsapp className="text-green-600 text-xl" />
                Share Project via WhatsApp
              </h3>
              <button
                type="button"
                onClick={() => setShareModalProject(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm">
              <p className="font-bold text-gray-900">
                {shareModalProject.title}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Visibility:{" "}
                <strong className="uppercase">
                  {shareModalProject.visibility}
                </strong>{" "}
                • Includes {COMPANY_PROFILE.companyName} details
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Client WhatsApp Number (optional)
              </label>
              <input
                type="tel"
                value={projectClientPhone}
                onChange={(e) => setProjectClientPhone(e.target.value)}
                placeholder="e.g. 9876543210 (leave blank to pick contact)"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <a
                href={buildProjectWhatsAppUrl(
                  shareModalProject,
                  buildProjectShareUrl(shareModalProject),
                  projectClientPhone
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition"
              >
                <Send size={15} />
                Open WhatsApp
              </a>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    buildProjectShareUrl(shareModalProject),
                    "Share link"
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-gray-800 font-semibold py-2.5 px-4 rounded-xl text-sm transition"
              >
                <Copy size={15} />
                Copy Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
