import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { VdBadge } from '@vadem/ui/badge';
import { VD_SEARCH_INPUT } from '@vadem/ui/search-input';
import { VD_TABLE, type VdSort, type VdTableSize, vdSortRows } from '@vadem/ui/table';

const invoices = [
  { id: 'INV-0241', client: 'Іскра Медіа', amount: 8400, status: 'Чернетка', tone: 'neutral' },
  { id: 'INV-0240', client: 'Міський простір', amount: 12500, status: 'Очікує', tone: 'warning' },
  {
    id: 'INV-0239',
    client: 'Атлас Логістик',
    amount: 19630.5,
    status: 'Оплачено',
    tone: 'success',
  },
  { id: 'INV-0238', client: 'Студія Схил', amount: 3150, status: 'Прострочено', tone: 'danger' },
] as const;

const currency = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' });

@Component({
  selector: 'demo-workshop-table',
  imports: [VD_TABLE, VD_SEARCH_INPUT, VdBadge],
  templateUrl: './workshop-table.html',
  styleUrl: './workshop-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopTable {
  readonly product = input.required<boolean>();
  readonly size = input.required<VdTableSize>();

  protected readonly total = invoices.length;
  protected readonly query = signal('');
  protected readonly sort = signal<VdSort | null>(null);
  protected readonly rows = computed(() => {
    const query = this.product() ? this.query().trim().toLocaleLowerCase('uk') : '';
    const matching = invoices.filter(
      ({ id, client }) =>
        client.toLocaleLowerCase('uk').includes(query) || id.toLowerCase().includes(query),
    );

    return vdSortRows(matching, this.sort(), { locale: 'uk' }).map((row) => ({
      ...row,
      formattedAmount: currency.format(row.amount),
    }));
  });
}
