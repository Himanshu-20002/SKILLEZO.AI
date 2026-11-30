import { describe, it, expect } from "vitest";
import { resumeParserService } from "../src/modules/resume/resume.parser";

const SWATANTRA_RESUME_TEXT = `
SWATANTRA KUMAR SINGH
Delhi, India | sagarswatantra573@gmail.com | +91 9661378767

Summary
Marketing and business development professional with experience in exhibition-related services, client communication, lead generation and follow-ups, supported by a background in operations, vendor coordination and recruitment. Familiar with promoting integrated services including exhibition stall design and fabrication, graphic design, digital marketing and video production. Focused on building client relationships, understanding requirements and coordinating service delivery.

Areas of Expertise
Marketing & Sales: Lead Generation, Client Acquisition, Sales Follow-ups, Business Development
Exhibition Marketing: Event Promotion, Exhibitor Coordination, Client Requirements,Coordination
Digital Marketing: SEO, Social Media Marketing, Google Ads, Meta Ads, Email Campaigns
Professional Skills:Communication, Negotiation, Client Handling,Team Coordination, Problem Solving

Professional Experience
ARKH Ventures Pvt. Ltd. | Noida
Marketing Executive Aug 2025 – Oct 2026
• Supported marketing and business development for exhibition and allied creative services, including stall design and fabrication, graphic design, video production and creative digital marketing ideas.
• Identified and approached prospective, introduced relevant services and followed up on enquiries.
• Communicated with clients to understand requirements, share service information and coordinate discussions with the internal team.
• Assisted with lead tracking, relationship management and coordination to move enquiries towards proposals and project discussions.

Raunaj Media Private Limited | Noida
Operations Supervisor (Stall Fabricator) July 2022 - June 2025
• Managing end-to-end stall production supervising fabrication, carpentry, painting, electrical work, and ensuring timely completion as per design specifications.
• Branding aesthetics execution - overseeing branding elements (vinyl, flex, signage), furniture placement, lighting setup, and overall visual appeal.
• Team leadership and manpower coordination, effectively handling carpenters, painters, electricians, helpers, and allocating tasks for smooth on-site execution.

Digital Telemedia Technology Pvt. Ltd | Noida
Supervisor of Operations May 2020 - June 2022
• Supervised daily operations in an OEM manufacturing setup, coordinating production, dispatch, logistics and inventory teams.
• Managed B2C e-commerce order processing, packaging, quality checks and dispatch through platforms such as Amazon and Flipkart
• Monitored inventory and coordinated B2B/B2C order fulfilment, delivery and issue resolution.

Education
Graduation in Arts 2012– 2015.
Dipnarayan Singh College, Bhusia, Bihar
Diploma in Computer Application Financial Accounting

Highlights
• Experience working across marketing, operations, recruitment and client-facing business activities.
• Familiar with exhibition services, creative marketing solutions and digital customer acquisition connecting customers with vendors offering customized merchandise leading to a 25% increase in vendor sales
`;

describe("ResumeParserService - Non-Tech & Standard Resumes", () => {
  it("extracts personalInfo, summary, categorized skills, all 3 experience entries, education, and highlights", () => {
    const parsed = resumeParserService.parseResumeText(
      SWATANTRA_RESUME_TEXT.replace("Marketing Executive Aug 2025", "Marketing ExecutiveAug 2025").replace(
        "Supervisor of Operations May 2020",
        "Supervisor of OperationsMay 2020"
      )
    );

    expect(parsed.personalInfo?.fullName).toBe("SWATANTRA KUMAR SINGH");
    expect(parsed.personalInfo?.email).toBe("sagarswatantra573@gmail.com");

    // Summary
    expect(parsed.summary).toBeTruthy();
    expect(parsed.summary).toContain("Marketing and business development professional");

    // Skills from Areas of Expertise
    const skillNames = parsed.skills.map((s) => s.name);
    expect(skillNames).toContain("Lead Generation");
    expect(skillNames).toContain("Social Media Marketing");
    expect(skillNames).toContain("Negotiation");

    // Experience (all 3 non-tech jobs)
    expect(parsed.experience.length).toBe(3);
    expect(parsed.experience[0].companyName).toBe("ARKH Ventures Pvt. Ltd.");
    expect(parsed.experience[0].jobTitle).toBe("Marketing Executive");
    expect(parsed.experience[1].companyName).toBe("Raunaj Media Private Limited");
    expect(parsed.experience[1].jobTitle).toContain("Operations Supervisor");
    expect(parsed.experience[2].companyName).toBe("Digital Telemedia Technology Pvt. Ltd");
    expect(parsed.experience[2].jobTitle).toBe("Supervisor of Operations");

    // Highlights
    expect(parsed.certifications.length).toBe(2);
    expect(parsed.certifications[0].name).toContain("Experience working across marketing");
  });

  it("extracts uncategorized bullet/comma skills from Core Competencies on any domain resume", () => {
    const financeResume = `
PRIYA SHARMA
Mumbai, India | priya.sharma@example.com | +91 9876543210

Summary
Finance and operations analyst with 4+ years of experience in budgeting, variance analysis, and ERP reporting.

Core Competencies
• Financial Modeling • Budgeting & Forecasting • SAP • Power BI • MS Excel

Experience
ABC Corp | Mumbai
Finance Analyst Jan 2022 - Present
• Automated monthly variance reporting in Power BI and Excel.
`;

    const parsed = resumeParserService.parseResumeText(financeResume);
    const skillNames = parsed.skills.map((s) => s.name);

    expect(skillNames).toContain("Financial Modeling");
    expect(skillNames).toContain("Budgeting & Forecasting");
    expect(skillNames).toContain("SAP");
    expect(skillNames).toContain("Power BI");
    expect(skillNames).toContain("MS Excel");
    expect(parsed.experience.length).toBe(1);
    expect(parsed.experience[0].isCurrent).toBe(true);
  });
});
