// Localized data access. Spanish JSON in data/*.json is the original; data/en/*.json
// mirrors it field by field (same ids, urls, numbers and periods; English copy).
import projectsEs from '@/data/projects.json';
import projectsEn from '@/data/en/projects.json';
import cvEs from '@/data/cv.json';
import cvEn from '@/data/en/cv.json';
import profileEs from '@/data/profile.json';
import profileEn from '@/data/en/profile.json';
import achievementsEs from '@/data/achievements.json';
import achievementsEn from '@/data/en/achievements.json';
import type { ProjectItem } from '@/components/ui/project-card';
import type { Locale } from './i18n/config';

const PROJECTS: Record<Locale, ProjectItem[]> = {
  es: projectsEs as ProjectItem[],
  en: projectsEn as ProjectItem[],
};

export type CvData = typeof cvEs;
export type ProfileData = typeof profileEs;
export type AchievementsData = typeof achievementsEs;

const CV: Record<Locale, CvData> = { es: cvEs, en: cvEn };
const PROFILE: Record<Locale, ProfileData> = { es: profileEs, en: profileEn };
const ACHIEVEMENTS: Record<Locale, AchievementsData> = { es: achievementsEs, en: achievementsEn };

export function getProjects(locale: Locale): ProjectItem[] {
  return PROJECTS[locale];
}

export function getPublishedProjects(locale: Locale): ProjectItem[] {
  return PROJECTS[locale].filter((project) => !project.archive);
}

export function getProject(locale: Locale, id: string): ProjectItem | undefined {
  return PROJECTS[locale].find((project) => project.id === id);
}

export function getCv(locale: Locale): CvData {
  return CV[locale];
}

export function getProfile(locale: Locale): ProfileData {
  return PROFILE[locale];
}

export function getAchievements(locale: Locale): AchievementsData {
  return ACHIEVEMENTS[locale];
}
