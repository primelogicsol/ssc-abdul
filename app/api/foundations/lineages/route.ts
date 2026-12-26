import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const lineages = await prisma.lineage.findMany({
      where: { deletedAt: null },
      orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        level: true,
        description: true,
        lineageType: true,
        groupLabel: true,
        founderName: true,
        foundedPeriod: true,
        originRegion: true,
        displayOrder: true,
        parentLineageId: true,
      },
    });

    const mappedLineages = lineages.map((l) => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      level: l.level,
      parent_lineage_id: l.parentLineageId,
      description: l.description,
      lineage_type: l.lineageType,
      group_label: l.groupLabel,
      founder_name: l.founderName,
      founded_period: l.foundedPeriod,
      origin_region: l.originRegion,
      display_order: l.displayOrder,
    }));

    return NextResponse.json({ lineages: mappedLineages });
  } catch (error) {
    console.error('Error fetching lineages:', error);
    return NextResponse.json({ error: 'Failed to fetch lineages' }, { status: 500 });
  }
}
