import { User } from "@/types";

export const users: User[] = [
  {
    id: "worker-001",
    name: "Demo Operations Worker",
    email: "operations@example.com",
    password: "demo-operations",
    role: "Senior Operations Specialist",
    department: "Construction Support",
  },
  {
    id: "worker-002",
    name: "Demo Finance Worker",
    email: "finance@example.com",
    password: "demo-finance",
    role: "Finance Coordinator",
    department: "Central Operations",
  },
];

export const defaultWorkerId = users[0].id;
