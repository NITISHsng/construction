import React, { createContext, useContext, useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

const DataContext = createContext();
const projects = [
  {
    category: "residential",
    title: "Modern Family Home",
    place: "Fulbari, Siliguri, India",
    ownerName: "John Anderson",
    fullDescription:
      "A beautiful and spacious modern home located in Fulbari. Designed with smart living features, energy-efficient utilities, and aesthetic interiors perfect for families seeking comfort and class.",
    imageDetails: {
      front: "/assets/images/modern_home.jpg",
      left: "/assets/images/modern_home.jpg",
      right: "/assets/images/modern_home.jpg",
      back: "/assets/images/modern_home.jpg",
    },
    image: "/assets/images/modern_home.jpg",
  },
  {
    category: "commercial",
    title: "Orion Business Park",
    place: "Sevoke Road, Siliguri, India",
    ownerName: "Skyline Corp",
    fullDescription:
      "A modern commercial complex in the heart of Sevoke Road with state-of-the-art facilities, green building design, ample parking, and connectivity to all city hubs.",
    imageDetails: {
      front: "/assets/images/commercial_complex.jpg",
      left: "/assets/images/commercial_complex.jpg",
      right: "/assets/images/commercial_complex.jpg",
      back: "/assets/images/commercial_complex.jpg",
    },
    image: "/assets/images/commercial_complex.jpg",
  },
  {
    category: "residential",
    title: "Luxury Apartment Renovation",
    place: "Matigara, Siliguri, India",
    ownerName: "Sarah Thompson",
    fullDescription:
      "High-end renovation of a luxury apartment in Matigara. Features include smart home integration, imported marble finishes, and ambient lighting to reflect elegance.",
    imageDetails: {
      front: "/assets/images/luxury_apartment.jpg",
      left: "/assets/images/luxury_apartment.jpg",
      right: "/assets/images/luxury_apartment.jpg",
      back: "/assets/images/luxury_apartment.jpg",
    },
    image: "/assets/images/luxury_apartment.jpg",
  },
  {
    category: "commercial",
    title: "City Mall Complex",
    place: "Hill Cart Road, Siliguri, India",
    ownerName: "RetailHub Inc.",
    fullDescription:
      "A multi-level shopping center on Hill Cart Road featuring branded outlets, food courts, and entertainment zones with elegant architecture and greenery.",
    imageDetails: {
      front: "/assets/images/city_mall.jpg",
      left: "/assets/images/city_mall.jpg",
      right: "/assets/images/city_mall.jpg",
      back: "/assets/images/city_mall.jpg",
    },
    image: "/assets/images/city_mall.jpg",
  },
  {
    category: "commercial",
    title: "Tech Innovation Center",
    place: "Uttarayon Township, Siliguri, India",
    ownerName: "InnovateSpace LLP",
    fullDescription:
      "A tech startup co-working space in Uttarayon with collaborative zones, green balconies, cafes, and event spaces for young entrepreneurs and IT companies.",
    imageDetails: {
      front: "/assets/images/tech_coworking.jpg",
      left: "/assets/images/tech_coworking.jpg",
      right: "/assets/images/tech_coworking.jpg",
      back: "/assets/images/tech_coworking.jpg",
    },
    image: "/assets/images/tech_coworking.jpg",
  },
  {
    category: "residential",
    title: "Green Valley Villas",
    place: "Dagapur, Siliguri, India",
    ownerName: "GreenLife Developers",
    fullDescription:
      "A luxurious villa community offering eco-friendly homes with private gardens, solar panels, and community amenities surrounded by scenic hills in Dagapur.",
    imageDetails: {
      front: "/assets/images/villa_community.jpg",
      left: "/assets/images/villa_community.jpg",
      right: "/assets/images/villa_community.jpg",
      back: "/assets/images/villa_community.jpg",
    },
    image: "/assets/images/villa_community.jpg",
  },
];

export const DataProvider = ({ children }) => {
  const [queries, setQueries] = useState([]);
  const [messages, setMessages] = useState([]);
  const [comments, setComments] = useState([]);
  const [project, setProject] = useState([]);
  const [users, setUsers] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [portfolioLoading, setPortfolioLoading] = useState(true);

  // ✅ Fetch queries
  useEffect(() => {
    const fetchQueries = async () => {
      const snapshot = await getDocs(collection(db, "queries"));
      const fetchedQuery = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setQueries(fetchedQuery);
    };
    fetchQueries();
  }, []);

  // ✅ Fetch messages
  useEffect(() => {
    const fetchMessages = async () => {
      const snapshot = await getDocs(collection(db, "messages"));
      const fetchedMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(fetchedMessages);
    };
    fetchMessages();
  }, []);

  // ✅ Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, "users"));
      const fetchedUsers = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(fetchedUsers);
    };
    fetchUsers();
  }, []);

  // ✅ Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      const snapshot = await getDocs(collection(db, "comments"));
      const fetchedComments = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setComments(fetchedComments);
    };
    fetchComments();
  }, []);

  // ✅ Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      const snapshot = await getDocs(collection(db, "projects"));
      const fetchedProjects = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProject(fetchedProjects);
    };
    fetchProjects();
  }, []);

  // ✅ Fetch portfolio items for dynamic profile & WhatsApp sharing
  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const snapshot = await getDocs(collection(db, "portfolio"));
        const fetchedPortfolio = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();
            return dateB - dateA;
          });
        setPortfolio(fetchedPortfolio);
      } catch (error) {
        console.error("Error fetching portfolio:", error);
      } finally {
        setPortfolioLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  return (
    <DataContext.Provider
      value={{
        queries,
        setQueries,
        messages,
        setMessages,
        comments,
        setComments,
        project,
        setProject,
        users,
        setUsers,
        projects,
        portfolio,
        setPortfolio,
        portfolioLoading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
