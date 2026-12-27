import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { VdButton } from '@vadem/ui/button';
import { VdField } from '@vadem/ui/field';
import { vdLocaleProvider, vdLocaleUk } from '@vadem/ui/locale';
import { VD_TREE } from '@vadem/ui/tree';
import { VdTreeSelect } from '@vadem/ui/tree-select';

@Component({
  selector: 'demo-tree-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VdTreeSelect, VD_TREE, VdButton, VdField, ReactiveFormsModule],
  providers: [vdLocaleProvider(vdLocaleUk)],
  template: `
    <header class="demo-page-head">
      <p class="vd-eyebrow">Компоненти / Форми</p>
      <h1>Tree select</h1>
      <p>Виберіть папку для збереження або кілька розділів для експорту.</p>
    </header>
    <section class="demo-section" lang="uk" aria-labelledby="folders">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Документи</p>
        <h2 id="folders">Папки проєкту</h2>
      </div>
      <div class="demo-grid">
        <div class="demo-panel">
          <vd-field label="Зберегти в" hint="Виберіть папку проєкту." error="Укажіть папку.">
            <vd-tree-select clearable placeholder="Оберіть папку" [formControl]="folder">
              <ul vdTree label="Папки">
                <li vdTreeItem value="design" label="Дизайн" [(expanded)]="expanded">
                  <ul vdTreeGroup>
                    <li vdTreeItem value="drafts" label="Чернетки"></li>
                    <li vdTreeItem value="icons" label="Піктограми"></li>
                  </ul>
                </li>
                <li vdTreeItem value="docs" label="Документи"></li>
                <li vdTreeItem value="old" label="Архів" disabled></li>
              </ul>
            </vd-tree-select>
          </vd-field>
          <button
            vdButton
            variant="secondary"
            (click)="folder.disabled ? folder.enable() : folder.disable()"
          >
            Перемкнути доступність
          </button>
        </div>
        <div class="demo-panel">
          <vd-field
            label="Розділи для експорту"
            hint="Позначте розділ, щоб додати всі його сторінки."
          >
            <vd-tree-select
              checkable
              clearable
              [(checked)]="sections"
              placeholder="Оберіть розділи"
            >
              <ul vdTree label="Розділи">
                <li vdTreeItem value="guide" label="Посібник" [expanded]="true">
                  <ul vdTreeGroup>
                    <li vdTreeItem value="intro" label="Вступ"></li>
                    <li vdTreeItem value="examples" label="Приклади"></li>
                    <li
                      vdTreeItem
                      value="rules"
                      label="Рекомендації з доступності для користувачів клавіатури та екранних читачів"
                    ></li>
                  </ul>
                </li>
              </ul>
            </vd-tree-select>
          </vd-field>
        </div>
      </div>
    </section>
    <section class="demo-section" aria-labelledby="more-folders">
      <div class="demo-section__head">
        <p class="vd-eyebrow">Розміри й напрям письма</p>
        <h2 id="more-folders">Інші каталоги</h2>
      </div>
      <div class="demo-grid">
        <div class="demo-panel">
          <vd-field label="Віддалена папка">
            <vd-tree-select size="sm" value="remote" [displayWith]="remoteLabel" disabled>
              <ul vdTree label="Віддалені папки"></ul>
            </vd-tree-select>
          </vd-field>
        </div>
        <div class="demo-panel" dir="rtl" lang="ar">
          <vd-field label="المجلد">
            <vd-tree-select size="lg" placeholder="اختر المجلد">
              <ul vdTree label="المجلدات">
                <li vdTreeItem value="project" label="المشروع">
                  <ul vdTreeGroup>
                    <li vdTreeItem value="files" label="الملفات"></li>
                  </ul>
                </li>
              </ul>
            </vd-tree-select>
          </vd-field>
        </div>
      </div>
    </section>
  `,
})
export default class TreeSelectPage {
  protected readonly folder = new FormControl('drafts', Validators.required);
  protected readonly expanded = signal(false);
  protected readonly sections = signal<ReadonlySet<string>>(new Set(['intro']));
  protected readonly remoteLabel = () => 'Матеріали партнерів';
}
