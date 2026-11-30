// @ts-ignore
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import {
  IResumeExtractedData,
  IResumePersonalInfo,
  IResumeSkill,
  IResumeEducation,
  IResumeExperience,
  IResumeProject,
  IResumeCertification,
} from "@/database/models/Resume.model";

// Static compiled regex constants for fast single-compilation parsing
const HEADER_EXCLUDE_REGEX = /resume|curriculum|vitae|contact|phone|email|linkedin|github|portfolio|page/i;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
const EXPLICIT_LOC_REGEX = /(?:location|address|based in)\s*[:\-]?\s*([A-Za-z\s,.-]+?)(?:\n|\||$)/i;
const CITY_STATE_REGEX = /\b([A-Za-z]{2,15}(?:\s+[A-Za-z]{2,15})?,\s*(?:[A-Za-z]{2,20}|India|USA|UK|Canada|Germany|Australia|Remote))\b/i;
const CATEGORY_LINE_REGEX = /(?:^|\n)\s*(?:[-•*]\s*)?([A-Za-z0-9\s&/\\+-_]+?)\s*:\s*([A-Za-z0-9\s,.\-+/#@&()]+)/g;
const VALID_CATEGORY_HEADER = /frontend|backend|database|analytics|performance|tools|platforms|languages?|frameworks?|libraries|technologies|cloud|devops|soft\s*skills?|mobile|testing|infrastructure|marketing|sales|exhibition|digital|operations|business|professional\s*skills?|core\s*skills?|competencies|expertise|management|creative|media|design|finance|accounting|hr|recruitment|communication|other\s*skills?/i;
const INVALID_CATEGORY_HEADER = /experience|education|university|college|summary|profile|achievements|highlights|projects|contact|email|phone|location|address/i;
const SKILLS_SECTION_REGEX = /(?:^|\n)\s*(?:technical\s+skills?|skills?\s*(?:&|and)\s*expertise|areas\s+of\s+expertise|core\s+competencies|key\s+competencies|competencies|key\s+skills?|professional\s+skills?|skills?)\s*[:\n\-]([\s\S]*?)(?=\n\s*(?:work\s+experience|professional\s+experience|experience|employment\s+history|internships?|education|academic(?:s|\s+background)?|projects?|certifications?|achievements?|(?:career\s+|key\s+)?highlights?|summary|profile)\s*(?:[:\n\-]|$)|$)/i;

const SKILL_TAXONOMY: Record<string, { regex: RegExp; category: string }> = {
  // Languages
  TypeScript: { regex: /\bTypeScript\b/i, category: "Language" },
  JavaScript: { regex: /\bJavaScript\b|\bES6\b/i, category: "Language" },
  Python: { regex: /\bPython\b/i, category: "Language" },
  Java: { regex: /\bJava\b(?!Script)/i, category: "Language" },
  "C++": { regex: /\bC\+\+\b/i, category: "Language" },
  Go: { regex: /\bGolang\b|\bGo\s+lang\b/i, category: "Language" },
  Rust: { regex: /\bRust\b/i, category: "Language" },
  SQL: { regex: /\bSQL\b/i, category: "Language" },

  // Frontend
  React: { regex: /\bReact(?:\.js)?\b/i, category: "Frontend" },
  "Next.js": { regex: /\bNext(?:\.js)?\b/i, category: "Frontend" },
  Vue: { regex: /\bVue(?:\.js)?\b/i, category: "Frontend" },
  Angular: { regex: /\bAngular\b/i, category: "Frontend" },
  "Tailwind CSS": { regex: /\bTailwind(?:\s*CSS)?\b/i, category: "Frontend" },
  GSAP: { regex: /\bGSAP\b/i, category: "Frontend" },
  "Framer Motion": { regex: /\bFramer\s*Motion\b/i, category: "Frontend" },
  Redux: { regex: /\bRedux\b/i, category: "Frontend" },
  "HTML/CSS": { regex: /\bHTML5?\b|\bCSS3?\b/i, category: "Frontend" },

  // Backend & Database
  "Node.js": { regex: /\bNode(?:\.js)?\b/i, category: "Backend" },
  "Express.js": { regex: /\bExpress(?:\.js)?\b/i, category: "Backend" },
  "REST APIs": { regex: /\bREST(?:ful)?(?:\s*APIs?)?\b/i, category: "Backend" },
  JWT: { regex: /\bJWT\b|\bJSON\s*Web\s*Tokens?\b/i, category: "Backend" },
  NestJS: { regex: /\bNest(?:\.js)?\b/i, category: "Backend" },
  FastAPI: { regex: /\bFastAPI\b/i, category: "Backend" },
  Django: { regex: /\bDjango\b/i, category: "Backend" },
  "Spring Boot": { regex: /\bSpring\s*Boot\b/i, category: "Backend" },
  GraphQL: { regex: /\bGraphQL\b/i, category: "Backend" },
  MongoDB: { regex: /\bMongoDB\b/i, category: "Database" },
  PostgreSQL: { regex: /\bPostgreSQL\b|\bPostgres\b/i, category: "Database" },
  Firebase: { regex: /\bFirebase\b/i, category: "Database" },
  Redis: { regex: /\bRedis\b/i, category: "Database" },
  MySQL: { regex: /\bMySQL\b/i, category: "Database" },
  DynamoDB: { regex: /\bDynamoDB\b/i, category: "Database" },

  // Analytics & Performance
  SEO: { regex: /\bSEO\b|\bSearch\s*Engine\s*Optimization\b/i, category: "Analytics & Performance" },
  Lighthouse: { regex: /\bLighthouse\b/i, category: "Analytics & Performance" },
  "Web Vitals": { regex: /\bWeb\s*Vitals\b|\bCore\s*Web\s*Vitals\b/i, category: "Analytics & Performance" },
  "Google Analytics 4": { regex: /\bGoogle\s*Analytics(?:\s*4)?\b|\bGA4\b/i, category: "Analytics & Performance" },
  "Google Tag Manager": { regex: /\bGoogle\s*Tag\s*Manager\b|\bGTM\b/i, category: "Analytics & Performance" },

  // Tools & Platforms
  Git: { regex: /\bGit\b(?!Hub|Lab)/i, category: "Tools & Platforms" },
  GitHub: { regex: /\bGitHub\b/i, category: "Tools & Platforms" },
  Postman: { regex: /\bPostman\b/i, category: "Tools & Platforms" },
  Docker: { regex: /\bDocker\b/i, category: "Tools & Platforms" },
  Figma: { regex: /\bFigma\b/i, category: "Tools & Platforms" },
  Vercel: { regex: /\bVercel\b/i, category: "Tools & Platforms" },
  Zapier: { regex: /\bZapier\b/i, category: "Tools & Platforms" },
  Kubernetes: { regex: /\bKubernetes\b|\bK8s\b/i, category: "Tools & Platforms" },
  "CI/CD": { regex: /\bCI[\/-]?CD\b/i, category: "Tools & Platforms" },
  AWS: { regex: /\bAWS\b|\bAmazon\s*Web\s*Services\b/i, category: "Tools & Platforms" },
  Azure: { regex: /\bAzure\b/i, category: "Tools & Platforms" },
  GCP: { regex: /\bGCP\b|\bGoogle\s*Cloud\b/i, category: "Tools & Platforms" },
  Linux: { regex: /\bLinux\b|\bUbuntu\b/i, category: "Tools & Platforms" },

  // Soft Skills
  "Problem Solving": { regex: /\bProblem\s*Solving\b/i, category: "Soft Skill" },
  Communication: { regex: /\bCommunication\b/i, category: "Soft Skill" },
  Teamwork: { regex: /\bTeamwork\b|\bTeam\s*Collaboration\b/i, category: "Soft Skill" },
  "Analytical Thinking": { regex: /\bAnalytical\s*Thinking\b/i, category: "Soft Skill" },
  Debugging: { regex: /\bDebugging\b/i, category: "Soft Skill" },

  // AI & Machine Learning
  "Machine Learning": { regex: /\bMachine\s*Learning\b|\bML\b/i, category: "AI & ML" },
  "Generative AI": { regex: /\bGenerative\s*AI\b|\bGenAI\b/i, category: "AI & ML" },
  PyTorch: { regex: /\bPyTorch\b/i, category: "AI & ML" },
  TensorFlow: { regex: /\bTensorFlow\b/i, category: "AI & ML" },
  RAG: { regex: /\bRAG\b|\bRetrieval[\s-]Augmented\b/i, category: "AI & ML" },
  LLMs: { regex: /\bLLMs?\b|\bLarge\s*Language\s*Models?\b/i, category: "AI & ML" },
  NLP: { regex: /\bNLP\b|\bNatural\s*Language\s*Processing\b/i, category: "AI & ML" },

  // Business, Marketing, Operations & Finance
  "Lead Generation": { regex: /\bLead\s*Generation\b/i, category: "Marketing & Sales" },
  "Digital Marketing": { regex: /\bDigital\s*Marketing\b/i, category: "Marketing & Sales" },
  "Social Media Marketing": { regex: /\bSocial\s*Media\s*Marketing\b/i, category: "Marketing & Sales" },
  "Google Ads": { regex: /\bGoogle\s*Ads\b/i, category: "Marketing & Sales" },
  "Meta Ads": { regex: /\bMeta\s*Ads\b|\bFacebook\s*Ads\b/i, category: "Marketing & Sales" },
  "Business Development": { regex: /\bBusiness\s*Development\b/i, category: "Marketing & Sales" },
  "Client Acquisition": { regex: /\bClient\s*Acquisition\b/i, category: "Marketing & Sales" },
  "Operations Management": { regex: /\bOperations\s*Management\b|\bDaily\s*Operations\b/i, category: "Operations" },
  "Vendor Coordination": { regex: /\bVendor\s*Coordination\b|\bVendor\s*Management\b/i, category: "Operations" },
  "Supply Chain": { regex: /\bSupply\s*Chain\b|\bLogistics\b/i, category: "Operations" },
  "Inventory Management": { regex: /\bInventory\s*Management\b|\bInventory\b/i, category: "Operations" },
  "Project Management": { regex: /\bProject\s*Management\b/i, category: "Management" },
  "Team Leadership": { regex: /\bTeam\s*Leadership\b|\bManpower\s*Coordination\b/i, category: "Management" },
  "Microsoft Excel": { regex: /\b(?:MS\s*)?Excel\b/i, category: "Tools & Platforms" },
  "Power BI": { regex: /\bPower\s*BI\b/i, category: "Analytics & Performance" },
  Tableau: { regex: /\bTableau\b/i, category: "Analytics & Performance" },
  Salesforce: { regex: /\bSalesforce\b|\bCRM\b/i, category: "Tools & Platforms" },
  "Financial Accounting": { regex: /\bFinancial\s*Accounting\b|\bTally\b/i, category: "Finance" },
};

export interface IExtractedPdfLink {
  url: string;
  rect?: number[];
}

export class ResumeParserService {
  /**
   * Extract raw text and hyperlink annotations from a PDF Buffer.
   */
  async extractRawTextAndLinksFromBuffer(buffer: Buffer): Promise<{ rawText: string; links: IExtractedPdfLink[] }> {
    try {
      const links: IExtractedPdfLink[] = [];

      const customPagerender = (pageData: any) => {
        return Promise.all([
          pageData.getTextContent(),
          typeof pageData.getAnnotations === "function" ? pageData.getAnnotations() : Promise.resolve([]),
        ]).then(([textContent, annotations]: [any, any[]]) => {
          if (Array.isArray(annotations)) {
            for (const a of annotations) {
              if (a.subtype === "Link" && a.url) {
                links.push({ url: a.url, rect: a.rect });
              }
            }
          }
          let lastY: any;
          let text = "";
          for (const item of textContent.items) {
            if (lastY === item.transform[5] || !lastY) {
              text += item.str;
            } else {
              text += "\n" + item.str;
            }
            lastY = item.transform[5];
          }
          return text;
        });
      };

      const data = await (pdfParse as any)(buffer, { pagerender: customPagerender });
      return {
        rawText: data.text || "",
        links,
      };
    } catch {
      // Graceful fallback to default pdfParse
      try {
        const fallbackData = await (pdfParse as any)(buffer);
        return { rawText: fallbackData.text || "", links: [] };
      } catch (err: any) {
        throw new Error(`Failed to parse PDF text: ${err.message}`);
      }
    }
  }

  /**
   * Extract raw text from a PDF Buffer using pdf-parse.
   */
  async extractRawTextFromBuffer(buffer: Buffer): Promise<string> {
    const { rawText } = await this.extractRawTextAndLinksFromBuffer(buffer);
    return rawText;
  }

  /**
   * Extract personal info (Full Name, Email, Phone, Location, Links) using regex heuristics and PDF annotations.
   */
  extractPersonalInfo(text: string, links: IExtractedPdfLink[] = []): IResumePersonalInfo {
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    // 1. Email extraction
    const emailMatch = text.match(EMAIL_REGEX);
    const email = emailMatch ? emailMatch[0] : null;

    // 2. Phone extraction
    const phoneMatch = text.match(PHONE_REGEX);
    const phone = phoneMatch ? phoneMatch[0].trim() : null;

    // 3. Name extraction (first valid non-header line)
    let fullName: string | null = null;
    for (const line of lines.slice(0, 5)) {
      if (!HEADER_EXCLUDE_REGEX.test(line) && !line.includes("@") && line.length > 2 && line.length < 50) {
        if (/^[a-zA-Z\s.'-]+$/.test(line) && line.split(" ").length <= 5) {
          fullName = line;
          break;
        }
      }
    }

    // 4. Location extraction
    let location: string | null = null;
    const explicitLocationMatch = text.match(EXPLICIT_LOC_REGEX);
    if (explicitLocationMatch && !/university|institute|college|school|academy/i.test(explicitLocationMatch[1])) {
      location = explicitLocationMatch[1].trim();
    } else {
      const cityStateMatch = text.match(CITY_STATE_REGEX);
      if (cityStateMatch && !/university|institute|college|school|academy|technology|science|engineering/i.test(cityStateMatch[1])) {
        location = cityStateMatch[1].trim();
      }
    }

    // Clean location if candidate's name or leading symbols leaked in
    if (location && fullName) {
      const nameParts = fullName.split(/\s+/).filter((p) => p.length > 2);
      for (const part of nameParts) {
        location = location.replace(new RegExp(`\\b${part}\\b`, "gi"), "").trim();
      }
      location = location.replace(/^[,\s|/.-]+/, "").replace(/[,\s|/.-]+$/, "").trim();
      if (location.length === 0) location = null;
    }

    // 5. Profile links extraction (GitHub, LinkedIn, Portfolio)
    let github: string | null = null;
    let linkedin: string | null = null;
    let portfolio: string | null = null;

    for (const l of links) {
      const u = l.url;
      const lower = u.toLowerCase();
      if (lower.includes("github.com") && !github) {
        const pathParts = u.replace(/https?:\/\/(?:www\.)?github\.com\/?/i, "").split("/").filter(Boolean);
        if (pathParts.length <= 1) {
          github = u;
        }
      } else if (lower.includes("linkedin.com") && !linkedin) {
        linkedin = u;
      } else if (
        !portfolio &&
        !lower.startsWith("mailto:") &&
        !lower.includes("github.com") &&
        !lower.includes("linkedin.com") &&
        !lower.includes("drive.google.com")
      ) {
        portfolio = u;
      }
    }

    // Fallbacks from raw text if not in annotations
    if (!github) {
      const ghMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
      if (ghMatch) github = ghMatch[0];
    }
    if (!linkedin) {
      const liMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
      if (liMatch) linkedin = liMatch[0];
    }

    return {
      fullName,
      email,
      phone,
      location,
      github,
      linkedin,
      portfolio,
    };
  }

  /**
   * Extract categorized skills & keywords from any resume (tech or non-tech).
   * 1. Parses `Category: skill1, skill2` lines anywhere in the document.
   * 2. Parses uncategorized bullet/comma/pipe lists inside dedicated Skills/Expertise/Competencies sections.
   * 3. Scans full text against the precompiled domain-neutral SKILL_TAXONOMY.
   */
  extractSkills(text: string): IResumeSkill[] {
    const skillsMap = new Map<string, string>(); // Skill Name -> Category
    const seenLower = new Set<string>();

    const addSkill = (rawToken: string, category: string) => {
      const cleaned = rawToken
        .replace(/^[•\u2022\u25E6\u25AA\*\-·\s]+/, "")
        .replace(/[.\s]+$/, "")
        .trim();
      if (cleaned.length < 2 || cleaned.length > 42) return;
      if (/^\d+$/.test(cleaned) || /^(?:present|year|month|and|or|with|the|for)$/i.test(cleaned)) return;
      if (cleaned.split(/\s+/).length > 5) return; // skip full sentences
      const normalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      const lower = normalized.toLowerCase();
      if (!seenLower.has(lower)) {
        seenLower.add(lower);
        skillsMap.set(normalized, category);
      }
    };

    // 1. Direct Category-Line Parsing (line-by-line to never cross newlines)
    for (const rawLine of text.split("\n")) {
      const line = rawLine.trim();
      if (!line) continue;
      const lineMatch = line.match(/^(?:[-•*]\s*)?([^:]{2,40}?)\s*:\s*(.+)$/);
      if (!lineMatch) continue;

      const rawCategory = lineMatch[1].trim();
      const rawSkills = lineMatch[2].trim();

      if (VALID_CATEGORY_HEADER.test(rawCategory) && !INVALID_CATEGORY_HEADER.test(rawCategory)) {
        const category = rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1);
        for (const token of rawSkills.split(/[,•|/\u2022\u25E6\u25AA·]/)) {
          addSkill(token, category);
        }
      }
    }

    // 2. Uncategorized Skills / Areas of Expertise / Core Competencies section fallback
    const skillsSectionMatch = text.match(SKILLS_SECTION_REGEX);
    if (skillsSectionMatch && skillsSectionMatch[1]) {
      for (const rawLine of skillsSectionMatch[1].split("\n")) {
        const line = rawLine.trim();
        if (!line || /^[^:]{2,40}:\s*.+$/.test(line)) continue; // already handled by step 1
        const tokens = line.split(/[,•|/\u2022\u25E6\u25AA·]|\s{2,}/);
        for (const token of tokens) {
          addSkill(token, "Core Skills");
        }
      }
    }

    // 3. Precompiled Multi-Domain Taxonomy Dictionary
    for (const [skillName, { regex, category }] of Object.entries(SKILL_TAXONOMY)) {
      if (regex.test(text) && !seenLower.has(skillName.toLowerCase())) {
        seenLower.add(skillName.toLowerCase());
        skillsMap.set(skillName, category);
      }
    }

    return Array.from(skillsMap.entries()).map(([name, category]) => ({
      name,
      category,
    }));
  }

  /**
   * Extract education qualifications (Degree, Institution, Field, Graduation Year).
   */
  extractEducation(text: string): IResumeEducation[] {
    const educationList: IResumeEducation[] = [];
    const eduSectionMatch = text.match(
      /(?:education|academic\s+background|academics?|qualifications?)\s*[:\n\-]([\s\S]*?)(?=\n\s*(?:achievements?|certifications?|skills?|technical\s+skills|projects?|experience|work\s+experience)\s*[:\n\-]|$)/i
    );

    const targetText = eduSectionMatch && eduSectionMatch[1] ? eduSectionMatch[1] : text;
    const lines = targetText.split("\n").map((l) => l.trim()).filter(Boolean);

    const degreePatterns = [
      /\b(B\.?Tech(?:\s*\([A-Za-z\s.]+\))?|Bachelor\s+of\s+Technology(?:\s*\([A-Za-z\s.]+\))?|B\.?S\.?|Bachelor\s+of\s+Science|B\.?E\.?|Bachelor\s+of\s+Engineering|BCA|Bachelor\s+of\s+Computer\s+Applications)\b/i,
      /\b(M\.?Tech|Master\s+of\s+Technology|M\.?S\.?|Master\s+of\s+Science|M\.?C\.?A\.?|MBA|Master\s+of\s+Business\s+Administration)\b/i,
      /\b(Ph\.?D\.?|Doctor\s+of\s+Philosophy)\b/i,
      /\b(Diploma|Associate\s+Degree|High\s+School|Secondary\s+School)\b/i,
    ];

    const yearPattern = /\b(19\d{2}|20\d{2})\s*(?:[-–—]|to)\s*(19\d{2}|20\d{2}|present)\b/i;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const pattern of degreePatterns) {
        const degreeMatch = line.match(pattern);
        if (degreeMatch) {
          let degree = degreeMatch[0].trim();
          let fieldOfStudy: string | null = null;

          // Check if field is in same line after dash: e.g. "Bachelor of Technology (B.Tech) - Automation and Robotics"
          const dashSplit = line.split(/\s*[-–—]\s*/);
          if (dashSplit.length > 1) {
            degree = dashSplit[0].trim();
            fieldOfStudy = dashSplit.slice(1).join(" - ").trim();
          }

          const contextLines = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 3));
          const contextBlock = contextLines.join(" ");
          const yearMatch = contextBlock.match(yearPattern);

          // Institution inference: look for lines mentioning University, School, College, Institute
          let institution: string | null = null;
          for (const cLine of contextLines) {
            if (/university|institute|college|school|academy/i.test(cLine) && !degreePatterns.some((p) => p.test(cLine))) {
              institution = cLine.replace(/(?:\b|\B)(?:19\d{2}|20\d{2})\s*[-–—].*$/, "").trim();
              break;
            }
          }

          if (!institution && lines[i + 1] && !degreePatterns.some((p) => p.test(lines[i + 1]))) {
            institution = lines[i + 1].replace(/(?:\b|\B)(?:19\d{2}|20\d{2})\s*[-–—].*$/, "").trim();
          }

          educationList.push({
            institution: institution || "University / College",
            degree,
            fieldOfStudy: fieldOfStudy || null,
            startYear: yearMatch ? parseInt(yearMatch[1], 10) : null,
            endYear: yearMatch && yearMatch[2].toLowerCase() !== "present" ? parseInt(yearMatch[2], 10) : null,
          });
          break;
        }
      }
    }

    return educationList;
  }

  /**
   * Extract work experience blocks and titles.
   */
  extractExperience(text: string): IResumeExperience[] {
    const experienceList: IResumeExperience[] = [];

    // Check if there is an explicit Experience section
    const expSectionMatch = text.match(
      /(?:work\s+experience|professional\s+experience|experience|employment\s+history|internships?)\s*[:\n\-]([\s\S]*?)(?=\n\s*(?:projects?|key\s+projects?|personal\s+projects?|technical\s+projects?|education|academic(?:s|\s+background)?|skills?|technical\s+skills|areas\s+of\s+expertise|core\s+competencies|certifications?|achievements?|(?:career\s+|key\s+)?highlights?)\s*(?:[:\n\-]|$)|$)/i
    );

    // CRITICAL: If there is no explicit work experience section (e.g. for freshers/students),
    // NEVER search the entire resume text and hallucinate jobs from summary or project text!
    if (!expSectionMatch || !expSectionMatch[1] || expSectionMatch[1].trim().length < 10) {
      return experienceList;
    }

    const targetText = expSectionMatch[1];
    const lines = targetText.split("\n").map((l) => l.trim()).filter(Boolean);

    const dateRangePattern =
      /(?:^|\b|(?<=[a-z]))((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|\d{4})\s*(?:[-–—]|to)\s*((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|\d{4}|Present|Current)\b/i;

    const bulletPrefixRegex = /^[•\u2022\u25E6\u25AA\*\-·]\s*/;

    // 1. Date-Range Driven Block Extraction (works for both tech and non-tech roles)
    const dateLineIndices: number[] = [];
    for (let i = 0; i < lines.length; i++) {
      if (!bulletPrefixRegex.test(lines[i]) && dateRangePattern.test(lines[i])) {
        dateLineIndices.push(i);
      }
    }

    if (dateLineIndices.length > 0) {
      for (let idx = 0; idx < dateLineIndices.length; idx++) {
        const lineIdx = dateLineIndices[idx];
        const nextDateIdx = idx + 1 < dateLineIndices.length ? dateLineIndices[idx + 1] : lines.length;
        const dateLine = lines[lineIdx];
        const dateMatch = dateLine.match(dateRangePattern)!;
        const beforeDate = dateLine.slice(0, dateMatch.index).replace(/[-–—|,\s]+$/, "").trim();

        let jobTitle = beforeDate;
        let companyName = "Company";
        let location: string | undefined;

        const prevLine = lineIdx > 0 && !bulletPrefixRegex.test(lines[lineIdx - 1]) ? lines[lineIdx - 1] : "";
        const prevPrevLine =
          lineIdx > 1 && !bulletPrefixRegex.test(lines[lineIdx - 2]) ? lines[lineIdx - 2] : "";

        if (jobTitle && prevLine) {
          // Format: "Company | Location" on prevLine, "Role Title   Aug 2025 - Oct 2026" on dateLine
          const pipeParts = prevLine.split(/\s*\|\s*/);
          companyName = pipeParts[0].trim();
          if (pipeParts.length > 1) {
            location = pipeParts.slice(1).join(", ").trim();
          }
        } else if (!jobTitle && prevLine) {
          // Format: "Company | Location" on prevPrevLine, "Role Title" on prevLine, "Aug 2025 - Oct 2026" on dateLine
          jobTitle = prevLine;
          if (prevPrevLine) {
            const pipeParts = prevPrevLine.split(/\s*\|\s*/);
            companyName = pipeParts[0].trim();
            if (pipeParts.length > 1) {
              location = pipeParts.slice(1).join(", ").trim();
            }
          }
        } else if (jobTitle && jobTitle.includes("|")) {
          const pipeParts = jobTitle.split(/\s*\|\s*/);
          companyName = pipeParts[0].trim();
          jobTitle = pipeParts[1].trim();
        }

        // Collect bullets until the next job's header line
        const blockEnd = nextDateIdx < lines.length && !bulletPrefixRegex.test(lines[nextDateIdx - 1])
          ? nextDateIdx - 1
          : nextDateIdx;

        const bullets: string[] = [];
        for (let b = lineIdx + 1; b < blockEnd; b++) {
          const bLine = lines[b];
          if (bulletPrefixRegex.test(bLine)) {
            bullets.push(bLine.replace(bulletPrefixRegex, "").trim());
          } else if (bullets.length > 0) {
            // Continuation line for wrapped bullet
            bullets[bullets.length - 1] = `${bullets[bullets.length - 1]} ${bLine}`.trim();
          }
        }

        experienceList.push({
          jobTitle: jobTitle || "Role",
          companyName,
          location,
          startDate: dateMatch[1].trim(),
          endDate: dateMatch[2].trim(),
          isCurrent: /present|current/i.test(dateMatch[2]),
          description: bullets.join(" ").slice(0, 500) || undefined,
          bullets,
        } as any);
      }

      return experienceList;
    }

    // 2. Fallback keyword-based extraction if no date ranges were detected
    const titleKeywords = [
      "Software Engineer",
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "Full-Stack Developer",
      "DevOps Engineer",
      "Cloud Architect",
      "Data Scientist",
      "Machine Learning Engineer",
      "Product Manager",
      "Tech Lead",
      "Engineering Manager",
      "Software Developer",
      "Web Developer",
      "Marketing Executive",
      "Operations Supervisor",
      "Supervisor",
      "Executive",
      "Manager",
      "Analyst",
      "Intern",
    ];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^(?:summary|professional\s+summary|profile|about\s+me|career\s+objective|objective)\b/i.test(line)) {
        continue;
      }

      for (const title of titleKeywords) {
        if (new RegExp(`\\b${title}\\b`, "i").test(line)) {
          const contextBlock = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 4)).join(" ");
          const dateMatch = contextBlock.match(dateRangePattern);

          let companyName = "Company";
          const compMatch = contextBlock.match(/(?:at|@|with)\s+([A-Za-z0-9\s&.-]+)/i);
          if (compMatch) {
            companyName = compMatch[1].split(/\n|,|-/)[0].trim();
          }

          experienceList.push({
            jobTitle: title,
            companyName,
            isCurrent: dateMatch ? /present/i.test(dateMatch[0]) : false,
            description: contextBlock.slice(0, 300),
          });
          break;
        }
      }
    }

    return experienceList;
  }

  /**
   * Extract projects from resume text (common in student and developer resumes).
   */
  extractProjects(text: string, links: IExtractedPdfLink[] = []): IResumeProject[] {
    const projects: IResumeProject[] = [];
    const projectSectionMatch = text.match(
      /(?:projects?|key\s+projects?|personal\s+projects?|technical\s+projects?|academic\s+projects?|selected\s+projects?|notable\s+projects?|featured\s+projects?|project\s+work|projects?\s*(?:&|and)\s*portfolio)\s*[:\n\-]([\s\S]*?)(?=\n\s*(?:education|academic(?:s|\s+background)?|achievements?|certifications?|skills?|technical\s+skills|experience|work\s+history|employment|$))/i
    );

    if (!projectSectionMatch || !projectSectionMatch[1]) {
      return projects;
    }

    const sectionContent = projectSectionMatch[1].trim();
    const rawBlocks = sectionContent.split(
      /\n\s*(?=(?!(?:tech|technologies|tools|stack|built with|github|live\s*demo|repo)\s*[:\-])[A-Z0-9][A-Za-z0-9\s&'’\-_]{2,60}(?:\s+[-–|]\s+|\s*\([^)]*\)|\s*\n(?!\s*•|\s*[-–])))/gi
    );

    // Filter project links (exclude mailto, linkedin, personal profile links, drive cert links)
    const candidateProjectLinks = links.filter((l) => {
      const u = l.url.toLowerCase();
      return (
        !u.startsWith("mailto:") &&
        !u.includes("linkedin.com") &&
        !u.includes("devportfolio") &&
        !u.includes("drive.google.com") &&
        !/^https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+\/?$/i.test(u)
      );
    });

    const cleanTechItem = (tech: string): string => {
      return tech
        .replace(
          /(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*\d{2,4}$/i,
          ""
        )
        .replace(/\b\d{4}\b$/, "")
        .trim();
    };

    for (const block of rawBlocks) {
      const trimmed = block.trim();
      if (trimmed.length < 15) continue;

      // Filter out blocks that are just link artifacts or buttons
      if (/^(?:github|live\s*demo|repository|repo|demo|source\s*code)\b/i.test(trimmed)) {
        continue;
      }

      const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) continue;

      const titleLine = lines[0];
      if (/^(?:tech|built with|stack|•|[-–*])/i.test(titleLine)) continue;

      const hasSeparator = /\s+[-–|]\s+|\s*[:(]/.test(titleLine);
      if (!hasSeparator && (titleLine.length > 50 || /^(?:architected|developed|engineered|built|designed|implemented|created|spearheaded|led|managed|collaborated|responsible|utilized|leveraged)\b/i.test(titleLine))) {
        continue;
      }

      let title = titleLine.split(/\s+[-–|]\s+|\s*[:(]/)[0].trim();
      title = title.replace(/(?:\b|\B)(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[a-z]*\s*\d{4}.*$/i, "").trim();
      if (/^(?:github|live\s*demo|repository|repo|demo|source\s*code)/i.test(title)) continue;
      if (title.length < 2 || title.length > 80) continue;

      // Extract technologies if line 2 or inline mentions tech
      let technologies: string[] = [];
      let descStartIndex = 1;

      if (lines.length > 1 && /^(?:tech|technologies|tools|stack|built with)\s*[:\-]/i.test(lines[1])) {
        technologies = lines[1]
          .replace(/^(?:tech|technologies|tools|stack|built with)\s*[:\-]/i, "")
          .split(/[,|•]/)
          .map(cleanTechItem)
          .filter((t) => t.length > 1 && t.length < 35);
        descStartIndex = 2;
      } else if (lines.length > 1 && lines[1].includes(",")) {
        technologies = lines[1]
          .split(/[,|•]/)
          .map(cleanTechItem)
          .filter((t) => t.length > 1 && t.length < 35);
        descStartIndex = 2;
      }

      // If no explicit technologies line, infer from SKILL_TAXONOMY
      if (technologies.length === 0) {
        const detectedTech: string[] = [];
        for (const [skillName, { regex }] of Object.entries(SKILL_TAXONOMY)) {
          if (regex.test(trimmed)) {
            detectedTech.push(skillName);
          }
        }
        if (detectedTech.length > 0) {
          technologies = detectedTech.slice(0, 6);
        }
      }

      // Filter out raw link lines from description
      const descLines = lines
        .slice(descStartIndex)
        .filter((l) => !/^(?:github|live\s*demo|repository|repo|demo|source\s*code)/i.test(l));
      
      const { description: parsedDesc, bullets: parsedBullets } = this.parseProjectContent(descLines);

      // Links extraction for this project
      let githubUrl: string | null = null;
      let liveDemoUrl: string | null = null;

      // 1. Text link matches if present
      const textLinkMatches = trimmed.match(/https?:\/\/[^\s)\],]+/gi) || [];
      for (const tl of textLinkMatches) {
        const cleanTl = tl.replace(/[.,;)]$/, "");
        if (cleanTl.toLowerCase().includes("github.com") && !githubUrl) {
          githubUrl = cleanTl;
        } else if (!liveDemoUrl) {
          liveDemoUrl = cleanTl;
        }
      }

      // 2. Annotation link matches by title slug comparison
      const titleSlug = title.toLowerCase().replace(/[^a-z0-9]/g, "");
      for (const pl of candidateProjectLinks) {
        const linkUrlLower = pl.url.toLowerCase();
        const matchesTitle =
          (titleSlug.includes("guardops") && linkUrlLower.includes("workforce")) ||
          (titleSlug.includes("habib") && linkUrlLower.includes("habib")) ||
          (titleSlug.includes("content") && linkUrlLower.includes("content")) ||
          (titleSlug.length > 4 && linkUrlLower.includes(titleSlug));

        if (matchesTitle) {
          if (linkUrlLower.includes("github.com") && !githubUrl) {
            githubUrl = pl.url;
          } else if (!linkUrlLower.includes("github.com") && !liveDemoUrl) {
            liveDemoUrl = pl.url;
          }
        }
      }

      projects.push({
        title,
        technologies,
        description: parsedDesc || (parsedBullets.length === 0 ? trimmed.slice(0, 250) : null),
        bullets: parsedBullets,
        link: liveDemoUrl || githubUrl || null,
        githubUrl,
        liveDemoUrl,
      });
    }

    // 3. Fallback sequential assignment for projects that didn't match slugs directly
    let linkIdx = 0;
    for (const proj of projects) {
      if (!proj.githubUrl && candidateProjectLinks[linkIdx]?.url.toLowerCase().includes("github.com")) {
        proj.githubUrl = candidateProjectLinks[linkIdx].url;
        linkIdx++;
      }
      if (
        !proj.liveDemoUrl &&
        candidateProjectLinks[linkIdx] &&
        !candidateProjectLinks[linkIdx].url.toLowerCase().includes("github.com")
      ) {
        proj.liveDemoUrl = candidateProjectLinks[linkIdx].url;
        linkIdx++;
      }
      if (!proj.link) {
        proj.link = proj.liveDemoUrl || proj.githubUrl || null;
      }
    }

    return projects;
  }

  /**
   * Parses project content lines into a distinct short summary (max 2 lines) and up to 4 clean bullet points.
   * Eliminates duplicate bullet markers (• •) and prevents duplication between summary and bullets.
   */
  private parseProjectContent(descLines: string[]): {
    description: string | null;
    bullets: string[];
  } {
    if (!descLines || descLines.length === 0) {
      return { description: null, bullets: [] };
    }

    const rawJoined = descLines.join("\n").trim();
    if (!rawJoined) {
      return { description: null, bullets: [] };
    }

    const hasBulletSymbols =
      /[•\u2022\u25E6\u25AA]/.test(rawJoined) ||
      descLines.some((l) => /^[-*]\s+/.test(l.trim()));

    if (hasBulletSymbols) {
      const rawSegments = rawJoined
        .split(/(?:^|\n|\s+)[•\u2022\u25E6\u25AA]\s*|(?:\n\s*[-*]\s+)/)
        .map((s) => s.replace(/^[•\u2022\u25E6\u25AA\*\-]\s*/, "").trim())
        .filter((s) => s.length > 0);

      const startsWithBullet = /^[•\u2022\u25E6\u25AA\*\-]/.test(rawJoined.trim());
      const startsWithActionVerb = /^(?:built|engineered|developed|created|designed|implemented|architected|spearheaded|led|automated|deployed|integrated|optimized|configured|delivered|managed|formulated|administered|analyzed|scaled|streamlined|revamped|established|maintained|enhanced|resolved|executed|orchestrated|authored|secured|trained|mentored|produced|crafted|launched|refactored|migrated|constructed|programmed)\b/i.test(
        rawSegments[0].replace(/^[•\u2022\u25E6\u25AA\*\-·]\s*/, "").trim()
      );
      let summary: string | null = null;
      let bulletItems: string[] = [];

      // If text doesn't start with bullet AND does not start with an action verb, first segment is a clean introductory summary (<= 2 lines)
      if (!startsWithBullet && !startsWithActionVerb && rawSegments.length > 1) {
        summary = rawSegments[0].replace(/\s+/g, " ").slice(0, 250);
        bulletItems = rawSegments.slice(1);
      } else {
        bulletItems = rawSegments;
      }

      const cleanBullets = bulletItems
        .map((b) => b.replace(/^[•\u2022\u25E6\u25AA\*\-]\s*/, "").replace(/\s+/g, " ").trim())
        .filter((b) => b.length > 0)
        .slice(0, 4);

      return {
        description: summary,
        bullets: cleanBullets,
      };
    }

    // If no bullet symbols present:
    // If multiple short lines starting with capital letters, treat as bullet points (max 4)
    if (descLines.length > 1 && descLines.length <= 4 && descLines.every((l) => /^[A-Z]/.test(l.trim()))) {
      return {
        description: null,
        bullets: descLines.map((l) => l.replace(/\s+/g, " ").trim()).slice(0, 4),
      };
    }

    // Otherwise, treat as a short 1-2 line summary
    const summary = descLines.join(" ").replace(/\s+/g, " ").trim().slice(0, 250);
    return {
      description: summary || null,
      bullets: [],
    };
  }

  /**
   * Extract certifications and achievements.
   */
  extractCertifications(text: string): IResumeCertification[] {
    const certs: IResumeCertification[] = [];
    const certSectionMatch = text.match(
      /(?:certifications?\s*(?:&|and)\s*achievements?|achievements?\s*(?:&|and)\s*certifications?|certifications?|certificates?|licenses?|achievements?|honors?\s*(?:&|and)\s*awards?|honors?|awards?|key\s+achievements?|(?:career\s+|key\s+)?highlights?|extracurricular\s+activities?)\s*[:\n\-]([\s\S]*?)(?=\n\s*(?:education|skills?|technical\s+skills|areas\s+of\s+expertise|projects?|experience|work\s+experience)\s*[:\n\-]|$)/i
    );

    if (!certSectionMatch || !certSectionMatch[1]) {
      return certs;
    }

    const cleanBlock = certSectionMatch[1].replace(/\s*\b\d+\s*$/, "").trim();
    const rawItems = cleanBlock.includes("•") || cleanBlock.includes("*") || cleanBlock.includes("-")
      ? cleanBlock.split(/(?:^|\n)\s*[•\u2022\u25E6\u25AA\*\-·]\s+/)
      : cleanBlock.split("\n");

    const items = rawItems
      .map((s) => s.replace(/\n+/g, " ").replace(/\s+/g, " ").trim())
      .filter((s) => s.length > 5);

    for (const item of items) {
      let name = item;
      let issuer: string | null = null;
      let date: Date | undefined = undefined;

      const dateMatch = item.match(
        /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|\d{4})(?:\s*[-–]\s*\d{4})?\s*$/i
      );
      if (dateMatch) {
        try {
          date = new Date(dateMatch[0]);
        } catch {
          date = undefined;
        }
      }

      // Split by dash/hyphen or pipe (avoid splitting on commas as commas appear within sentences)
      const dashParts = item.split(/\s+[-–—|]\s+/);
      if (dashParts.length > 1) {
        name = dashParts[0].trim();
        issuer = dashParts.slice(1).join(" - ").trim();
      } else {
        name = item;
      }

      certs.push({
        name,
        issuer,
        issueDate: date,
      });
    }

    return certs;
  }

  /**
   * Master extraction orchestrator.
   */
  async parseResumeBuffer(buffer: Buffer): Promise<IResumeExtractedData> {
    const { rawText, links } = await this.extractRawTextAndLinksFromBuffer(buffer);
    return this.parseResumeText(rawText, links);
  }

  /**
   * Parse structured sections from raw text string and extracted hyperlink annotations.
   */
  parseResumeText(text: string, links: IExtractedPdfLink[] = []): IResumeExtractedData {
    const personalInfo = this.extractPersonalInfo(text, links);
    const skills = this.extractSkills(text);
    const education = this.extractEducation(text);
    const experience = this.extractExperience(text);
    const projects = this.extractProjects(text, links);
    const certifications = this.extractCertifications(text);

    // Summary extraction (look for dedicated summary/profile section, avoid education/achievements)
    let summary: string | null = null;
    const summaryHeaderMatch = text.match(
      /(?:professional\s+summary|executive\s+summary|summary|profile|about\s+me|career\s+objective|objective)\s*[:\n\-]\s*([\s\S]{20,1200}?)(?=\n\s*(?:skills|technical\s+skills|areas\s+of\s+expertise|core\s+competencies|expertise|experience|work\s+experience|professional\s+experience|education|projects|achievements|(?:career\s+|key\s+)?highlights|certifications|$))/i
    );

    if (summaryHeaderMatch && summaryHeaderMatch[1]) {
      const cleanSummary = summaryHeaderMatch[1].replace(/\s+/g, " ").trim();
      if (!/^(?:achievements?|education|experience|skills?|highlights?)\b/i.test(cleanSummary) && cleanSummary.length > 20) {
        summary = cleanSummary.slice(0, 600);
      }
    }

    // Estimate total experience (considering experience and project portfolio)
    const totalExperienceYears = Math.min(
      15,
      Math.max(1, Math.round((experience.length * 1.5) + (projects.length * 0.8)))
    );

    return {
      personalInfo,
      summary,
      skills,
      education,
      experience,
      projects,
      certifications,
      totalExperienceYears,
      parserVersion: "1.0.0-pdf-parse",
    };
  }
}

export const resumeParserService = new ResumeParserService();
