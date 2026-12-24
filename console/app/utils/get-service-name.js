import translate from '@fleetbase/ember-ui/utils/translate';
export default function getServiceName(serviceName) {
    if (serviceName.toLowerCase().startsWith('fleet')) {
        return 'Fleet Ops';
    }

    if (serviceName.toLowerCase().startsWith('iam') || serviceName.toLowerCase().startsWith('identity')) {
        return 'IAM';
    }

    if (serviceName.toLowerCase().startsWith('auth')) {
        return 'Auth';
    }

    if (serviceName === 'developers' || serviceName.toLowerCase().startsWith('developers')) {
        return translate('console-js.developers-console', 'Developers Console');
    }

    return 'N/A';
}
