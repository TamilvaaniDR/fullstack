import Election from '../models/Election';
import Vote from '../models/Vote';
import AuditLog from '../models/AuditLog';
import { queueElectionStartEmails } from './notificationService';

type ActorType = 'admin' | 'system';

interface TransitionOptions {
  actorId?: string;
  actorType?: ActorType;
  force?: boolean;
}

export async function startElectionById(
  electionId: string,
  options: TransitionOptions = {}
) {
  const { actorId, actorType = 'system', force = false } = options;
  const election = await Election.findById(electionId);
  if (!election) {
    throw new Error('Election not found');
  }

  if (election.status === 'closed') {
    throw new Error('Cannot start election: already closed');
  }

  if (election.status === 'running') {
    return election;
  }

  const now = new Date();

  if (election.endAt && now > (election.endAt as Date)) {
    throw new Error('Cannot start election: end time is in the past');
  }

  if (!force) {
    if (!election.startAt) {
      throw new Error('Cannot start election: start time is not set');
    }
    if (now < (election.startAt as Date)) {
      throw new Error('Cannot start election before scheduled time');
    }
  }

  const shouldOverrideStartTime =
    !election.startAt || force || now < (election.startAt as Date);

  const updated = await Election.findByIdAndUpdate(
    electionId,
    {
      status: 'running',
      startAt: shouldOverrideStartTime ? now : election.startAt,
    },
    { new: true }
  );

  if (!updated) {
    throw new Error('Failed to update election status');
  }

  await AuditLog.create({
    actorType,
    actorId,
    action: 'start_election',
    metadata: { electionId: updated._id, title: updated.title, auto: actorType === 'system' },
  });

  queueElectionStartEmails(updated);

  return updated;
}

export async function closeElectionById(
  electionId: string,
  options: TransitionOptions = {}
) {
  const { actorId, actorType = 'system' } = options;
  const election = await Election.findById(electionId);
  if (!election) {
    throw new Error('Election not found');
  }

  if (election.status === 'closed') {
    return election;
  }

  const votes = await Vote.find({ electionId: election._id });
  const tally: Record<string, number> = {};

  votes.forEach((vote) => {
    tally[vote.candidateId] = (tally[vote.candidateId] || 0) + 1;
  });

  const updatedElection = await Election.findByIdAndUpdate(
    electionId,
    {
      status: 'closed',
      tally,
      resultsPublished: true,
    },
    { new: true }
  );

  if (!updatedElection) {
    throw new Error('Failed to close election');
  }

  await AuditLog.create({
    actorType,
    actorId,
    action: 'end_election',
    metadata: {
      electionId: updatedElection._id,
      title: updatedElection.title,
      totalVotes: votes.length,
      auto: actorType === 'system',
    },
  });

  return updatedElection;
}


