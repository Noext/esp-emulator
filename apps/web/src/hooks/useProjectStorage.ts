"use client";

import { useState, useEffect } from "react";
import type { EmulatorProgram } from "@emulator/shared";

const STORAGE_KEY = "esp32-emulator-projects";

export function useProjectStorage() {
  const [projects, setProjects] = useState<EmulatorProgram[]>([]);

  useEffect(() => {
    // Load projects from localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as EmulatorProgram[];
        setProjects(parsed);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    }
  }, []);

  const saveProject = (project: EmulatorProgram) => {
    try {
      const updated = [...projects.filter((p) => p.id !== project.id), project];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setProjects(updated);
    } catch (error) {
      console.error("Failed to save project:", error);
    }
  };

  const loadProject = (id: string): EmulatorProgram | null => {
    return projects.find((p) => p.id === id) || null;
  };

  const deleteProject = (id: string) => {
    try {
      const updated = projects.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setProjects(updated);
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  return {
    projects,
    saveProject,
    loadProject,
    deleteProject,
  };
}
