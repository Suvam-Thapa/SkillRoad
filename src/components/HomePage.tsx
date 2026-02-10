import { useState, useEffect } from "react";
// @ts-ignore - Used in Header component
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "./Footer";
import Header from "./Header";
import useOnScreen from "../hooks/useOnScreen";

const HomePage = () => {
	const { user } = useAuth();
	const isAuthenticated = !!user;
	// @ts-ignore - Using variable to avoid TypeScript error
	const _ = isAuthenticated ? "authenticated" : "not-authenticated";

	// Mock data for roadmaps by role
	// Mock data for roadmaps by role
	const allRoleRoadmaps = [
		{
			id: 1,
			title: "Frontend Developer",
			description: "Learn the skills needed to become a Frontend Developer",
		},
		{
			id: 2,
			title: "Backend Developer",
			description: "Master Backend Development with various technologies",
		},
		{
			id: 3,
			title: "DevOps Engineer",
			description: "Learn DevOps practices and tools",
		},
		{
			id: 4,
			title: "Data Scientist",
			description: "Skills needed to work with data and analytics",
		},
		{
			id: 5,
			title: "Mobile Developer",
			description: "Develop mobile applications for iOS and Android",
		},
		{
			id: 6,
			title: "UI/UX Designer",
			description: "Design beautiful and functional user interfaces",
		},
	];

	// Mock data for roadmaps by skill
	const allSkillRoadmaps = [
		{
			id: 1,
			title: "JavaScript",
			description: "Master the JavaScript programming language",
			level: "Beginner",
		},
		{
			id: 2,
			title: "Python",
			description: "Learn Python for various applications",
			level: "Beginner",
		},
		{
			id: 3,
			title: "React",
			description: "Build modern web applications with React",
			level: "Intermediate",
		},
		{
			id: 4,
			title: "Node.js",
			description: "Server-side JavaScript with Node.js",
			level: "Intermediate",
		},
		{
			id: 5,
			title: "Docker",
			description: "Containerization with Docker",
			level: "Advanced",
		},
		{
			id: 6,
			title: "AWS",
			description: "Amazon Web Services cloud computing platform",
			level: "Advanced",
		},
	];

	// Mock data for project ideas
	const allProjectIdeas = [
		{
			id: 1,
			title: "Todo Application",
			description: "Build a full-featured todo app with CRUD operations",
			category: "Frontend",
		},
		{
			id: 2,
			title: "Weather App",
			description: "Real-time weather application with forecasts",
			category: "Frontend",
		},
		{
			id: 3,
			title: "E-commerce Platform",
			description: "Complete online store with payment integration",
			category: "Full Stack",
		},
		{
			id: 4,
			title: "Blog System",
			description: "Content management system for blogging",
			category: "Full Stack",
		},
		{
			id: 5,
			title: "Chat Application",
			description: "Real-time messaging application",
			category: "Full Stack",
		},
		{
			id: 6,
			title: "Portfolio Website",
			description: "Personal portfolio showcase with CMS",
			category: "Frontend",
		},
	];

	// Use Intersection Observer for animations
	const [roleRef, roleVisible] = useOnScreen({ threshold: 0.1 });
	const [skillRef, skillVisible] = useOnScreen({ threshold: 0.1 });
	const [projectRef, projectVisible] = useOnScreen({ threshold: 0.1 });

	// State for screen size
	const [isMobile, setIsMobile] = useState(false);

	// Check screen size on mount and on resize
	useEffect(() => {
		const checkScreenSize = () => {
			setIsMobile(window.innerWidth < 600);
		};

		// Initial check
		checkScreenSize();

		// Add event listener for resize
		window.addEventListener("resize", checkScreenSize);

		// Cleanup
		return () => {
			window.removeEventListener("resize", checkScreenSize);
		};
	}, []);

	const navigate = useNavigate();

	// For mobile screens (below 600px), show only 3 cards per section
	const roleRoadmaps = isMobile ? allRoleRoadmaps.slice(0, 3) : allRoleRoadmaps;
	const skillRoadmaps = isMobile
		? allSkillRoadmaps.slice(0, 3)
		: allSkillRoadmaps;
	const projectIdeas = isMobile ? allProjectIdeas.slice(0, 3) : allProjectIdeas;

	return (
		<div className="min-h-screen bg-gray-50">
			<Header />

			{/* Hero Section */}
			<div className="py-[6rem] text-white theme-bg-gradient-hero animate-fadeIn">
				<div className="container-lg text-center">
					<h1 className="text-4xl md:text-5xl font-bold mb-4 text-[var(--bg0)] theme-text-hero-heading animate-slideUp font-balsamiq">
						Your Learning Journey Starts Here
					</h1>
					<p
						className="text-xl mb-8 max-w-2xl mx-auto text-[var(--bg2)] theme-text-hero-subheading animate-slideUp font-balsamiq"
						style={{ animationDelay: "0.1s" }}
					>
						Follow structured roadmaps to master in-demand tech skills and
						advance your career
					</p>
				</div>
			</div>

			{/* Roadmaps by Role */}
			<div
				ref={roleRef}
				className={`py-16 bg-white theme-bg0 theme-textfg ${roleVisible ? "animate-fadeIn" : ""}`}
			>
				<div className="container-lg">
					<h2
						className={`text-3xl font-bold text-center mb-12 text-gray-800 theme-textfg font-balsamiq ${roleVisible ? "animate-slideUp" : ""}`}
					>
						Role-based roadmap
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
						{roleRoadmaps.map((roadmap, index) => (
							<div
								key={roadmap.id}
								className={`border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow duration-300 bg-white theme-bg1 theme-border-grey0 theme-textfg flex flex-col h-full ${roleVisible ? "animate-slideUp" : "opacity-0"}`}
								style={{ transitionDelay: `${index * 100}ms` }}
							>
								<h3 className="text-lg font-semibold mb-2 text-gray-800 theme-textfg">
									{roadmap.title}
								</h3>
								<p className="text-gray-600 mb-4 theme-textgrey1 flex-grow">
									{roadmap.description}
								</p>
								<button
									className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors theme-btn-blue button-enhanced mt-auto"
									onClick={() => {
										if (roadmap.title === "Frontend Developer") {
											navigate("/roadmaps/frontend-developer");
										} else if (roadmap.title === "Backend Developer") {
											navigate("/roadmaps/backend-developer");
										} else if (roadmap.title === "DevOps Engineer") {
											navigate("/roadmaps/devops-engineer");
										} else if (roadmap.title === "Mobile Developer") {
											navigate("/roadmaps/mobile-developer");
										} else if (roadmap.title === "Full Stack Developer") {
											navigate("/roadmaps/fullstack");
										} else if (roadmap.title === "Data Scientist") {
											navigate("/roadmaps/data-science");
										} else if (roadmap.title === "UI/UX Designer") {
											navigate("/roadmaps/ui-ux");
										} else {
											// For any other roadmap, try to convert the title to a slug
											const slug = roadmap.title.toLowerCase().replace(/\s+/g, '-');
											navigate(`/roadmaps/${slug}`);
										}
									}}
								>
									Explore Path
								</button>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Roadmaps by Skill */}
			<div
				ref={skillRef}
				className={`py-16 bg-gray-50 theme-bg0 theme-textfg ${skillVisible ? "animate-fadeIn" : ""}`}
			>
				<div className="container-lg">
					<h2
						className={`text-3xl font-bold text-center mb-12 text-gray-800 theme-textfg font-balsamiq ${skillVisible ? "animate-slideUp" : ""}`}
					>
						Skill-based roadmap
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
						{skillRoadmaps.map((skill, index) => (
							<div
								key={skill.id}
								className={`border border-gray-200 rounded-xl p-5 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg flex flex-col h-full ${skillVisible ? "animate-slideUp" : "opacity-0"}`}
								style={{ transitionDelay: `${index * 100}ms` }}
							>
								<div className="flex justify-between items-start mb-3">
									<h3 className="text-lg font-semibold text-gray-800 theme-textfg">
										{skill.title}
									</h3>
									<span
										className={`px-2 py-1 rounded text-xs font-medium ${
											skill.level === "Beginner"
												? "bg-green-100 text-green-800 theme-bg-green theme-text-bg0"
												: skill.level === "Intermediate"
													? "bg-yellow-100 text-yellow-800 theme-bg-yellow theme-text-bg0"
													: "bg-red-100 text-red-800 theme-bg-red theme-text-bg0"
										}`}
									>
										{skill.level}
									</span>
								</div>
								<p className="text-gray-600 mb-4 theme-textgrey1 flex-grow">
									{skill.description}
								</p>
								<button
									className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 rounded-lg transition-colors theme-skill-btn-orange button-enhanced mt-auto"
									onClick={() => {
										alert(`Skill roadmap page for ${skill.title} coming soon!`);
									}}
								>
									Start Learning
								</button>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Separator Line */}
			<div className="border-t border-gray-200 theme-border-grey0"></div>

			{/* Project Ideas Section */}
			<div
				ref={projectRef}
				className={`py-16 bg-white theme-bg0 theme-textfg ${projectVisible ? "animate-fadeIn" : ""}`}
			>
				<div className="container-lg">
					<h2
						className={`text-3xl font-bold text-center mb-12 text-gray-800 theme-textfg font-balsamiq ${projectVisible ? "animate-slideUp" : ""}`}
					>
						Project Ideas
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
						{projectIdeas.map((project, index) => (
							<div
								key={project.id}
								className={`border border-gray-200 rounded-xl p-5 bg-white hover:shadow-md transition-shadow theme-bg1 theme-border-grey0 theme-textfg flex flex-col h-full ${projectVisible ? "animate-slideUp" : "opacity-0"}`}
								style={{ transitionDelay: `${index * 100}ms` }}
							>
								<div className="flex justify-between items-start mb-3">
									<h3 className="text-lg font-semibold text-gray-800 theme-textfg">
										{project.title}
									</h3>
									<span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium theme-bg-blue theme-text-bg0">
										{project.category}
									</span>
								</div>
								<p className="text-gray-600 mb-4 theme-textgrey1 flex-grow">
									{project.description}
								</p>
								<button
									className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors theme-btn-blue button-enhanced mt-auto"
									onClick={() => {
										navigate("/project-ideas");
									}}
								>
									View Details
								</button>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Footer */}
			<Footer />
		</div>
	);
};

export default HomePage;
