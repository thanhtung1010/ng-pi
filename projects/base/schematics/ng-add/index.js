'use strict';

/**
 * Angular CLI `ng add @ng-pi/base` schematic.
 * 1. Registers `@ng-pi/base/theme.css` and `@ng-pi/base/base.css` in `angular.json`.
 * 2. Injects `providePiTheme(...)` and `providePiIcon(...)` into `src/app/app.config.ts`.
 */
function ngAdd(options) {
    return (tree, context) => {
        const preset = options.preset || 'modern';
        const density = options.density || 'default';
        const primaryColor = (options.primaryColor || '').trim();

        // 1. Update angular.json styles array
        if (tree.exists('angular.json')) {
            const raw = tree.read('angular.json').toString('utf-8');
            const workspace = JSON.parse(raw);
            const projectNames = Object.keys(workspace.projects || {});
            const projectName =
                options.project ||
                workspace.defaultProject ||
                projectNames.find((name) => workspace.projects[name]?.projectType === 'application') ||
                projectNames[0];

            const project = projectName ? workspace.projects[projectName] : null;
            const buildOptions = project?.architect?.build?.options;
            if (buildOptions) {
                if (!Array.isArray(buildOptions.styles)) {
                    buildOptions.styles = [];
                }
                const requiredStyles = [
                    'node_modules/@ng-pi/base/styles/theme.css',
                    'node_modules/@ng-pi/base/styles/base.css',
                ];
                for (const stylePath of requiredStyles) {
                    if (!buildOptions.styles.includes(stylePath)) {
                        buildOptions.styles.unshift(stylePath);
                    }
                }
                tree.overwrite('angular.json', `${JSON.stringify(workspace, null, 4)}\n`);
                context.logger.info(`Registered @ng-pi/base styles in angular.json (${projectName}).`);
            }
        }

        // 2. Inject providePiTheme & providePiIcon into app.config.ts
        const candidateConfigs = ['src/app/app.config.ts'];
        const configPath = candidateConfigs.find((p) => tree.exists(p));
        if (configPath) {
            let content = tree.read(configPath).toString('utf-8');

            if (!content.includes('providePiTheme')) {
                content = `import { providePiTheme } from '@ng-pi/base/theme';\n${content}`;
            }
            if (!content.includes('providePiIcon')) {
                content = `import { providePiIcon } from '@ng-pi/base/icon';\n${content}`;
            }

            const themeOpts = [`preset: '${preset}'`, `density: '${density}'`];
            if (primaryColor) {
                themeOpts.push(`primaryColor: '${primaryColor}'`);
            }
            const themeCall = `providePiTheme({ ${themeOpts.join(', ')} })`;
            const iconCall = `providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' })`;

            const providersToInsert = [];
            if (!content.includes('providePiTheme(')) {
                providersToInsert.push(themeCall);
            }
            if (!content.includes('providePiIcon(')) {
                providersToInsert.push(iconCall);
            }

            if (providersToInsert.length > 0 && /providers:\s*\[/.test(content)) {
                content = content.replace(
                    /providers:\s*\[/,
                    `providers: [\n        ${providersToInsert.join(',\n        ')},`
                );
                tree.overwrite(configPath, content);
                context.logger.info(`Injected providePiTheme & providePiIcon into ${configPath}.`);
            }
        } else {
            context.logger.warn(
                'Could not find src/app/app.config.ts. Manually add providePiTheme() and providePiIcon() to your ApplicationConfig providers.'
            );
        }

        return tree;
    };
}

exports.ngAdd = ngAdd;
