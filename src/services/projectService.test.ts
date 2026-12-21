import { expect, it, vi } from 'vitest'
import { projectService } from './projectService'

const { scan } = vi.hoisted(() => ({
  scan: vi.fn(async (id: string, visit: (row: { status: string }) => void) => {
    const outcomes: Record<string, string[]> = {
      north: ['PASS', 'REVIEW', 'PASS', 'FAIL'],
      south: ['REVIEW'],
      empty: [],
    }
    for (const status of outcomes[id]) visit({ status })
  }),
}))

vi.mock('../db', () => ({
  db: {
    projects: {
      orderBy: () => ({
        reverse: () => ({
          toArray: async () => [{ id: 'north' }, { id: 'south' }, { id: 'empty' }],
        }),
      }),
    },
    manholes: {
      where: () => ({ equals: (id: string) => ({ count: async () => id === 'empty' ? 0 : 1 }) }),
    },
    inspectionResults: {
      where: () => ({
        equals: (id: string) => ({
          each: (visit: (row: { status: string }) => void) => scan(id, visit),
        }),
      }),
    },
  },
}))

it('keeps project outcomes separate and scans each project once, including empty projects', async () => {
  const projects = await projectService.listProjects()
  expect(projects).toEqual([
    { id: 'north', manholeCount: 1, inspectionCount: 4, passCount: 2, reviewCount: 1, failCount: 1 },
    { id: 'south', manholeCount: 1, inspectionCount: 1, passCount: 0, reviewCount: 1, failCount: 0 },
    { id: 'empty', manholeCount: 0, inspectionCount: 0, passCount: 0, reviewCount: 0, failCount: 0 },
  ])
  expect(scan).toHaveBeenCalledTimes(3)
})
