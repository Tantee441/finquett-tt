export { assertAdminAccess } from "./auth";
export {
  getAdminDesk,
  getAnnouncements,
  getAudit,
  getCosts,
  getDashboard,
  getFeedback,
  getMember,
  getNewsDesk,
  getPayments,
  getSettings,
  getTickets,
  getTopics,
  listMembers,
} from "./queries";
export type { AdminDesk, CostsData, DashboardData, FeedbackData, NewsDesk, PaymentsData } from "./queries";
export type * from "./types";
