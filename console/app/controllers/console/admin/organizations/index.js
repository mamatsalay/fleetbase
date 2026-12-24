import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { filter } from '@ember/object/computed';
import window from 'ember-window-mock';
import translate from '@fleetbase/ember-ui/utils/translate';

/**
 * Controller for managing organizations in the admin console.
 *
 * @class ConsoleAdminOrganizationsController
 * @extends Controller
 */
export default class ConsoleAdminOrganizationsController extends Controller {
    @service store;
    @service intl;
    @service router;
    @service filters;
    @service crud;
    @service notifications;
    @service fetch;
    @service session;

    /**
     * The search query param value.
     *
     * @var {String|null}
     */
    @tracked query;

    /**
     * The current page of data being viewed
     *
     * @var {Integer}
     */
    @tracked page = 1;

    /**
     * The maximum number of items to show per page
     *
     * @var {Integer}
     */
    @tracked limit = 20;

    /**
     * The filterable param `sort`
     *
     * @var {String|Array}
     */
    @tracked sort = '-created_at';

    /**
     * The filterable param `name`
     *
     * @var {String}
     */
    @tracked name;

    /**
     * The filterable param `country`
     *
     * @var {String}
     */
    @tracked country;
    @tracked status;
    @tracked owner_email;
    @tracked owner_name;
    @tracked owner_phone;
    @tracked ip_address;
    @tracked timezone;
    @tracked type;
    @tracked created_at_after;
    @tracked created_at_before;
    @tracked updated_at_after;
    @tracked updated_at_before;
    @tracked onboarding_completed;
    @tracked created_at;
    @tracked needs_attention;
    @tracked missing_owner;
    @tracked inactive_status;
    // Controllers survive route changes; selection must not retain a destroyed table.
    @filter('model.@each.checked', (organization) => organization.checked) selectedOrganizations;

    /**
     * Array to store the fetched companies.
     *
     * @var {Array}
     */
    @tracked companies = [];

    /**
     * Queryable parameters for this controller's model
     *
     * @var {Array}
     */
    queryParams = [
        'query',
        'name',
        'page',
        'limit',
        'sort',
        'country',
        'status',
        'owner_email',
        'owner_name',
        'owner_phone',
        'ip_address',
        'timezone',
        'type',
        'created_at_after',
        'created_at_before',
        'updated_at_after',
        'updated_at_before',
        'onboarding_completed',
        'created_at',
        'needs_attention',
        'missing_owner',
        'inactive_status',
        'org',
        'orgTab',
        'member',
    ];

    /** The organization open in the sheet over the list (OS1–OS6): its public id, the sheet's tab, and a member's user sheet on top. */
    @tracked org = null;
    @tracked orgTab = null;
    @tracked member = null;

    get actionButtons() {
        return [
            {
                icon: 'filter',
                prefix: 'fas',
                text: translate('console-js.views', 'Views'),
                type: 'magic',
                size: 'sm',
                triggerClass: 'admin-organization-resource-action-button',
                items: [
                    { label: translate('console-js.needs-attention-2', 'Needs Attention'), icon: 'building-circle-exclamation', onClick: () => this.applySavedView('needs_attention') },
                    { label: translate('console-js.missing-owner', 'Missing Owner'), icon: 'user-slash', onClick: () => this.applySavedView('missing_owner') },
                    {
                        label: translate('console-js.incomplete-onboarding', 'Incomplete Onboarding'),
                        icon: 'triangle-exclamation',
                        onClick: () => this.applySavedView('incomplete_onboarding'),
                    },
                    { label: translate('console-js.inactive-status', 'Inactive Status'), icon: 'circle-exclamation', onClick: () => this.applySavedView('inactive_status') },
                    { separator: true },
                    { label: translate('console-js.clear-view', 'Clear View'), icon: 'filter-circle-xmark', onClick: this.clearSavedView },
                ],
            },
            {
                icon: 'long-arrow-up',
                text: translate('console-js.export', 'Export'),
                size: 'sm',
                iconClass: 'rotate-icon-45',
                onClick: this.exportOrganization,
            },
        ];
    }

    get bulkActions() {
        return [
            {
                label: translate('console-js.export-selected', 'Export selected'),
                icon: 'long-arrow-up',
                fn: this.exportOrganization,
            },
        ];
    }

    /**
     * Columns for organization
     *
     * @memberof ConsoleAdminOrganizationsController
     */
    @tracked columns = [
        {
            sticky: true,
            label: this.intl.t('common.name'),
            valuePath: 'name',
            width: '320px',
            cellComponent: 'table/cell/identity',
            resourceType: 'company',
            onClick: this.goToCompany,
            resizable: true,
            sortable: true,
            filterable: true,
            filterComponent: 'filter/string',
        },
        {
            label: this.intl.t('common.status'),
            valuePath: 'status',
            width: '140px',
            resizable: true,
            sortable: true,
            filterable: true,
            filterComponent: 'filter/select',
            filterOptions: [
                { label: translate('console-js.active', 'Active'), value: 'active' },
                { label: translate('console-js.pending', 'Pending'), value: 'pending' },
                { label: translate('console-js.suspended', 'Suspended'), value: 'suspended' },
                { label: translate('console-js.disabled', 'Disabled'), value: 'disabled' },
            ],
            cellComponent: 'table/cell/status',
        },
        {
            label: translate('console-js.owner', 'Owner'),
            valuePath: 'owner_uuid',
            width: '260px',
            cellComponent: 'table/cell/identity',
            resourceType: 'user',
            resourcePath: 'owner',
            emptyText: translate('console-js.missing-owner-2', 'Missing owner'),
            resizable: true,
            sortable: false,
            filterable: true,
            filterParam: 'owner_email',
            filterLabel: translate('console-js.owner-email', 'Owner email'),
            filterComponent: 'filter/string',
        },
        {
            label: this.intl.t('console.admin.organizations.index.users-count-column'),
            valuePath: 'users_count',
            width: '110px',
            resizable: true,
            sortable: true,
        },
        {
            label: translate('console-js.country', 'Country'),
            valuePath: 'country',
            width: '120px',
            resizable: true,
            sortable: true,
            filterable: true,
            filterComponent: 'filter/country',
        },
        {
            label: translate('console-js.timezone', 'Timezone'),
            valuePath: 'timezone',
            width: '180px',
            resizable: true,
            sortable: true,
            filterable: true,
            filterComponent: 'filter/string',
            filterComponentPlaceholder: 'e.g. Asia/Singapore',
        },
        {
            label: translate('console-js.onboarding', 'Onboarding'),
            valuePath: 'onboardingStatus',
            width: '150px',
            cellComponent: 'table/cell/status',
            resizable: true,
            sortable: false,
            filterable: true,
            filterParam: 'onboarding_completed',
            filterComponent: 'filter/select',
            filterOptions: [
                { label: translate('console-js.complete', 'Complete'), value: 'true' },
                { label: translate('console-js.incomplete', 'Incomplete'), value: 'false' },
            ],
        },
        {
            label: this.intl.t('common.created-at'),
            valuePath: 'createdAt',
            sortParam: 'created_at',
            width: '180px',
            resizable: true,
            sortable: true,
        },
        {
            label: translate('console-js.last-updated', 'Last Updated'),
            valuePath: 'updatedAt',
            sortParam: 'updated_at',
            width: '180px',
            resizable: true,
            sortable: true,
        },
        {
            label: '',
            cellComponent: 'table/cell/dropdown',
            ddButtonText: false,
            ddButtonIcon: 'ellipsis-h',
            ddButtonIconPrefix: 'fas',
            ddMenuLabel: 'Organization Actions',
            cellClassNames: 'overflow-visible',
            wrapperClass: 'flex items-center justify-end mx-2',
            sticky: 'right',
            width: 60,
            actions: [
                {
                    label: translate('console-js.view-organization-2', 'View Organization'),
                    icon: 'eye',
                    fn: this.goToCompany,
                },
                {
                    label: translate('console-js.open-activity', 'Open Activity'),
                    icon: 'clock-rotate-left',
                    fn: this.openActivity,
                },
                {
                    label: translate('console-js.impersonate-owner', 'Impersonate Owner'),
                    icon: 'user-secret',
                    fn: this.impersonateOwner,
                },
                {
                    label: translate('console-js.copy-public-id', 'Copy Public ID'),
                    icon: 'copy',
                    fn: (company) => this.copyId(company.public_id, 'Public ID'),
                },
                {
                    label: translate('console-js.copy-uuid', 'Copy UUID'),
                    icon: 'fingerprint',
                    fn: (company) => this.copyId(company.uuid, 'UUID'),
                },
            ],
        },
    ];

    get filterColumns() {
        return [
            ...this.columns.filter((column) => column.filterable),
            { label: translate('console-js.owner-name', 'Owner name'), valuePath: 'owner_name', filterable: true, filterComponent: 'filter/string' },
            { label: translate('console-js.owner-phone', 'Owner phone'), valuePath: 'owner_phone', filterable: true, filterComponent: 'filter/string' },
            {
                label: translate('console-js.owner-ip-address', 'Owner IP address'),
                valuePath: 'ip_address',
                filterable: true,
                filterComponent: 'filter/string',
                filterComponentPlaceholder: 'e.g. 203.0.113.10',
            },
            { label: translate('console-js.organization-type', 'Organization type'), valuePath: 'type', filterable: true, filterComponent: 'filter/string' },
            { label: translate('console-js.registered-on-or-after', 'Registered on or after'), valuePath: 'created_at_after', filterable: true, filterComponent: 'admin/filter/date' },
            { label: translate('console-js.registered-on-or-before', 'Registered on or before'), valuePath: 'created_at_before', filterable: true, filterComponent: 'admin/filter/date' },
            { label: translate('console-js.updated-on-or-after', 'Updated on or after'), valuePath: 'updated_at_after', filterable: true, filterComponent: 'admin/filter/date' },
            { label: translate('console-js.updated-on-or-before', 'Updated on or before'), valuePath: 'updated_at_before', filterable: true, filterComponent: 'admin/filter/date' },
        ];
    }

    get isFiltered() {
        return this.queryParams.some((param) => !['page', 'limit', 'sort'].includes(param) && this[param] !== undefined && this[param] !== null && this[param] !== '');
    }

    @action setColumns(columns) {
        this.columns = columns;
    }

    @action sortOrganizations(sort) {
        this.sort = sort;
        this.page = 1;
    }

    @action clearFilters() {
        for (const param of this.queryParams) {
            if (!['query', 'page', 'limit', 'sort'].includes(param)) {
                this[param] = undefined;
            }
        }
        this.filters.pendingQueryParams = {};
        this.query = '';
        this.clearSavedView();
    }

    /**
     * Update search query param and reset page to 1
     *
     * @param {Event} event
     * @memberof ConsoleAdminOrganizationsController
     */
    @action search(event) {
        this.query = event.target.value ?? '';
        this.page = 1;
    }

    /**
     * Navigates to the organization-users route for the selected company.
     *
     * @method goToCompany
     * @param {Object} company - The selected company.
     */
    @action goToCompany(company) {
        this.router.transitionTo('console.admin.organizations.details', company.public_id);
    }

    @action openActivity(company) {
        this.router.transitionTo('console.admin.organizations.details.activity', company.public_id);
    }

    @action async impersonateOwner(company) {
        const owner = this.resolveBelongsTo(company?.owner);
        const ownerId = owner?.id || owner?.uuid || company?.owner_uuid;

        if (!ownerId) {
            return this.notifications.error(translate('console-js.this-organization-does-not-have-an-owner', 'This organization does not have an owner to impersonate.'));
        }

        try {
            const { token } = await this.fetch.post('auth/impersonate', { user: ownerId });
            await this.router.transitionTo('console');
            this.session.manuallyAuthenticate(token);
            this.notifications.info(`Now impersonating ${owner?.email || 'organization owner'}...`);
            window.location.reload();
        } catch (error) {
            this.notifications.serverError(error);
        }
    }

    resolveBelongsTo(record) {
        if (!record) {
            return null;
        }

        if (record.content) {
            return record.content;
        }

        if (record.isPending || record.isFulfilled === false || typeof record.then === 'function') {
            return null;
        }

        return record;
    }

    @action copyId(value, label = 'ID') {
        if (!value) {
            return;
        }

        navigator.clipboard?.writeText(value);
        this.notifications.success(translate('console-js.label-copied-to-clipboard', '{label} copied to clipboard.', { label }));
    }

    /**
     * Toggles dialog to export `drivers`
     *
     * @void
     */
    @action exportOrganization() {
        const selections = this.selectedOrganizations.map((organization) => organization.id);
        this.crud.export('companies', { params: { selections } });
    }

    @action applySavedView(view) {
        this.clearSavedView();

        if (view === 'needs_attention') {
            this.needs_attention = 1;
        }

        if (view === 'missing_owner') {
            this.missing_owner = 1;
        }

        if (view === 'incomplete_onboarding') {
            this.onboarding_completed = false;
        }

        if (view === 'inactive_status') {
            this.inactive_status = 1;
        }

        this.page = 1;
    }

    @action clearSavedView() {
        this.needs_attention = null;
        this.missing_owner = null;
        this.inactive_status = null;
        this.onboarding_completed = null;
        this.page = 1;
    }
}
