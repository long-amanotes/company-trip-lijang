import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import enCommon from "@/locales/en/common.json";
import enNavigation from "@/locales/en/navigation.json";
import enAuth from "@/locales/en/auth.json";
import enDashboard from "@/locales/en/dashboard.json";
import enFlights from "@/locales/en/flights.json";
import enSchedule from "@/locales/en/schedule.json";
import enProfile from "@/locales/en/profile.json";
import enQna from "@/locales/en/qna.json";
import enInfo from "@/locales/en/info.json";
import enAnnouncements from "@/locales/en/announcements.json";
import enWeather from "@/locales/en/weather.json";
import enAdmin from "@/locales/en/admin.json";
import enAnalytics from "@/locales/en/analytics.json";
import enForms from "@/locales/en/forms.json";
import enValidation from "@/locales/en/validation.json";
import enErrors from "@/locales/en/errors.json";

import viCommon from "@/locales/vi/common.json";
import viNavigation from "@/locales/vi/navigation.json";
import viAuth from "@/locales/vi/auth.json";
import viDashboard from "@/locales/vi/dashboard.json";
import viFlights from "@/locales/vi/flights.json";
import viSchedule from "@/locales/vi/schedule.json";
import viProfile from "@/locales/vi/profile.json";
import viQna from "@/locales/vi/qna.json";
import viInfo from "@/locales/vi/info.json";
import viAnnouncements from "@/locales/vi/announcements.json";
import viWeather from "@/locales/vi/weather.json";
import viAdmin from "@/locales/vi/admin.json";
import viAnalytics from "@/locales/vi/analytics.json";
import viForms from "@/locales/vi/forms.json";
import viValidation from "@/locales/vi/validation.json";
import viErrors from "@/locales/vi/errors.json";

const resources = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    auth: enAuth,
    dashboard: enDashboard,
    flights: enFlights,
    schedule: enSchedule,
    profile: enProfile,
    qna: enQna,
    info: enInfo,
    announcements: enAnnouncements,
    weather: enWeather,
    admin: enAdmin,
    analytics: enAnalytics,
    forms: enForms,
    validation: enValidation,
    errors: enErrors,
  },
  vi: {
    common: viCommon,
    navigation: viNavigation,
    auth: viAuth,
    dashboard: viDashboard,
    flights: viFlights,
    schedule: viSchedule,
    profile: viProfile,
    qna: viQna,
    info: viInfo,
    announcements: viAnnouncements,
    weather: viWeather,
    admin: viAdmin,
    analytics: viAnalytics,
    forms: viForms,
    validation: viValidation,
    errors: viErrors,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: ["vi", "en"],
    fallbackLng: "vi",
    defaultNS: "common",
    ns: [
      "common",
      "navigation",
      "auth",
      "dashboard",
      "flights",
      "schedule",
      "profile",
      "qna",
      "info",
      "announcements",
      "weather",
      "admin",
      "analytics",
      "forms",
      "validation",
      "errors",
    ],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: "i18nextLng",
      caches: ["localStorage"],
    },
    debug: import.meta.env.DEV,
  });

export default i18n;
