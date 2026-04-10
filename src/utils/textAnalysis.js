// ─── Semantic skill aliases ────────────────────────────────────────────────
const SEMANTIC_MAP = {
  'spring boot': ['java', 'spring', 'backend'],
  'spring':      ['java', 'backend'],
  'react':       ['javascript', 'frontend', 'jsx'],
  'vue':         ['javascript', 'frontend'],
  'angular':     ['javascript', 'typescript', 'frontend'],
  'nextjs':      ['react', 'javascript', 'frontend'],
  'next.js':     ['react', 'javascript', 'frontend'],
  'nuxt':        ['vue', 'javascript', 'frontend'],
  'node':        ['javascript', 'backend'],
  'nodejs':      ['javascript', 'backend'],
  'node.js':     ['javascript', 'backend'],
  'express':     ['javascript', 'node', 'backend'],
  'nestjs':      ['javascript', 'typescript', 'node', 'backend'],
  'django':      ['python', 'backend'],
  'flask':       ['python', 'backend'],
  'fastapi':     ['python', 'backend'],
  'rails':       ['ruby', 'backend'],
  'laravel':     ['php', 'backend'],
  'tensorflow':  ['python', 'machine learning', 'deep learning'],
  'pytorch':     ['python', 'machine learning', 'deep learning'],
  'keras':       ['python', 'tensorflow', 'machine learning'],
  'scikit-learn':['python', 'machine learning'],
  'pandas':      ['python', 'data analysis'],
  'numpy':       ['python', 'data analysis'],
  'postgresql':  ['sql', 'database', 'postgres'],
  'postgres':    ['sql', 'database', 'postgresql'],
  'mysql':       ['sql', 'database'],
  'mongodb':     ['nosql', 'database'],
  'redis':       ['database', 'cache'],
  'aws':         ['cloud', 'devops'],
  'gcp':         ['cloud', 'devops'],
  'azure':       ['cloud', 'devops'],
  'docker':      ['devops', 'containerization'],
  'kubernetes':  ['devops', 'docker', 'containerization'],
  'react native':['react', 'javascript', 'mobile'],
  'flutter':     ['dart', 'mobile'],
  'typescript':  ['javascript'],
  'javascript':  ['typescript'],
  'c++':         ['c', 'systems'],
  'c#':          ['.net', 'microsoft'],
  '.net':        ['c#', 'microsoft'],
  'sass':        ['css', 'frontend'],
  'scss':        ['css', 'frontend'],
  'tailwind':    ['css', 'frontend'],
  'graphql':     ['api', 'rest api'],
  'rest api':    ['api', 'graphql'],
  'microservices':['docker', 'kubernetes', 'backend'],
  'machine learning':['deep learning', 'ai', 'python'],
  'deep learning':   ['machine learning', 'ai', 'python'],
};

// Expand a skill to all its semantic relatives
function expandSkill(skill) {
  const s = skill.toLowerCase().trim();
  const related = SEMANTIC_MAP[s] || [];
  // Also find reverse mappings (things that map TO this skill)
  const reverse = Object.entries(SEMANTIC_MAP)
    .filter(([, vals]) => vals.includes(s))
    .map(([k]) => k);
  return new Set([s, ...related, ...reverse]);
}

/**
 * Parse job description text and extract required skills/keywords
 */
export function parseJobDescription(jdText) {
  const allSkills = [
    'javascript','typescript','python','java','c++','c#','c','ruby','go','rust','kotlin','swift',
    'php','r','scala','perl','matlab','bash','dart',
    'react','vue','angular','svelte','nextjs','next.js','nuxt','gatsby','html','css','sass','scss',
    'tailwind','bootstrap','redux','zustand','graphql','webpack','vite',
    'node','nodejs','node.js','express','fastapi','django','flask','spring','spring boot',
    'laravel','rails','asp.net','.net','nestjs',
    'mysql','postgresql','postgres','mongodb','redis','sqlite','oracle','cassandra','dynamodb',
    'firebase','elasticsearch','mariadb',
    'docker','kubernetes','aws','gcp','azure','terraform','ansible','jenkins','github actions',
    'ci/cd','linux','nginx',
    'machine learning','deep learning','tensorflow','pytorch','keras','scikit-learn','pandas',
    'numpy','nlp','computer vision','data analysis','tableau','power bi','spark',
    'git','github','rest api','microservices','agile','scrum','kafka','rabbitmq',
    'android','ios','react native','flutter',
    'selenium','jest','junit','cypress','figma','postman','swagger',
  ];

  const found = new Set();
  const lower = jdText.toLowerCase();

  for (const skill of allSkills) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i');
    if (regex.test(lower)) found.add(skill);
  }

  // Extract experience requirement
  const yoeMatch = jdText.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i);
  const requiredYears = yoeMatch ? parseInt(yoeMatch[1]) : 0;

  // Extract keywords (non-skill important words)
  const keywordPatterns = [
    'communication','teamwork','leadership','problem.solving','analytical',
    'self.motivated','detail.oriented','deadline','cross.functional',
    'collaborative','proactive','adaptable','innovative',
  ];
  const keywords = keywordPatterns.filter(k => new RegExp(k, 'i').test(jdText));

  return {
    skills: [...found],
    requiredYears,
    keywords,
    rawText: jdText,
  };
}

/**
 * Main scoring function
 * Returns full analysis object
 */
export function analyzeMatch(resumeData, jdData, biasMode = false) {
  const resumeSkillsRaw = resumeData.skills.map(s => s.toLowerCase().trim());
  const jdSkills = jdData.skills.map(s => s.toLowerCase().trim());

  if (jdSkills.length === 0) {
    return {
      score: 0,
      matchedSkills: [],
      missingSkills: [],
      explanation: 'No skills detected in the job description.',
      qualityScore: computeQualityScore(resumeData),
      experienceScore: 0,
    };
  }

  // Build expanded sets for resume
  const resumeExpanded = new Set();
  for (const skill of resumeSkillsRaw) {
    for (const s of expandSkill(skill)) resumeExpanded.add(s);
  }
  // Also add originals
  resumeSkillsRaw.forEach(s => resumeExpanded.add(s));

  const matched = [];
  const missing = [];

  for (const jdSkill of jdSkills) {
    const jdExpanded = expandSkill(jdSkill);
    // Check: any JD skill variant appears in resume expanded set?
    let found = false;
    for (const variant of jdExpanded) {
      if (resumeExpanded.has(variant)) { found = true; break; }
    }
    // Also check: any resume skill variant appears in JD expanded set?
    if (!found) {
      for (const rSkill of resumeSkillsRaw) {
        if (jdExpanded.has(rSkill)) { found = true; break; }
      }
    }
    if (found) matched.push(jdSkill);
    else missing.push(jdSkill);
  }

  // Base skill score (0-100)
  const skillScore = (matched.length / jdSkills.length) * 100;

  // Experience score
  const candidateYears = resumeData.experience?.yearsOfExp || estimateYearsFromEntries(resumeData.experience?.entries || []);
  const requiredYears = jdData.requiredYears || 0;
  let expScore = 100;
  if (requiredYears > 0) {
    expScore = Math.min(100, (candidateYears / requiredYears) * 100);
  }

  // Weighted total score: 70% skills + 30% experience
  const totalScore = Math.round((skillScore * 0.70) + (expScore * 0.30));

  const qualityScore = computeQualityScore(resumeData);
  const explanation = generateExplanation(totalScore, matched, missing, candidateYears, requiredYears, qualityScore);

  return {
    score: Math.min(100, totalScore),
    matchedSkills: matched,
    missingSkills: missing,
    skillScore: Math.round(skillScore),
    experienceScore: Math.round(expScore),
    qualityScore,
    explanation,
    candidateYears,
    requiredYears,
  };
}

function estimateYearsFromEntries(entries) {
  // Count number of job entries as a rough proxy
  if (entries.length >= 4) return 5;
  if (entries.length >= 2) return 2;
  if (entries.length === 1) return 1;
  return 0;
}

/**
 * Resume Quality Score (0–10) with suggestions
 */
export function computeQualityScore(resumeData) {
  let score = 0;
  const suggestions = [];
  const text = resumeData.rawText || '';

  // Length (max 2 pts)
  const wordCount = text.split(/\s+/).length;
  if (wordCount > 400) score += 2;
  else if (wordCount > 200) { score += 1; suggestions.push('Add more detail to your resume — aim for 400+ words.'); }
  else suggestions.push('Resume is too short. Add descriptions for experience and projects.');

  // Numbers/quantification (max 2 pts)
  const numbers = (text.match(/\d+%|\d+\s*(users?|clients?|projects?|teams?|members?|million|k\b)/gi) || []).length;
  if (numbers >= 3) score += 2;
  else if (numbers >= 1) { score += 1; suggestions.push('Quantify more achievements (e.g., "increased performance by 40%").'); }
  else suggestions.push('Add quantified achievements with numbers and percentages.');

  // Skills (max 2 pts)
  if (resumeData.skills.length >= 10) score += 2;
  else if (resumeData.skills.length >= 5) { score += 1; suggestions.push('List more relevant technical skills.'); }
  else suggestions.push('Add a dedicated skills section with at least 8-10 skills.');

  // Projects (max 2 pts)
  if (resumeData.projects.length >= 3) score += 2;
  else if (resumeData.projects.length >= 1) { score += 1; suggestions.push('Add more projects — at least 2-3 with descriptions.'); }
  else suggestions.push('Add a Projects section to showcase your work.');

  // Contact info (max 1 pt)
  if (resumeData.email) score += 1;
  else suggestions.push('Add a professional email address.');

  // Education (max 1 pt)
  if (resumeData.education.length > 0) score += 1;
  else suggestions.push('Add your educational background.');

  return { score: Math.min(10, score), suggestions };
}

function generateExplanation(score, matched, missing, candidateYears, requiredYears, quality) {
  let tier, rec;
  if (score >= 80) { tier = 'Excellent Match'; rec = 'Strongly recommended for this role.'; }
  else if (score >= 60) { tier = 'Good Match'; rec = 'Recommended — address skill gaps before applying.'; }
  else if (score >= 40) { tier = 'Partial Match'; rec = 'Consider upskilling in missing areas first.'; }
  else { tier = 'Weak Match'; rec = 'Significant gaps detected. Focus on building required skills.'; }

  const expNote = requiredYears > 0
    ? ` Candidate has ~${candidateYears} year(s) vs ${requiredYears} required.`
    : '';

  return `${tier} — ${score}% compatibility score.${expNote} ${matched.length} of ${matched.length + missing.length} required skills matched. ${rec}`;
}

/**
 * Rank multiple resume results by score descending
 */
export function rankResumes(results) {
  return [...results].sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }));
}

/**
 * localStorage history helpers
 */
const HISTORY_KEY = 'resume_ai_history';

export function saveToHistory(entry) {
  const history = loadHistory();
  history.unshift({ ...entry, id: Date.now() });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
}

export function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}