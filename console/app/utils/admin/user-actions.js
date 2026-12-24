import translate from '@fleetbase/ember-ui/utils/translate';
/** What a user's account status reads as: null is "Not activated", not "Pending". */
export function userStatus(user) {
    const status = user?.status ?? null;
    if (status === 'active') return { key: 'active', label: translate('console-js.active', 'Active'), tone: 'ok' };
    if (status === 'suspended' || status === 'inactive') return { key: 'suspended', label: translate('console-js.suspended', 'Suspended'), tone: 'critical' };
    return { key: 'not_activated', label: translate('console-js.not-activated', 'Not activated'), tone: 'neutral' };
}

export function isAdminUser(user) {
    return Boolean(user?.is_admin ?? user?.admin?.is_admin ?? user?.type === 'admin');
}

export function hasTwoFa(user) {
    return Boolean(user?.two_fa_enabled ?? user?.two_factor_enabled ?? user?.meta?.two_factor_enabled);
}

/**
 * The user moderation actions (U1 header "Moderate", US1 row menu), each with
 * the capability its endpoint needs (core-api #359); `legacy` ones run against
 * an endpoint that exists today when the server lacks it.
 */
export const USER_ACTIONS = [
    {
        id: 'impersonate',
        get label() {
            return translate('console-js.impersonate-2', 'Impersonate…');
        },
        icon: 'right-to-bracket',
        capability: 'impersonation',
        legacy: true,
    },
    {
        id: 'verify',
        get label() {
            return translate('console-js.verify-email-or-phone', 'Verify email or phone…');
        },
        icon: 'circle-check',
        capability: 'user_verify',
        legacy: true,
        when: (user) => !user.email_verified_at || (user.phone && !user.phone_verified_at),
    },
    {
        id: 'password',
        get label() {
            return translate('console-js.reset-password', 'Reset password…');
        },
        icon: 'key',
        capability: 'user_password_reset',
    },
    {
        id: 'sessions',
        get label() {
            return translate('console-js.revoke-sessions', 'Revoke sessions…');
        },
        icon: 'right-from-bracket',
        capability: 'user_sessions',
    },
    {
        id: 'two-fa',
        get label() {
            return translate('console-js.reset-two-factor', 'Reset two-factor…');
        },
        icon: 'shield-halved',
        capability: 'user_two_fa_reset',
        when: (user) => hasTwoFa(user),
    },
    { separator: true, id: 'sep-admin' },
    {
        id: 'grant-admin',
        get label() {
            return translate('console-js.grant-system-admin', 'Grant system admin…');
        },
        icon: 'user-shield',
        capability: 'user_admin_grant',
        when: (user) => !isAdminUser(user),
    },
    {
        id: 'revoke-admin',
        get label() {
            return translate('console-js.revoke-system-admin', 'Revoke system admin…');
        },
        icon: 'user-slash',
        capability: 'user_admin_grant',
        danger: true,
        when: (user) => isAdminUser(user),
    },
    { separator: true, id: 'sep-status' },
    {
        id: 'suspend',
        get label() {
            return translate('console-js.suspend', 'Suspend…');
        },
        icon: 'pause',
        capability: 'user_moderation',
        danger: true,
        when: (user) => userStatus(user).key !== 'suspended',
    },
    {
        id: 'unsuspend',
        get label() {
            return translate('console-js.unsuspend', 'Unsuspend…');
        },
        icon: 'play',
        capability: 'user_moderation',
        when: (user) => userStatus(user).key === 'suspended',
    },
];

export function userActions(user, capabilities) {
    return USER_ACTIONS.filter((item) => !item.when || item.when(user ?? {})).map((item) => {
        if (item.separator) return item;
        const has = capabilities.has(item.capability);
        const available = has || item.legacy;
        return { ...item, disabled: !available, note: available ? null : capabilities.note(item.capability), isLegacy: Boolean(item.legacy && !has) };
    });
}
