import React from "react";
import { render, screen } from "@testing-library/react";
import QueueView from "../components/QueueView";
import NotificationsView from "../components/NotificationsView";
import AvailabilityView from "../components/AvailabilityView";
import AuditLogsView from "../components/AuditLogsView";
import UsersView from "../components/UsersView";
import AuthModal from "../components/AuthModal";

jest.mock("../utils/api", () => ({
  getAllQueueItems: jest.fn().mockResolvedValue([]),
  createQueueItem: jest.fn().mockResolvedValue({}),
  updateQueueStatus: jest.fn().mockResolvedValue({}),
  deleteQueueItem: jest.fn().mockResolvedValue({}),
  getAllNotifications: jest.fn().mockResolvedValue([]),
  createNotification: jest.fn().mockResolvedValue({}),
  markNotificationAsRead: jest.fn().mockResolvedValue({}),
  deleteNotification: jest.fn().mockResolvedValue({}),
  getAllAvailability: jest.fn().mockResolvedValue([]),
  createAvailability: jest.fn().mockResolvedValue({}),
  getAllAuditLogs: jest.fn().mockResolvedValue([]),
  createAuditLog: jest.fn().mockResolvedValue({}),
  getAllUsers: jest.fn().mockResolvedValue([]),
  createUser: jest.fn().mockResolvedValue({}),
  deleteUser: jest.fn().mockResolvedValue({}),
  login: jest.fn().mockResolvedValue({ token: "fake-jwt" }),
  register: jest.fn().mockResolvedValue({}),
  getCurrentUser: jest.fn().mockReturnValue(null),
  setCurrentUser: jest.fn(),
  logout: jest.fn(),
}));

describe("Integration Views", () => {
  it("renders QueueView header and controls", () => {
    render(<QueueView currentUserId="cust_101" />);
    expect(screen.getByText(/Live Customer Queue/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ Join \/ Add to Queue/i)).toBeInTheDocument();
  });

  it("renders NotificationsView header and controls", () => {
    render(<NotificationsView currentUserId="cust_101" />);
    expect(screen.getByText(/Notification Center/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ Send Notification/i)).toBeInTheDocument();
  });

  it("renders AvailabilityView header and controls", () => {
    render(<AvailabilityView />);
    expect(screen.getByText(/Agent Availability & Roster/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ Register \/ Update Agent/i)).toBeInTheDocument();
  });

  it("renders AuditLogsView header and controls", () => {
    render(<AuditLogsView currentUserId="admin" />);
    expect(screen.getByText(/System Audit Logs/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ Record Audit Entry/i)).toBeInTheDocument();
  });

  it("renders UsersView header and controls", () => {
    render(<UsersView />);
    expect(screen.getByText(/User Directory & Accounts/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ Add New User/i)).toBeInTheDocument();
  });

  it("renders AuthModal when isOpen is true", () => {
    render(<AuthModal isOpen={true} onClose={() => {}} initialMode="login" />);
    expect(screen.getByText(/Sign In to Chat Support/i)).toBeInTheDocument();
    expect(screen.getByText(/Username/i)).toBeInTheDocument();
    expect(screen.getByText(/Password/i)).toBeInTheDocument();
  });
});
