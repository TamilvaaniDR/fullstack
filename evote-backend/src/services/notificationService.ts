import nodemailer from 'nodemailer';
import Voter from '../models/Voter';

type ElectionLike = {
  _id: any;
  title: string;
  startAt?: Date | string | null;
  description?: string;
};

type VoterContact = {
  voterId: string;
  email: string;
  name?: string;
};

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const service = process.env.EMAIL_SERVICE || 'gmail';
  if (!user || !pass) {
    throw new Error('Email credentials are not configured');
  }
  transporter = nodemailer.createTransport({
    service,
    auth: { user, pass },
  });
  return transporter;
}

const emailEnabled = () => process.env.ENABLE_ELECTION_EMAILS === 'true';

const formatStartTime = (startAt?: Date | string | null) => {
  if (!startAt) return 'now';
  const date = startAt instanceof Date ? startAt : new Date(startAt);
  if (Number.isNaN(date.getTime())) return 'now';
  return date.toUTCString();
};

async function sendElectionEmail(
  voter: VoterContact,
  election: ElectionLike,
  electionUrl: string
) {
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@evote.local';
  const transporterInstance = getTransporter();
  const friendlyName = voter.name || voter.voterId;
  const startTimeLabel = formatStartTime(election.startAt);
  const subject = `Election "${election.title}" is now open`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e88e5; margin-bottom: 16px;">${election.title} is now live</h2>
      <p>Hi ${friendlyName},</p>
      <p>The election <strong>${election.title}</strong> assigned to you has started. Voting opens ${startTimeLabel}.</p>
      <p>Please cast your ballot before the election closes.</p>
      <p style="text-align: center; margin: 24px 0;">
        <a href="${electionUrl}" style="background:#1e88e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">Go to Voting Portal</a>
      </p>
      <p>If the button does not work, copy and paste this link into your browser:</p>
      <p style="word-break: break-all;">${electionUrl}</p>
      <hr style="margin: 24px 0;">
      <p style="color:#666;font-size:12px;">You are receiving this email because you are registered for this election in the E-Voting System.</p>
    </div>
  `;

  await transporterInstance.sendMail({
    from: fromAddress,
    to: voter.email,
    subject,
    html,
  });
}

async function processElectionNotifications(election: ElectionLike) {
  if (!emailEnabled()) {
    console.log('[Notifications] Election email notifications are disabled.');
    return;
  }

  try {
    const recipients = await Voter.find({
      assignedElections: election._id,
      eligible: true,
      email: { $exists: true, $ne: '' },
    })
      .select('voterId email name')
      .lean<VoterContact>();

    if (!recipients.length) {
      console.log(`[Notifications] No voters with email found for election ${election._id}`);
      return;
    }

    const baseUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const electionUrl = `${baseUrl}/vote/${election._id}`;
    const batchSize = Math.max(parseInt(process.env.NOTIFICATION_BATCH_SIZE || '25', 10), 1);
    let successCount = 0;

    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map((recipient) => sendElectionEmail(recipient, election, electionUrl))
      );
      successCount += results.filter((r) => r.status === 'fulfilled').length;
      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length) {
        console.error(
          `[Notifications] ${failures.length} email(s) failed for election ${election._id}`,
          failures[0]
        );
      }
    }

    console.log(
      `[Notifications] Election start emails sent for ${successCount}/${recipients.length} voters (election ${election._id})`
    );
  } catch (error) {
    console.error('[Notifications] Failed to send election start emails', error);
  }
}

export function queueElectionStartEmails(election: ElectionLike) {
  if (!election?._id) return;
  setImmediate(() => {
    processElectionNotifications(election).catch((err) =>
      console.error('[Notifications] Unexpected error while sending emails', err)
    );
  });
}


