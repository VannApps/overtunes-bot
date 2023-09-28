export function progressBar(bar: string, current: number, total: number, slider: string, size: number) {
    const percent = current / total * size;
    const progbar = new Array(size).fill(bar);

    progbar[Math.round(percent)] = slider;

    const barProgress = progbar.join('');

    return [barProgress, percent];
}