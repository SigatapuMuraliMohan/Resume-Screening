import * as pdfjsLib from 'pdfjs-dist';

// Use local worker to avoid CDN issues
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

/**
 * Extract full raw text from a PDF File object
 */
export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    fullText += pageText + '\n';
  }
  return fullText.trim();
}

/**
 * Extract structured info from raw resume text
 */
export function parseResumeText(text) {
  return {
    name: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    skills: extractSkills(text),
    education: extractEducation(text),
    experience: extractExperience(text),
    projects: extractProjects(text),
    rawText: text,
  };
}

function extractName(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  // First non-empty line that looks like a name (2-4 words, no digits, not a section header)
  const sectionHeaders = /^(education|experience|skills|projects|summary|objective|profile|contact|work|employment)/i;
  for (const line of lines.slice(0, 8)) {
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && !/\d/.test(line) && !sectionHeaders.test(line) && line.length < 50) {
      return line;
    }
  }
  return 'Unknown';
}

function extractEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : null;
}

function extractPhone(text) {
  const match = text.match(/(\+?\d[\d\s\-().]{8,15}\d)/);
  return match ? match[0].trim() : null;
}

function extractSkills(text) {
  const allSkills = [
    // Languages
    'javascript','typescript','python','java','c++','c#','c','ruby','go','rust','kotlin','swift',
    'php','r','scala','perl','matlab','bash','shell','dart','lua',
    // Frontend
    'react','vue','angular','svelte','nextjs','next.js','nuxt','gatsby','html','css','sass','scss',
    'tailwind','bootstrap','material ui','redux','zustand','graphql','webpack','vite',
    // Backend
    'node','nodejs','node.js','express','fastapi','django','flask','spring','spring boot',
    'laravel','rails','asp.net','.net','nestjs','hapi',
    // Databases
    'mysql','postgresql','postgres','mongodb','redis','sqlite','oracle','cassandra','dynamodb',
    'firebase','supabase','mariadb','elasticsearch',
    // DevOps / Cloud
    'docker','kubernetes','aws','gcp','azure','terraform','ansible','jenkins','github actions',
    'ci/cd','linux','nginx','apache','heroku','vercel','netlify',
    // Data / AI / ML
    'machine learning','deep learning','tensorflow','pytorch','keras','scikit-learn','pandas',
    'numpy','nlp','computer vision','data analysis','tableau','power bi','spark','hadoop',
    // Tools
    'git','github','gitlab','jira','figma','postman','swagger','rest api','microservices',
    'agile','scrum','selenium','jest','junit','mocha','cypress','kafka','rabbitmq',
    // Mobile
    'android','ios','react native','flutter','xamarin',
  ];

  const found = new Set();
  const lower = text.toLowerCase();

  for (const skill of allSkills) {
    // word-boundary-aware check
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    if (regex.test(lower)) {
      found.add(skill);
    }
  }

  // Also extract from explicit Skills section
  const skillsSection = text.match(/skills[:\s\n]+([\s\S]{0,600}?)(?:\n[A-Z][a-z]+:|$)/i);
  if (skillsSection) {
    const tokens = skillsSection[1].split(/[,|•\n\t\/]+/).map(s => s.trim().toLowerCase()).filter(s => s.length > 1 && s.length < 40);
    tokens.forEach(t => {
      if (!t.match(/^(and|or|the|with|for|in|of|to|a|an)$/)) found.add(t);
    });
  }

  return [...found].filter(s => s.length > 0);
}

function extractEducation(text) {
  const degrees = /(b\.?tech|m\.?tech|b\.?e|m\.?e|bsc|msc|b\.?sc|m\.?sc|bachelor|master|phd|ph\.d|mba|bca|mca|diploma|associate)/i;
  const lines = text.split('\n');
  const edu = [];
  let inEduSection = false;

  for (const line of lines) {
    if (/^education/i.test(line.trim())) { inEduSection = true; continue; }
    if (/^(experience|skills|projects|work|employment|summary)/i.test(line.trim())) inEduSection = false;
    if (inEduSection && line.trim().length > 5) edu.push(line.trim());
    else if (degrees.test(line)) edu.push(line.trim());
  }

  return [...new Set(edu)].slice(0, 5);
}

function extractExperience(text) {
  // Look for years of experience mentioned
  const yoeMatch = text.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i);
  const yearsOfExp = yoeMatch ? parseInt(yoeMatch[1]) : null;

  // Count job entries (company + role patterns)
  const lines = text.split('\n');
  const jobs = [];
  let inExpSection = false;

  for (const line of lines) {
    if (/^(experience|work experience|employment)/i.test(line.trim())) { inExpSection = true; continue; }
    if (/^(education|skills|projects|summary|objective)/i.test(line.trim())) inExpSection = false;
    if (inExpSection && line.trim().length > 10 &&
      (/(engineer|developer|analyst|manager|intern|lead|architect|designer|consultant)/i.test(line) ||
       /\d{4}/.test(line))) {
      jobs.push(line.trim());
    }
  }

  return { yearsOfExp, entries: [...new Set(jobs)].slice(0, 8) };
}

function extractProjects(text) {
  const lines = text.split('\n');
  const projects = [];
  let inProjSection = false;

  for (const line of lines) {
    if (/^projects?/i.test(line.trim())) { inProjSection = true; continue; }
    if (/^(education|skills|experience|work|employment|summary)/i.test(line.trim())) inProjSection = false;
    if (inProjSection && line.trim().length > 10) projects.push(line.trim());
  }

  return [...new Set(projects)].slice(0, 6);
}