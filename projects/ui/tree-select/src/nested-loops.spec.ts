import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VD_TREE } from '@vadem/ui/tree';
import { VdTreeSelect } from './tree-select';

interface Node {
  key: string;
  children: string[];
}

abstract class Data {
  readonly nodes = signal<Node[]>([
    { key: 'a', children: ['a1', 'a2'] },
    { key: 'b', children: ['b1'] },
  ]);
}

@Component({
  imports: [VD_TREE],
  template: `<ul vdTree label="Tree">
    @for (node of nodes(); track node.key) {
      <li vdTreeItem [value]="node.key" [label]="node.key" [expanded]="true">
        <ul vdTreeGroup>
          @for (child of node.children; track child) {
            <li vdTreeItem [value]="child" [label]="child"></li>
          }
        </ul>
      </li>
    }
  </ul>`,
})
class TreeHost extends Data {}

@Component({
  imports: [VD_TREE, VdTreeSelect],
  template: `<vd-tree-select aria-label="Tree" value="b1"
    ><ul vdTree>
      @for (node of nodes(); track node.key) {
        <li vdTreeItem [value]="node.key" [label]="node.key" [expanded]="true">
          <ul vdTreeGroup>
            @for (child of node.children; track child) {
              <li vdTreeItem [value]="child" [label]="child"></li>
            }
          </ul>
        </li>
      }</ul
  ></vd-tree-select>`,
})
class SelectHost extends Data {}

describe('Tree rendered from data by nested loops', () => {
  for (const host of [TreeHost, SelectHost]) {
    it(`renders, follows additions, removals and order (${host.name})`, async () => {
      const fixture = TestBed.createComponent<Data>(host);
      const root = fixture.nativeElement as HTMLElement;
      const state = () =>
        [...root.querySelectorAll('[role=treeitem]')].map((item) =>
          [
            item.querySelector('.vd-tree-item__label')!.textContent,
            item.getAttribute('aria-posinset') + '/' + item.getAttribute('aria-setsize'),
            item.getAttribute('aria-expanded'),
          ].join(' '),
        );
      await fixture.whenStable();
      expect(state()).toEqual(['a 1/2 true', 'a1 1/2 ', 'a2 2/2 ', 'b 2/2 true', 'b1 1/1 ']);
      expect(root.querySelectorAll('[role=treeitem][tabindex="0"]')).toHaveLength(1);

      fixture.componentInstance.nodes.update(([a, b]) => [
        b,
        { key: 'c', children: ['c1'] },
        { ...a, children: ['a2'] },
      ]);
      await fixture.whenStable();
      expect(state()).toEqual([
        'b 1/3 true',
        'b1 1/1 ',
        'c 2/3 true',
        'c1 1/1 ',
        'a 3/3 true',
        'a2 1/1 ',
      ]);

      fixture.componentInstance.nodes.set([{ key: 'a', children: [] }]);
      await fixture.whenStable();
      expect(state()).toEqual(['a 1/1 ']);
    });
  }

  it('shows the label of a value chosen in a nested loop', async () => {
    const fixture = TestBed.createComponent(SelectHost);
    await fixture.whenStable();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.vd-select__value')!.textContent,
    ).toContain('b1');
  });
});
