import { getAllJobs } from './jobsStore.ts';
import { getAllOverseasJobs } from './overseasStore.ts';

export function getStartupLatestFeed() {
  const jobs = getAllJobs();
  const overseasJobs = getAllOverseasJobs();

  return {
    jobs,
    overseasJobs,
    totalCount: jobs.length + overseasJobs.length,
    syncedAt: new Date().toISOString(),
  };
}
