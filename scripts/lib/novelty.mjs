// How long the site marks an icon as new: a fixed time after the release that
// introduced it, not until the next TYPO3 major. A mark that stays for a whole
// major covers so many icons that it no longer points at anything.
import fs from 'node:fs';

const MONTHS_NEW = 3;

// The changelog holds the day of every release. The build reads it instead of
// the Git tags, because a shallow clone has no tags.
export function getReleaseDates(changelog = fs.readFileSync('./CHANGELOG.md', 'utf8')) {
    return Object.fromEntries([...changelog.matchAll(/^## \[(.+?)\] - (\d{4}-\d{2}-\d{2})$/gm)].map(([, version, date]) => [version, date]));
}

// The first day on which the icon is no longer new, as YYYY-MM-DD. An empty
// string means that no release has the icon yet, so its time has not started.
// Null means that the icon is not new.
export function getNewUntil(changes, releaseDates, today = new Date().toISOString().slice(0, 10)) {
    if (changes.length === 0) {
        return '';
    }
    const released = releaseDates[changes[0]];
    if (!released) {
        return null;
    }
    const [year, month, day] = released.split('-').map(Number);
    // The last day of a shorter month: 30 November plus three months is the
    // end of February, not the start of March.
    const lastDay = new Date(Date.UTC(year, month + MONTHS_NEW, 0)).getUTCDate();
    const until = new Date(Date.UTC(year, month - 1 + MONTHS_NEW, Math.min(day, lastDay))).toISOString().slice(0, 10);
    return today < until ? until : null;
}
