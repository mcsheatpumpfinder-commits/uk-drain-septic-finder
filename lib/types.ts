export type ServiceFilter = "unblocking" | "cctv" | "septic" | "treatment";

export type Installer = {
  slug: string;
  name: string;
  town: string;
  townNames: string[];
  county: string;
  regions: string[];
  regionLabel: string;
  postcode: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  phoneHref: string;
  website: string;
  websiteUrl: string;
  email: string;
  services: string;
  serviceList: string[];
  emergency: boolean;
  unblocking: boolean;
  cctv: boolean;
  septic: boolean;
  treatment: boolean;
  licence: string;
  licensed: boolean;
  featured: boolean;
  isFeatured: boolean;
  verified: boolean;
  summary: string;
  sourceFile: string;
  serviceAreas: { name: string; slug: string }[];
};

export type Area = {
  name: string;
  slug: string;
  kind: "town" | "region";
  count: number;
  emergency: number;
  licensed: number;
};

export type RegionGroup = {
  region: Area;
  towns: Area[];
};

export type DirectoryStats = {
  total: number;
  emergency: number;
  licensed: number;
  featured: number;
  verified: number;
};

export type Directory = {
  installers: Installer[];
  areas: Area[];
  groups: RegionGroup[];
  otherAreas: Area[];
  stats: DirectoryStats;
};
