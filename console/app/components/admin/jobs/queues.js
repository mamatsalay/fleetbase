import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { task } from 'ember-concurrency';
import { formatWhen, formatAge } from '../../../utils/admin/operations';
import translate from '@fleetbase/ember-ui/utils/translate';

/** A queue this deep is behind. */
export const BACKLOG_WARN = 1000;

/**
 * MA2, Queues: depth per queue and the worker's heartbeat
 * (`GET admin/jobs/queues`, core-api PR C `jobs`).
 */
export default class AdminJobsQueuesComponent extends Component {
    @service fetch;
    @service adminCapabilities;

    @tracked queues = [];
    @tracked worker = null;
    @tracked failed = false;
    @tracked loaded = false;

    constructor() {
        super(...arguments);
        if (this.isLive) {
            this.load.perform();
        }
    }

    get isLive() {
        return this.adminCapabilities.has('jobs');
    }

    get rows() {
        return this.queues.map((queue) => {
            const size = Number(queue.size ?? 0);
            return {
                name: queue.name,
                connection: queue.connection ?? '—',
                size: size.toLocaleString(),
                state:
                    size >= BACKLOG_WARN
                        ? { tone: 'warn', label: translate('console-js.backlog', 'Backlog') }
                        : size > 0
                          ? { tone: 'info', label: translate('console-js.working', 'Working') }
                          : { tone: 'ok', label: translate('console-js.empty', 'Empty') },
            };
        });
    }

    get heartbeat() {
        const worker = this.worker;
        if (!worker) {
            return null;
        }
        if (worker.alive) {
            const age = formatAge(worker.last_heartbeat_at);
            return { tone: 'ok', icon: 'circle-check', text: `A queue worker is running${age ? `: last heartbeat ${age} ago` : ''}.` };
        }
        return {
            tone: 'crit',
            icon: 'triangle-exclamation',
            text: worker.last_heartbeat_at
                ? translate(
                      'console-js.no-queue-worker-has-reported-since-formatwhen',
                      'No queue worker has reported since {formatWhen}. Jobs wait until one runs (queue:work or Horizon).',
                      { formatWhen: formatWhen(worker.last_heartbeat_at) }
                  )
                : translate('console-js.no-queue-worker-has-reported-jobs-wait', 'No queue worker has reported. Jobs wait until one runs (queue:work or Horizon).'),
        };
    }

    @task *load() {
        this.failed = false;
        try {
            const response = yield this.fetch.get('admin/jobs/queues');
            this.queues = response?.queues ?? [];
            this.worker = response?.worker ?? null;
        } catch {
            this.failed = true;
        } finally {
            this.loaded = true;
        }
    }
}
