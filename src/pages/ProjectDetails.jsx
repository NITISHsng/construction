import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useData } from "./DataContext";

import { MapPin, User } from "lucide-react";
import { Helmet } from "react-helmet-async";
const ProjectDetails = () => {
  const { projects } = useData();
  const { title } = useParams();
  const decodedTitle = decodeURIComponent(title);
  const project = projects.find((p) => p.title === decodedTitle);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentView, setCurrentView] = useState("front");
  useEffect(() => {
    if (project?.images?.length > 0) {
      setSelectedImage({
        src: project.images[0],
        alt: `${project.title} - Image 1`,
        view: "Main",
      });
    }
  }, [project]);


  if (!project) {
    return <div className="p-6 text-center text-red-500">Project not found.</div>;
  }

  const { title: projectTitle, fullDescription, place, ownerName, images, imageDetails,category } = project;

  return (
<>

            <Helmet>
        <meta charSet="utf-8" />
        <title>{projectTitle} || {category} | SinghaInfra | Best Construction Company in Siliguri & Islampur</title>
            <meta name="author" content="SinghaInfra"/>
       <meta
  name="description"
  content={fullDescription}
/>

        <meta
          name="keywords"
          content="SinghaInfra, construction company, infrastructure, Siliguri, Islampur, residential construction, commercial construction, infrastructure projects, building services, best construction company in Siliguri, best construction company in Islampur"
        />
        <meta name="author" content="SinghaInfra" />
              <meta property="og:url" content="https://www.singhainfra.in/project" />
      </Helmet>

    <div className="min-h-screen bg-white text-gray-800">
      {/* Hero Section */}
      <div className="relative w-full lg:h-[30vh] md:h-[50vw] overflow-hidden">
        <img
          src={project.image}
          alt={projectTitle}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
        <div className="relative z-10 container mx-auto h-full flex items-end pb-20 px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-white max-w-3xl">
            {projectTitle}
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto py-12 px-4 md:px-6">
        <div className="space-y-12">
            {/* Image Gallery */}
            {selectedImage && (
              <div className="space-y-6">
                <div className="aspect-video rounded-lg overflow-hidden shadow-md border">
                  <img
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-5 gap-4">
                  {images?.map((img, index) => (
                    <div
                      key={index}
                      onClick={() =>
                        setSelectedImage({
                          src: img,
                          alt: `${projectTitle} - Image ${index + 1}`,
                          view: `View ${index + 1}`,
                        })
                      }
                      className={`cursor-pointer rounded-md overflow-hidden aspect-square relative group ${
                        selectedImage.src === img ? "ring-2 ring-blue-500" : ""
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center p-1.5 group-hover:bg-black/80">
                        View {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Perspective Views */}
            <div>
              <div className="mb-4">
                <img
                  src={imageDetails[currentView]}
                  alt={`${currentView} view`}
                  className="w-full h-96 object-cover rounded-xl shadow-lg"
                />
              </div>

              <div className="flex gap-4 justify-center">
                {Object.entries(imageDetails).map(([key, url]) => (
                  <div
                    key={key}
                    onClick={() => setCurrentView(key)}
                    className={`cursor-pointer border rounded-xl overflow-hidden shadow ${
                      currentView === key ? "ring-4 ring-blue-500" : ""
                    }`}
                  >
                    <div className="relative md:w-40 md:h-50 sm:w-25 sm:h-30 w-16 h-20 overflow-hidden">
                      <img src={url} alt={key} className="absolute h-full w-full object-cover" />
                      <div className="absolute left-0 w-full flex justify-center text-white capitalize text-bold hover:bg-black/80 bg-black/50 py-1 bottom-0">
                        {key}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-2xl font-semibold mb-4">Location & Details</h2>
              <div className="space-y-6 border p-6 rounded-lg shadow-md">
                <div>
                  <h3 className="text-xl font-semibold mb-3">About this Building</h3>
                  <p className="text-gray-600 leading-relaxed">{fullDescription}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center space-x-3 bg-gray-100 p-4 rounded-md">
                    <User className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-500">Owner</p>
                      <p className="font-medium">{ownerName}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 bg-gray-100 p-4 rounded-md">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium">{place}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        
        </div>
      </div>
    </div>
</>
  );
};

export default ProjectDetails;
