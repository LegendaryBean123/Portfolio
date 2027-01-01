import { contact, skills } from '../data/site';
import type { Project } from './projects';

type Skill = (typeof skills)[number]['items'][number];
export interface Evidence {
  label: string;
  href: string;
  detail: string;
}

// Where each skill was used outside the projects. Only facts stated on the About page or visible in
// this site's repository belong here.
const work: Evidence = {
  label: 'eCommuny internship',
  href: '/about#experience',
  detail: 'Built features for a multi-tenant HOA platform in C#, .NET, Blazor and Azure SQL.',
};
const research: Evidence = {
  label: 'Smart Vent research',
  href: '/about#experience',
  detail:
    "Designing one board that merges the prototype's motor driver, power and wireless modules.",
};
const aiCourse: Evidence = {
  label: 'Harvard: AI with Python',
  href: '/about#education',
  detail: '7 course projects, including machine learning, neural networks and NLP.',
};
const gamesCourse: Evidence = {
  label: 'Harvard: Game Development',
  href: '/about#education',
  detail: 'Built 7 2D games in Lua, from Pong to a role-playing game.',
};
const website: Evidence = {
  label: 'This website',
  href: `${contact.github}/Portfolio`,
  detail: 'Built with TypeScript and Tailwind CSS, and deployed to Azure from GitHub.',
};

// Typed by skill name, so renaming a skill in site.ts without updating this fails the type check.
const elsewhere: Partial<Record<Skill, Evidence[]>> = {
  Python: [aiCourse],
  'C#': [work],
  TypeScript: [website],
  Lua: [gamesCourse],
  'neural networks': [aiCourse],
  '.NET': [work],
  Blazor: [work],
  'Tailwind CSS': [website],
  Azure: [work, website],
  'Git/GitHub': [website],
  KiCad: [research],
};

// Skills whose name differs from the wording in a project's `tech` list or write-up.
const alsoCalled: Partial<Record<Skill, string[]>> = {
  'C++': ['C++20'],
  quantization: ['Quantization'],
};
// tinyLLM is an LLM inference engine, and the tinyLLM and Cards write-ups credit Claude Code; neither
// skill is in their `tech`.
const usedWithoutListing: Partial<Record<Skill, string[]>> = {
  'LLM inference': ['tinyllm'],
  'Claude Code': ['tinyllm', 'cards'],
};

/** Projects (matched on their `tech` list), then work and courses, where a skill was used. */
export function evidenceFor(skill: Skill, projects: Project[]): Evidence[] {
  const names = [skill, ...(alsoCalled[skill] ?? [])];
  const used = projects.filter(
    (p) => p.data.tech.some((t) => names.includes(t)) || usedWithoutListing[skill]?.includes(p.id),
  );
  return [
    ...used.map((p) => ({
      label: p.data.title,
      href: `/projects/${p.id}`,
      detail: `${p.data.headline}.`,
    })),
    ...(elsewhere[skill] ?? []),
  ];
}
