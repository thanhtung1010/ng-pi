import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-schematics-page',
    imports: [
        TranslatePipe,
        AlertComponent,
        ButtonComponent,
        IconComponent,
        ApiTableComponent,
        PiDocsCodeBlock,
    ],
    templateUrl: './docs-schematics.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class DocsSchematicsPageComponent {
    protected readonly ngAddSnippet = `# Automatically register theme/base CSS in angular.json
# and inject providePiTheme() + providePiIcon() into app.config.ts
ng add @ng-pi/base`;

    protected readonly crudTableSnippet = `# Scaffold a standalone Signal-based CRUD table (PiTable + PiModal + PiForm)
ng generate @ng-pi/base:crud-table users

# Short alias
ng g @ng-pi/base:crud orders --path=src/app/features`;

    protected readonly skillsInstallSnippet = `# Install the official @ng-pi Agent Skill (Antigravity, Gemini CLI, Claude Code, Cursor)
npx skills add thanhtung1010/ng-pi-skills`;

    protected readonly manualSkillPathsSnippet = `# Antigravity / Gemini CLI
.agents/skills/ng-pi/

# Claude Code
.claude/skills/ng-pi/

# Cursor
.cursor/skills/ng-pi/`;

    protected readonly schematicsRows: readonly IApiTableRow[] = [
        {
            name: 'ng add @ng-pi/base',
            kind: 'method',
            type: 'Schematic',
            defaultValue: '—',
            description: 'SCHEMATICS_GUIDE.TABLE.NG_ADD',
        },
        {
            name: '@ng-pi/base:crud-table',
            kind: 'method',
            type: 'Schematic (alias: crud)',
            defaultValue: '—',
            description: 'SCHEMATICS_GUIDE.TABLE.CRUD_TABLE',
        },
        {
            name: '--preset',
            kind: 'input',
            type: "'modern' | 'pixel'",
            defaultValue: "'modern'",
            description: 'SCHEMATICS_GUIDE.TABLE.PRESET',
        },
        {
            name: '--density',
            kind: 'input',
            type: "'compact' | 'default' | 'comfortable'",
            defaultValue: "'default'",
            description: 'SCHEMATICS_GUIDE.TABLE.DENSITY',
        },
        {
            name: '--spriteUrl',
            kind: 'input',
            type: 'string',
            defaultValue: "'/assets/svg/sprite.svg'",
            description: 'SCHEMATICS_GUIDE.TABLE.SPRITE_URL',
        },
    ];
}
