# Manual checks

What automation cannot show: real Safari, touch on a phone, and what a screen reader says. Run
`npm start` and open the page from the first column. About 30 minutes per device. Write the result in
the table at the end; leave "not checked" where you have no device.

## Touch (iPhone Safari, Android Chrome)

| Page           | Do                                                                 | Expect                                                        |
| -------------- | ------------------------------------------------------------------ | ------------------------------------------------------------- |
| `dialog`       | Open "Редагувати профіль". Drag the header down a little and wait. | It snaps back. A long drag or a flick closes it.              |
| `select`       | Open "Місто", scroll the list, choose.                             | A sheet from the bottom. The page behind does not scroll.     |
| `amount-input` | Focus a field.                                                     | A number keyboard with a decimal key. The page does not zoom. |
| `tab-bar`      | Scroll the phone example.                                          | The bar stays above the home indicator.                       |
| `kanban`       | Long-press a card and move it. Swipe quickly.                      | The card moves. A swipe scrolls the board.                    |
| `calendar`     | Open the date picker near the bottom of the screen.                | The whole calendar is visible.                                |

## Screen reader (VoiceOver on macOS or iOS, NVDA on Windows)

| Page           | Do                                                      | Expect to hear                                                        |
| -------------- | ------------------------------------------------------- | --------------------------------------------------------------------- |
| `toast`        | Reload the page, then press "Успіх" once.               | The very first message is read. If only the second is, write it down. |
| `input`        | Clear a required field and leave it.                    | The label, "invalid", then the error text.                            |
| `select`       | "Remote search": type `ко`, wait, press the down arrow. | "Loading", then the name of the active person.                        |
| `dialog`       | Open and close a dialog.                                | Its title on opening. Focus returns to the button.                    |
| `tabs`         | Move with the arrows.                                   | The tab name, "selected", its position.                               |
| `table`        | Sort by a column.                                       | The column name and the sort direction.                               |
| `item-list`    | Move through the notifications.                         | "List", the title, then "Unread" for the unread ones.                 |
| `amount-input` | Type `abc` and leave the field.                         | The error text with an example.                                       |
| `tooltip`      | Focus the icon button.                                  | The button name once, then the description.                           |
| `tree`         | Open and close a branch.                                | "Expanded" and "collapsed", the level.                                |

## Results

| Date       | Device and version | Browser      | Screen reader | Result                                                                                                       |
| ---------- | ------------------ | ------------ | ------------- | ------------------------------------------------------------------------------------------------------------ |
| 2026-12-24 | not recorded       | not recorded | not recorded  | The owner tested before 1.0.0 and reported no defects. Which rows and devices were covered was not recorded. |
