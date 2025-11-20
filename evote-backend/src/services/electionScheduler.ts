import Election from '../models/Election';
import { startElectionById, closeElectionById } from './electionLifecycleService';

const MIN_INTERVAL = 10_000;
let schedulerHandle: NodeJS.Timeout | null = null;
let cycleRunning = false;

async function runSchedulerCycle() {
  if (cycleRunning) return;
  cycleRunning = true;
  const now = new Date();

  try {
    const toStart = await Election.find({
      status: 'draft',
      startAt: { $lte: now },
    }).select('_id');

    for (const election of toStart) {
      try {
        await startElectionById(election._id.toString(), {
          actorType: 'system',
          actorId: 'scheduler',
          force: false,
        });
        console.log(`[Scheduler] Auto-started election ${election._id}`);
      } catch (err: any) {
        console.error(
          `[Scheduler] Failed to auto-start election ${election._id}:`,
          err?.message || err
        );
      }
    }

    const toClose = await Election.find({
      status: 'running',
      endAt: { $lte: now },
    }).select('_id');

    for (const election of toClose) {
      try {
        await closeElectionById(election._id.toString(), {
          actorType: 'system',
          actorId: 'scheduler',
        });
        console.log(`[Scheduler] Auto-closed election ${election._id}`);
      } catch (err: any) {
        console.error(
          `[Scheduler] Failed to auto-close election ${election._id}:`,
          err?.message || err
        );
      }
    }
  } catch (err) {
    console.error('[Scheduler] Election lifecycle cycle failed:', err);
  } finally {
    cycleRunning = false;
  }
}

export function startElectionScheduler() {
  if (schedulerHandle) {
    return;
  }

  const interval = Math.max(
    parseInt(process.env.ELECTION_SCHEDULER_INTERVAL_MS || '60000', 10),
    MIN_INTERVAL
  );

  schedulerHandle = setInterval(runSchedulerCycle, interval);
  console.log(
    `[Scheduler] Election lifecycle scheduler started (interval ${interval}ms)`
  );
  runSchedulerCycle().catch((err) =>
    console.error('[Scheduler] Initial cycle failed:', err)
  );
}



