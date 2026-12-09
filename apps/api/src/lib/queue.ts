import { Prisma, type PrismaClient, type Title } from '@prisma/client';
import { RECENT_SWIPE_EXCLUSION_DAYS, type Region } from '@watchly/shared';

export interface QueueFilters {
  region: Region;
  services: string[];
  titleType: 'MOVIE' | 'TV';
  genres: string[];
  maxRuntime: number | null;
  minYear: number | null;
  minRating: number | null;
  language: string | null;
  tasteGenres: string[];
  limit: number;
}

const TASTE_WEIGHT = 2.5;

export async function buildQueue(
  prisma: PrismaClient,
  filters: QueueFilters,
  excludeForUserIds: string[],
): Promise<Title[]> {
  const {
    region,
    services,
    titleType,
    genres,
    maxRuntime,
    minYear,
    minRating,
    language,
    tasteGenres,
    limit,
  } = filters;

  const conditions: Prisma.Sql[] = [
    Prisma.sql`t.type = ${titleType}::"TitleType"`,

    Prisma.sql`t."watchProviders" -> ${region} -> 'flatrate' ?| ${services}::text[]`,
  ];

  if (genres.length > 0) {
    // && is array overlap: the title has at least one of the mood's genres.
    conditions.push(Prisma.sql`t.genres && ${genres}::text[]`);
  }

  if (maxRuntime !== null && titleType === 'MOVIE') {
    conditions.push(Prisma.sql`t.runtime IS NOT NULL AND t.runtime <= ${maxRuntime}`);
  }

  if (minYear !== null) {
    conditions.push(Prisma.sql`t."releaseYear" IS NOT NULL AND t."releaseYear" >= ${minYear}`);
  }

  if (minRating !== null) {
    conditions.push(Prisma.sql`t.rating IS NOT NULL AND t.rating >= ${minRating}`);
  }

  if (language !== null) {
    conditions.push(Prisma.sql`t.language = ${language}`);
  }

  // Skip titles the user swiped on in the last 30 days.
  conditions.push(Prisma.sql`
    NOT EXISTS (
      SELECT 1
      FROM "Vote" v
      JOIN "Session" s ON s.id = v."sessionId"
      WHERE v."titleId" = t.id
        AND (s."personAId" = ANY(${excludeForUserIds}::text[])
          OR s."personBId" = ANY(${excludeForUserIds}::text[]))
        AND v."createdAt" > NOW() - ${`${RECENT_SWIPE_EXCLUSION_DAYS} days`}::interval
    )
  `);

  const where = Prisma.join(conditions, ' AND ');

  const weight =
    tasteGenres.length > 0
      ? Prisma.sql`GREATEST(t.popularity, 0.01) * (CASE WHEN t.genres && ${tasteGenres}::text[] THEN ${TASTE_WEIGHT} ELSE 1 END)`
      : Prisma.sql`GREATEST(t.popularity, 0.01)`;

  return prisma.$queryRaw<Title[]>`
    SELECT t.*
    FROM "Title" t
    WHERE ${where}
    ORDER BY -LN(RANDOM()) / (${weight})
    LIMIT ${limit}
  `;
}
