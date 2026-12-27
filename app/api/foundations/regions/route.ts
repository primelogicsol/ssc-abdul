import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const regions = await prisma.region.findMany({
      where: { deletedAt: null },
      orderBy: [{ level: 'asc' }, { displayOrder: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        level: true,
        displayOrder: true,
        parentRegionId: true,
        description: true,
        significance: true,
        groupLabel: true,
        colorHex: true,
      },
    });

    const mappedRegions = regions.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      level: r.level,
      parent_region_id: r.parentRegionId,
      display_order: r.displayOrder,
      description: r.description,
      significance: r.significance,
      group_label: r.groupLabel,
      color_hex: r.colorHex,
    }));

    return NextResponse.json({ regions: mappedRegions });
  } catch (error) {
    console.error('Error fetching regions:', error);
    return NextResponse.json({ error: 'Failed to fetch regions' }, { status: 500 });
  }
}
