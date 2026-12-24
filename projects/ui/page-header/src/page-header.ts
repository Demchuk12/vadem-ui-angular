import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation } from '@angular/core';

/**
 * Head of a page or a record: media, heading, description, actions. Spec: specs/page-header.md
 *
 *     <header vdPageHeader><h1 vdPageHeaderTitle>Clients</h1></header>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'header[vdPageHeader]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vd-page-header' },
  template: `
    <div class="vd-page-header__main">
      <ng-content select="[vdPageHeaderMedia]" />
      <div class="vd-page-header__text"><ng-content /></div>
    </div>
    <ng-content select="[vdPageHeaderActions]" />
  `,
})
export class VdPageHeader {}

@Directive({ selector: '[vdPageHeaderMedia]', host: { class: 'vd-page-header__media' } })
export class VdPageHeaderMedia {}

@Directive({ selector: '[vdPageHeaderTitle]', host: { class: 'vd-page-header__title' } })
export class VdPageHeaderTitle {}

@Directive({
  selector: '[vdPageHeaderDescription]',
  host: { class: 'vd-page-header__description' },
})
export class VdPageHeaderDescription {}

@Directive({ selector: '[vdPageHeaderActions]', host: { class: 'vd-page-header__actions' } })
export class VdPageHeaderActions {}

export const VD_PAGE_HEADER = [
  VdPageHeader,
  VdPageHeaderMedia,
  VdPageHeaderTitle,
  VdPageHeaderDescription,
  VdPageHeaderActions,
] as const;
