import personasData from "./generated/personas.json";
import customerProfilesData from "./generated/customer_profiles.json";
import accountProfilesData from "./generated/account_profiles.json";
import riskEventsData from "./generated/risk_events.json";
import dashboardSummaryData from "./generated/dashboard_summary.json";
import type {
  AccountProfile,
  CustomerTwinProfile,
  DashboardSummary,
  PersonaProfile,
  TransactionEvent,
} from "../types/identity";

export const personas = personasData as PersonaProfile[];
export const customerProfiles = customerProfilesData as CustomerTwinProfile[];
export const accountProfiles = accountProfilesData as AccountProfile[];
export const riskEvents = riskEventsData as TransactionEvent[];
export const dashboardSummary = dashboardSummaryData as DashboardSummary;

export const customerProfileMap = new Map(customerProfiles.map((profile) => [profile.customerId, profile]));
export const accountProfileMap = new Map(accountProfiles.map((profile) => [profile.accountId, profile]));

export function getCustomerEvents(customerId: string) {
  return riskEvents.filter((event) => event.customerId === customerId);
}

export function getPersonaProfiles(personaId: string) {
  return customerProfiles.filter((profile) => profile.personaId === personaId);
}
