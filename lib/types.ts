export type ServiceFilter = "unblocking" | "cctv" | "septic" | "treatment";

export type Company = {
  slug: string;
  name: string;
  town: string;
  townNames: string[];
  county: string;
  region: string;
  postcode: string;
  phone: string;
  phoneHref: string;
  email: string;
  website: string;
  services: string;
  serviceList: string[];
  emergency: boolean;
  unblocking: boolean;
  cctv: boolean;
  septic: boolean;
  treatment: boolean;
  license: string;
  licensed: boolean;
  featured: boolean;
  verified: boolean;
  serviceAreas: { name: string; slug: string }[];
};

export type Area = {
  name: string;
  slug: string;
  kind: "town" | "region";
  count: number;
};

export type RegionGroup = {
  region: Area;
  towns: Area[];
};

export type DirectoryStats = {
  total: number;
  emergency: number;
  licensed: number;
  verified: number;
  featured: number;
};

export type Directory = {
  companies: Company[];
  areas: Area[];
  groups: RegionGroup[];
  otherAreas: Area[];
  stats: DirectoryStats;
};
