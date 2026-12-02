import React, { useMemo, useState } from "react";
import { useData } from "../pages/DataContext";
import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import {
  buildProjectShareUrl,
  buildProjectWhatsAppUrl,
  normalizeImageUrl,
} from "../data/companyProfile";

const ProjectCard = ({ project }) => {
  const isDynamic = Boolean(project.isDynamic);
  const detailPath = isDynamic
    ? `/portfolio/project/${encodeURIComponent(project.id)}`
    : `/project/${encodeURIComponent(project.title)}`;

  return (
    <div className="overflow-hidden group h-full bg-white shadow-lg rounded-lg flex flex-col justify-between">
      <div>
        <div className="relative h-64 overflow-hidden">
          <p className="bg-black/50 rounded-sm py-1 px-2 absolute bottom-0 left-0 text-white font-semibold z-10">
            {project.title}
          </p>
          {project.location && (
            <span className="bg-blue-900/80 text-white text-xs font-medium px-2.5 py-1 rounded-full absolute top-3 left-3 z-10">
              {project.location}
            </span>
          )}
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        <div className="p-6 pb-3">
          <p className="text-sm text-gray-600 line-clamp-2 mb-4">
            {project.description || project.fullDescription}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 flex items-center gap-2">
        <Link
          to={detailPath}
          className="px-4 py-2 border rounded-md transition-colors hover:bg-[rgb(25,25,120)] hover:text-white text-sm font-semibold"
        >
          View Project
        </Link>
        {isDynamic && (
          <a
            href={buildProjectWhatsAppUrl(
              project,
              buildProjectShareUrl(project)
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors"
            title="Share on WhatsApp"
          >
            <FaWhatsapp className="text-base" />
            Share
          </a>
        )}
      </div>
    </div>
  );
};

const Projects = () => {
  const { projects, portfolio } = useData();
  const [filter, setFilter] = useState("all");

  const combinedProjects = useMemo(() => {
    const publicDynamic = (portfolio || [])
      .filter((item) => item.visibility === "public")
      .map((item) => ({
        ...item,
        isDynamic: true,
        category: (item.category || "other").toLowerCase(),
        image: normalizeImageUrl(
          item.coverImage || item.photos?.[0] || "/assets/images/modern_home.jpg"
        ),
      }));

    return [...publicDynamic, ...projects];
  }, [portfolio, projects]);

  const filteredProjects =
    filter === "all"
      ? combinedProjects
      : combinedProjects.filter((project) => project.category === filter);

  return (
    <section id="projects" className="py-16 bg-gray-100 mt-[10px] p-8">
      <div className="container mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-bold mb-4">Our Projects</h1>
          <p className="text-gray-600 md:text-2xl md:whitespace-nowrap m-auto">
            Take a look at some of our recent construction projects showcasing our commitment to quality
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex text-xl justify-center gap-2 md:gap-4 mb-12 flex-wrap">
          {["all", "residential", "commercial"].map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-3 py-1.5 border rounded-md ${
                filter === category
                  ? "bg-[rgb(25,25,120)] text-white"
                  : "bg-white text-gray-700 hover:scale-105"
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        <div className="grid md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project, index) => (
            <ProjectCard key={project.id || project.title + index} project={project} />
          ))}
        </div>

        <div className="text-center mt-12 flex flex-wrap justify-center gap-4">
          <Link
            to="/profile"
            className="inline-block px-6 py-4 text-xl md:text-2xl bg-[rgb(25,25,120)] text-white rounded-md transition-colors hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Company Profile & Portfolio
          </Link>
          <a
            href="#contact"
            className="inline-block px-6 py-4 text-xl md:text-2xl border rounded-md transition-colors hover:bg-[rgb(25,25,120)] hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Request a Custom Project"
          >
            Request a Custom Project
          </a>
        </div>
      </div>
    </section>
  );
};

export default Projects;
