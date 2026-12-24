import Service, { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import translate from '@fleetbase/ember-ui/utils/translate';

/**
 * The System admin rail (SH1): six core groups, extension groups beside them,
 * and each extension's own pages.
 *
 * Core owns the groups. A page is either a route of the console (Overview,
 * Organizations, Branding, Jobs and schedule) or a panel item registered with
 * `registerAdminMenuPanel` under the group's slug (`/admin/<group>?view=<page>`).
 * An extension joins a core group by registering a panel with that group's slug
 * (Fleet-Ops' Navigator app joins `platform`), adds a rail group of its own with
 * `{ group: true }` (Billing), or, by default, lists its pages under Extensions,
 * where opening one swaps the rail for that extension's pages (EX2).
 *
 * Items are ordered by `priority`; core pages use 10, 20, 30..., so an extension
 * page slots in between (Navigator app: 55).
 */
export const CORE_GROUPS = [
    { slug: 'overview', title: null, priority: 0 },
    {
        slug: 'people',
        get title() {
            return translate('console-js.people', 'People');
        },
        priority: 20,
    },
    {
        slug: 'security',
        get title() {
            return translate('console-js.security', 'Security');
        },
        priority: 30,
    },
    {
        slug: 'platform',
        get title() {
            return translate('console-js.platform', 'Platform');
        },
        priority: 40,
    },
    {
        slug: 'extensions',
        get title() {
            return translate('console-js.extensions', 'Extensions');
        },
        priority: 60,
    },
    {
        slug: 'maintenance',
        get title() {
            return translate('console-js.maintenance', 'Maintenance');
        },
        priority: 70,
    },
];

/** Core pages that are console routes rather than registered panel items. */
export const CORE_ROUTE_PAGES = [
    {
        group: 'overview',
        id: 'overview',
        get title() {
            return translate('console-js.overview', 'Overview');
        },
        get description() {
            return translate('console-js.health-checks-what-needs-attention-and-the', 'Health checks, what needs attention and the figures');
        },
        icon: 'wave-square',
        route: 'console.admin.index',
        priority: 10,
        keywords: ['dashboard', 'health', 'home', 'attention'],
    },
    {
        group: 'people',
        id: 'organizations',
        get title() {
            return translate('console-js.organizations', 'Organizations');
        },
        get description() {
            return translate('console-js.every-organization-on-this-instance-its-members', 'Every organization on this instance, its members and moderation');
        },
        icon: 'building',
        route: 'console.admin.organizations',
        priority: 10,
        keywords: ['companies', 'tenants', 'orgs', 'suspend', 'archive', 'members'],
    },
    {
        group: 'platform',
        id: 'branding',
        get title() {
            return translate('console-js.branding', 'Branding');
        },
        get description() {
            return translate('console-js.console-icon-and-logo-and-the-default', 'Console icon and logo, and the default theme');
        },
        icon: 'palette',
        route: 'console.admin.branding',
        priority: 10,
        keywords: ['logo', 'icon', 'theme', 'colors', 'brand'],
    },
    {
        group: 'maintenance',
        id: 'jobs-and-schedule',
        get title() {
            return translate('console-js.jobs-and-schedule', 'Jobs and schedule');
        },
        get description() {
            return translate('console-js.scheduled-tasks-their-runs-failed-jobs-and', 'Scheduled tasks, their runs, failed jobs and queues');
        },
        icon: 'clock',
        route: 'console.admin.schedule-monitor',
        priority: 20,
        keywords: ['scheduler', 'cron', 'tasks', 'failed jobs', 'queue', 'workers'],
    },
];

/**
 * Core pages registered as panel items, so they are addressed, searched and
 * ordered exactly like an extension's: `/admin/<group>?view=<page>`. Each
 * renders `Admin::Page`, which yields the `console:admin:<group>:<page>` slot.
 * `settings` index the rows search can reach (SH1).
 */
export const CORE_PANEL_PAGES = {
    people: [
        {
            get title() {
                return translate('console-js.users', 'Users');
            },
            slug: 'users',
            icon: 'users',
            priority: 20,
            get description() {
                return translate('console-js.every-person-across-organizations-and-the-system', 'Every person across organizations, and the system admins');
            },
            keywords: ['people', 'accounts', 'admins', 'system admins', 'members', 'suspend', 'impersonate', '2fa reset', 'sessions'],
            settings: [
                {
                    get label() {
                        return translate('console-js.system-admins', 'System admins');
                    },
                    section: 'Views',
                    keywords: ['grant admin', 'revoke admin'],
                },
            ],
        },
    ],
    security: [
        {
            get title() {
                return translate('console-js.sign-in-and-2fa', 'Sign-in and 2FA');
            },
            slug: 'sign-in',
            icon: 'lock',
            priority: 10,
            get description() {
                return translate('console-js.social-sign-in-the-two-factor-policy', 'Social sign-in, the two-factor policy, sessions and impersonation');
            },
            keywords: ['oauth', 'sso', 'google', 'microsoft', 'github', 'apple', 'two factor', '2fa', 'mfa', 'impersonation', 'session'],
            settings: [
                {
                    get label() {
                        return translate('console-js.sign-in-with-google', 'Sign in with Google');
                    },
                    section: 'Sign-in providers',
                    keywords: ['oauth', 'client id'],
                },
                {
                    get label() {
                        return translate('console-js.sign-in-with-microsoft', 'Sign in with Microsoft');
                    },
                    section: 'Sign-in providers',
                },
                {
                    get label() {
                        return translate('console-js.sign-in-with-github', 'Sign in with GitHub');
                    },
                    section: 'Sign-in providers',
                },
                {
                    get label() {
                        return translate('console-js.sign-in-with-apple', 'Sign in with Apple');
                    },
                    section: 'Sign-in providers',
                },
                {
                    get label() {
                        return translate('console-js.two-factor-for-everyone', 'Two-factor for everyone');
                    },
                    section: 'Two-factor policy',
                    keywords: ['2fa', 'enforce'],
                },
                {
                    get label() {
                        return translate('console-js.two-factor-required-for-admins', 'Two-factor required for admins');
                    },
                    section: 'Two-factor policy',
                    keywords: ['2fa', 'grace period'],
                },
                {
                    get label() {
                        return translate('console-js.two-factor-methods', 'Two-factor methods');
                    },
                    section: 'Two-factor policy',
                    keywords: ['sms', 'email', 'authenticator'],
                },
                {
                    get label() {
                        return translate('console-js.session-lifetime', 'Session lifetime');
                    },
                    section: 'Sessions',
                    keywords: ['sign out', 'inactivity', 'timeout'],
                },
                {
                    get label() {
                        return translate('console-js.impersonation-policy', 'Impersonation policy');
                    },
                    section: 'Sessions',
                    keywords: ['time limit', 'reason', 'impersonate'],
                },
                {
                    get label() {
                        return translate('console-js.link-accounts-by-verified-email', 'Link accounts by verified email');
                    },
                    section: 'Sign-in options',
                    keywords: ['auto link', 'sign-ups'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.api-access', 'API access');
            },
            slug: 'api-access',
            icon: 'key',
            priority: 20,
            get description() {
                return translate('console-js.the-platform-token-and-apps-that-sign', 'The platform token and apps that sign in with Fleetbase');
            },
            keywords: ['platform token', 'api token', 'oauth apps', 'openid', 'continue with fleetbase', 'client secret'],
            settings: [
                {
                    get label() {
                        return translate('console-js.rotate-the-platform-token', 'Rotate the platform token');
                    },
                    section: 'Platform token',
                    keywords: ['revoke'],
                },
                {
                    get label() {
                        return translate('console-js.apps-that-sign-in-with-fleetbase', 'Apps that sign in with Fleetbase');
                    },
                    section: 'Apps',
                    keywords: ['oauth apps', 'redirect uri', 'scopes'],
                },
                {
                    get label() {
                        return translate('console-js.rotate-an-app-secret', 'Rotate an app secret');
                    },
                    section: 'Apps',
                    keywords: ['client secret', 'grants', 'revoke access'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.traffic-and-abuse', 'Traffic and abuse');
            },
            slug: 'traffic',
            icon: 'gauge-high',
            priority: 30,
            get description() {
                return translate('console-js.rate-limits-api-consumers-and-sms-guard', 'Rate limits, API consumers and SMS Guard');
            },
            keywords: ['rate limit', 'throttle', '429', 'api consumers', 'requests', 'sms guard', 'pumping', 'budget'],
            settings: [
                {
                    get label() {
                        return translate('console-js.requests-per-minute', 'Requests per minute');
                    },
                    section: 'Rate limits',
                    keywords: ['throttle'],
                },
                {
                    get label() {
                        return translate('console-js.organization-overrides', 'Organization overrides');
                    },
                    section: 'Rate limits',
                    keywords: ['orphaned', 'unlimited'],
                },
                {
                    get label() {
                        return translate('console-js.api-consumers', 'API consumers');
                    },
                    section: 'Consumers',
                    keywords: ['usage', 'throttled'],
                },
                {
                    get label() {
                        return translate('console-js.sms-guard-budgets', 'SMS Guard budgets');
                    },
                    section: 'SMS Guard',
                    keywords: ['sms', 'pumping', 'pause'],
                },
            ],
        },
    ],
    platform: [
        {
            get title() {
                return translate('console-js.messaging', 'Messaging');
            },
            slug: 'messaging',
            icon: 'envelope',
            priority: 20,
            get description() {
                return translate('console-js.email-sms-and-push-notifications-each-with', 'Email, SMS and push notifications, each with a test');
            },
            keywords: ['mail', 'email', 'smtp', 'ses', 'mailgun', 'postmark', 'sendgrid', 'sms', 'twilio', 'push', 'apns', 'fcm', 'notifications'],
            settings: [
                {
                    get label() {
                        return translate('console-js.mail-driver', 'Mail driver');
                    },
                    section: 'Email',
                    keywords: ['smtp', 'ses', 'mailgun'],
                },
                {
                    get label() {
                        return translate('console-js.from-address', 'From address');
                    },
                    section: 'Email',
                    keywords: ['sender', 'from name'],
                },
                {
                    get label() {
                        return translate('console-js.send-test-email', 'Send test email');
                    },
                    section: 'Email',
                    keywords: ['test'],
                },
                {
                    get label() {
                        return translate('console-js.sms-providers', 'SMS providers');
                    },
                    section: 'SMS',
                    keywords: ['twilio'],
                },
                {
                    get label() {
                        return translate('console-js.sms-routing-rules', 'SMS routing rules');
                    },
                    section: 'SMS',
                    keywords: ['prefix', 'country'],
                },
                {
                    get label() {
                        return translate('console-js.email-branding', 'Email branding');
                    },
                    section: 'Email',
                    keywords: ['logo', 'footer'],
                },
                {
                    get label() {
                        return translate('console-js.apple-push-apns', 'Apple push (APNs)');
                    },
                    section: 'Push',
                    keywords: ['ios'],
                },
                {
                    get label() {
                        return translate('console-js.firebase-push-fcm', 'Firebase push (FCM)');
                    },
                    section: 'Push',
                    keywords: ['android'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.storage', 'Storage');
            },
            slug: 'storage',
            icon: 'hard-drive',
            priority: 30,
            get description() {
                return translate('console-js.where-files-are-kept-with-a-test', 'Where files are kept, with a test');
            },
            keywords: ['filesystem', 'files', 's3', 'gcs', 'disk', 'bucket'],
            settings: [
                {
                    get label() {
                        return translate('console-js.default-disk', 'Default disk');
                    },
                    section: 'Filesystem',
                    keywords: ['s3', 'local', 'gcs'],
                },
                {
                    get label() {
                        return translate('console-js.s3-bucket', 'S3 bucket');
                    },
                    section: 'Filesystem',
                },
            ],
        },
        {
            get title() {
                return translate('console-js.infrastructure', 'Infrastructure');
            },
            slug: 'infrastructure',
            icon: 'layer-group',
            priority: 40,
            get description() {
                return translate('console-js.queue-realtime-database-and-cache', 'Queue, realtime, database and cache');
            },
            keywords: ['queue', 'sqs', 'redis', 'workers', 'socket', 'realtime', 'websocket', 'database', 'cache'],
            settings: [
                {
                    get label() {
                        return translate('console-js.queue-connection', 'Queue connection');
                    },
                    section: 'Queue',
                    keywords: ['sqs', 'redis', 'sync'],
                },
                {
                    get label() {
                        return translate('console-js.realtime-socket-server', 'Realtime socket server');
                    },
                    section: 'Realtime',
                    keywords: ['socketcluster', 'websocket'],
                },
                {
                    get label() {
                        return translate('console-js.database-connection', 'Database connection');
                    },
                    section: 'Database',
                },
            ],
        },
        {
            get title() {
                return translate('console-js.maps-and-routing', 'Maps and routing');
            },
            slug: 'maps-and-routing',
            icon: 'map',
            priority: 50,
            get description() {
                return translate('console-js.map-provider-routing-engines-live-tracking-defau', 'Map provider, routing engines, live tracking defaults');
            },
            keywords: ['google maps', 'api key', 'map provider', 'osrm', 'vroom', 'valhalla', 'routing', 'tracking'],
            settings: [
                {
                    get label() {
                        return translate('console-js.google-maps-api-key', 'Google Maps API key');
                    },
                    section: 'Map',
                    keywords: ['google'],
                },
                {
                    get label() {
                        return translate('console-js.map-locale', 'Map locale');
                    },
                    section: 'Map',
                    keywords: ['language'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.services', 'Services');
            },
            slug: 'services',
            icon: 'plug',
            priority: 60,
            get description() {
                return translate('console-js.aws-ipinfo-sentry-and-other-connected-services', 'AWS, IPInfo, Sentry and other connected services');
            },
            keywords: ['aws', 'ipinfo', 'sentry', 'services', 'providers', 'credentials'],
            settings: [
                {
                    get label() {
                        return translate('console-js.aws-credentials', 'AWS credentials');
                    },
                    section: 'AWS',
                    keywords: ['access key', 'region'],
                },
                { label: 'IPInfo', section: 'IPInfo', keywords: ['geolocation'] },
                { label: 'Sentry', section: 'Sentry', keywords: ['errors', 'dsn'] },
            ],
        },
    ],
    extensions: [
        {
            get title() {
                return translate('console-js.extensions', 'Extensions');
            },
            slug: 'extensions',
            icon: 'puzzle-piece',
            priority: 10,
            get description() {
                return translate('console-js.what-is-installed-its-version-its-health', 'What is installed, its version, its health and where it adds pages');
            },
            keywords: ['installed', 'extensions', 'modules', 'engines'],
            settings: [
                {
                    get label() {
                        return translate('console-js.registry-connection', 'Registry connection');
                    },
                    section: 'Registry',
                    keywords: ['registry config', 'service url'],
                },
            ],
        },
    ],
    maintenance: [
        {
            get title() {
                return translate('console-js.backups', 'Backups');
            },
            slug: 'backups',
            icon: 'database',
            priority: 10,
            get description() {
                return translate('console-js.database-backups-their-schedule-and-storage-and', 'Database backups, their schedule and storage, and restore');
            },
            keywords: ['backup', 'restore', 'dump', 'mysql', 's3', 'retention', 'download', 'verify', 'maintenance mode'],
            settings: [
                {
                    get label() {
                        return translate('console-js.backup-schedule', 'Backup schedule');
                    },
                    section: 'Schedule and storage',
                    keywords: ['daily', 'frequency'],
                },
                {
                    get label() {
                        return translate('console-js.backup-storage-disk', 'Backup storage disk');
                    },
                    section: 'Schedule and storage',
                    keywords: ['s3', 'bucket'],
                },
                {
                    get label() {
                        return translate('console-js.backup-retention', 'Backup retention');
                    },
                    section: 'Schedule and storage',
                    keywords: ['keep', 'prune'],
                },
                {
                    get label() {
                        return translate('console-js.download-a-backup', 'Download a backup');
                    },
                    section: 'Runs',
                    keywords: ['signed url'],
                },
                {
                    get label() {
                        return translate('console-js.restore-a-backup', 'Restore a backup');
                    },
                    section: 'Runs',
                    keywords: ['rollback'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.audit-log', 'Audit log');
            },
            slug: 'audit-log',
            icon: 'file-lines',
            priority: 30,
            get description() {
                return translate('console-js.every-admin-action-with-who-where-and', 'Every admin action, with who, where and the change');
            },
            keywords: ['audit', 'history', 'who changed', 'activity', 'log'],
        },
        {
            get title() {
                return translate('console-js.data-retention', 'Data retention');
            },
            slug: 'data-retention',
            icon: 'clock-rotate-left',
            priority: 40,
            get description() {
                return translate('console-js.how-long-each-log-is-kept-before', 'How long each log is kept before it is purged');
            },
            keywords: ['retention', 'purge', 'logs', 'archive', 'days'],
            settings: [
                {
                    get label() {
                        return translate('console-js.audit-log-retention', 'Audit log retention');
                    },
                    section: 'Core',
                    keywords: ['365 days'],
                },
                {
                    get label() {
                        return translate('console-js.archived-organizations-purge', 'Archived organizations purge');
                    },
                    section: 'Core',
                    keywords: ['30 days'],
                },
            ],
        },
        {
            get title() {
                return translate('console-js.updates', 'Updates');
            },
            slug: 'updates',
            icon: 'rotate',
            priority: 50,
            get description() {
                return translate('console-js.the-version-this-instance-runs-and-what', 'The version this instance runs and what is new');
            },
            keywords: ['version', 'upgrade', 'release notes', 'changelog'],
        },
    ],
};

const SEARCH_LIMIT = 8;

export default class AdminNavigationService extends Service {
    @service('universe/menu-service') menuService;
    @service universe;
    @service router;

    /** Figures and badges the rail shows beside a page: `{ [pageId]: { count, tone } }`. */
    @tracked badges = {};

    /** Crumbs after the page's own: what it has open (an organization's sheet, a user's). */
    @tracked trail = [];

    /** Registered panels (core pages and extensions'), as the menu service has them. */
    get panels() {
        return this.menuService.adminMenuPanels ?? [];
    }

    get coreSlugs() {
        return CORE_GROUPS.map((group) => group.slug);
    }

    /** The rail: core groups and extension groups, ordered, each with its pages. */
    get groups() {
        const groups = CORE_GROUPS.map((group) => ({
            ...group,
            isCore: true,
            pages: this.#sort([...CORE_ROUTE_PAGES.filter((page) => page.group === group.slug).map((page) => this.#routePage(page)), ...this.#panelPages(group.slug)]),
        }));

        for (const panel of this.panels) {
            if (panel?.group === true && !this.coreSlugs.includes(panel.slug)) {
                groups.push({ slug: panel.slug, title: panel.title, priority: panel.priority ?? 50, isCore: false, pages: this.#sort(this.#panelPages(panel.slug)) });
            }
        }

        return groups.filter((group) => group.pages.length > 0).sort((a, b) => a.priority - b.priority);
    }

    /** Extension panels that list under Extensions (neither a core group nor a group of their own). */
    get extensionPanels() {
        return this.panels.filter((panel) => panel && panel.slug && panel.group !== true && !this.coreSlugs.includes(panel.slug));
    }

    /** Each extension panel with its pages, in order: the rail's groups after the core ones. */
    get extensions() {
        return this.extensionPanels.map((panel) => ({ slug: panel.slug, title: panel.title, icon: panel.icon, pages: this.#sort(this.#panelPages(panel.slug)) }));
    }

    /** The extension whose pages are showing, when one is (EX2). */
    get openExtension() {
        const slug = this.#currentSlug();
        if (!slug) {
            return null;
        }
        return this.extensions.find((extension) => extension.slug === slug) ?? null;
    }

    /** Every page, flat, for search and the Overview's group cards. */
    get pages() {
        const all = this.groups.flatMap((group) => group.pages.map((page) => ({ ...page, groupTitle: group.title ?? page.title })));
        for (const panel of this.extensionPanels) {
            for (const page of this.#panelPages(panel.slug)) {
                all.push({ ...page, groupTitle: panel.title });
            }
        }
        return all;
    }

    /** The page showing now. */
    get currentPage() {
        return this.pages.find((page) => page.isActive) ?? null;
    }

    /**
     * Pages, sections and settings matching a query, each with its path
     * ("Platform › Messaging › Email"). Settings come from the `settings` a
     * registered page declares: `[{ label, section?, keywords? }]`.
     *
     * @param {String} query
     * @returns {Array<{ kind, label, path, page, section, icon }>}
     */
    search(query) {
        const needle = String(query ?? '')
            .trim()
            .toLowerCase();
        if (!needle) {
            return [];
        }

        const matches = (...values) => values.flat().some((value) => typeof value === 'string' && value.toLowerCase().includes(needle));
        const results = [];

        for (const page of this.pages) {
            const path = [page.groupTitle, page.title].filter((part, index, parts) => part && parts.indexOf(part) === index).join(' › ');
            if (matches(page.title, page.description, page.keywords)) {
                results.push({ kind: 'page', label: page.title, path: page.groupTitle && page.groupTitle !== page.title ? page.groupTitle : 'System admin', page, icon: page.icon });
            }
            for (const setting of page.settings ?? []) {
                if (matches(setting.label, setting.section, setting.keywords ?? [])) {
                    results.push({
                        kind: 'setting',
                        label: setting.label,
                        path: [path, setting.section].filter(Boolean).join(' › '),
                        page,
                        section: setting.section,
                        icon: setting.icon ?? page.icon,
                    });
                }
            }
        }

        return results.slice(0, SEARCH_LIMIT * 3);
    }

    /**
     * Register the core pages (once): from the admin route, never at boot, so the
     * menu service is not built before the application instance is set.
     */
    registerCorePages() {
        if (this.#coreRegistered) {
            return;
        }
        this.#coreRegistered = true;
        const titles = Object.fromEntries(CORE_GROUPS.map((group) => [group.slug, group.title ?? group.slug]));
        for (const [slug, pages] of Object.entries(CORE_PANEL_PAGES)) {
            const items = pages.map((page) => ({ ...page, component: `admin/pages/${page.slug}`, ownsPage: true, core: true }));
            this.menuService.registerAdminMenuPanel(titles[slug], items, { slug, priority: CORE_GROUPS.find((group) => group.slug === slug).priority });
        }
    }

    #coreRegistered = false;

    @action open(page, query = {}) {
        if (!page) {
            return;
        }
        if (page.route) {
            // A route page has no sections to open on.
            return this.router.transitionTo(page.route);
        }
        return this.router.transitionTo('console.admin.virtual', page.slug, { queryParams: { view: page.view, ...query } });
    }

    /** What the page has open, after its crumb: `[{ label, route?, models?, query? }]`. */
    setTrail(crumbs) {
        this.trail = crumbs ?? [];
    }

    /** Set what the rail shows beside a page (a count, or "!" for health). */
    setBadge(pageId, badge) {
        this.badges = { ...this.badges, [pageId]: badge };
    }

    #routePage(page) {
        const isActive = this.#routeIsActive(page.route);
        return { ...page, isActive, badge: this.badges[page.id] ?? null };
    }

    #panelPages(slug) {
        const panel = this.panels.find((candidate) => candidate?.slug === slug);
        return (panel?.items ?? [])
            .filter((item) => item && item.visible !== false)
            .map((item) => {
                const id = `${slug}:${item.view}`;
                return {
                    id,
                    group: slug,
                    slug,
                    view: item.view,
                    title: item.title,
                    description: item.description,
                    icon: item.icon ?? 'circle',
                    iconPrefix: item.iconPrefix,
                    priority: item.priority ?? 50,
                    kind: item.kind ?? 'settings',
                    keywords: [item.title, item.description, ...(item.keywords ?? []), ...(item.tags ?? [])].filter(Boolean),
                    settings: item.settings ?? [],
                    extension: item.extension ?? null,
                    isActive: this.#currentSlug() === slug && this.#currentView() === item.view,
                    badge: this.badges[id] ?? this.badges[item.view] ?? null,
                    item,
                };
            });
    }

    /** By priority, then as listed. Every page has one: #routePage keeps the core's, #panelPages defaults it to 50. */
    #sort(pages) {
        return pages
            .map((page, index) => ({ page, index }))
            .sort((a, b) => a.page.priority - b.page.priority || a.index - b.index)
            .map(({ page }) => page);
    }

    #routeIsActive(route) {
        const current = this.router.currentRouteName ?? '';
        if (route === 'console.admin.index') {
            return current === 'console.admin.index';
        }
        return current === route || current.startsWith(`${route}.`);
    }

    #currentSlug() {
        if (this.router.currentRouteName !== 'console.admin.virtual') {
            return null;
        }
        return this.router.currentRoute?.params?.slug ?? null;
    }

    #currentView() {
        return this.router.currentRoute?.queryParams?.view ?? null;
    }
}
