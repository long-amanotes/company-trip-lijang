export const TRIP = {
  name: "Amanotes Lijiang Trip 2026",
  destination: "Lijiang, Yunnan, China",
  startDate: "2026-04-14",
  endDate: "2026-04-18",
  durationDays: 5,
} as const;

export const AUTH0 = {
  domain: "amanotes-sport.us.auth0.com",
  clientId: "ByZuAspJZpFraiNoiIzg0433DBEDrgbz",
} as const;

export const ROUTES = {
  client: {
    login: "/login",
    authCallback: "/auth/callback",
    dashboard: "/",
    flights: "/flights",
    schedule: "/schedule",
    qna: "/qna",
    info: "/info",
  },
  admin: {
    login: "/login",
    tracker: "/tracker",
    flights: "/flights",
    schedule: "/schedule",
    content: "/content",
  },
} as const;

export const SEVERITY_LABELS: Record<string, string> = {
  info: "Info",
  warning: "Warning",
  error: "Error",
};
