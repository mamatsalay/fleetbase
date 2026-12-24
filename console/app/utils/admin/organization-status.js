import { format, isValid, parseISO } from 'date-fns';
import translate from '@fleetbase/ember-ui/utils/translate';

function toDate(value) {
    if (!value) return null;
    const date = value instanceof Date ? value : parseISO(String(value));
    return isValid(date) ? date : null;
}

/** Only ever given a date: each caller has checked for one. */
function day(date) {
    return format(date, 'd MMM');
}

/** Plain values from a record or a JSON object alike. */
export function read(organization, key) {
    return typeof organization?.get === 'function' ? organization.get(key) : organization?.[key];
}

/**
 * What an organization's state reads as (OR1): a null status is Active, not
 * "Pending". Archived shows its purge date; a scheduled deletion that is due
 * or past reads "Deletion due". Returns `{ key, label, tone }`.
 */
export default function organizationStatus(organization) {
    const status = read(organization, 'status');
    const options = read(organization, 'options') ?? {};
    const deletionAt = toDate(options.scheduled_deletion_at ?? read(organization, 'scheduled_deletion_at'));

    if (status === 'archived') {
        const purgeAt = toDate(read(organization, 'purge_at') ?? options.purge_at);
        return {
            key: 'archived',
            label: purgeAt ? translate('console-js.archived-purge-day', 'Archived · purge {day}', { day: day(purgeAt) }) : translate('console-js.archived', 'Archived'),
            tone: 'neutral',
        };
    }
    if (status === 'suspended') {
        return { key: 'suspended', label: translate('console-js.suspended', 'Suspended'), tone: 'critical' };
    }
    if (status === 'disabled' || status === 'inactive') {
        return { key: status, label: status === 'disabled' ? translate('console-js.disabled', 'Disabled') : translate('console-js.inactive', 'Inactive'), tone: 'neutral' };
    }
    if (deletionAt) {
        return { key: 'deletion_due', label: translate('console-js.deletion-due', 'Deletion due'), tone: 'warn', date: deletionAt, dateLabel: `Deletion due ${day(deletionAt)}` };
    }
    if (read(organization, 'onboarding_completed') === false) {
        return { key: 'onboarding', label: translate('console-js.onboarding', 'Onboarding'), tone: 'warn' };
    }
    return { key: 'active', label: translate('console-js.active', 'Active'), tone: 'ok' };
}
