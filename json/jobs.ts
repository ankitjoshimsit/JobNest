export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  experience: string;
  tag: string;
  posted: string;
  accent: string;
  logo: string;
  description: string;
  skills: string[];
};

export const jobs: Job[] = [
  {
    id: "senior-frontend-engineer",
    title: "Senior Frontend Engineer",
    company: "InfinyCloud",
    location: "Bengaluru",
    type: "Full Time",
    
    salary: "₹20L - ₹30L",
    experience: "4-8 yrs",
    tag: "Remote",
    posted: "2 days ago",
    accent: "from-indigo-500 to-violet-500",
    logo: "IC",
    description: "Build beautiful, resilient web experiences for a cloud platform used by teams across the world.",
    skills: ["React", "TypeScript", "Next.js", "Design systems"],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    company: "Northstar Labs",
    location: "Hyderabad",
    type: "Full Time",
    salary: "₹25L - ₹35L",
    experience: "6-10 yrs",
    tag: "Hybrid",
    posted: "3 days ago",
    accent: "from-cyan-500 to-teal-500",
    logo: "NL",
    description: "Own the product roadmap and help a high-energy team solve meaningful problems for modern businesses.",
    skills: ["Product strategy", "Analytics", "Roadmaps", "Agile"],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    company: "QuantEdge",
    location: "Pune",
    type: "Full Time",
    salary: "₹12L - ₹18L",
    experience: "2-5 yrs",
    tag: "On-site",
    posted: "1 day ago",
    accent: "from-emerald-500 to-green-500",
    logo: "QE",
    description: "Turn complex business data into clear recommendations that improve customer and operational outcomes.",
    skills: ["SQL", "Python", "Tableau", "Statistics"],
  },
  {
    id: "ux-designer",
    title: "UX Designer",
    company: "PixelForge",
    location: "Mumbai",
    type: "Contract",
    salary: "₹14L - ₹20L",
    experience: "3-6 yrs",
    tag: "Remote",
    posted: "5 days ago",
    accent: "from-pink-500 to-rose-500",
    logo: "PF",
    description: "Shape simple, inclusive product experiences from early discovery through polished delivery.",
    skills: ["Figma", "User research", "Prototyping", "Design thinking"],
  },
];

export function getJob(id: string) {
  return jobs.find((job) => job.id === id);
}
