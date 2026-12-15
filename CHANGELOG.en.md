# Changelog

## v1.2.1 - 2026-12-15

### Added

- Tap the circle next to a title in Today’s reviews to mark it complete. The circle fills with the theme color, a checkmark appears, and the title is crossed out. Tap again on the same day to undo.
- Pick up where you left off when returning to a list from a details page. The app also keeps your scroll position when you check off a review or switch weekly chart modes.

### Improved

- Main tabs keep the ZHI SHI name and avatar. Pages such as Review planner, Recently deleted, About ZHI SHI, and Release details now share a back arrow on the left, a centered title, and page actions on the right.
- The top and bottom bars stay in place while the content between them scrolls. Navigation bars, dialogs, and bottom notices now account for Android safe areas and support dark mode.
- Category management and Archived categories now open as separate pages instead of dialogs. Tap the plus sign in the upper-right corner of Category management to add a category.
- Find Manage in the upper-right corner of Review planner and Edit in the same spot on Review details. Long titles in review lists are shortened with an ellipsis. Tap a title to read it in full.

### Fixed

- Keep the Review planner heading and Manage button on one line on narrow screens in English.
- Prevent long review titles from pushing the search box and filters beyond the screen on the Manage materials page.

### Removed

- Remove the brand header from subpages, along with duplicate page titles and text-based back buttons in the content area.

### Notes

- Review scheduling rules, local data storage, and the backup format are unchanged.

## v1.2.0 - 2026-12-08

### Added

- Create review plans under More → Review. Enter a material type, title, and first study date, with an optional source link and notes. Reviews default to 1, 3, 7, 14, and 30 days after the first study date. You can also set custom intervals and preview every date before saving.
- Track today’s review progress and preview tomorrow’s tasks. Overdue reviews appear first. Completing one shifts the remaining dates to preserve the planned intervals. Undo a completion on the same day to restore the previous schedule.
- Browse one to four weeks in the review calendar, starting on Monday of the current week. Select a date to see its tasks. The calendar remembers the number of weeks you chose.
- Search materials by title, filter by type or plan status, view review history, edit materials, end a plan early, or delete a material.

### Improved

- Rename the Me tab to More, where you can still find your profile and settings.
- In the Weekly Rhythm chart’s Categories mode, tap a colored segment to see the time spent on that category that day. A thin outline marks the selected segment, and the duration appears above the bar. Tap the segment again or tap empty chart space to restore the daily total.
- Highlight the longest study day in the 13-week activity heatmap with a theme-colored border while preserving its heatmap fill. All days tied for the highest total are highlighted.

### Notes

- Review plans, completion history, and calendar preferences are stored separately on this device. Existing JSON backups do not include review data.

## v1.1.2 - 2026-12-01

### Added

- Add the Classic Dark theme with charcoal backgrounds and muted forest-green accents.
- Add Recently Deleted, keeping deleted study records on the device for seven days with options to restore or permanently delete them.
- Add a Focus / Timed Practice mode selector to the Start page, with Chinese and English labels.
- Add category-colored stacked bars to the weekly chart while retaining daily total durations.
- Add a Total / Categories toggle and a compact, horizontally scrollable single-row legend to the weekly chart.

### Improved

- Highlight the selected record on long press while slightly blurring and dimming other records. Double-tap outside the selected record to dismiss its actions.
- Switch the selected record with another long press, and clear the blur when searching, navigating, or opening a record action dialog.
- Give the long-press hint a translucent frosted-glass effect that adapts to light and dark themes.
- Keep long-press action buttons inline on the right of record cards on mobile instead of placing them below.
- Move Uncategorized to the end of the category list when starting a focus session.
- Replace system confirmation and alert dialogs with in-app dialogs, and use automatically dismissing toast notifications for success messages.
- Replace numeric input for backup import modes with Merge / Replace buttons.
- Improve keyboard navigation, focus management, and nested dialog handling.
- Adapt pages, forms, dialogs, navigation, and charts to the dark theme while preserving custom category colors.
- Show only categories with records in the current weekly chart range. Archived categories retain their colors, and Uncategorized uses gray.

### Fixed

- Fix click handling after a long press or drag to prevent accidental record actions.
- Prevent deletion, restoration, permanent deletion, and import operations from updating in-memory data when local storage writes fail.
- Handle duplicate records and ID conflicts during restoration to avoid duplicate entries or conflicting identifiers.
- Fix keyboard handling on record action buttons so Enter or Space does not accidentally open record details.

### Removed

- Remove system confirmation dialogs, alerts, and the import mode input prompt from the updated flows in favor of in-app interactions.
- Exclude Recently Deleted records and their deletion metadata from exported backups.

### Notes

- Timed Practice currently provides only a mode entry and placeholder. Practice settings and timing are not implemented yet.
- Recently Deleted records are stored only on the device and excluded from statistics. Restored records are included in statistics and exports again.
- Expired records are cleared on the next app startup or page render.
- Restoring a record whose category was deleted assigns it to Uncategorized. Archived category associations are preserved.
- Merging a backup removes matching entries from Recently Deleted. Replacing data prompts for confirmation and clears Recently Deleted on the device.
- Older backups remain compatible. Backups exported before a record was deleted may still contain that record.
- File pickers, system share sheets, and browser installation prompts continue to use their native interfaces.

## v1.1.1 - 2026-10-15

### Added

### Improved

- Brighten the weekly bar chart with theme-matched colors for improved clarity and visual appeal.
- Refine the focus card layout with status text at the top left and horizontally aligned action buttons at the bottom right, using consistent button sizes and centered labels.
- Improve the daily progress ring on narrow screens so nearby text cannot compress it into an oval.

### Fixed

- Fix mobile card layout shifts caused by long English category names.
- Fix record cards overflowing the screen after a long press when titles contain long English text or parentheses; action buttons now appear on a separate row on mobile.
- Fix false "Export failed" alerts after saving backups with some Android file managers by distinguishing canceled shares from actual export errors.

### Removed

## v1.1.0 - 2026-10-13

Category management and focus experience update.

### Added

- Pause and resume focus sessions. Paused time is excluded from study duration.
- Edit a record’s title, category, date, start time, duration, and notes.
- Manage categories with custom names, optional English names, and colors.
- Choose from ten preset category colors or select a custom color.
- Archive and restore categories while keeping their historical records and statistics.
- Start a focus session without selecting a category.
- Add the Warm Orange theme and an orange heatmap palette.
- Add About ZHI SHI with access to release notes and open-source licenses.

### Improved

- Click a record to view its details, or long-press it for quick management actions.
- Use an in-app form to save a record when a study session ends.
- Show in-app confirmation dialogs when archiving or restoring categories.
- Improve form button spacing and dialog layouts.
- Preserve custom categories, English names, and archive status in backups.

### Notes

- Deleting a category keeps its historical records and marks them as Uncategorized.
- Release notes use local static data and can be viewed offline.

## v1.0.0 - 2026-10-12

First official release of ZHI SHI.

### Added

- Track focused study time with the duration hidden during a session and shown when it ends.
- Choose from four built-in categories: Mathematics, English, Major, and Politics.
- Add a study title and notes, and save the date, start time, and duration.
- Browse records by date and search titles or notes.
- Long-press a record to view its details or delete it.
- View daily study goals, today’s progress, seven-day trends, subject distribution, and a 13-week activity heatmap.
- Switch between Chinese and English and choose from five color themes.
- Edit your local display name and avatar.
- Export JSON backups, replace existing data on import, or merge records with duplicate removal.
- Use the app offline on the web, as a PWA, or through an Android APK.

### Improved

- Confirm before ending a session shorter than 25 minutes to help prevent accidental exits.
- Improve confirmation button layouts and access to avatar editing.
- Improve data export and sharing on Android.

### Notes

- Study data is stored on your device. No account is required.
- Focus sessions shorter than 25 minutes are not saved as study records.
- This release builds on the initial version completed on August 15, 2026, and serves as the baseline for the 1.x series.
