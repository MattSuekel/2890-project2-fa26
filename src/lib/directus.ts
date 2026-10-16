import { blockFields } from "./cms/fields";
import type {
  BlockCollection,
  CmsFile,
  FeaturedProject,
  HeroContent,
  NavigationItem,
  PageBlock,
  ProjectCard,
  ProjectDetail,
  ProjectImage,
  ProjectListItem,
  SiteSettings,
} from "./cms/types";

async function readDirectus(
  collection: string,
  fields: string,
  query: Record<string, string> = {},
): Promise<unknown> {
  const baseUrl = import.meta.env.DIRECTUS_URL;
  const token = import.meta.env.DIRECTUS_TOKEN;
  if (!baseUrl && !token) return null;

  if (!baseUrl || !token) {
    throw new Error("Set both DIRECTUS_URL and DIRECTUS_TOKEN in .env.");
  }

  const url = new URL(`${baseUrl.replace(/\/+$/, "")}/items/${collection}`);
  url.searchParams.set("fields", fields);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Unable to read ${collection} from Directus (HTTP ${response.status}).`);
  }

  const { data } = await response.json();

  if (data === null || data === undefined) {
    throw new Error(`Directus did not return data for ${collection}.`);
  }

  return data;
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const data = await readDirectus(
    "cristian_settings",
    "site_name,seo_title,seo_description,favicon.id,favicon.modified_on,favicon.uploaded_on,primary_color,secondary_color,tertiary_color,background_color,email,phone,socials",
  );

  if (data === null) return null;

  if (typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Directus did not return the cristian_settings singleton.");
  }

  return data as SiteSettings;
}

export async function getNavigation(): Promise<NavigationItem[] | undefined> {
  const data = await readDirectus("cristian_navigation", "label,url", {
    sort: "sort",
  });

  if (data === null) return undefined;

  if (
    !Array.isArray(data) ||
    data.some((item) => !item || typeof item.label !== "string" || typeof item.url !== "string")
  ) {
    throw new Error("Directus did not return valid Cristian navigation items.");
  }

  return data;
}

export async function getDesignerName(): Promise<string> {
  const data = await readDirectus(
    "cristian_pages",
    "blocks.collection,blocks.item:cristian_block_hero.first_name,blocks.item:cristian_block_hero.last_name",
    {
      filter: JSON.stringify({
        slug: { _eq: "home" },
        status: { _eq: "published" },
      }),
      limit: "1",
      deep: JSON.stringify({
        blocks: {
          _filter: { collection: { _eq: "cristian_block_hero" } },
          _sort: ["sort", "id"],
          _limit: 1,
        },
      }),
    },
  );
  if (data === null) return "Cristian Gonzalez";
  if (!Array.isArray(data) || !data[0] || !Array.isArray(data[0].blocks)) {
    throw new Error("Directus did not return Home's Hero for the header name.");
  }
  const hero = data[0].blocks[0]?.item as HeroContent | undefined;
  return (
    [hero?.first_name ?? "Cristian", hero?.last_name ?? "Gonzalez"]
      .map((name) => name.trim())
      .filter(Boolean)
      .join(" ") || "Cristian Gonzalez"
  );
}

export async function getFeaturedProjects(): Promise<FeaturedProject[]> {
  const data = await readDirectus(
    "cristian_projects",
    "id,title,slug,summary,cover_image.id,cover_image.modified_on,cover_image.uploaded_on,cover_image_alt",
    {
      filter: JSON.stringify({
        status: { _eq: "published" },
        featured_in_details: { _eq: true },
        cover_image: { _nnull: true },
      }),
      sort: "details_sort,title,id",
      limit: "-1",
    },
  );

  if (data === null) return [];
  if (
    !Array.isArray(data) ||
    data.some(
      (project) =>
        !project ||
        typeof project.id !== "string" ||
        typeof project.title !== "string" ||
        typeof project.slug !== "string" ||
        !project.slug ||
        typeof project.cover_image?.id !== "string" ||
        !project.cover_image.id,
    )
  ) {
    throw new Error("Directus did not return valid featured Cristian projects.");
  }
  return data;
}

export async function getListedProjects(): Promise<ProjectCard[]> {
  const data = await readDirectus(
    "cristian_projects",
    [
      "id",
      "title",
      "slug",
      "status",
      "show_on_projects",
      "cover_image_alt",
      "cover_image.id",
      "cover_image.modified_on",
      "cover_image.uploaded_on",
      "cover_image.width",
      "cover_image.height",
      "cover_image.description",
    ].join(","),
    {
      filter: JSON.stringify({
        status: { _eq: "published" },
        show_on_projects: { _eq: true },
      }),
      sort: "title,id",
      limit: "-1",
    },
  );
  if (data === null) return [];
  if (!Array.isArray(data)) throw new Error("Directus did not return the Projects listing.");
  return data
    .filter((project) => project?.status === "published" && project.show_on_projects === true)
    .map((project) => {
      if (
        typeof project.id !== "string" ||
        typeof project.title !== "string" ||
        !project.title.trim() ||
        typeof project.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ||
        (project.cover_image != null && typeof project.cover_image?.id !== "string")
      ) {
        throw new Error("Invalid project card in the Projects listing.");
      }
      return {
        id: project.id,
        title: project.title,
        slug: project.slug,
        cover_image: project.cover_image ?? null,
        cover_image_alt: project.cover_image_alt ?? null,
      };
    });
}

export async function getPublishedProjects(): Promise<ProjectDetail[]> {
  const data = await readDirectus(
    "cristian_projects",
    [
      "id",
      "title",
      "slug",
      "status",
      "summary",
      "body",
      "cover_image_alt",
      "cover_image.id",
      "cover_image.modified_on",
      "cover_image.uploaded_on",
      "cover_image.width",
      "cover_image.height",
      "cover_image.description",
      "gallery.id",
      "gallery.sort",
      "gallery.directus_files_id.id",
      "gallery.directus_files_id.modified_on",
      "gallery.directus_files_id.uploaded_on",
      "gallery.directus_files_id.width",
      "gallery.directus_files_id.height",
      "gallery.directus_files_id.description",
      "seo_title",
      "seo_description",
    ].join(","),
    {
      filter: JSON.stringify({ status: { _eq: "published" } }),
      sort: "title,id",
      limit: "-1",
      deep: JSON.stringify({ gallery: { _sort: ["sort", "id"], _limit: -1 } }),
    },
  );

  if (data === null) return [];
  if (!Array.isArray(data)) throw new Error("Directus did not return Cristian projects.");

  function image(value: unknown): ProjectImage | null {
    if (value === null || value === undefined) return null;
    if (typeof value !== "object" || !("id" in value) || typeof value.id !== "string") {
      throw new Error("Directus did not expand a project image.");
    }
    return value as ProjectImage;
  }

  const slugs = new Set<string>();
  return data
    .filter((project) => project?.status === "published")
    .map((project) => {
      if (
        typeof project.id !== "string" ||
        typeof project.title !== "string" ||
        !project.title.trim() ||
        typeof project.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)
      ) {
        throw new Error("Published projects need a title and a lowercase, hyphen-separated slug.");
      }
      if (slugs.has(project.slug))
        throw new Error(`Duplicate published project slug: ${project.slug}.`);
      slugs.add(project.slug);
      const gallery = project.gallery ?? [];
      if (!Array.isArray(gallery))
        throw new Error(`Invalid gallery for project "${project.slug}".`);

      return {
        id: project.id,
        title: project.title,
        slug: project.slug,
        summary: project.summary ?? null,
        cover_image: image(project.cover_image),
        cover_image_alt: project.cover_image_alt ?? null,
        body: project.body ?? null,
        gallery: [...gallery]
          .sort((a, b) => (a.sort ?? Infinity) - (b.sort ?? Infinity) || a.id - b.id)
          .map((row) => image(row.directus_files_id))
          .filter((file): file is ProjectImage => file !== null),
        seo_title: project.seo_title ?? null,
        seo_description: project.seo_description ?? null,
      };
    });
}

export async function getPageBlocks(
  slug: string,
  collections?: BlockCollection[],
): Promise<PageBlock[]> {
  const selectedFields = collections
    ? collections.map((collection) => [collection, blockFields[collection]] as const)
    : Object.entries(blockFields);
  const fields = [
    "blocks.id",
    "blocks.sort",
    "blocks.collection",
    ...selectedFields.flatMap(([collection, fields]) =>
      fields.map((field) => `blocks.item:${collection}.${field}`),
    ),
  ];
  const data = await readDirectus("cristian_pages", fields.join(","), {
    filter: JSON.stringify({
      slug: { _eq: slug },
      status: { _eq: "published" },
    }),
    limit: "1",
    deep: JSON.stringify({
      blocks: {
        ...(collections ? { _filter: { collection: { _in: collections } } } : {}),
        _sort: ["sort", "id"],
        _limit: -1,
        "item:cristian_block_project_list": {
          items: { _sort: ["sort", "id"], _limit: -1 },
        },
      },
    }),
  });

  if (data === null) return [];

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(
      `No published page with slug "${slug}" is available to the Directus build account.`,
    );
  }

  const rows = data[0].blocks;
  if (!Array.isArray(rows)) {
    throw new Error(`Directus did not return the blocks for "${slug}".`);
  }

  const blocks: PageBlock[] = [];
  const unsupported = new Set<string>();
  const featuredProjects = rows.some((row) => row?.collection === "cristian_block_details")
    ? await getFeaturedProjects()
    : [];
  const listedProjects = rows.some((row) => row?.collection === "cristian_block_project_list")
    ? await getListedProjects()
    : [];
  const projectsById = new Map(listedProjects.map((project) => [project.id, project]));
  for (const row of rows) {
    if (!row || typeof row.collection !== "string" || typeof row.id !== "number") {
      throw new Error(`Directus returned an invalid block relationship for "${slug}".`);
    }

    if (!Object.hasOwn(blockFields, row.collection)) {
      unsupported.add(row.collection);
      continue;
    }

    if (!row.item || typeof row.item !== "object" || Array.isArray(row.item)) {
      throw new Error(`Content for block ${row.id} (${row.collection}) could not be read.`);
    }

    if (row.collection === "cristian_block_details") {
      blocks.push({
        ...row,
        item: { id: row.item.id, projects: featuredProjects },
      });
    } else if (row.collection === "cristian_block_project_list") {
      const entries = row.item.items ?? [];
      if (!Array.isArray(entries)) throw new Error("Invalid Projects page items.");
      const items: ProjectListItem[] = [];
      for (const entry of [...entries].sort(
        (a, b) => (a.sort ?? Infinity) - (b.sort ?? Infinity) || a.id - b.id,
      )) {
        if (!entry || typeof entry.id !== "number") throw new Error("Invalid Projects page item.");
        if (entry.kind === "project") {
          const project = projectsById.get(entry.project);
          if (project) items.push({ id: entry.id, kind: "project", project });
        } else if (entry.kind === "image") {
          if (!entry.image) continue;
          if (typeof entry.image.id !== "string")
            throw new Error("Directus did not expand a Projects page image.");
          items.push({
            id: entry.id,
            kind: "image",
            image: entry.image as ProjectImage,
          });
        } else {
          throw new Error("Unknown Projects page item type.");
        }
      }
      blocks.push({
        ...row,
        item: {
          heading: row.item.heading ?? null,
          text: row.item.text ?? null,
          items,
        },
      });
    } else {
      blocks.push(row as PageBlock);
    }
  }

  if (unsupported.size > 0) {
    console.warn(
      `[Directus] No component yet for: ${[...unsupported].join(", ")}. These blocks were skipped.`,
    );
  }

  return blocks;
}

export function getAssetUrl(file: CmsFile): string {
  const baseUrl = import.meta.env.DIRECTUS_URL;
  if (!baseUrl) throw new Error("Set DIRECTUS_URL to load CMS images.");
  const url = `${baseUrl.replace(/\/+$/, "")}/assets/${file.id}`;
  const revision = file.modified_on || file.uploaded_on;
  return revision ? `${url}?v=${encodeURIComponent(revision)}` : url;
}

export function themeColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;

  const color = value.trim();
  return /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(color) ? color : undefined;
}
