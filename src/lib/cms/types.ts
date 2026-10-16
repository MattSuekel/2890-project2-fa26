export interface CmsFile {
  id: string;
  modified_on: string | null;
  uploaded_on: string | null;
}

export interface SiteSettings {
  site_name: string | null;
  seo_title: string | null;
  seo_description: string | null;
  favicon: CmsFile | null;
  primary_color: string | null;
  secondary_color: string | null;
  tertiary_color: string | null;
  background_color: string | null;
  email: string | null;
  phone: string | null;
  socials: { label: string; url: string }[] | null;
}

export interface NavigationItem {
  label: string;
  url: string;
}

export interface HeroContent {
  first_name: string | null;
  last_name: string | null;
  statement: string | null;
}

export interface ImageGridContent {
  full_width_image: CmsFile | null;
  full_width_image_alt: string | null;
  left_image: CmsFile | null;
  left_image_alt: string | null;
  right_image: CmsFile | null;
  right_image_alt: string | null;
}

export interface StatementContent {
  text: string | null;
}

export interface HeadingAltContent {
  heading: string | null;
  eyebrow: string | null;
  accent: string | null;
}

export interface ContactContent {
  text: string | null;
  submit_label: string | null;
  home_link_label: string | null;
  location_text: string | null;
}

export interface SelectedWorksContent {
  title_big: string | null;
  title_small: string | null;
  text: string | null;
  image_1: CmsFile | null;
  image_1_alt: string | null;
  project_1: { slug: string | null; title: string | null } | null;
  image_2: CmsFile | null;
  image_2_alt: string | null;
  project_2: { slug: string | null; title: string | null } | null;
}

export interface FeaturedProject {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  cover_image: CmsFile;
  cover_image_alt: string | null;
}

export interface ProjectImage extends CmsFile {
  width: number | null;
  height: number | null;
  description: string | null;
}

export interface ProjectDetail {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  cover_image: ProjectImage | null;
  cover_image_alt: string | null;
  body: string | null;
  gallery: ProjectImage[];
  seo_title: string | null;
  seo_description: string | null;
}

export type ProjectLink = Pick<ProjectDetail, "title" | "slug">;

export interface ProjectCard {
  id: string;
  title: string;
  slug: string;
  cover_image: ProjectImage | null;
  cover_image_alt: string | null;
}

export interface ProjectListContent {
  heading: string | null;
  text: string | null;
  items: ProjectListItem[];
}

export type ProjectListItem =
  | { id: number; kind: "project"; project: ProjectCard }
  | { id: number; kind: "image"; image: ProjectImage };

export interface DetailsContent {
  id: string;
  projects: FeaturedProject[];
}

export type ContactSettings = Pick<SiteSettings, "email" | "phone" | "socials">;

export interface FooterContent {
  heading: string | null;
  image_1: CmsFile | null;
  image_1_alt: string | null;
  image_2: CmsFile | null;
  image_2_alt: string | null;
  settings: ContactSettings | null;
}

export interface BlockContentMap {
  cristian_block_hero: HeroContent;
  cristian_block_image_grid: ImageGridContent;
  cristian_block_statement: StatementContent;
  cristian_block_selected_works: SelectedWorksContent;
  cristian_block_details: DetailsContent;
  cristian_block_project_list: ProjectListContent;
  cristian_block_contact: ContactContent;
  cristian_block_heading_alt: HeadingAltContent;
  cristian_block_footer: FooterContent;
}

export type BlockCollection = keyof BlockContentMap;
export type PageBlock = {
  [Collection in BlockCollection]: {
    id: number;
    sort: number | null;
    collection: Collection;
    item: BlockContentMap[Collection];
  };
}[BlockCollection];
