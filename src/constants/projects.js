export const projects = [
  {
    id: 1,
    title: 'GymForge',
    description:
      'AI-powered fitness platform that generates personalized workout plans via Claude, then tracks daily exercises, streaks, and weekly progress through an onboarding wizard, plan viewer, and admin dashboard.',
    image: '/projects/gymforge-shot.jpg',
    technologies: ['React', 'Node.js', 'MongoDB', 'Claude AI'],
    github: 'https://github.com/SumanKarmakar467/GYM',
    live: 'https://gym-tan-theta.vercel.app/',
    featured: true,
  },
  {
    id: 2,
    title: 'Resume Checker',
    description:
      'ATS resume analysis platform with scoring, keyword gap checks, AI rewrite suggestions, and downloadable report support.',
    image: '/projects/resume-checker-shot.jpg',
    technologies: ['React', 'Node.js', 'Express', 'REST APIs'],
    github: 'https://github.com/SumanKarmakar467/Resume_Checker',
    live: 'https://resume-checker-alpha-two.vercel.app',
    featured: true,
  },
  {
    id: 3,
    title: 'Leet_Code_Matrics',
    description:
      'Dashboard that fetches and displays LeetCode profile statistics with responsive UI and progress visualization.',
    image: '/projects/leetCodeMetrics-hd.jpg',
    technologies: ['JavaScript', 'API', 'Dashboard'],
    github: 'https://github.com/SumanKarmakar467/Leet_Code-Metrics',
    live: 'https://leet-code-metrics-kd4b.vercel.app',
    featured: true,
  },
  {
    id: 4,
    title: 'MyFoodProject',
    description:
      'Food-themed responsive web project showcasing dishes, categories, and engaging UI sections using modern frontend practices.',
    image: '/projects/myFoodProject-hd.jpg',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/SumanKarmakar467/MyFoodProject',
    live: 'https://sumankarmakar-food-project.vercel.app/',
    featured: false,
  },
  {
    id: 5,
    title: 'BellaVista_Restaurant',
    description:
      'Restaurant website with menu highlights, signature dishes, and contact sections in a responsive layout.',
    image: '/projects/bellaVista-hd.jpg',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/SumanKarmakar467/BellaVista_Restaurant',
    live: 'https://suman-bella-vista.vercel.app/',
    featured: false,
  },
];

const projectNames = { 3: 'LeetCode Metrics', 4: 'My Food Project', 5: 'BellaVista Restaurant' };
export const getProjectName = (project) => projectNames[project.id] ?? project.title;
