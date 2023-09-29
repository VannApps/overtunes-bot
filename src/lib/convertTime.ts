function formatInt(int: number) {
    if (int < 10) return `0${int}`;
    return `${int}`;
}

export function toColonNotation(milliseconds: number) {
    if (!milliseconds) milliseconds = 1000

    const seconds = Math.floor((milliseconds % 60000) / 1000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    const hours = Math.floor(milliseconds / 3600000);

    if (hours > 0) {
        return `${formatInt(hours)}:${formatInt(minutes)}:${formatInt(seconds)}`;
    }
    if (minutes > 0) {
        return `${formatInt(minutes)}:${formatInt(seconds)}`;
    }

    return `00:${formatInt(seconds)}`;
}

export function toMilliseconds(string: string) {
    if (!string) return 0;
    if (typeof string !== "string") return parseInt(string);

    let h = 0,
        m = 0,
        s = 0;

    if (string.match(/:/g)) {
        let time = string.split(":");
        if (time.length === 2) {
            m = parseInt(time[0], 10);
            s = parseInt(time[1], 10);
        } else if (time.length === 3) {
            h = parseInt(time[0], 10);
            m = parseInt(time[1], 10);
            s = parseInt(time[2], 10);
        }
    } else s = parseInt(string, 10);

    let seconds = h * 60 * 60 + m * 60 + s;
    return seconds * 1000;
}