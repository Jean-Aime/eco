import type { RowDataPacket } from "mysql2/promise";
import { company as defaults } from "@/content/site";
import { hasDatabaseConfiguration, query } from "@/lib/db";

type SettingRow = RowDataPacket & {
  k: string;
  v: string | null;
  verified: number | boolean;
};

export type PublicCompanySettings = {
  legalName: string;
  legalNameVerified: boolean;
  shortName: string;
  descriptor: string;
  country: string;
  city: string;
  district: string;
  addressLine: string;
  addressVerified: boolean;
  phone: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  hours: string;
  hoursVerified: boolean;
  registration: string;
  registrationVerified: boolean;
  website: string;
  websiteVerified: boolean;
  timezone: string;
};

export const defaultPublicCompanySettings: PublicCompanySettings = {
  legalName: defaults.legalName,
  legalNameVerified: true,
  shortName: defaults.shortName,
  descriptor: defaults.descriptor,
  country: defaults.country,
  city: defaults.city,
  district: defaults.district,
  addressLine: defaults.addressLine,
  addressVerified: defaults.addressVerified,
  phone: defaults.phone,
  phoneVerified: defaults.phoneVerified,
  email: defaults.email,
  emailVerified: defaults.emailVerified,
  hours: defaults.hours,
  hoursVerified: defaults.hoursVerified,
  registration: defaults.registration,
  registrationVerified: defaults.registrationVerified,
  website: "https://ecohealth.rw",
  websiteVerified: true,
  timezone: "Africa/Kigali",
};

export async function getPublicCompanySettings(): Promise<PublicCompanySettings> {
  if (!hasDatabaseConfiguration()) return defaultPublicCompanySettings;

  const rows = await query<SettingRow[]>(
    "SELECT k, v, verified FROM company_settings",
  );
  const settings = new Map(rows.map((row) => [row.k, row]));
  const value = (key: string, fallback: string) => settings.get(key)?.v ?? fallback;
  const verified = (key: string, fallback: boolean) => {
    const row = settings.get(key);
    return row ? Boolean(row.verified) : fallback;
  };

  return {
    ...defaultPublicCompanySettings,
    legalName: value("legal_name", defaults.legalName),
    legalNameVerified: verified("legal_name", true),
    addressLine: value("address", defaults.addressLine),
    addressVerified: verified("address", defaults.addressVerified),
    phone: value("phone", defaults.phone),
    phoneVerified: verified("phone", defaults.phoneVerified),
    email: value("email", defaults.email),
    emailVerified: verified("email", defaults.emailVerified),
    hours: value("hours", defaults.hours),
    hoursVerified: verified("hours", defaults.hoursVerified),
    registration: value("registration", defaults.registration),
    registrationVerified: verified("registration", defaults.registrationVerified),
    website: value("website", "https://ecohealth.rw"),
    websiteVerified: verified("website", true),
    timezone: value("timezone", "Africa/Kigali"),
  };
}
