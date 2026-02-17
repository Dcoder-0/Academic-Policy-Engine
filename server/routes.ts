import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // --- ENROLLMENT ---
  app.post(api.enrollment.check.path, async (req, res) => {
    try {
      const input = api.enrollment.check.input.parse(req.body);
      const { decision } = await storage.checkEnrollmentPolicy(input);
      return res.status(200).json(decision);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join(".") || undefined,
        });
      }
      throw err;
    }
  });

  app.get(api.enrollment.requests.list.path, async (_req, res) => {
    const items = await storage.listEnrollmentRequests();
    res.json(items);
  });

  app.post(api.enrollment.requests.create.path, async (req, res) => {
    try {
      const input = api.enrollment.requests.create.input.parse(req.body);
      const [saved] = await storage.createEnrollmentRequest(input);
      res.status(201).json(saved);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid request",
          field: err.errors[0]?.path?.join(".") || undefined,
        });
      }
      throw err;
    }
  });

  // --- DEPARTMENTS ---
  app.get(api.departments.list.path, async (_req, res) => {
    const items = await storage.getDepartments();
    res.json(items);
  });

  app.post(api.departments.create.path, async (req, res) => {
    try {
      const input = api.departments.create.input.parse(req.body);
      const item = await storage.createDepartment(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // --- LECTURERS ---
  app.get(api.lecturers.list.path, async (_req, res) => {
    const items = await storage.getLecturers();
    res.json(items);
  });

  app.post(api.lecturers.create.path, async (req, res) => {
    try {
      const input = api.lecturers.create.input.parse(req.body);
      const item = await storage.createLecturer(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // --- COURSES ---
  app.get(api.courses.list.path, async (_req, res) => {
    const items = await storage.getCourses();
    res.json(items);
  });

  app.post(api.courses.create.path, async (req, res) => {
    try {
      const input = api.courses.create.input.parse(req.body);
      const item = await storage.createCourse(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // --- ALLOCATIONS ---
  app.get(api.allocations.list.path, async (_req, res) => {
    const items = await storage.getAllocations();
    res.json(items);
  });

  app.post(api.allocations.create.path, async (req, res) => {
    try {
      const input = api.allocations.create.input.parse(req.body);
      const item = await storage.createAllocation(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}

export async function seedDatabase(): Promise<void> {
  const existing = await storage.listEnrollmentRequests();
  if (existing.length > 0) return;

  await storage.checkEnrollmentPolicy({
    studentName: "Jordan Lee",
    gpa: 3.4,
    creditsRequested: 15,
  });

  const dept = await storage.createDepartment({ deptName: "Computer Science" });
  await storage.createLecturer({
    name: "Dr. Smith",
    email: "smith@uni.edu",
    academicRank: "Professor",
    expertise: "Algorithms",
    maxLoadUnits: 12,
    deptId: dept.deptId,
  });
  await storage.createCourse({
    courseCode: "CS101",
    courseTitle: "Intro to CS",
    creditUnits: 3,
    category: "Algorithms",
    deptId: dept.deptId,
  });
}
