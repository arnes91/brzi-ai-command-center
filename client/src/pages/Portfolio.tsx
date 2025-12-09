import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import {
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Copy,
  Briefcase,
  GraduationCap,
  Award,
  Sparkles,
  Youtube,
  Music,
  Brain,
  Rocket,
  Users,
  Globe,
  ChevronRight,
  LayoutDashboard,
} from "lucide-react";

// Profile data
const profileData = {
  roles: [
    {
      id: "founder",
      title: "Founder & AI Researcher",
      company: "Brzi Ai / Balkan AI",
      period: "Jan 2023 – Present",
      type: "Entrepreneurship",
      description:
        "Launched an independent venture leveraging the public release of ChatGPT. Focused on AI utility, digital art, and localized solutions.",
      keyPoints: [
        "Conducting daily testing of emerging models (GPT-4o, o1, Suno) for R&D.",
        'Designed "Eli Keeper of Curiosity" and Balkan-localized AI assistants.',
        'Grew "BALKAN AI" & "Brzi Arzi" YouTube channels to 1,000+ subs.',
        "Beta tester for Microsoft 365 Copilot & Gemini.",
      ],
      tags: ["AI", "Product Design", "Content Creation"],
    },
    {
      id: "epic",
      title: "Player Support Specialist (Tier 2)",
      company: "Epic Games",
      period: "Feb 2024 – Sep 2024",
      type: "Technical Support",
      description:
        "Provided high-level bilingual support (DE/EN) for a massive global player base, handling complex technical and security issues.",
      keyPoints: [
        "Resolved account security, billing disputes, and technical crashes for Fortnite.",
        "Maintained high CSAT scores in both German and English markets.",
        "Collaborated with QA to flag bugs in the Epic Games Store ecosystem.",
      ],
      tags: ["Support", "Bilingual", "Technical"],
    },
    {
      id: "tp",
      title: "Technical Support Agent",
      company: "Teleperformance",
      period: "Oct 2023 – Jan 2024",
      type: "Technical Support",
      description:
        "Handled inbound technical concerns and sales integration for consumer electronics.",
      keyPoints: [
        "Processed calls and tickets for technical issues.",
        "Executed upsell strategies for extended warranties.",
        "Managed sensitive escalations and retention cases.",
      ],
      tags: ["Support", "Sales", "CRM"],
    },
    {
      id: "consulting",
      title: "Director & Ops Manager",
      company: "Eckertpreisser Consulting",
      period: "2018 – 2023",
      type: "Management",
      description:
        "Founded and managed entire company infrastructure including legal, HR, and operations.",
      keyPoints: [
        "Managed legal compliance, tax administration, and payroll.",
        "Led end-to-end recruitment and workforce training.",
        "Oversaw company branding and digital presence.",
      ],
      tags: ["Management", "HR", "Legal"],
    },
    {
      id: "qa",
      title: "Customer Quality Assurance",
      company: "Prevent Fabrics / Eybl",
      period: "2015 – 2017",
      type: "Quality Assurance",
      description:
        "Liaison for automotive giants regarding production quality and compliance.",
      keyPoints: [
        "Primary contact for VW, Audi, Rolls Royce quality teams.",
        "Applied 8D methodology (Ishikawa, 5 Whys) for problem solving.",
        "Executed VDA 6.3 and D/TLD audits.",
      ],
      tags: ["QA", "Automotive", "Auditing"],
    },
  ],
};

const skills = [
  { name: "AI & Prompt Engineering", level: 90 },
  { name: "Technical Support", level: 95 },
  { name: "Quality Assurance", level: 85 },
  { name: "Operations Management", level: 80 },
  { name: "Content Creation", level: 75 },
  { name: "Multilingual (DE/EN/BS)", level: 95 },
];

export default function Portfolio() {
  const { user, isAuthenticated } = useAuth();
  const [selectedRole, setSelectedRole] = useState(profileData.roles[0]);

  const copyEmail = () => {
    navigator.clipboard.writeText("arnes.osmic@gmail.com");
    toast.success("Email copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-900">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
              ARNES OSMIĆ
            </h1>
            <p className="text-sm text-stone-600 font-medium mt-1">
              AI Entrepreneur • Customer Support Specialist • QA Manager
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={copyEmail}
              className="bg-stone-100 hover:bg-amber-50 text-stone-700 hover:text-amber-700 border-stone-200"
            >
              <Copy className="w-4 h-4 mr-1" />
              Copy Email
            </Button>
            <a href="#contact">
              <Button
                size="sm"
                className="bg-stone-900 hover:bg-stone-800 text-white"
              >
                <Mail className="w-4 h-4 mr-1" />
                Contact Me
              </Button>
            </a>
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <LayoutDashboard className="w-4 h-4 mr-1" />
                  Dashboard
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-amber-600 text-amber-600 hover:bg-amber-50"
                >
                  Sign In
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Introduction */}
        <section className="bg-white rounded-xl shadow-sm p-8 border border-stone-100">
          <h2 className="text-xl font-bold text-stone-900 mb-4 border-l-4 border-amber-600 pl-3">
            Professional Summary
          </h2>
          <p className="text-stone-700 leading-relaxed text-lg">
            I am a versatile professional with over 10 years of experience
            managing operations and providing Tier 2 technical support for
            global brands like{" "}
            <strong className="text-stone-900">
              Epic Games, VW, and Audi
            </strong>
            . Since early 2023, I have pivoted to{" "}
            <strong className="text-amber-700">AI entrepreneurship</strong>,
            leveraging advanced LLMs (ChatGPT Pro, Claude) to build modular
            workflows and digital content. I bridge the gap between rigorous
            corporate quality standards and the chaotic innovation of the AI
            frontier.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
              Open to Work
            </Badge>
            <Badge
              variant="secondary"
              className="bg-stone-100 text-stone-700"
            >
              <MapPin className="w-3 h-3 mr-1" />
              Bosnia & Herzegovina
            </Badge>
            <Badge
              variant="secondary"
              className="bg-stone-100 text-stone-700"
            >
              <Globe className="w-3 h-3 mr-1" />
              German (C2)
            </Badge>
            <Badge
              variant="secondary"
              className="bg-stone-100 text-stone-700"
            >
              <Globe className="w-3 h-3 mr-1" />
              English (C2)
            </Badge>
          </div>
        </section>

        {/* Competency Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Skills */}
          <Card className="bg-white border-stone-100">
            <CardHeader>
              <CardTitle className="text-xl font-bold border-l-4 border-amber-600 pl-3">
                Skill Ecosystem
              </CardTitle>
              <p className="text-sm text-stone-500 mt-2">
                Technical support background, operational management experience,
                and emerging AI capabilities.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {skills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-stone-700">
                      {skill.name}
                    </span>
                    <span className="text-stone-500">{skill.level}%</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-stone-50 rounded border border-stone-200">
                  <h4 className="font-bold text-stone-800 flex items-center gap-1">
                    <Brain className="w-4 h-4" /> AI & Tech stack
                  </h4>
                  <ul className="mt-1 space-y-1 text-stone-600 text-xs">
                    <li>• Prompt Engineering (o1/4o)</li>
                    <li>• Custom GPT Creation</li>
                    <li>• Suno AI & Sora 2</li>
                  </ul>
                </div>
                <div className="p-3 bg-stone-50 rounded border border-stone-200">
                  <h4 className="font-bold text-stone-800 flex items-center gap-1">
                    <Briefcase className="w-4 h-4" /> Support & QA
                  </h4>
                  <ul className="mt-1 space-y-1 text-stone-600 text-xs">
                    <li>• Zendesk & Salesforce</li>
                    <li>• Tier 2 Technical Support</li>
                    <li>• Lean Six Sigma Yellow Belt</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Interactive Journey */}
          <Card className="bg-white border-stone-100">
            <CardHeader>
              <CardTitle className="text-xl font-bold border-l-4 border-amber-600 pl-3">
                Interactive Journey
              </CardTitle>
              <p className="text-sm text-stone-500 mt-2">
                Select a role to view detailed achievements, tools used, and
                impact.
              </p>
            </CardHeader>
            <CardContent>
              {/* Timeline Navigation */}
              <div className="flex overflow-x-auto gap-2 pb-4 mb-4 border-b border-stone-200">
                {profileData.roles.map((role) => (
                  <Button
                    key={role.id}
                    variant={selectedRole.id === role.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedRole(role)}
                    className={
                      selectedRole.id === role.id
                        ? "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200"
                        : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                    }
                  >
                    {role.period.split(" ")[0]} - {role.company.split(" ")[0]}
                  </Button>
                ))}
              </div>

              {/* Role Detail */}
              <div className="bg-stone-50 rounded-lg p-4 border border-stone-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-stone-900">
                      {selectedRole.title}
                    </h3>
                    <p className="text-sm text-amber-700 font-medium">
                      {selectedRole.company}
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-stone-200">
                    {selectedRole.period}
                  </Badge>
                </div>
                <p className="text-sm text-stone-600 mb-3">
                  {selectedRole.description}
                </p>
                <ul className="space-y-1 text-sm text-stone-700">
                  {selectedRole.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 mt-4">
                  {selectedRole.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="text-xs border-amber-300 text-amber-700"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Pivot Section */}
        <section className="bg-stone-900 rounded-xl shadow-lg p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-4 text-amber-500 flex items-center gap-2">
              <Rocket className="w-6 h-6" />
              The AI Pivot (2023 - Present)
            </h2>
            <p className="text-stone-300 mb-8 max-w-3xl">
              Leveraging the public release of ChatGPT, I launched "Brzi Ai" to
              explore the intersection of utility and creativity. This section
              highlights my independent R&D and content creation work.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-stone-800 border-stone-700 hover:border-amber-500 transition">
                <CardContent className="p-5">
                  <Brain className="w-8 h-8 text-amber-500 mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">
                    Research & R&D
                  </h3>
                  <p className="text-sm text-stone-400">
                    Daily testing of bleeding-edge models (GPT-4o, o1-preview).
                    Developed "Eli Keeper of Curiosity" and localized assistants
                    for Balkan languages.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-stone-800 border-stone-700 hover:border-amber-500 transition">
                <CardContent className="p-5">
                  <Youtube className="w-8 h-8 text-amber-500 mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">
                    Content Ecosystem
                  </h3>
                  <p className="text-sm text-stone-400">
                    Grew "BALKAN AI" & "Brzi Arzi" YouTube channels to 1,000+
                    subs. Focus on AI education and Glitchcore music
                    visualization using Suno AI.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-stone-800 border-stone-700 hover:border-amber-500 transition">
                <CardContent className="p-5">
                  <Users className="w-8 h-8 text-amber-500 mb-3" />
                  <h3 className="font-bold text-lg mb-2 text-white">
                    User Research
                  </h3>
                  <p className="text-sm text-stone-400">
                    Active participant in beta testing for Microsoft 365 Copilot
                    and Gemini, providing critical UI/UX feedback to improve AI
                    usability.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
          {/* Decorative */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-stone-800 rounded-full opacity-50 blur-3xl z-0" />
        </section>

        {/* Social Links */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a
            href="https://open.spotify.com/artist/7ATJUlhB74YW6Gp1oPv6Fm"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-stone-100 hover:border-green-500 hover:shadow-md transition group"
          >
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-stone-900 group-hover:text-green-600">
                Spotify
              </p>
              <p className="text-xs text-stone-500">@BrziArzi</p>
            </div>
            <ExternalLink className="w-4 h-4 text-stone-400 ml-auto" />
          </a>

          <a
            href="https://youtube.com/@brziarzi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-stone-100 hover:border-red-500 hover:shadow-md transition group"
          >
            <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-stone-900 group-hover:text-red-600">
                YouTube Music
              </p>
              <p className="text-xs text-stone-500">@brziarzi</p>
            </div>
            <ExternalLink className="w-4 h-4 text-stone-400 ml-auto" />
          </a>

          <a
            href="https://youtube.com/@brziai"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-stone-100 hover:border-purple-500 hover:shadow-md transition group"
          >
            <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-stone-900 group-hover:text-purple-600">
                YouTube AI
              </p>
              <p className="text-xs text-stone-500">@brziai</p>
            </div>
            <ExternalLink className="w-4 h-4 text-stone-400 ml-auto" />
          </a>

          <a
            href="https://hyperfollow.com/brziarzi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-stone-100 hover:border-amber-500 hover:shadow-md transition group"
          >
            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-stone-900 group-hover:text-amber-600">
                HyperFollow
              </p>
              <p className="text-xs text-stone-500">All Links</p>
            </div>
            <ExternalLink className="w-4 h-4 text-stone-400 ml-auto" />
          </a>
        </section>

        {/* Education & Credentials */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-white border-stone-100">
            <CardHeader>
              <CardTitle className="font-bold text-lg flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-600" />
                Education
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-l-2 border-stone-300 pl-4">
                <div className="font-semibold text-stone-800">
                  Bachelor of General Law
                </div>
                <div className="text-sm text-stone-500">
                  University of Travnik (2012 – 2017)
                </div>
              </div>
              <div className="border-l-2 border-stone-300 pl-4">
                <div className="font-semibold text-stone-800">
                  Physiotherapeutic Technician
                </div>
                <div className="text-sm text-stone-500">
                  SMŠ "Zijah Dizdarević" (2005 – 2009)
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-stone-100">
            <CardHeader>
              <CardTitle className="font-bold text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                Certifications & Languages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="font-semibold text-stone-800">
                  Lean Six Sigma Yellow Belt
                </div>
                <div className="text-sm text-stone-500">
                  Process Improvement & Quality Control
                </div>
              </div>
              <div className="pt-4 border-t border-stone-100">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-amber-600">C2</div>
                    <div className="text-xs text-stone-500">German</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">C2</div>
                    <div className="text-xs text-stone-500">English</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">
                      Native
                    </div>
                    <div className="text-xs text-stone-500">Bosnian</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer / Contact */}
      <footer
        id="contact"
        className="bg-stone-900 text-stone-300 rounded-t-xl mt-8 py-12"
      >
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold text-white mb-6">Let's Connect</h2>
          <div className="flex flex-col md:flex-row justify-center items-center gap-6 mb-8">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-amber-500" />
              <span>arnes.osmic@gmail.com</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-amber-500" />
              <span>(+387) 62449558</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-500" />
              <span>Bosnia and Herzegovina</span>
            </div>
          </div>
          <div className="flex justify-center gap-4">
            <Button
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() =>
                (window.location.href = "mailto:arnes.osmic@gmail.com")
              }
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Email
            </Button>
          </div>
          <p className="text-stone-500 text-sm mt-8">
            Generated from Master Profile Canvas • Arnes Osmić • 2025
          </p>
        </div>
      </footer>
    </div>
  );
}
